# AI Adventure catalog

Read [README.md](README.md) before editing. This repository owns published story sources, licensed art and story-specific tests.

- Submit games in data-only pull requests under `classic/<story>/`, `thinking/<story>/` and `catalog.json`. Keep walkthroughs and expected results in each game's `tests/` folder. Leave out executable scripts, builds, secrets, private notes and saves.
- Use the locked npm package and matching authoring guides. Run `npm ci --ignore-scripts` and `npm test`. Replay Classic cases, rehearse Thinking scenarios, review rights and report save compatibility. Review submissions as data with the trusted base validator.
- Test adventures belong under `examples/` in AI Adventure. Game changes need no npm release. For a new engine feature, wait for matching npm and GitHub releases. Update the validator separately and coordinate the website upgrade before promoting the story.
- Keep trusted maintainer changes separate from story submissions. Check every game when changing the validator. Merges run checks. Take a Lantern selects the reviewed catalog commit and deploys only with owner approval.
- For generated illustrations, follow the [prompt history and independent review guide](https://github.com/twiddlingbits/ai-adventure/blob/main/authoring/thinking/ILLUSTRATIONS.md#keep-a-prompt-history). Append prompt revisions to `ART-PROMPTS.md` beside the story. Give a fresh reviewer only anonymous finished images. Compare its observations with the module afterward. Record corrections and rerun affected scenes. Ask the author about story or clue changes.
