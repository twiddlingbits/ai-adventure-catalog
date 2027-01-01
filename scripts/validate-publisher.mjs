// Candidate validation is data-only. Do not import a publisher or execute its code.
import {lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import {isDeepStrictEqual} from 'node:util'

const slug=/^[a-z][a-z0-9-]{0,63}$/
const check=(ok,message)=>{if(!ok)throw Error(message)}
const text=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes)
const plain=value=>typeof value==='string' && value.trim() && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const directory=path=>{
  check(lstatSync(path).isDirectory(),'Expected directory without links: '+path)
  return readdirSync(path)
}
function file(path,limit){
  const stat=lstatSync(path)
  check(stat.isFile()&&stat.nlink===1&&stat.size>0&&stat.size<=limit,'Invalid file: '+path)
  return readFileSync(path)
}

function mediaHeader(bytes,filename){
  const ext=filename.split('.').at(-1)
  const valid=ext==='webp'?bytes.length>=30 && bytes.toString('ascii',0,4)==='RIFF' &&
    bytes.readUInt32LE(4)===bytes.length-8 && bytes.toString('ascii',8,12)==='WEBP' &&
    ['VP8 ','VP8L','VP8X'].includes(bytes.toString('ascii',12,16)) && bytes.readUInt32LE(16)<=bytes.length-20
    :ext==='webm'?bytes.length>4&&bytes.readUInt32BE(0)===0x1a45dfa3
    :ext==='mp3'&&bytes.length>4&&(bytes.toString('ascii',0,3)==='ID3'||(bytes.readUInt16BE(0)&0xffe0)===0xffe0)
  check(valid,'Invalid media header: '+filename)
}
function validUpdated(value) {
  if (typeof value !== 'string' || !/^(?!0000)\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(value)) return false
  const day = value + '0000-01-01'.slice(value.length)
  const date = new Date(day + 'T00:00:00Z')
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(day)
}
const fields=['id','edition','title','entry','engine','requires','description','difficulty','duration','updated'].sort()
function validateEdition(root,selector,relative,packed,budget){
  const segments=relative.replace(/^\.\//,'').split('/')
  check(segments.pop()==='listing.json'&&segments.length>0&&segments.every(s=>slug.test(s)),
    'Invalid listing path: '+relative)
  let dir=root
  for(const segment of segments){
    check(directory(dir).includes(segment),'Missing game folder: '+segment)
    dir=join(dir,segment)
  }
  const names=directory(dir),resources={}
  function read(name,limit=65536){
    const bytes=file(join(dir,name),limit)
    budget.used+=bytes.length
    check(budget.used<=128*1024*1024,'Package too large')
    resources[name]=digest(bytes)
    return bytes
  }
  check(names.includes('listing.json'),'Missing listing.json')
  const listing=JSON.parse(text(read('listing.json')))
  check(isDeepStrictEqual(Object.keys(listing).sort(),fields),'Expected ten listing fields including updated')
  check(validUpdated(listing.updated),'Invalid listing date: updated')
  const {id,title,edition,engine,entry,requires,difficulty,duration,description}=listing
  check([id,edition].every(s=>typeof s==='string'&&slug.test(s))&&[title,description,duration].every(plain)
    &&duration.length<=40&&['Easy','Moderate','Hard','Expert'].includes(difficulty),'Invalid public metadata')
  const thinking=engine==='ai-adventure-kit/engine'
  check(thinking||engine==='classic-adventure-kit/engine','Unexpected kit export')
  check(entry===(thinking?'module.aak.md':'adventure.cak.json')&&names.includes(entry),'Wrong or missing entry')
  check(isDeepStrictEqual(requires,thinking?['ai']:[]),'Inconsistent requirements')
  check(names.includes('cover.webp'),'Missing cover.webp')
  mediaHeader(read('cover.webp',4*1024*1024),'cover.webp')
  const source=text(read(entry,1_000_000))
  const allowed=new Set(['listing.json','cover.webp',entry,'LICENSE'])
  if(!packed)for(const name of ['tests','NOTES.md','ART-PROMPTS.md'])allowed.add(name)
  const media=new Set()
  if(thinking){
    // Only the existing kit's simple front matter is supported in this four-game cutover.
    const head=/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source)?.[1]
    const header=name=>{
      const hits=head?.split(/\r?\n/).filter(line=>line.startsWith(name+':'))??[]
      check(hits.length===1,'Expected one front matter '+name)
      const value=hits[0].slice(name.length+1).trim()
      return value.startsWith('"')?JSON.parse(value):value
    }
    check(header('id')===id&&header('title')===title,'Thinking identity mismatch')
    for(const kind of ['images','effects','narration','voices']){
      if(!names.includes(kind))continue
      allowed.add(kind)
      const files=directory(join(dir,kind)), manifest=kind+'.json'
      check(files.includes(manifest),'Missing manifest: '+kind)
      const doc=JSON.parse(text(read(kind+'/'+manifest)))
      check(Array.isArray(doc[kind]),'Invalid manifest: '+kind)
      const expected=new Set([manifest])
      if(kind!=='voices')for(const item of doc[kind]){
        const name=item.file
        const pattern=kind==='images'?/^[a-z0-9][a-z0-9-]{0,63}\.web[pm]$/:/^[a-z0-9][a-z0-9-]{0,63}\.mp3$/
        check(typeof name==='string'&&pattern.test(name)&&files.includes(name),'Missing or invalid companion: '+kind+'/'+name)
        if(expected.has(name))continue
        expected.add(name)
        mediaHeader(read(kind+'/'+name,4*1024*1024),name)
        media.add(name.split('.').at(-1))
      }
      check(files.every(f=>expected.has(f)),'Unreferenced companion in '+kind)
    }
  }else{
    const game=JSON.parse(source)
    check(game.id===id&&game.title===title,'Classic identity mismatch')
    if(!packed)for(const name of ['game.cak.ts','setting.ts'])allowed.add(name)
  }
  for(const name of names){
    check(allowed.has(name),'Unexpected or obsolete game file: '+name)
    if(name==='tests')directory(join(dir,name))
    else check(!lstatSync(join(dir,name)).isSymbolicLink(),'Links are not permitted')
  }
  return {selector,folder:segments.join('/'),listing,media:[...media].sort(),resources}
}

