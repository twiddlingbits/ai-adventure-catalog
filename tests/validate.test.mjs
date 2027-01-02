import {test} from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkSubmission, readCatalog} from '../scripts/validate.mjs'

const json = readFileSync(new URL('../catalog.json',import.meta.url),'utf8')

test('the public directory is sufficient without installed kits or game files', () => {
  const shelves = readCatalog(json)
  assert.deepEqual(Object.keys(shelves), ['thinking','classic','original'])
  for (const shelf of Object.values(shelves)) assert.ok(shelf.length)
})

test('reject invalid pins, unlisted packages, repeated selectors and unsafe names', () => {
  for (const edit of [
    c => c.shelves.pop(),
    c => c.shelves[0].games.push(c.shelves[0].games[0]),
    c => c.shelves[1].games[0].package = 'missing',
    c => c.shelves[0].games[0].game = '../folder',
    c => c.shelves[0].games[0].entry = 'code.js',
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
    change?.(data.shelves[0].games)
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
  const add = repo('add', games => games.push({package:'lantern-games',game:'sample-thinking'}))
  assert.ok(checkSubmission(base,add).thinking.includes('sample-thinking'))
  const remove = repo('remove', games => games.pop())
  assert.throws(() => checkSubmission(base,remove), /removals/)
  const changed = repo('changed',null,'throw Error("untrusted")')
  assert.throws(() => checkSubmission(base,changed), /Change only catalog.json/)
})
