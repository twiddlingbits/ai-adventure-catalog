// Resolve release references once, outside the player and the game server.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {parseArgs} from 'node:util'
import {releases} from './catalog.mjs'
import {inspectArchive,publicIndex} from './public-index.mjs'

const read=path=>JSON.parse(readFileSync(path,'utf8'))
const save=(path,value)=>writeFileSync(path,JSON.stringify(value,null,2)+'\n',{flag:'wx'})

async function download(url,limit){
  const response=await fetch(url,{signal:AbortSignal.timeout(90000)})
  if(!response.ok)throw Error(url+' returned HTTP '+response.status)
  const chunks=[]
  let size=0
  for await(const chunk of response.body){
    size+=chunk.length
    if(size>limit)throw Error('Download exceeds size limit: '+url)
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

// A repository may publish several packages with different tag prefixes.
async function latest(name,github,get){
  const version=/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?\.tgz$/
  let selected
  for(let page=1;;page++){
    const rows=JSON.parse(await get('https://api.github.com/repos/'+github+
      '/releases?per_page=100&page='+page,16*1024**2))
    assert.ok(Array.isArray(rows),'Expected GitHub releases for '+github)
    for(const row of rows){
      if(row.draft!==false||row.prerelease!==false||!row.published_at)continue
      const matches=row.assets.filter(a=>a.name.startsWith(name+'-')&&version.test(a.name.slice(name.length+1)))
      if(!matches.length||selected&&row.published_at<=selected.published)continue
      selected={published:row.published_at,release:row.tag_name,matches}
    }
    if(rows.length<100)break
  }
  assert.ok(selected,'No published full release found for '+name+' in '+github)
  assert.equal(selected.matches.length,1,'Ambiguous release for '+name)
  const [asset]=selected.matches
  assert.ok(asset.state==='uploaded'&&/^sha256:[a-f0-9]{64}$/.test(asset.digest),
    'Expected a complete archive with a GitHub SHA-256 digest for '+name)
  return {github,release:selected.release,asset:asset.name,sha256:asset.digest.slice(7)}
}

export async function resolveCatalog(source,get=download){
  const packages={}
  for(const [name,record] of Object.entries(releases(source))){
    packages[name]=record.release==='latest'?await latest(name,record.github,get):record
  }
  const catalog={version:1,packages}
  releases(catalog,{resolved:true})
  return catalog
}

export function retainedApprovals(previous,packages,listings){
  const approved=[],hosted=[]
  // Keep website links only when the old index identifies the same publisher,
  // package, game and engine. A download also needs the exact same archive.
  const links=new Map(previous.shelves.flatMap(s=>s.games.filter(g=>g.web)
    .map(g=>[g.id+'/'+g.edition,g])))
  for(const [name,record] of Object.entries(packages)){
    const prior=previous.packages[name]
    if(prior?.github!==record.github)continue
    if(prior.sha256===record.sha256)approved.push(record.sha256)
    for(const [game,row] of Object.entries(listings.get(name))){
      const key=row.id+'/'+row.edition,link=links.get(key)
      if(link?.package===name&&link.engine===row.engine&&link.game===game)hosted.push(key)
    }
  }
  return {approved,hosted}
}

export async function refresh(source,folder,{get=download,approved=[],hosted=[],previous}={}){
  const catalog=await resolveCatalog(source,get)
  const archives=join(folder,'archives'),listings=new Map()
  mkdirSync(folder)
  mkdirSync(archives)
  for(const [name,record] of Object.entries(catalog.packages)){
    const {github,release,asset}=record
    const url='https://github.com/'+github+'/releases/download/'+release+'/'+asset
    writeFileSync(join(archives,asset),await get(url,100*1024**2),{flag:'wx'})
    listings.set(name,inspectArchive(archives,name,record))
  }
  const inspect=name=>listings.get(name)
  if(previous){
    assert.ok(!approved.length&&!hosted.length,'Use either previous or explicit approvals')
    const retained=retainedApprovals(previous,catalog.packages,listings)
    approved=retained.approved
    hosted=retained.hosted
  }
  const index=publicIndex(catalog,inspect,approved,hosted)
  save(join(folder,'resolved-catalog.json'),catalog)
  save(join(folder,'index.json'),index)
  return {catalog,index}
}

if(import.meta.main){
  const {positionals:[folder,...approved],values}=parseArgs({allowPositionals:true,
    options:{hosted:{type:'string',multiple:true},previous:{type:'string'}}})
  assert.ok(folder,'Usage: node scripts/refresh.mjs <new-output-folder> [approved-sha256 ...] [--hosted=id/edition ...] [--previous=index.json]')
  const source=read(new URL('../catalog.json',import.meta.url))
  const {catalog}=await refresh(source,folder,{approved,hosted:values.hosted,
    previous:values.previous?read(values.previous):undefined})
  for(const [name,r] of Object.entries(catalog.packages))console.log(name,r.release,r.sha256)
}
