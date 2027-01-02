import assert from 'node:assert/strict'

const engines = {
  'ai-adventure-kit/engine': ['thinking', 'AI Adventure Kit'],
  'classic-adventure-kit/engine': ['classic', 'Classic Adventure Kit'],
  'aw-early-adventures/microadv': ['original', 'Micro Adventure'],
  'aw-early-adventures/quest': ['original', 'Quest for Fire'],
  'original-adventure-collection/cave': ['original', 'Colossal Cave 8086'],
  'original-adventure-collection/scott-free': ['original', 'ScottFree']
}

// Group listings without loading publisher code. Each host decides what it can run.
export function categoryFor(engine) {
  assert.ok(typeof engine === 'string' && Object.hasOwn(engines, engine), 'Unknown engine')
  return engines[engine][0]
}

export function engineName(engine) {
  return engines[engine][1]
}

const fields = (entry, keys) => assert.deepEqual(Object.keys(entry).sort(), keys.split(' ').sort())

export function releases(catalog, {resolved=false}={}) {
  fields(catalog, 'version packages')
  assert.equal(catalog.version, 1)
  const {packages} = catalog
  assert.ok(packages && typeof packages === 'object' && !Array.isArray(packages) &&
    Object.keys(packages).length, 'Expected a nonempty package directory')
  for (const [name, record] of Object.entries(packages)) {
    assert.match(name, /^[a-z0-9][a-z0-9-]{0,80}$/)
    assert.match(record.github, /^[a-z0-9-]+\/[a-z0-9-]+$/)
    if (record.release === 'latest') {
      assert.ok(!resolved, 'Resolve latest before indexing')
      fields(record, 'github release')
      continue
    }
    fields(record, 'github release asset sha256')
    assert.match(record.release, /^[A-Za-z0-9][A-Za-z0-9_.+-]{0,100}$/)
    assert.match(record.asset, /^[A-Za-z0-9][A-Za-z0-9_.+-]{0,174}\.tgz$/)
    assert.match(record.sha256, /^[a-f0-9]{64}$/)
  }
  return packages
}
