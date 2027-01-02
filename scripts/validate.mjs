// A submission can update directory entries only. Never import a candidate's code.
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {selections} from './catalog.mjs'

const base = resolve(import.meta.dirname, '..')

export function readCatalog(text) {
  if (Buffer.byteLength(text) > 65536) throw Error('Catalog exceeds 64 KiB')
  return selections(JSON.parse(text))
}

function checkout(path) {
  const git = (...args) => execFileSync('git', ['-C', path, ...args], {encoding:'utf8'})
  const entries = git('ls-tree', '-z', 'HEAD').split('\0').filter(Boolean)
  const index = entries.findIndex(entry => /^100644 blob [0-9a-f]+\tcatalog\.json$/.test(entry))
  if (index < 0) throw Error('Expected a regular catalog.json')
  entries.splice(index, 1)
  return {entries, categories:readCatalog(git('show', 'HEAD:catalog.json'))}
}

export function checkSubmission(original, candidate) {
  const before = checkout(original)
  const after = checkout(candidate)
  // Each directory entry includes the hash of its complete subtree.
  if (before.entries.join('\0') !== after.entries.join('\0'))
    throw Error('Change only catalog.json. Send game files to the publisher.')
  for (const [category, keys] of Object.entries(before.categories))
    if (keys.some(key => !after.categories[category].includes(key)))
      throw Error('Review removals separately from submissions.')
  return after.categories
}

if (import.meta.main) {
  const categories = process.argv[2] ? checkSubmission(base, resolve(process.argv[2]))
    : readCatalog(readFileSync(resolve(base,'catalog.json'), 'utf8'))
  console.log(Object.entries(categories).map(([id, games]) => id + ' ' + games.length).join(', '))
}
