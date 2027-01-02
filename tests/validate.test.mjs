import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkSubmission, readCatalog} from '../scripts/validate.mjs'

const json = readFileSync(new URL('../catalog.json',import.meta.url),'utf8')

const publisher = {github:'example/harbor-games',release:'v1',asset:'games.tgz',sha256:'b'.repeat(64)}

test('the directory contains only release references, with no separate list of games', () => {
  const data = JSON.parse(json)
  assert.deepEqual(readCatalog(json), data.packages)
  assert.deepEqual(readCatalog(JSON.stringify({version:1, packages:{example:publisher}})), {example:publisher})
})

test('reject old edition lists, empty packages, invalid releases and unsafe names', () => {
  for (const edit of [
    c => c.categories = [],
    c => c.shelves = [],
    c => c.editions = [],
    c => c.packages = {},
    c => c.packages = [publisher],
    c => c.packages['../folder'] = publisher,
    c => c.packages.example.asset = '../release.tgz',
    c => c.packages.example.github = 'https://example.org',
    c => c.packages.example.sha256 = 'bad',
    c => c.packages.example.token = 'test'
  ]) {
    const data = {version:1, packages:{example:{...publisher}}}
    edit(data)
    assert.throws(() => readCatalog(JSON.stringify(data)))
  }
  assert.throws(() => readCatalog(' '.repeat(65537)), /64 KiB/)
})

test('a submission can add or update a package but cannot remove packages or add files', t => {
  const root = mkdtempSync(join(tmpdir(), 'catalog-test-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  function repo(name, change, file) {
    const cwd = join(root, name)
    mkdirSync(cwd)
    const data = JSON.parse(json)
    change?.(data.packages)
    writeFileSync(join(cwd,'catalog.json'), JSON.stringify(data))
    mkdirSync(join(cwd,'scripts'))
    writeFileSync(join(cwd,'scripts/example.mjs'), file ?? 'throw Error("never run")')
    const git = (...args) => execFileSync('git',args,{cwd,stdio:'pipe'})
    git('init','-q')
    git('add','.')
    git('-c','user.name=Fixture','-c','user.email=test@example.invalid',
      'commit','--no-gpg-sign','-qm','test')
    return cwd
  }
  const base = repo('base')
  const add = repo('add', packages => packages['harbor-games'] = publisher)
  assert.deepEqual(checkSubmission(base,add)['harbor-games'], publisher)
  const first = Object.keys(JSON.parse(json).packages)[0]
  const update = repo('update', packages => {
    packages[first].release = 'v2'
    packages[first].asset = 'games-v2.tgz'
    packages[first].sha256 = 'c'.repeat(64)
  })
  assert.equal(checkSubmission(base,update)[first].release, 'v2')
  const remove = repo('remove', packages => delete packages[first])
  assert.throws(() => checkSubmission(base,remove), /removals/)
  const changed = repo('changed',null,'throw Error("untrusted")')
  assert.throws(() => checkSubmission(base,changed), /Change only catalog.json/)
})
