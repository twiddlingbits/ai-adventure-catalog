# Submit and review an adventure

## Set up a trusted checkout

Use Node.js 24 or newer. In a trusted checkout of `main`, install the locked [AI Adventure Kit package](https://www.npmjs.com/package/ai-adventure-kit) and check the catalog.

```sh
npm ci --ignore-scripts
npm test
```

For games that require an unreleased toolkit, use the [candidate package procedure](#catalog-development-and-updates) in a disposable checkout.

The checks validate Thinking modules, Classic references, listings and covers. Replay Classic walkthroughs in [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit/blob/main/docs/testing.md). Rehearse Thinking scenarios separately. In a separate working copy, open the game folder and follow the toolkit’s [local play guide](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/PLAY.md). For a catalog game without a generated `AGENTS.md`, use the [Game Master instructions](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/toolkit/AUTHOR.md#instructions-for-the-coding-assistant-acting-as-gm). Prefix toolkit commands with `npm exec --offline --` to use the installed version. Keep credentials and saves out of the validation checkout.

## Submit an adventure

For Classic, develop the game and its walkthroughs in [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit/blob/main/docs/authoring.md). Once the host has reviewed and registered the game, put its public ID in `classic/<id>/kit.json` alongside the listing and optional cover. For example, see [The Hollow That Answers](../classic/the-hollow-that-answers/kit.json). Add the ID to the Classic list in [catalog.json](../catalog.json) and follow steps 4 and 5 below. The catalog cannot authorize code or select a repository, file path or version.

For Thinking, follow all five steps.

1. Use a disposable working copy with the matching toolkit installed. From its root run `npm exec --offline -- ai-adventure-kit create river-crossing --thinking`. Keep this draft outside `classic/` and `thinking/`. Enter `river-crossing`, read its `AGENTS.md` and use `npm exec --offline -- ai-adventure-kit guide --thinking` to locate the authoring guide.
2. Play through the draft. Include synthetic moves and expected results in its `tests/` folder. Add a regression case when fixing a bug. Avoid real conversations, personal details and paid service receipts.
3. In a clean branch, copy the source files and tests into one folder under [thinking/](../thinking/). Add its folder name once to the corresponding list in [catalog.json](../catalog.json). Keep existing story IDs stable. Explain the effect of rule or module changes on existing saves.
4. Run `npm test`. Commit only the catalog list and the game data. Keep `.env`, `.ai-adventure/`, `AGENTS.md`, nested Git files, generated builds, scripts and dependency changes out of submissions. Use a separate working copy for local previews so private files stay out of the clean validation tree.
5. Open a pull request against `main`. Describe the game, changes, checks and playthroughs. Include credits, sources and permission to redistribute all submitted text, artwork, video and audio. Flag spoilers and any limitations. Never submit a key.

### Accepted files

- Name each folder and story ID with a lowercase letter followed by lowercase letters, digits or hyphens, up to 40 characters. IDs are unique within an engine. Existing Thinking games use shorter IDs than their folder names. Use regular files, UTF-8 text with LF line endings and exact filename case.
- Classic allows only `kit.json`, `listing.json` and optional `cover.webp`. The only field in `kit.json` is `id`, which must match the folder name. The host verifies it against reviewed games at build time.
- Both engines require `listing.json` for Take a Lantern. Supply exactly `description`, `difficulty` and `duration`. Use Easy, Moderate, Hard or Expert and a single-line duration up to 40 characters. The title and ID come from the game. Standalone play needs no listing.
- Thinking requires a `module.md` with public `id` and `title` in YAML front matter followed by private prose and scenarios in `tests/rehearsal.md` or `tests/name.json`. Optional illustrations use `images/images.json` and up to 64 referenced WebP images or silent VP9 WebM clips. Allow up to 4 MiB per file and 24 MiB for the set. Keep covers in WebP.
- Thinking can include `voices/voices.json`, `narration/narration.json` with up to 128 referenced MP3 readings and `effects/effects.json` with up to 32 referenced music or sound clips. Keep provider keys, local bindings and auditions out of submissions.
- Both formats allow `cover.webp`. Each WebP can be up to 4 MiB. Thinking folders may include `NOTES.md` and `ART-PROMPTS.md` and require 1–64 test files, at most 1,000,000 bytes each. Other text files are limited to 65,536 bytes. The catalog allows up to 128 games per engine and 128 MiB of data in total.

For generated Thinking art, [keep a prompt history](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/thinking/ILLUSTRATIONS.md#keep-a-prompt-history) in `ART-PROMPTS.md` next to your adventure. Append each revision, its references and the independent visual check. Check for private details before sharing this public source. Prompt history stays out of playable builds.

## Review a contribution

Keep the trusted base checkout separate from the proposed merge. Run these commands **from the trusted base**. The first check compares committed Git trees and rejects changes outside the data paths and executable or linked game files. The validator can also read an extracted source directory without Git.

```sh
npm ci --ignore-scripts
node scripts/check-pr.mjs ../candidate
npm run validate -- ../candidate
```

Review the exact commit, including the diff, story permissions, cover, public opening, saved-game compatibility and playtest evidence. Never install dependencies or run scripts from the candidate. The [pull request workflow](../.github/workflows/catalog.yml) uses a read-only token, installs from the base lockfile and checks the proposed merge data. Protect workflow changes with human review.

## Catalog development and updates

- Keep each Thinking adventure's story, listing, media, prompt history and scenarios together. Keep historical Classic sources and cases in [archive/classic](../archive/classic/), outside the playable catalog. Legacy Classic saves cannot be restored by the kit. Check save compatibility separately for each registered format. Test-only games belong with the toolkit examples. Keep reusable logic out of story submissions.
- Commit and merge tested changes locally. Push only when the owner asks. Remind the owner at handoff when unpushed work accumulates. Verify the intended remote commit after a push.
- Keep `main` passing with the published package in the lockfile. A story-only change normally keeps that dependency. If a group of stories needs unreleased features, merge the work locally on one integration branch. Keep the validator and the game data in separate commits. Record the archive digest, source revisions, results and save compatibility. Test with the candidate package in a disposable checkout. Never commit that install.
  1. In the engine checkout, run `npm run toolkit:pack`. Record the path and SHA-256 of the resulting `.tgz`.
  2. In a clean, disposable copy of the catalog revision, run `npm ci --ignore-scripts`, then `npm install --no-save --package-lock=false --ignore-scripts /path/to/ai-adventure-kit-X.Y.Z.tgz` using that archive.
  3. Run `npm test`, rehearse the Thinking scenarios and confirm that the manifest and lockfile are unchanged. Keep this install out of release builds.
- Once the required version is available, update the exact dependency and lockfile. Check validator changes separately from the stories. For a breaking format change, land the reviewed migrations and matching validator together after a clean install passes all checks. Preserve the prior revision for rollback.
- For a published submission, supply the reviewed commit and any save compatibility notes. Neither merging nor pushing changes a hosted game.
