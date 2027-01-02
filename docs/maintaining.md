# Maintain the UAI Adventure Catalog

Authors follow the [submission checklist](contributing.md). We review their game and prepare it for publication.

## Review a contribution

- [ ] Check that the author confirmed the [submission permissions](contributing.md#permissions). Preserve credits and license notices with each game.
- [ ] Review the playtest notes and try the game ourselves, including a failed attempt and recovery.
- [ ] For Classic, review the source and every import before running it. Check the game ID against the folder name. Supply a walkthrough if the author has none. Run it against each edition and register the approved game on the website. The catalog workflow only reads submitted files as data.
- [ ] Review the [card](adventure-cards.md). Select the game by package and selector on the appropriate shelf in [`catalog.json`](../catalog.json). Run the [catalog checks](#check-the-proposed-merge) before merging. Keep useful regression cases with the game.
- [ ] Test the listing, cover, opening, media and saves in a website preview. Publish approved games in a separate release and verify them on the live site.

### Check the proposed merge

GitHub checks new game folders automatically, even before they appear on the menu. Use these commands only to reproduce a check locally. In one Git clone, check out the trusted base. In a second clone at `../candidate`, check out the proposed merge. Run these commands from the trusted clone using Node.js 24 or newer.

```sh
npm ci --ignore-scripts
node scripts/check-pr.mjs ../candidate
npm run validate -- ../candidate --submission
```

Before merging, check the final revision with `npm run validate -- ../candidate` so every game must be listed. Never install dependencies or run scripts from the candidate. The [pull request workflow](../.github/workflows/catalog.yml) uses the base lockfile and checks the proposed merge as data.

### File limits for reviewers

- A folder base or game ID starts with a lowercase letter and contains up to 40 lowercase letters, digits or hyphens. IDs are unique within an engine. Use regular files, exact filename case and UTF-8 text with LF line endings.
- Classic folders include `listing.json`, `cover.webp` and at least one of `adventure.json` and `game.ts`. Keep any TypeScript helpers beside `game.ts` with lowercase, hyphenated filenames. Each source file can use up to 1,000,000 bytes. Keep license terms in `LICENSE` if supplied. Put up to 64 JSON walkthroughs in `tests/`, each up to 1,000,000 bytes. The submission check allows missing walkthroughs so a maintainer can add them before merging.
- For Thinking, check the ID and title in the `module.md` header. Optional `tests/` may contain `rehearsal.md` and JSON scenarios, up to 64 files of 1,000,000 bytes each. Keep test material out of playable builds. Review public `NOTES.md` and [art prompt histories](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/ILLUSTRATIONS.md#keep-a-prompt-history) for private data.
- Check the media manifests. Allow up to 64 WebP images or silent VP9 WebM clips, 4 MiB per file and 24 MiB total for illustrations. Optional narration and effects can include up to 128 readings and 32 sound clips. Keep private voice bindings and auditions out of the catalog.
- Limit other text files to 65,536 bytes and the catalog to 128 games per engine and 128 MiB total.

### Rehearse the game

After reviewing the game and its imports, run these commands from the root of a trusted catalog clone with Node.js 24 or newer. They install the dependencies and replay the walkthroughs for both Classic editions of *The Hollow That Answers*.

```sh
npm ci --ignore-scripts
npx cak test the-hollow-that-answers-classic --both
```

When checking an engine change, run `npm run test:catalog` in [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) with this reviewed checkout beside it. The kit tests these same files.

For Thinking games, use a separate working copy and the [local play guide](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/PLAY.md). Use the [Game Master instructions](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/package/AUTHOR.md#instructions-for-the-coding-assistant-acting-as-gm) for catalog games without a generated `AGENTS.md`. Prefix toolkit commands with `npm exec --offline --` to use the installed version. Keep credentials and saves out of the validation checkout.

## Catalog development and updates

- Keep each published adventure's complete source, listing, media, prompt history and scenarios together. Use Git history for retired editions. Check save compatibility separately for each registered format. Test-only games belong with the toolkit examples. Keep reusable logic out of story submissions.
- Commit and merge tested changes locally. Push only when the owner asks. Remind the owner at handoff when unpushed work accumulates. Verify the intended remote commit after a push.
- Keep `main` passing with the published package in the lockfile. A story-only change normally keeps that dependency. If a group of stories needs unreleased features, merge the work locally on one integration branch. Keep the validator and the game data in separate commits. Record the archive digest, source revisions, results and save compatibility. Test with the candidate package in a disposable checkout. Never commit that install.
  1. In the engine checkout, run `npm run toolkit:pack`. Record the path and SHA-256 of the resulting `.tgz`.
  2. In a clean, disposable copy of the catalog revision, run `npm ci --ignore-scripts`, then `npm install --no-save --package-lock=false --ignore-scripts /path/to/ai-adventure-kit-X.Y.Z.tgz` using that archive.
  3. Run `npm test`, rehearse the Thinking games and confirm that the manifest and lockfile are unchanged. Keep this install out of release builds.
- Once the required version is available, update the exact dependency and lockfile. Check validator changes separately from the stories. For a breaking format change, land the reviewed migrations and matching validator together after a clean install passes all checks. Preserve the prior revision for rollback.
- For a published submission, supply the reviewed commit and any save compatibility notes. Neither merging nor pushing changes a hosted game.
