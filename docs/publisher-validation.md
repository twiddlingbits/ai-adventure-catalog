# Check a Classic or Thinking game release

Use the validator in a reviewed catalog checkout. Give it the publisher source and a separate, verified extraction of the release archive. It reads the files as data without installing or running the game.

```sh
node scripts/validate-publisher.mjs ../your-game
node scripts/validate-publisher.mjs ../your-game ../extracted/package
```

Supply a previously verified extraction of the package as the final argument. The directory contains `package.json`. The validator reads the package’s `uai.listings` map. Each game key points to a listing file. The key can differ from the folder name and the public game ID. Each combination of game ID and edition must be unique.

Each listing supplies `id`, `edition`, `title`, `entry`, `engine`, `requires`, `description`, `difficulty`, `duration` and `updated`. The adjacent `cover.webp` is required. Compare title and ID to the JSON document or Markdown front matter. Classic Adventure Kit uses `adventure.cak.json` with no required service. AI Adventure Kit uses `module.aak.md` with the AI service. A source-only `game.cak.ts` and `setting.ts` may accompany the reviewed Classic rules. No TypeScript or test files belong in the playable package.

The check enforces manifest membership for images, video, narration and effects. It verifies file headers and compares SHA-256 digests for every launch file against the reviewed source. The two sets must agree even if an entire optional resource directory was omitted from the package. Cover and media header checks do not prove files render correctly. Run kit content validation and gameplay tests separately. The source checkout remains the review boundary for story content, rights and authoring alternatives.

## Dating an edition

Require `updated` in a published listing. Record the last change to the playable source, including story, rules, puzzles and in-game media. Change the date in the same submission and review it against the source diff. Use a real calendar date such as `"2026-12-27"`. For historical material preserve the known precision, for example `"1983"` or `"1983-08"`. Dates stay strings. Packaging, a directory move, cover or catalog copy edits, and engine-only work leave it alone. Verify each edition independently. Validation checks the calendar. Reviewers check what changed.

## Generate the UAI player index

Keep the package references in [catalog.json](../catalog.json). The index includes every game declared in `package.json` under `uai.listings`. Each `listing.json` in the archive must be declared exactly once. An unknown engine or duplicate game ID and edition pair stops generation. With Node.js 24 and Python 3 installed, [refresh the catalog](maintaining.md#refresh-the-catalog) into a new folder. To rebuild the index from the verified local archives in that folder, run the following command with a new destination file.

```sh
node scripts/public-index.mjs ../refresh/archives ../refresh/checked-index.json
```

By default, the index lists all editions without download or website links. Verify the package, notices, availability without credentials, engine requirements and website paths before adding either kind of link.

- To approve a download, append the archive’s full SHA-256 as a separate argument. That approval covers the entire package. Review it again when the archive changes.
- For each edition confirmed on Take a Lantern, append `--hosted=id/edition`, for example `--hosted=dragon/thinking`. Use the public ID and edition from the listing.

The generator reads `resolved-catalog.json` alongside the `archives` directory. It checks each archive against its recorded checksum and reads only the package and listing JSON. It never extracts game files or runs publisher code. A host reviews executable engines separately.

Check the staged result with the matching UAI CLI and a fresh install. Verify the website paths before promoting the generated `index.json` to the catalog repository root. A new catalog revision, publication of the index and a website deployment are separate actions. Do not check archive caches, private manifests, access tokens or unpublished game files into this repository.
