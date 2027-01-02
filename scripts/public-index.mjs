// Derived output only. catalog.json owns order and package selection. The
// reviewer approves downloads by archive digest and website links by edition.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {selections} from './catalog.mjs'

const titles={thinking:'Thinking Adventures',classic:'Classic Adventures',original:'Original Adventures'}
const names={
  'ai-adventure-kit/engine':'AI Adventure Kit',
  'classic-adventure-kit/engine':'Classic Adventure Kit',
  'aw-early-adventures/microadv':'Micro Adventure',
  'aw-early-adventures/quest':'Quest for Fire',
  'colossal-cave-1977/engine':'Colossal Cave 8086'
}
const slug=/^[a-z0-9][a-z0-9-]{0,80}$/
const clean=s=>typeof s==='string'&&s.trim().length>0&&!/[\x00-\x1f\x7f-\x9f]/.test(s)

export function publicIndex(catalog,inspect,approved=[],hostedKeys=[]){
  selections(catalog)
  const allowed=new Set(approved),hosted=new Set(hostedKeys)
  const packages={},seen=new Set(),listings=new Map()
  for(const [name,record] of Object.entries(catalog.packages)){
    const data=inspect(name,record)
    listings.set(name,data)
    if(allowed.delete(record.sha256))packages[name]={...record}
  }
  assert.equal(allowed.size,0,'Unrecognized release digest')
  const shelves=catalog.categories.map(({id:category,editions})=>({
    id:category,title:titles[category],games:editions.map(({package:name,gameKey})=>{
      const records=listings.get(name)
      assert.ok(Object.hasOwn(records,gameKey),'Missing game selector')
      const {id,edition,title,updated,description,engine,requires=[]}=records[gameKey]
      assert.ok(typeof id==='string'&&slug.test(id)&&typeof edition==='string'&&slug.test(edition))
      const key=id+'/'+edition
      assert.ok(!seen.has(key),'Duplicate playable edition')
      seen.add(key)
      assert.ok(clean(title)&&title.length<=200&&typeof updated==='string'&&/^\d{4}(-\d\d(-\d\d)?)?$/.test(updated))
      assert.ok(description===undefined||clean(description)&&description.length<=2000)
      assert.ok(typeof engine==='string'&&Object.hasOwn(names,engine),'Unknown engine')
      assert.equal(category,engine==='ai-adventure-kit/engine'?'thinking':engine==='classic-adventure-kit/engine'?'classic':'original')
      assert.deepEqual(requires,category==='thinking'?['ai']:[])
      return {game:gameKey,id,edition,title,updated,engine,engineName:names[engine],requires,
        ...(description?{description}:{}),
        ...(hosted.delete(key)?{web:'https://www.takealantern.com/games/'+key}:{}),
        ...(Object.hasOwn(packages,name)?{package:name}:{})}
    })
  }))
  assert.equal(hosted.size,0,'Unknown hosted edition')
  return {version:1,packages,shelves}
}

if(import.meta.main){
  const {positionals:[folder,output,...allowed],values}=parseArgs({
    allowPositionals:true,options:{hosted:{type:'string',multiple:true}}
  })
  assert.ok(folder&&output,'Usage: node scripts/public-index.mjs <archive-folder> <new-index.json> [approved-sha256 ...] [--hosted=id/edition ...]')
  const catalog=JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url),'utf8'))
  const index=publicIndex(catalog,(name,record)=>JSON.parse(execFileSync(
    process.platform==='win32'?'python':'python3',
    [join(import.meta.dirname,'listings.py'),join(folder,record.asset),record.sha256,name],
    {encoding:'utf8',maxBuffer:4*1024*1024})),allowed,values.hosted)
  writeFileSync(output,JSON.stringify(index,null,2)+'\n',{flag:'wx'})
}
