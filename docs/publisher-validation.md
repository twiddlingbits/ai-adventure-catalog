# Validate the staged AW UAI Kit Adventures package

This local migration check compares a reviewed publisher checkout with the contents of its extracted package before it is handed to a host. The existing four-folder submission pipeline remains active until cutover. Run the validator from this trusted checkout. Never install or import a submitted game for this check.

```powershell
node --test tests/publisher.test.mjs
node scripts/validate-publisher.mjs C:/aw-uai-kit-adventures
node scripts/validate-publisher.mjs C:/aw-uai-kit-adventures C:/universal-adventure-interface/.local/publisher-6475ecba/package
```

Supply a previously verified extraction of the package as the final argument. The directory contains `package.json`. The validator reads the package’s `uai.listings` map. Selectors, folders and public game IDs have separate purposes. Each combination of game ID and edition must be unique.

Each listing supplies `id`, `edition`, `title`, `entry`, `engine`, `requires`, `description`, `difficulty`, `duration` and `updated`. The adjacent `cover.webp` is required. Compare title and ID to the JSON document or Markdown front matter. For these four editions only, the supported inputs are `adventure.cak.json` with no required service and `module.aak.md` with the AI service. A source-only `game.cak.ts` and `setting.ts` may accompany the reviewed Classic rules. No TypeScript or test files belong in the playable package.

The check enforces manifest membership for images, video, narration and effects. It verifies file headers and compares SHA-256 digests for every launch file against the reviewed source. The two sets must agree even if an entire optional resource directory was omitted from the package. Cover and media header checks do not prove files render correctly. Run kit content validation and gameplay tests separately. The source checkout remains the review boundary for story content, rights and authoring alternatives.

## Local evidence

The final local `lantern-games-0.1.0-preview.1.tgz` candidate from `9cfaf44948eaf1fd21b7a05815d74f748aceaee7` has SHA-256 `6475ecbaaa5591a47ecb17bfb0c59dd6938d1cf19e19c658276aa2cd4539ebd6`. All 192 launch files matched the clean checkout. Only the root `LICENSE` line endings changed from the earlier `8cd324cd` archive. The four counts include listings, entries, covers and companion resources. The root package manifest and two license files account for the other three files in the archive.

| Package selector | Public ID and edition | Files |
| --- | --- | ---: |
| the-dragons-small-lair-thinking | dragon/thinking | 61 |
| telling-the-bees-thinking | bees/thinking | 60 |
| the-hollow-that-answers-thinking | the-hollow-that-answers/thinking | 68 |
| the-hollow-that-answers-classic | the-hollow-that-answers/classic | 3 |

The six [negative and positive checks](../tests/publisher.test.mjs) include missing assets, replaced media, stale entry names, duplicate identity, stale IDs, leaked private fields and executable files. The [validator](../scripts/validate-publisher.mjs) has only Node built-in dependencies.

## Dating an edition

Require `updated` in a published listing. Record the last change to the playable source, including story, rules, puzzles and in-game media. Change the date in the same submission and review it against the source diff. Use a real calendar date such as `"2026-12-27"`. For historical material preserve the known precision, for example `"1983"` or `"1983-08"`. Dates stay strings. Packaging, a directory move, cover or catalog copy edits, and engine-only work leave it alone. Verify each edition independently. Validation checks the calendar. Reviewers check what changed.

## Local Take a Lantern catalog

[The catalog](../catalog.json) lists ten editions on three shelves, Thinking, Classic and Original. Each pointer names a reviewed package and a selector in its `uai.listings`. The package name identifies the local installation. It does not imply that the publisher distributes the game on npm. The publisher supplies the listing, edition ID and game files. The host supplies the approved engine installation and controls where it runs.

The isolated `codex/tal-uai-player` site reads this file on the next request and validates the complete replacement. To check an edit without changing the shared preview, use a disposable copy as `TAL_CATALOG` and select another port. Remove one pointer or reorder entries. Confirm the menu changes without a new build and a duplicate or unknown entry leaves the previous list intact. Never include a source folder, secret, script or engine approval here.

This file exercises selection from already installed candidates. Keep the publication catalog and workflows unchanged until reviewed GitHub revisions, private release assets, integrity checks and durable rollback are available.

## Generate the UAI player index

Keep selection and release pins in [catalog.json](../catalog.json). Generate the public index from those selections and the checked release archives. Never edit a second list of games. From the repository root, with Node 24 and Python 3 installed, run the following command with a new destination file.

```sh
node scripts/public-index.mjs /path/to/archives /path/to/index.json
```

The default result includes website links and no downloads. Append the full SHA-256 of each release cleared for public download as a separate argument. Review the package, notices, availability without credentials, engine requirements and links first. A package update requires a fresh decision. Keep web-only packages out of the download list. The generator checks each archive against the catalog digest and reads only package and listing JSON without extracting files or executing game code. It publishes only the selected metadata and approved download records.

Check the staged result with the matching UAI CLI and a fresh install. Verify the website paths before promoting the generated `index.json` to the catalog repository root. A new catalog revision, publication of the index and a website deployment are separate actions. Do not check archive caches, private manifests, access tokens or unpublished game files into this repository.
