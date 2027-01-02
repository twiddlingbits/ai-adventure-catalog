import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {publicIndex} from '../scripts/public-index.mjs'

const input=JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url)))
const inventory=(name)=>Object.fromEntries(input.categories.flatMap(({id,editions})=>editions
  .filter(item=>item.package===name).map(({gameKey})=>[gameKey,{
    id:gameKey,edition:id,title:'Test title',updated:'1983',entry:'private.bin',private:'never copy',
    engine:id==='thinking'?'ai-adventure-kit/engine':id==='classic'?'classic-adventure-kit/engine':
      name==='aw-early-adventures'?'aw-early-adventures/microadv':'colossal-cave-1977/engine',
    requires:id==='thinking'?['ai']:[]
  }])))

test('the index preserves order without implying download or hosting approval',()=>{
  const result=publicIndex(input,inventory)
  assert.deepEqual(result.packages,{})
  for(const [i,category] of input.categories.entries()){
    assert.deepEqual(result.shelves[i].games.map(g=>g.game),category.editions.map(g=>g.gameKey))
    for(const item of result.shelves[i].games){
      assert.ok(!Object.hasOwn(item,'web'))
      assert.equal(item.package,undefined)
    }
  }
  assert.doesNotMatch(JSON.stringify(result),/private.bin|never copy|\.tgz|sha256|localPackage/)
})

test('download approval binds an exact package digest and never another package',()=>{
  const name='aw-early-adventures'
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

test('independent publishers can list both formats and reuse another package’s game key',()=>{
  const catalog=structuredClone(input)
  const name='harbor-games'
  const record={github:'example/harbor-games',release:'v1',asset:'games.tgz',sha256:'b'.repeat(64)}
  catalog.packages[name]=record
  const [thinking,classic]=catalog.categories
  const shared=classic.editions[0].gameKey
  classic.editions.push({package:name,gameKey:shared})
  thinking.editions.push({package:name,gameKey:'harbor'})
  const game={id:'harbor',title:'Harbor',updated:'2026',web:'https://example.org/unreviewed'}
  const rows={
    [shared]:{...game,edition:'classic',engine:'classic-adventure-kit/engine',requires:[]},
    harbor:{...game,edition:'thinking',engine:'ai-adventure-kit/engine',requires:['ai']}
  }
  const inspect=key=>key===name?rows:inventory(key)
  const index=publicIndex(catalog,inspect,[record.sha256],['harbor/classic'])
  const [local,other]=index.shelves[1].games
  assert.equal(local.game,other.game)
  assert.equal(local.package,undefined)
  assert.equal(local.web,undefined)
  assert.equal(other.package,name)
  assert.equal(other.web,'https://www.takealantern.com/games/harbor/classic')
  assert.equal(index.shelves[0].games.at(-1).package,name)
  assert.equal(index.shelves[0].games.at(-1).web,undefined)
  const webOnly=publicIndex(catalog,inspect,[],['harbor/thinking']).shelves[0].games.at(-1)
  assert.ok(webOnly.web)
  assert.equal(webOnly.package,undefined)
  assert.throws(()=>publicIndex(catalog,inspect,[],['missing/classic']),/Unknown hosted/)
  rows[shared].id=local.id
  assert.throws(()=>publicIndex(catalog,inspect),/Duplicate playable edition/)
})
