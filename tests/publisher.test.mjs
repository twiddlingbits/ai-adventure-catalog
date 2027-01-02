import {test} from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdirSync,writeFileSync,readFileSync,rmSync,mkdtempSync,renameSync} from 'node:fs'
import {validatePublisher,comparePublisher} from '../scripts/validate-publisher.mjs'
// Minimal RIFF headers exercise the validator without shipping game artwork.
function webp(marker=0){
  const bytes=Buffer.alloc(30)
  bytes.write('RIFF')
  bytes.writeUInt32LE(bytes.length-8,4)
  bytes.write('WEBPVP8X',8)
  bytes.writeUInt32LE(10,16)
  bytes[24]=marker
  return bytes
}
const listing={id:'example',edition:'thinking',engine:'ai-adventure-kit/engine',entry:'module.aak.md',
  requires:['ai'],title:'Example',updated:'1983',description:'A short story.',difficulty:'Easy',duration:'15 min'}
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'publisher-check-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const game=join(dir,'story')
  mkdirSync(join(game,'images'),{recursive:true})
  const put=(name,value)=>writeFileSync(join(game,name),typeof value==='string'||Buffer.isBuffer(value)?value:JSON.stringify(value))
  const cover=webp()
  put('../package.json',{uai:{listings:{selector:'./story/listing.json'}}})
  put('listing.json',listing)
  put('cover.webp',cover)
  put('module.aak.md','---\nid: example\ntitle: "Example"\n---\n# Example\n')
  put('images/images.json',{images:[{file:'room.webp'}]})
  put('images/room.webp',cover)
  return {dir,game,put}
}
test('selector and folder are independent from the public game ID',t=>{
  const {dir,put}=fixture(t)
  assert.equal(validatePublisher(dir)[0].listing.id,'example')
  put('../package.json',{uai:{listings:{alpha:'./story/listing.json',other:'./story/listing.json'}}})
  assert.throws(()=>validatePublisher(dir),/Duplicate edition/)
  put('../package.json',{uai:{listings:{alpha:'../story/listing.json'}}})
  assert.throws(()=>validatePublisher(dir),/Invalid listing path/)
})
test('missing cover, invalid cover and absent referenced media fail before launch',t=>{
  const {dir,game,put}=fixture(t)
  rmSync(join(game,'images/room.webp'))
  assert.throws(()=>validatePublisher(dir),/companion/)
  put('cover.webp','bad')
  assert.throws(()=>validatePublisher(dir),/media header/)
  rmSync(join(game,'cover.webp'))
  assert.throws(()=>validatePublisher(dir),/cover/)
})
test('no legacy filename, invented requirement, ID drift or private field',t=>{
  const {dir,put}=fixture(t)
  for(const patch of [{entry:'module.md'},{requires:[]},{id:'wrong'},{title:'Unrelated'},{secret:'private'}]){
    put('listing.json',{...listing,...patch})
    assert.throws(()=>validatePublisher(dir))
  }
  put('listing.json',listing)
  put('module.md','stale')
  assert.throws(()=>validatePublisher(dir),/obsolete/)
})
test('Classic data identity is checked and authoring code is never executed or shipped',t=>{
  const {dir,put,game}=fixture(t)
  rmSync(join(game,'module.aak.md'))
  rmSync(join(game,'images'),{recursive:true})
  put('listing.json',{...listing,entry:'adventure.cak.json',edition:'classic',engine:'classic-adventure-kit/engine',requires:[]})
  put('adventure.cak.json',{id:'old',title:'Example'})
  assert.throws(()=>validatePublisher(dir),/identity/)
  put('adventure.cak.json',{id:'example',title:'Example'})
  put('game.cak.ts',"throw Error('must not run')")
  assert.equal(validatePublisher(dir).length,1)
  assert.throws(()=>validatePublisher(dir,{packed:true}),/game.cak.ts/)
  renameSync(join(game,'game.cak.ts'),join(game,'game.ts'))
  assert.throws(()=>validatePublisher(dir),/game.ts/)
  rmSync(join(game,'game.ts'))
  put('adventure.json',{})
  assert.throws(()=>validatePublisher(dir),/adventure.json/)
})
test('the complete source resource set must survive packaging',t=>{
  const src=fixture(t),pack=fixture(t)
  assert.equal(comparePublisher(src.dir,pack.dir).length,1)
  rmSync(join(pack.game,'images'),{recursive:true})
  assert.throws(()=>comparePublisher(src.dir,pack.dir),/differ/)
})

test('extra root code and replaced media cannot pass an unchanged review',t=>{
  const src=fixture(t),pack=fixture(t)
  const other=webp(1)
  pack.put('images/room.webp',other)
  assert.throws(()=>comparePublisher(src.dir,pack.dir),/differ/)
  pack.put('images/room.webp',readFileSync(join(src.game,'cover.webp')))
  pack.put('../secret.ts','unexpected')
  assert.throws(()=>comparePublisher(src.dir,pack.dir),/Unexpected top-level/)
})

test('public listings require a real source date and retain its precision',t=>{
  const {dir,put}=fixture(t)
  for(const updated of ['0001','1983-08','2000-02-29','9999-12-31']){
    put('listing.json',{...listing,updated})
    assert.equal(validatePublisher(dir)[0].listing.updated,updated)
  }
  for(const updated of [undefined,1983,null,'0000','1983-00','1983-13','1983-8','1900-02-29','1983-04-31','2024-01-01T00:00Z']){
    put('listing.json',{...listing,updated})
    assert.throws(()=>validatePublisher(dir),/updated/)
  }
})
