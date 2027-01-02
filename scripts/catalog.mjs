import assert from 'node:assert/strict'

const slug=/^[a-z0-9][a-z0-9-]{0,80}$/
const fields=(entry,keys)=>assert.deepEqual(Object.keys(entry).sort(),keys.split(' ').sort())

// Inspect only data. Package acquisition and executable approval belong to the host.
export function selections(catalog){
  fields(catalog,'version packages categories')
  assert.equal(catalog.version,1)
  const {packages,categories}=catalog
  assert.deepEqual(categories.map(s=>s.id),['thinking','classic','original'])
  for(const [name,record] of Object.entries(packages)){
    assert.match(name,slug)
    fields(record,'github release asset sha256')
    assert.match(record.github,/^[a-z0-9-]+\/[a-z0-9-]+$/)
    assert.match(record.release,/^[A-Za-z0-9][A-Za-z0-9_.+-]{0,100}$/)
    assert.match(record.asset,/^[A-Za-z0-9][A-Za-z0-9_.+-]*\.tgz$/)
    assert.match(record.sha256,/^[a-f0-9]{64}$/)
  }
  const seen=new Set(), used=new Set(), result={}
  for(const category of categories){
    fields(category,'id editions')
    assert.ok(Array.isArray(category.editions)&&category.editions.length<=128)
    result[category.id]=category.editions.map(item=>{
      fields(item,'package gameKey')
      assert.ok(typeof item.package==='string'&&Object.hasOwn(packages,item.package),'Unknown package')
      assert.match(item.gameKey,slug,'Invalid game key')
      const key=item.package+'/'+item.gameKey
      assert.ok(!seen.has(key),'Repeated game in the same package')
      seen.add(key)
      used.add(item.package)
      return key
    })
  }
  assert.equal(used.size,Object.keys(packages).length,'Unused package in catalog')
  return result
}
