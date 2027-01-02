import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { validate } from "../scripts/validate.mjs";

function candidate(t) {
  const root = mkdtempSync(join(tmpdir(), "catalog-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = "the-hollow-that-answers-classic";
  const game = join(root, folder);
  cpSync(folder, game, { recursive: true });
  const select = (...classic) => writeFileSync(join(root, "catalog.json"), menu({ classic, thinking: [] }));
  select(folder);
  return { root, folder, game, select };
}

function thinkingCandidate(t, story) {
  const {root, folder} = candidate(t);
  const name = story + "-thinking";
  const path = join(root, name);
  cpSync(name, path, {
    recursive: true,
    filter: file => !file.split(/[\\/]/).some(part => part.startsWith(".")),
  });
  writeFileSync(join(root, "catalog.json"), menu({classic:[folder], thinking:[name]}));
  return {root, path, folder, name};
}

test("Thinking accepts referenced WebM illustrations and keeps covers still", async t => {
  const {root, path} = thinkingCandidate(t, "the-dragons-small-lair");
  await validate(root);
  const clip = join(path, "images", "lair.webm");
  cpSync(clip, join(path, "cover.webm"));
  await assert.rejects(validate(root), /Unexpected file or folder cover.webm/);
  rmSync(join(path, "cover.webm"));
  cpSync(clip, join(path, "images", "unlisted.webm"));
  await assert.rejects(validate(root), /Unused picture|unlisted/i);
});

test("only listed Thinking audio belongs in the submission", async t => {
  const {root, path} = thinkingCandidate(t, "telling-the-bees");
  await validate(root);
  writeFileSync(join(path,"effects","unlisted.mp3"),"ID3:noise");
  await assert.rejects(validate(root),/Unused audio|unlisted/i);
  writeFileSync(join(path,"effects","script.js"),"throw Error()");
  await assert.rejects(validate(root),/Unexpected audio file/);
});

test("a Classic submission supplies source but validation never executes it", async t => {
  const { root, game } = candidate(t);
  writeFileSync(join(root, "package.json"), "invalid");
  writeFileSync(join(game, "game.ts"), "throw Error('executed game')");
  writeFileSync(join(game, "helper.ts"), "throw Error('executed helper')");
  const result = await validate(root);
  assert.equal(result.classic, 1);
  for (const file of ["package.json", "run.mjs", "kit.json", "helper.test.ts", "nul.ts", "game.js"]) {
    writeFileSync(join(game, file), "throw Error('executed')");
    await assert.rejects(validate(root), /Unexpected file/);
    rmSync(join(game, file));
  }
});

test("Classic allows either edition or both and rejects references without a playable file", async t => {
  const { root, game } = candidate(t);
  rmSync(join(game, "adventure.json"));
  await validate(root);
  rmSync(join(game, "game.ts"));
  await assert.rejects(validate(root, {submission:true}), /game.ts or adventure.json/);
  writeFileSync(join(game, "adventure.json"), JSON.stringify({id:"wrong"}));
  await assert.rejects(validate(root), /ID must match/);
  cpSync(join("the-hollow-that-answers-classic", "adventure.json"), join(game, "adventure.json"));
  await assert.rejects(validate(root), /Unexpected file or folder setting.ts/);
  rmSync(join(game, "setting.ts"));
  await validate(root);
});

test("a maintainer can add a missing walkthrough before merging a Classic submission", async t => {
  const { root, game } = candidate(t);
  const tests = join(game, "tests");
  rmSync(tests, {recursive:true});
  await validate(root, {submission:true});
  await assert.rejects(validate(root), /Include a walkthrough/);
  mkdirSync(tests);
  writeFileSync(join(tests, "check.ts"), "throw Error('executed test')");
  await assert.rejects(validate(root, {submission:true}), /Unexpected test file/);
  rmSync(join(tests, "check.ts"));
  writeFileSync(join(tests, "check.json"), '{"steps":[]}');
  await assert.rejects(validate(root, {submission:true}), /Missing walkthrough steps/);
});

test("selection rejects unlisted, repeated, traversing and differently capitalized folders", async t => {
  const { root, folder, select } = candidate(t);
  for (const names of [[], [folder, folder], ["../outside"], [folder.toUpperCase()]]) {
    select(...names);
    await assert.rejects(validate(root), /folder/);
  }
});

test("the two editions can share a base name but must use their own suffix and list", async t => {
  const {root, folder, name} = thinkingCandidate(t, "the-hollow-that-answers");
  assert.deepEqual(await validate(root), {classic:1, thinking:1, original:0 });
  for (const classic of [name, "the-hollow-that-answers", "classic/the-hollow-that-answers"]) {
    writeFileSync(join(root, "catalog.json"), menu({classic:[classic], thinking:[folder]}));
    await assert.rejects(validate(root), /folder/);
  }
  mkdirSync(join(root, "thinking"));
  await assert.rejects(validate(root), /top-level/);
});

test("links, private files and oversized data fail before the toolkit reads a story", async t => {
  const { root, game } = candidate(t);
  const secret = join(game, ".env");
  writeFileSync(secret, "dummy");
  await assert.rejects(validate(root), /Unexpected file/);
  rmSync(secret);
  const listing = join(game, "listing.json");
  truncateSync(listing, 65_537);
  await assert.rejects(validate(root), /65536 bytes/);
  rmSync(listing);
  symlinkSync(root, listing, "junction");
  await assert.rejects(validate(root), /without links/);
});

test("a submission can await menu placement but every file is still checked", async t => {
  const { root, game, select } = candidate(t);
  select();
  await assert.rejects(validate(root), /folder/);
  assert.deepEqual(await validate(root, { submission:true }), { classic:1, thinking:0, original:0 });
  rmSync(join(game, "cover.webp"));
  await assert.rejects(validate(root, { submission:true }), /Include cover.webp/);
});

test("Thinking requires a cover but accepts a submission without test scenarios", async t => {
  const { root, path, folder } = thinkingCandidate(t, "the-hollow-that-answers");
  rmSync(join(path,"tests"), {recursive:true});
  await validate(root);
  writeFileSync(join(root, "catalog.json"), menu({classic:[folder], thinking:[]}));
  await validate(root, { submission:true });
  rmSync(join(path, "cover.webp"));
  await assert.rejects(validate(root, { submission:true }), /Include cover.webp/);
});

test("Classic listings and covers are both required", async t => {
  const { root, game } = candidate(t);
  const cover = join(game, "cover.webp");
  writeFileSync(cover, "not a picture");
  await assert.rejects(validate(root), /Invalid WebP/);
  rmSync(cover);
  await assert.rejects(validate(root), /Include cover.webp/);
  cpSync(join("the-hollow-that-answers-classic", "cover.webp"), cover);
  await validate(root);
  const valid = {description:"Explore.", difficulty:"Easy", duration:"10 minutes"};
  for (const change of [{description:" "}, {difficulty:"Maybe"}, {duration:"a\nb"}, {duration:"x".repeat(41)}, {title:"Title"}]) {
    writeFileSync(join(game, "listing.json"), JSON.stringify({...valid, ...change}));
    await assert.rejects(validate(root), /description, difficulty and duration/);
  }
});

test("duplicate Thinking story IDs are rejected even in different folders", async t => {
  const { root, path, folder, name } = thinkingCandidate(t, "the-hollow-that-answers");
  cpSync(path, join(root, "alias-thinking"), { recursive: true });
  writeFileSync(join(root, "catalog.json"), menu({classic:[folder], thinking:[name, "alias-thinking"]}));
  await assert.rejects(validate(root), /duplicate story ID .*the-hollow-that-answers-thinking and alias-thinking/);
});

test("Thinking accepts freeform GM notes, with identity in the module and a separate listing", async t => {
  const { root, folder } = candidate(t);
  const source = "the-hollow-that-answers-thinking";
  const game = join(root, source);
  mkdirSync(join(game, "tests"), { recursive: true });
  for (const file of ["module.md", "listing.json", "cover.webp"]) cpSync(join(source, file), join(game, file));
  writeFileSync(join(root, "catalog.json"), menu({ classic: [folder], thinking: [source] }));
  writeFileSync(join(game, "tests", "rehearsal.md"), "  ");
  await assert.rejects(validate(root), /nonempty UTF-8/);
  writeFileSync(join(game, "tests", "rehearsal.md"), "Check that the lamp loses oil after a step.");
  assert.equal((await validate(root)).thinking, 1);
  writeFileSync(join(game, "module.md"), "Open beside the cave. Keep the way out a secret.");
  await assert.rejects(validate(root), /front matter/);
  writeFileSync(join(game, "module.md"), '---\nid: draft\ntitle: "Cave"\n---\nOpen beside the cave.');
  assert.equal((await validate(root)).thinking, 1);
  writeFileSync(join(game, "listing.json"), JSON.stringify({id:"draft",description:"A dark cave."}));
  await assert.rejects(validate(root), /description, difficulty and duration/);
});

test("Classic needs a listing for Lantern",async t=>{
  const {root,game}=candidate(t);
  rmSync(join(game,"listing.json"));
  await assert.rejects(validate(root),/Include listing.json/);
});

function menu({thinking,classic}){
  const reference={github:'example/games',release:'v1',asset:'games.tgz',sha256:'a'.repeat(64)}
  const packages=thinking.length+classic.length?{'lantern-games':reference}:{}
  const shelves=Object.entries({thinking,classic,original:[]}).map(([id,list])=>({
    id,games:list.map(game=>({package:'lantern-games',game}))
  }))
  return JSON.stringify({version:1,packages,shelves})
}

test('catalog pins are data, all three classes are required and selectors are unique',async t=>{
  const {root,folder}=candidate(t)
  const config=JSON.parse(menu({classic:[folder],thinking:[]}))
  const write=()=>writeFileSync(join(root,'catalog.json'),JSON.stringify(config))
  const original=config.shelves.pop()
  write()
  await assert.rejects(validate(root))
  config.shelves.push(original)
  original.games.push(config.shelves[1].games[0])
  write()
  await assert.rejects(validate(root),/Repeated/)
  original.games[0]={package:'missing',game:'story'}
  write()
  await assert.rejects(validate(root),/Unknown package/)
  original.games.length=0
  config.packages['lantern-games'].sha256='invalid'
  write()
  await assert.rejects(validate(root))
})
