import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { prepare } from "ai-adventure-kit";

const engines = ["classic", "thinking"];
const identifier = /^[a-z][a-z0-9-]{0,39}$/;
const reserved = /^(?:constructor|con|prn|aux|nul|com\d|lpt\d)(?:\.|$)/;
const testName = /^[a-z0-9][a-z0-9-]{0,58}\.json$/;

function check(condition, message) {
  if (!condition) throw Error(message);
}

function directory(path) {
  check(lstatSync(path).isDirectory(), "Expected a directory without links");
  return readdirSync(path);
}

function read(path, limit, budget) {
  const info = lstatSync(path);
  check(info.isFile() && info.nlink === 1, "Expected a regular file without links");
  check(info.size > 0 && info.size <= limit, "File must contain 1 to " + limit + " bytes");
  budget.bytes += info.size;
  check(budget.bytes <= 128 * 1024 * 1024, "Catalog exceeds 128 MiB");
  if (path.endsWith(".webp") || path.endsWith(".webm") || path.endsWith(".mp3")) return;
  const text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(path));
  check(text.trim() && !/[\r\0]/.test(text), "Use nonempty UTF-8 text with LF line endings");
  if (path.endsWith(".json")) return JSON.parse(text);
}

function validateTests(path, entries, budget, classic = false) {
  const tests = entries.includes("tests") ? directory(join(path, "tests")) : [];
  check(tests.length <= 64, "Include at most 64 test files");
  for (const file of tests) {
    const allowed = testName.test(file) || (!classic && file === "rehearsal.md");
    check(allowed && !reserved.test(file), "Unexpected test file " + file);
    const data = read(join(path, "tests", file), 1_000_000, budget);
    if (classic) check(Array.isArray(data?.steps) && data.steps.length, "Missing walkthrough steps in " + file);
    else if (file.endsWith(".json")) check(data && typeof data === "object" && Object.keys(data).length, "Empty test " + file);
  }
  return tests.length;
}

// Read submitted TypeScript as text. Run only reviewed sources in the separate kit suite.
function validateClassic(path, entries, id, budget, submission) {
  const typescript = entries.includes("game.ts");
  check(typescript || entries.includes("adventure.json"), "Include game.ts or adventure.json");
  for (const file of entries) {
    if (file === "tests") continue;
    const ts = typescript && /^[a-z][a-z0-9-]{0,58}\.ts$/.test(file) && !reserved.test(file);
    check(ts || ["adventure.json", "listing.json", "cover.webp", "LICENSE"].includes(file),
      "Unexpected file or folder " + file);
    const source = join(path, file);
    const limit = file === "cover.webp" ? 4 * 1024 * 1024 : (ts || file === "adventure.json") ? 1_000_000 : 65_536;
    const value = read(source, limit, budget);
    if (file === "adventure.json") {
      check(value?.id === id, "Classic ID must match the folder before -classic");
    } else if (file === "listing.json") {
      const {description, difficulty, duration} = value ?? {};
      check(typeof description === "string" && description.trim() && Object.keys(value).length === 3 &&
        ["Easy", "Moderate", "Hard", "Expert"].includes(difficulty) && typeof duration === "string" &&
        duration.trim() && duration.length <= 40 && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(duration),
        "Expected exactly description, difficulty and duration in listing.json");
    } else if (file === "cover.webp") {
      const cover = readFileSync(source);
      check(cover.length >= 20 && cover.toString("latin1", 0, 4) === "RIFF" &&
        cover.readUInt32LE(4) === cover.length - 8 && cover.toString("latin1", 8, 12) === "WEBP",
        "Invalid WebP cover");
    }
  }
  const walkthroughs = validateTests(path, entries, budget, true);
  check(submission || walkthroughs, "Include a walkthrough before publishing a Classic game");
}

