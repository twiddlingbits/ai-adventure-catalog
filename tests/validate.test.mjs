import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { validate } from "../scripts/validate.mjs";

function candidate(t) {
  const root = mkdtempSync(join(tmpdir(), "catalog-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = "the-hollow-that-answers";
  const game = join(root, "classic", folder);
  cpSync(join("classic", folder), game, { recursive: true });
  mkdirSync(join(root, "thinking"));
  const select = (...classic) => writeFileSync(join(root, "catalog.json"), JSON.stringify({ classic, thinking: [] }));
  select(folder);
  return { root, folder, game, select };
}

function thinkingCandidate(t, story) {
  const {root, folder} = candidate(t);
  const path = join(root, "thinking", story);
  cpSync(join("thinking", story), path, {
    recursive: true,
    filter: file => !file.split(/[\\/]/).some(part => part.startsWith(".")),
  });
  writeFileSync(join(root, "catalog.json"), JSON.stringify({classic:[folder], thinking:[story]}));
  return {root, path};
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

test("an external checkout supplies game data only", async t => {
  const { root, game } = candidate(t);
  writeFileSync(join(root, "package.json"), "invalid");
  const result = await validate(root);
  assert.equal(result.classic, 1);
  for (const file of ["game.ts", "adventure.json", "run.mjs"]) {
    writeFileSync(join(game, file), "throw Error('executed')");
    await assert.rejects(validate(root), /Unexpected file/);
    rmSync(join(game, file));
  }
});

test("selection rejects unlisted, repeated, traversing and differently capitalized folders", async t => {
  const { root, folder, select } = candidate(t);
  for (const names of [[], [folder, folder], ["../outside"], [folder.toUpperCase()]]) {
    select(...names);
    await assert.rejects(validate(root), /folder/);
  }
});

test("links, private files and oversized data fail before the toolkit reads a story", async t => {
  const { root, game } = candidate(t);
  const secret = join(game, ".env");
  writeFileSync(secret, "dummy");
  await assert.rejects(validate(root), /Unexpected file/);
  rmSync(secret);
  const kit = join(game, "kit.json");
  truncateSync(kit, 65_537);
  await assert.rejects(validate(root), /65536 bytes/);
  rmSync(kit);
  symlinkSync(join(root, "thinking"), kit, "junction");
  await assert.rejects(validate(root), /without links/);
});

test("Classic accepts only the matching kit ID without paths, scripts or extra fields", async t => {
  const { root, game, folder } = candidate(t);
  const kit = join(game, "kit.json");
  rmSync(kit);
  await assert.rejects(validate(root), /Include kit.json/);
  for (const value of [null, {}, {id:"other"}, {id:"../kit"}, {id:folder, source:"./game.ts"}]) {
    writeFileSync(kit, JSON.stringify(value));
    await assert.rejects(validate(root), /matching folder ID/);
  }
});

test("Classic listings and optional covers are validated separately from the game", async t => {
  const { root, game } = candidate(t);
  const cover = join(game, "cover.webp");
  writeFileSync(cover, "not a picture");
  await assert.rejects(validate(root), /Invalid WebP/);
  rmSync(cover);
  await validate(root);
  const valid = {description:"Explore.", difficulty:"Easy", duration:"10 minutes"};
  for (const change of [{description:" "}, {difficulty:"Maybe"}, {duration:"a\nb"}, {duration:"x".repeat(41)}, {title:"Title"}]) {
    writeFileSync(join(game, "listing.json"), JSON.stringify({...valid, ...change}));
    await assert.rejects(validate(root), /description, difficulty and duration/);
  }
});

test("duplicate Thinking story IDs are rejected even in different folders", async t => {
  const folder = "the-hollow-that-answers";
  const { root, path } = thinkingCandidate(t, folder);
  cpSync(path, join(root, "thinking", "alias"), { recursive: true });
  writeFileSync(join(root, "catalog.json"), JSON.stringify({classic:[folder], thinking:[folder, "alias"]}));
  await assert.rejects(validate(root), /duplicate story ID .*the-hollow-that-answers and alias/);
});

test("Thinking accepts freeform GM notes, with identity in the module and a separate listing", async t => {
  const { root, folder } = candidate(t);
  const source = join("thinking", folder);
  const game = join(root, "thinking", folder);
  mkdirSync(join(game, "tests"), { recursive: true });
  for (const file of ["module.md", "listing.json"]) cpSync(join(source, file), join(game, file));
  writeFileSync(join(root, "catalog.json"), JSON.stringify({ classic: [folder], thinking: [folder] }));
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
