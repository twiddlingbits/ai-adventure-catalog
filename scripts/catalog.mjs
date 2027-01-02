import assert from 'node:assert/strict'

const slug=/^[a-z0-9][a-z0-9-]{0,80}$/
const fields=(entry,keys)=>assert.deepEqual(Object.keys(entry).sort(),keys.split(' ').sort())

// Inspect only data. Package acquisition and executable approval belong to the host.
export function selections(catalog){
  fields(catalog,'version packages shelves')
  assert.equal(catalog.version,1)
  const {packages,shelves}=catalog
  assert.deepEqual(shelves.map(s=>s.id),['thinking','classic','original'])
  for(const [name,record] of Object.entries(packages)){
    assert.match(name,slug)
    fields(record,'github release asset sha256')
    assert.match(record.github,/^[a-z0-9-]+\/[a-z0-9-]+$/)
    assert.match(record.release,/^[A-Za-z0-9][A-Za-z0-9_.+-]{0,100}$/)
    assert.match(record.asset,/^[A-Za-z0-9][A-Za-z0-9_.+-]*\.tgz$/)
    assert.match(record.sha256,/^[a-f0-9]{64}$/)
  }
  const seen=new Set(), used=new Set(), result={}
  for(const shelf of shelves){
    fields(shelf,'id games')
    assert.ok(Array.isArray(shelf.games)&&shelf.games.length<=128)
    result[shelf.id]=shelf.games.map(item=>{
      fields(item,'package game')
      assert.ok(Object.hasOwn(packages,item.package),'Unknown package')
      assert.match(item.game,slug,'Invalid game folder or selector')
      const key=item.package+'/'+item.game
      assert.ok(!seen.has(key),'Repeated game folder or selector')
      seen.add(key)
      used.add(item.package)
      if(shelf.id==='original')return key
      assert.equal(item.package,'lantern-games','Expected a lantern-games package selector')
      return item.game
    })
  }
  assert.equal(used.size,Object.keys(packages).length,'Unused package in catalog')
  return result
}
