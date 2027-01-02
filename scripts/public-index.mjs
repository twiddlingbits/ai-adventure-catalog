// Review each complete release. Approval for download and hosting is separate.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {categoryFor,engineName,releases} from './catalog.mjs'

const titles={thinking:'Thinking Adventures',classic:'Classic Adventures',original:'Original Adventures'}
const slug=/^[a-z0-9][a-z0-9-]{0,80}$/
const clean=s=>typeof s==='string'&&s.trim().length>0&&!/[\x00-\x1f\x7f-\x9f]/.test(s)

export function publicIndex(catalog,inspect,approved=[],hostedKeys=[]){
  const allowed=new Set(approved),hosted=new Set(hostedKeys)
  const packages={},seen=new Set(),groups={thinking:[],classic:[],original:[]}
  for(const [name,record] of Object.entries(releases(catalog,{resolved:true}))){
    const listings=inspect(name,record)
    assert.ok(listings&&typeof listings==='object'&&!Array.isArray(listings)&&
      Object.keys(listings).length,'Expected at least one listing per package')
    if(allowed.delete(record.sha256))packages[name]={...record}
    for(const [game,listing] of Object.entries(listings)){
      assert.match(game,slug,'Invalid game key')
      const {id,edition,title,updated,description,engine,requires=[]}=listing
      assert.ok(typeof id==='string'&&slug.test(id)&&typeof edition==='string'&&slug.test(edition))
      const key=id+'/'+edition
      assert.ok(!seen.has(key),'Duplicate playable edition')
      seen.add(key)
      assert.ok(clean(title)&&title.length<=200&&typeof updated==='string'&&/^\d{4}(-\d\d(-\d\d)?)?$/.test(updated))
      assert.ok(description===undefined||clean(description)&&description.length<=2000)
      const category=categoryFor(engine)
      assert.deepEqual(requires,category==='thinking'?['ai']:[])
      assert.ok(groups[category].length<128,'Too many editions in category')
      groups[category].push({game,id,edition,title,updated,engine,engineName:engineName(engine),requires,
        ...(description?{description}:{}),
        ...(hosted.delete(key)?{web:'https://www.takealantern.com/games/'+key}:{}),
        ...(Object.hasOwn(packages,name)?{package:name}:{})})
    }
  }
  assert.equal(allowed.size,0,'Unrecognized release digest')
  assert.equal(hosted.size,0,'Unknown hosted edition')
  const shelves=Object.entries(titles).map(([id,title])=>({id,title,games:groups[id]}))
  return {version:1,packages,shelves}
}

export function inspectArchive(folder,name,record){
  return JSON.parse(execFileSync(process.platform==='win32'?'python':'python3',
    ['-I',join(import.meta.dirname,'listings.py'),join(folder,record.asset),record.sha256,name],
    {encoding:'utf8',stdio:'pipe',maxBuffer:4*1024*1024}))
}

if(import.meta.main){
  const {positionals:[folder,output,...allowed],values}=parseArgs({
    allowPositionals:true,options:{hosted:{type:'string',multiple:true}}
  })
  assert.ok(folder&&output,'Usage: node scripts/public-index.mjs <archive-folder> <new-index.json> [approved-sha256 ...] [--hosted=id/edition ...]')
  const catalog=JSON.parse(readFileSync(join(folder,'..','resolved-catalog.json'),'utf8'))
  const index=publicIndex(catalog,(name,record)=>inspectArchive(folder,name,record),allowed,values.hosted)
  writeFileSync(output,JSON.stringify(index,null,2)+'\n',{flag:'wx'})
}
