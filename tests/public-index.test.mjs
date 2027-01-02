import assert from 'node:assert/strict'
import test from 'node:test'
import {categoryFor} from '../scripts/catalog.mjs'
import {publicIndex} from '../scripts/public-index.mjs'

const pin=(name,digit)=>({github:'example/'+name,release:'v1',asset:name+'.tgz',sha256:digit.repeat(64)})
const source={version:1,packages:{coast:pin('coast','a'),valley:pin('valley','b')}}
const classic={id:'harbor',edition:'classic',title:'The Harbor',updated:'2026',
  engine:'classic-adventure-kit/engine',requires:[],entry:'private.bin'}
const thinking={...classic,edition:'thinking',engine:'ai-adventure-kit/engine',requires:['ai']}
const data={
  coast:{port:classic,boat:thinking,dock:{...classic,id:'dock'}},
  valley:{port:{...classic,id:'hill',web:'https://example.org/untrusted',private:'never copy'}}
}
const inspect=name=>data[name]

test('all listings appear in package and manifest order within each engine category',()=>{
  const result=publicIndex(source,inspect)
  assert.deepEqual(result.packages,{})
  assert.deepEqual(result.shelves.map(s=>s.id),['thinking','classic','original'])
  assert.deepEqual(result.shelves.map(s=>s.games.map(g=>g.id)),[['harbor'],['harbor','dock','hill'],[]])
  assert.deepEqual(result.shelves[1].games.map(g=>g.game),['port','dock','port'])
  assert.doesNotMatch(JSON.stringify(result),/private.bin|never copy|\.tgz|sha256|localPackage|"web"|"package"/)
  for(const engine of ['aw-early-adventures/microadv','aw-early-adventures/quest'])
    assert.equal(categoryFor(engine),'original')
  assert.throws(()=>categoryFor('unapproved/engine'),/Unknown engine/)
})

test('one original adventure package provides independent Cave and ScottFree engines',()=>{
  const name='original-adventure-collection'
  const release=pin(name,'c')
  const source={version:1,packages:{[name]:release}}
  const games={
    march:{id:'cave',title:'Cave',edition:'march',updated:'1977',engine:name+'/cave'},
    port:{id:'harbor',title:'The Harbor',edition:'shareware',updated:'1997',engine:name+'/scott-free'}
  }
  const result=publicIndex(source,()=>games,[release.sha256])
  assert.deepEqual(Object.keys(result.packages),[name])
  assert.deepEqual(result.shelves[2].games.map(g=>[g.package,g.game,g.engine,g.engineName]),[
    [name,'march',name+'/cave','Colossal Cave 8086'],
    [name,'port',name+'/scott-free','ScottFree']
  ])
  games.port.engine=name+'/unknown'
  assert.throws(()=>publicIndex(source,()=>games),/Unknown engine/)
})

test('a single package update supplies corrections, additions and removals',()=>{
  const catalog=structuredClone(source)
  catalog.packages.coast={...pin('coast','c'),release:'v2',asset:'games-v2.tgz'}
  const read=(name,record)=>record.release==='v2'
    ? {port:{...classic,title:'New Harbor'},pier:{...classic,id:'pier'}} : inspect(name)
  const index=publicIndex(catalog,read)
  assert.deepEqual(index.shelves[0].games,[])
  assert.deepEqual(index.shelves[1].games.map(g=>g.id),['harbor','pier','hill'])
  assert.equal(index.shelves[1].games[0].title,'New Harbor')
  assert.throws(()=>publicIndex(catalog,read,[source.packages.coast.sha256]),/digest/)
})

test('hosting applies to a single public edition, downloads to a single exact archive',()=>{
  const index=publicIndex(source,inspect,[source.packages.valley.sha256],['harbor/classic'])
  assert.deepEqual(index.packages,{valley:source.packages.valley})
  const [local,,other]=index.shelves[1].games
  assert.equal(local.game,other.game)
  assert.equal(local.package,undefined)
  assert.equal(local.web,'https://www.takealantern.com/games/harbor/classic')
  assert.equal(index.shelves[0].games[0].web,undefined)
  assert.equal(other.package,'valley')
  assert.equal(other.web,undefined)
  assert.throws(()=>publicIndex(source,inspect,[],['missing/classic']),/Unknown hosted/)
})

test('an invalid listing rejects the release instead of silently disappearing',()=>{
  for(const records of [{},[],{'../path':classic},{game:classic},{game:{...classic,id:'other',title:'\x1b'}},
    {game:{...classic,id:'other',engine:'unknown/engine'}},{game:{...thinking,id:'other',requires:[]}}]){
    assert.throws(()=>publicIndex(source,name=>name==='valley'?records:inspect(name)))
  }
})
