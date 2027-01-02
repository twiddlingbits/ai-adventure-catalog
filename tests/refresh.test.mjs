import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {refresh,resolveCatalog,retainedApprovals} from '../scripts/refresh.mjs'
import {publicIndex} from '../scripts/public-index.mjs'

const source={version:1,packages:{port:{github:'author/games',release:'latest'}}}
const asset={name:'port-1.0.0.tgz',state:'uploaded',digest:'sha256:'+'a'.repeat(64)}
const published={tag_name:'port-v1.0.0',draft:false,prerelease:false,published_at:'2026-01-03T00:00:00Z',assets:[asset]}
const exact={github:'author/games',release:'port-v1.0.0',asset:asset.name,sha256:'a'.repeat(64)}
const asJSON=rows=>async()=>JSON.stringify(rows)

test('latest follows publication time for this package only, including prefixed tags and pagination',async()=>{
  const newer={...published,published_at:'2026-01-04T00:00:00Z',tag_name:'other'}
  const unrelated={...newer,assets:[{...asset,name:'port-extra-2.0.0.tgz'}]}
  const first=[{...newer,draft:true},{...newer,prerelease:true},...Array(98).fill(unrelated)]
  const second=[{...published,published_at:'2025-01-01T00:00:00Z',tag_name:'older'},published]
  const result=await resolveCatalog(source,async url=>JSON.stringify(url.endsWith('page=1')?first:second))
  assert.deepEqual(result.packages.port,exact)
  assert.deepEqual(await resolveCatalog(result,()=>assert.fail('pin used discovery')),result)
  assert.throws(()=>publicIndex(source,()=>assert.fail('unresolved package')),/Resolve latest/)
})

test('reject incomplete, ambiguous, invalid or unavailable releases',async()=>{
  for(const rows of [[],[{...published,assets:[asset,asset]}],[{...published,tag_name:'../path'}],
    [{...published,assets:[{...asset,digest:null}]}],[{...published,assets:[{...asset,state:'new'}]}]]){
    await assert.rejects(resolveCatalog(source,asJSON(rows)))
  }
  await assert.rejects(resolveCatalog({version:1,packages:{port:{...exact,release:'latest'}}},asJSON([published])))
})

test('new packages, changed publishers and unproven links never inherit approval',()=>{
  const game={game:'key',id:'port',edition:'classic',engine:'classic-adventure-kit/engine',web:'https://www.takealantern.com/games/port/classic'}
  const retain=(changes={},record=exact,prior=exact)=>retainedApprovals(
    {packages:{port:prior},shelves:[{games:[{...game,package:'port',...changes}]}]},
    {port:record},new Map([['port',{key:game}]]))
  assert.deepEqual(retain(),{approved:[exact.sha256],hosted:['port/classic']})
  assert.deepEqual(retain({},{...exact,sha256:'b'.repeat(64)}),{approved:[],hosted:['port/classic']})
  assert.deepEqual(retain({},{...exact,github:'other/games'}),{approved:[],hosted:[]})
  for(const changes of [{package:undefined},{package:'other'},{engine:'another/engine'},{game:'other'}])
    assert.deepEqual(retain(changes).hosted,[])
})

test('read a verified release as data and require exactly one declaration per listing',async t=>{
  const root=mkdtempSync(join(tmpdir(),'catalog-refresh-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const archive=mode=>execFileSync(process.platform==='win32'?'python':'python3',['-I','-c',`
import io, json, sys, tarfile
mode = sys.argv[1]
def put(name, value):
    data = json.dumps(value).encode()
    f = tarfile.TarInfo("package/" + name)
    f.size = len(data)
    tar.addfile(f, io.BytesIO(data))
with tarfile.open(fileobj=sys.stdout.buffer, mode="w|gz") as tar:
    put("package.json", {"name":"port","version":"1.0.0","uai":{"listings":{"key":"./game/listing.json"}}})
    put("game/listing.json", {"title":"The Port","id":"port","edition":"classic","updated":"2026","engine":"classic-adventure-kit/engine"})
    if mode == "extra":
        put("other/listing.json", {})
`,mode])
  for(const mode of ['ok','mismatch','extra']){
    const bytes=archive(mode)
    const digest='sha256:'+createHash('sha256').update(bytes).digest('hex')
    const get=async url=>url.startsWith('https://api.github.com/')?
      JSON.stringify([{...published,assets:[{...asset,digest}]}]):mode==='mismatch'?Buffer.from('changed'):bytes
    const folder=join(root,mode)
    if(mode==='ok'){
      await refresh(source,folder,{get})
      const index=JSON.parse(readFileSync(join(folder,'index.json')))
      assert.deepEqual(index.packages,{})
      assert.equal(index.shelves[1].games[0].game,'key')
      assert.equal(JSON.parse(readFileSync(join(folder,'resolved-catalog.json'))).packages.port.sha256,digest.slice(7))
    }else{
      await assert.rejects(refresh(source,folder,{get}),mode==='extra'?/declared exactly once/:/digest mismatch/)
      assert.equal(existsSync(join(folder,'index.json')),false)
    }
  }
})
