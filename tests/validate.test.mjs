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
  await assert.rejects(validate(root), /duplicate story ID/);
});

test("Thinking accepts freeform GM notes and requires a listing title and scenario data", async t => {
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
  assert.equal((await validate(root)).thinking, 1);
  writeFileSync(join(game, "listing.json"), JSON.stringify({id:"draft",description:"A dark cave."}));
  await assert.rejects(validate(root), /title/);
});
