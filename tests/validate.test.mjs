import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkSubmission, readCatalog} from '../scripts/validate.mjs'

const json = readFileSync(new URL('../catalog.json',import.meta.url),'utf8')

test('the public directory is sufficient without installed kits or game files', () => {
  const categories = readCatalog(json)
  assert.deepEqual(Object.keys(categories), ['thinking','classic','original'])
  for (const category of Object.values(categories)) assert.ok(category.length)
})

test('reject invalid pins, unlisted packages, repeated selectors and unsafe names', () => {
  for (const edit of [
    c => { c.shelves = c.categories; delete c.categories },
    c => { const group = c.categories[0]; group.games = group.editions; delete group.editions },
    c => { const item = c.categories[0].editions[0]; item.game = item.gameKey; delete item.gameKey },
    c => c.categories.pop(),
    c => c.categories[0].editions.push(c.categories[0].editions[0]),
    c => c.categories[1].editions[0].package = 'missing',
    c => c.categories[0].editions[0].gameKey = '../folder',
    c => c.categories[0].editions[0].entry = 'code.js',
    c => c.packages.extra = c.packages['lantern-games'],
    c => c.packages['lantern-games'].asset = '../release.tgz',
    c => c.packages['lantern-games'].github = 'https://example.org',
    c => c.packages['lantern-games'].sha256 = 'bad',
    c => c.packages['lantern-games'].token = 'test'
  ]) {
    const data = JSON.parse(json)
    edit(data)
    assert.throws(() => readCatalog(JSON.stringify(data)))
  }
  assert.throws(() => readCatalog(' '.repeat(65537)), /64 KiB/)
})

test('a submission may add a selector but cannot remove entries or add files', t => {
  const root = mkdtempSync(join(tmpdir(), 'catalog-test-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  function repo(name, change, file) {
    const cwd = join(root, name)
    mkdirSync(cwd)
    const data = JSON.parse(json)
    change?.(data.categories[0].editions, data)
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
  const add = repo('add', games => games.push({package:'lantern-games',gameKey:'sample-thinking'}))
  assert.ok(checkSubmission(base,add).thinking.includes('lantern-games/sample-thinking'))
  const author = (data) => {
    data.packages['harbor-games'] = {github:'example/harbor-games',release:'v1',
      asset:'harbor-games-1.0.0.tgz',sha256:'b'.repeat(64)}
  }
  const independent = repo('independent', (editions, data) => {
    author(data)
    editions.push({...editions[0], package:'harbor-games'})
  })
  const keys = checkSubmission(base, independent).thinking
  assert.ok(keys.includes('harbor-games/' + keys[0].split('/')[1]))
  const redirected = repo('redirected', (editions, data) => {
    author(data)
    editions[0].package = 'harbor-games'
  })
  assert.throws(() => checkSubmission(base,redirected), /removals/)
  const remove = repo('remove', editions => editions.pop())
  assert.throws(() => checkSubmission(base,remove), /removals/)
  const changed = repo('changed',null,'throw Error("untrusted")')
  assert.throws(() => checkSubmission(base,changed), /Change only catalog.json/)
})
