import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {publicIndex} from '../scripts/public-index.mjs'

const input=JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url)))
const inventory=(name)=>Object.fromEntries(input.shelves.flatMap(({id,games})=>games
  .filter(item=>item.package===name).map(({game})=>[game,{
    id:game,edition:id,title:'Test title',updated:'1983',entry:'private.bin',private:'never copy',
    engine:id==='thinking'?'ai-adventure-kit/engine':id==='classic'?'classic-adventure-kit/engine':
      name==='aw-youth-adventures'?'aw-youth-adventures/microadv':'colossal-cave-1977/engine',
    requires:id==='thinking'?['ai']:[]
  }])))

test('one catalog owns ordering and the default index is web only',()=>{
  const result=publicIndex(input,inventory)
  assert.deepEqual(result.packages,{})
  for(const [i,shelf] of input.shelves.entries()){
    assert.deepEqual(result.shelves[i].games.map(g=>g.game),shelf.games.map(g=>g.game))
    for(const item of result.shelves[i].games){
      assert.equal(item.web,'https://www.takealantern.com/games/'+item.id+'/'+item.edition)
      assert.equal(item.package,undefined)
    }
  }
  assert.doesNotMatch(JSON.stringify(result),/private.bin|never copy|\.tgz|sha256|localPackage/)
})

test('download approval binds an exact package digest and never another shelf',()=>{
  const name='aw-youth-adventures'
  const result=publicIndex(input,inventory,[input.packages[name].sha256])
  assert.deepEqual(Object.keys(result.packages),[name])
  assert.deepEqual(result.packages[name],input.packages[name])
  assert.ok(result.shelves[2].games.some(g=>g.package===name))
  assert.ok(result.shelves.slice(0,2).every(s=>s.games.every(g=>!g.package)))
  assert.throws(()=>publicIndex(input,inventory,['f'.repeat(64)]),/digest/)
})

test('reject missing selectors, ambiguous keys and terminal control characters',()=>{
  assert.throws(()=>publicIndex(input,()=>({})),/selector/)
  for(const change of [{id:'duplicate'},{title:'escape\x1b'},{engine:'unapproved/engine'}]){
    assert.throws(()=>publicIndex(input,name=>{
      const rows=inventory(name)
      for(const row of Object.values(rows))Object.assign(row,change)
      return rows
    }))
  }
})