function validateThinking(path, entries, name, seen, budget) {
  const permitted = new Set(["listing.json", "cover.webp", "tests", "NOTES.md", "ART-PROMPTS.md",
    "module.md", "images", "voices", "effects", "narration"]);
  check(entries.includes("module.md"), "Missing adventure source");
  let images = [];
  const audio = [];
  for (const file of entries) {
    check(permitted.has(file), "Unexpected file or folder " + file);
    if (file === "tests") continue;
    if (["voices","effects","narration"].includes(file)) {
      const manifest = file + ".json";
      const clips = directory(join(path, file));
      const count = { voices:0, effects:32, narration:128 }[file];
      check(clips.includes(manifest) && clips.length <= count + 1, "Check manifest and file count in " + file);
      for (const name of clips) {
        check(!reserved.test(name) && (name === manifest || (count && /^[a-z0-9][a-z0-9-]{0,58}\.mp3$/.test(name))),
          "Unexpected audio file " + name);
        read(join(path, file, name), name === manifest ? 65536 : (file === "effects" ? 10 : 4) * 1024 * 1024, budget);
        audio.push(file + "/" + name);
      }
      continue;
    }
    if (file === "images") {
      images = directory(join(path, file));
      check(images.includes("images.json") && images.length <= 65, "Expected images.json and at most 64 pictures");
      for (const image of images) {
        check(!reserved.test(image) && (image === "images.json" || /^[a-z0-9][a-z0-9-]{0,58}\.web[pm]$/.test(image)),
          "Unexpected picture file " + image);
        read(join(path, file, image), image === "images.json" ? 65_536 : 4 * 1024 * 1024, budget);
      }
    } else {
      const limit = file === "cover.webp" ? 4 * 1024 * 1024 : 65_536;
      read(join(path, file), limit, budget);
    }
  }

  validateTests(path, entries, budget);

  // Only regular, bounded source files reach the toolkit. A scenario never supplies code.
  const { id, files } = prepare(path, "thinking");
  check(identifier.test(id) && !reserved.test(id), "Invalid story ID " + id);
  check(!seen.has(id), "duplicate story ID " + id + " in " + seen.get(id) + " and " + name);
  seen.set(id,name);
  for (const image of images) check(files.has("images/" + image), "Unused picture " + image);
  for (const file of audio) check(files.has(file), "Unused audio " + file);
}

export async function validate(root, { submission = false } = {}) {
  const names = directory(root);
  check(names.includes("catalog.json") && names.filter(n => n.toLowerCase() === "catalog.json").length === 1,
    "Missing or incorrectly capitalized catalog.json");
  check(!names.some(name => engines.includes(name.toLowerCase())), "Use top-level game folders");
  const budget = { bytes: 0 };
  const selection = read(join(root, "catalog.json"), 65_536, budget);
  check(selection && Object.keys(selection).length === 2 && engines.every(engine => Array.isArray(selection[engine])),
    "Expected classic and thinking lists in catalog.json");
  for (const engine of engines) {
    const list = selection[engine];
    const suffix = "-" + engine;
    const folders = names.filter(name => name.toLowerCase().endsWith(suffix));
    // Authors can submit a game before a maintainer chooses its menu position.
    // Still validate every new folder, including its media and story identity.
    if (submission) list.push(...folders.filter(name => !list.includes(name)));
    check(list.length <= 128 && list.length === new Set(list).size && list.length === folders.length,
      "List each " + engine + " folder exactly once");
    const seen = new Map();
    for (const name of list) {
      const base = typeof name === "string" && name.endsWith(suffix) ? name.slice(0, -suffix.length) : "";
      check(identifier.test(base) && !reserved.test(base) && folders.includes(name),
        "Invalid or missing " + engine + " folder in catalog.json");
      try {
        const path = join(root, name);
        const entries = directory(path);
        check(entries.includes("listing.json"), "Include listing.json for Take a Lantern");
        check(entries.includes("cover.webp"), "Include cover.webp for Take a Lantern");
        if (engine === "classic") validateClassic(path, entries, base, budget, submission);
        else validateThinking(path, entries, name, seen, budget);
      }
      catch (error) { throw Error(name + " " + error.message); }
    }
  }
  check(selection.classic.length + selection.thinking.length, "Empty catalog");
  return { classic: selection.classic.length, thinking: selection.thinking.length };
}

if (import.meta.main) {
  try {
    const [root = ".", mode, ...rest] = process.argv.slice(2);
    check((!mode || mode === "--submission") && !rest.length, "Expected [catalog directory] [--submission]");
    const summary = await validate(resolve(root), { submission: mode === "--submission" });
    console.log(`Validated the catalog with ${summary.classic} Classic and ${summary.thinking} Thinking entries.`);
    console.log("Run Classic walkthroughs in Classic Adventure Kit and rehearse Thinking scenarios separately with a Game Master.");
  } catch (error) {
    // Keep candidate text on one log line, including on GitHub Actions.
    console.error("Catalog check failed " + JSON.stringify(error.message.slice(0, 500)));
    process.exitCode = 1;
  }
}
