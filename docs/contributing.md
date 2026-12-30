# Submit and review an adventure

## Submit an adventure

Use this checklist for a new game or an update. You prepare the game and open a pull request. We handle [review and publication](#review-a-contribution).

### Your checklist

- [ ] **Playtest it yourself.** Try to finish the adventure, make mistakes and see whether you can recover.
- [ ] **Ask an AI assistant to play independently.** Give it the player’s view and let it try its own solutions without a walkthrough. Fix problems and replay the affected parts.
- [ ] **Prepare the files for your type of game.** Follow the [AI or Classic instructions](#what-to-include) below. For updates, keep the existing game ID.
- [ ] **Add the listing.** Include `listing.json` with only `description`, `difficulty` and `duration`. A `cover.webp` is optional. List the full folder name once under `thinking` or `classic` in [`catalog.json`](../catalog.json).
- [ ] **Check your submission.** [Run the catalog checks](#run-the-catalog-checks). Include only the game folder and `catalog.json`. Leave out credentials, saves, private transcripts, generated builds, scripts and dependency changes.
- [ ] **Open a pull request against `main`.** Describe the game and summarize both playtests, including any known issues. Credit the creators and confirm permission to distribute the text, art, video and audio. For updates, flag changes that might affect saved games or require a newer kit.

### What to include

**AI adventures (Thinking).** Create a top-level folder such as [`telling-the-bees-thinking/`](../telling-the-bees-thinking/). Copy in `module.md`, test scenarios with expected results in `tests/` and the media your game uses. Keep the ID from the module. Leave draft files such as `AGENTS.md`, `.env` and `.ai-adventure/` in your private workspace.

**Classic adventures.** First submit the game and its walkthroughs to [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) for review. We register approved games on the website and give you the game ID. Create `<id>-classic/` at the top level of the catalog and add [`kit.json`](../the-hollow-that-answers-classic/kit.json) with just that ID, without the folder suffix. Link the kit review in your catalog pull request. The game and walkthroughs stay in the kit.

### Run the catalog checks

In a clean copy of the catalog with your changes, run these commands from the repository root using Node.js 24 or newer.

```sh
npm ci --ignore-scripts
npm test
```

These checks validate `catalog.json` and game folders ending in `-thinking` or `-classic`. The pull request check also catches changes outside those folders and the catalog list.

### Accepted files

- Use a lowercase letter followed by lowercase letters, digits or hyphens for the folder base and story ID, up to 40 characters each. Append `-thinking` or `-classic` to the folder base. IDs are unique within an engine. Existing Thinking games use shorter IDs than their folder names. Use regular files, UTF-8 text with LF line endings and exact filename case.
- Classic allows only `kit.json`, `listing.json` and optional `cover.webp`. The only field in `kit.json` is `id`, which must match the folder name before `-classic`. The host verifies it against reviewed games at build time.
- Both engines require `listing.json` for Take a Lantern. Supply exactly `description`, `difficulty` and `duration`. Use Easy, Moderate, Hard or Expert and a single-line duration up to 40 characters. The title and ID come from the game. Standalone play needs no listing.
- Thinking requires a `module.md` with public `id` and `title` in YAML front matter followed by private prose and scenarios in `tests/rehearsal.md` or `tests/name.json`. Optional illustrations use `images/images.json` and up to 64 referenced WebP images or silent VP9 WebM clips. Allow up to 4 MiB per file and 24 MiB for the set. Keep covers in WebP.
- Thinking can include `voices/voices.json`, `narration/narration.json` with up to 128 referenced MP3 readings and `effects/effects.json` with up to 32 referenced music or sound clips. Keep provider keys, local bindings and auditions out of submissions.
- Both formats allow `cover.webp`. Each WebP can be up to 4 MiB. Thinking folders may include `NOTES.md` and `ART-PROMPTS.md` and require 1–64 test files, at most 1,000,000 bytes each. Other text files are limited to 65,536 bytes. The catalog allows up to 128 games per engine and 128 MiB of data in total.

For generated Thinking art, [keep a prompt history](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/thinking/ILLUSTRATIONS.md#keep-a-prompt-history) in `ART-PROMPTS.md` next to your adventure. Append each revision, its references and the independent visual check. Check for private details before sharing this public source. Prompt history stays out of playable builds.

## Review a contribution

### Our checklist

- [ ] Review the exact changes, credits, permissions, test results and potential effects on saved games. Ask the author about anything unclear.
- [ ] For Classic, review the game and walkthroughs in the kit first. Register the approved ID in the website and confirm the catalog refers to the right game and supported editions.
- [ ] Run the [trusted review checks](#check-the-proposed-merge) and inspect the listing, cover and public opening. Rehearse AI scenarios or replay Classic walkthroughs, including failed attempts and recovery.
- [ ] After approval, merge the catalog change and test the reviewed revision in a website preview. Check the card, first moves, media and saving and resuming.
- [ ] Publish in a separate website release and verify the live game.

### Check the proposed merge

Keep the trusted base checkout separate from the proposed merge. Run these commands **from the trusted base**. The first check compares committed Git trees and rejects changes outside the data paths and executable or linked game files. The validator can also read an extracted source directory without Git.

```sh
npm ci --ignore-scripts
node scripts/check-pr.mjs ../candidate
npm run validate -- ../candidate
```

Review the exact commit, including the diff, story permissions, cover, public opening, saved-game compatibility and playtest evidence. Never install dependencies or run scripts from the candidate. The [pull request workflow](../.github/workflows/catalog.yml) uses a read-only token, installs from the base lockfile and checks the proposed merge data. Protect workflow changes with human review.

### Rehearse the game

Replay [Classic walkthroughs](https://github.com/twiddlingbits/classic-adventure-kit/blob/main/docs/testing.md) in the kit. For Thinking games, use a separate working copy and the [local play guide](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/PLAY.md). Use the [Game Master instructions](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/toolkit/AUTHOR.md#instructions-for-the-coding-assistant-acting-as-gm) for catalog games without a generated `AGENTS.md`. Prefix toolkit commands with `npm exec --offline --` to use the installed version. Keep credentials and saves out of the validation checkout.

## Catalog development and updates

- Keep each Thinking adventure's story, listing, media, prompt history and scenarios together. Use Git history for retired editions. Check save compatibility separately for each registered format. Test-only games belong with the toolkit examples. Keep reusable logic out of story submissions.
- Commit and merge tested changes locally. Push only when the owner asks. Remind the owner at handoff when unpushed work accumulates. Verify the intended remote commit after a push.
- Keep `main` passing with the published package in the lockfile. A story-only change normally keeps that dependency. If a group of stories needs unreleased features, merge the work locally on one integration branch. Keep the validator and the game data in separate commits. Record the archive digest, source revisions, results and save compatibility. Test with the candidate package in a disposable checkout. Never commit that install.
  1. In the engine checkout, run `npm run toolkit:pack`. Record the path and SHA-256 of the resulting `.tgz`.
  2. In a clean, disposable copy of the catalog revision, run `npm ci --ignore-scripts`, then `npm install --no-save --package-lock=false --ignore-scripts /path/to/ai-adventure-kit-X.Y.Z.tgz` using that archive.
  3. Run `npm test`, rehearse the Thinking scenarios and confirm that the manifest and lockfile are unchanged. Keep this install out of release builds.
- Once the required version is available, update the exact dependency and lockfile. Check validator changes separately from the stories. For a breaking format change, land the reviewed migrations and matching validator together after a clean install passes all checks. Preserve the prior revision for rollback.
- For a published submission, supply the reviewed commit and any save compatibility notes. Neither merging nor pushing changes a hosted game.