export function validatePublisher(path,{packed=false}={}){
  const root=resolve(path)
  check(realpathSync(root)===root,'Use a physical package root')
  const pkg=JSON.parse(text(file(join(root,'package.json'),65536)))
  const entries=pkg.uai?.listings
  check(entries&&typeof entries==='object'&&!Array.isArray(entries)&&Object.keys(entries).length,'No package listings')
  const seen=new Set(),budget={used:0}
  const result=Object.entries(entries).map(([selector,relative])=>{
    check(slug.test(selector)&&typeof relative==='string','Invalid package selector')
    if(packed)check(/^\.\/[a-z][a-z0-9-]*\/listing\.json$/.test(relative),'Expected a top-level game in this publisher package')
    try{
      const game=validateEdition(root,selector,relative,packed,budget)
      const key=game.listing.id+'/'+game.listing.edition
      check(!seen.has(key),'Duplicate edition: '+key)
      seen.add(key)
      return game
    }catch(error){throw Error(selector+' — '+error.message)}
  })
  if(packed){
    const allowed=new Set(['package.json','LICENSE','README.md',...result.map(r=>r.folder)])
    for(const f of directory(root)){
      check(allowed.has(f),'Unexpected top-level file: '+f)
      if(!result.some(r=>r.folder===f))check(lstatSync(join(root,f)).isFile(),'Unexpected root link')
    }
  }
  return result
}

export function comparePublisher(source,packed){
  const expected=validatePublisher(source)
  const actual=validatePublisher(packed,{packed:true})
  const order=(a,b)=>a.selector.localeCompare(b.selector)
  check(isDeepStrictEqual([...expected].sort(order),[...actual].sort(order)),'Packaged edition or launch files differ from source')
  return actual
}

if(import.meta.main){
  const [dir,mode]=process.argv.slice(2)
  if(!dir)throw Error('Use node scripts/validate-publisher.mjs <source> [packed-folder]')
  const games=mode&&mode!=='--packed'?comparePublisher(dir,mode):validatePublisher(dir,{packed:mode==='--packed'})
  for(const {selector,listing,resources} of games)
    console.log(selector,listing.id+'/'+listing.edition,listing.engine,Object.keys(resources).length+' launch files')
}
