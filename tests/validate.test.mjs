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
  assert.ok(result.cases > 0);
  writeFileSync(join(game, "tests", "run.mjs"), "throw Error('executed')");
  await assert.rejects(validate(root), /Unexpected test file/);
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
  const tests = join(game, "tests");
  rmSync(tests, { recursive: true });
  symlinkSync(join(root, "thinking"), tests, "junction");
  await assert.rejects(validate(root), /without links/);
  truncateSync(join(game, "adventure.json"), 4_000_001);
  await assert.rejects(validate(root), /4000000 bytes/);
});

test("every Classic game requires a nonempty offline case", async t => {
  const { root, game } = candidate(t);
  const tests = join(game, "tests");
  rmSync(tests, { recursive: true });
  mkdirSync(tests);
  writeFileSync(join(tests, "commands.json"), '["look"]');
  await assert.rejects(validate(root), /nonempty Classic/);
  writeFileSync(join(tests, "bad.case.json"), '{"version":1,"turns":[]}');
  await assert.rejects(validate(root), /Missing turns/);
  writeFileSync(join(tests, "bad.case.json"), '{"version":1,"turns":[{"text":"take the lamp"}]}');
  await assert.rejects(validate(root), /bad.case.json/);
});

test("duplicate story IDs are rejected even in different folders", async t => {
  const { root, game, folder, select } = candidate(t);
  cpSync(game, join(root, "classic", "alias"), { recursive: true });
  select(folder, "alias");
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
