# AI Adventure catalog

Read [README.md](README.md) before editing. This repository owns published story sources, licensed art and story-specific tests.

- On a [push across repositories](https://github.com/twiddlingbits/ai-adventure/blob/main/docs/development.md#push-work-across-repositories), keep `main` passing with the locked npm package. Push games that require an unreleased toolkit and the proposed validator to one review branch in separate commits. Test the exact engine archive in a disposable copy. Record both commits, archive digest, checks and save compatibility. Keep the temporary install out of Git.
- After the matching npm and GitHub releases, pin the published package and lockfile. Review the trusted validator separately from game data. For a breaking format change, land both together after a clean install passes all checks. Coordinate the website pins separately. A push never authorizes a release or deployment.
- Submit games in data-only pull requests under `classic/<story>/`, `thinking/<story>/` and `catalog.json`. Keep walkthroughs and expected results in each game's `tests/` folder. Leave out executable scripts, builds, secrets, private notes and saves.
- Use the locked npm package and matching authoring guides. Run `npm ci --ignore-scripts` and `npm test`. Replay Classic cases, rehearse Thinking scenarios, review rights and report save compatibility. Review submissions as data with the trusted base validator.
- Test adventures belong under `examples/` in AI Adventure. Game changes need no npm release. For a new engine feature, wait for matching npm and GitHub releases. Update the validator separately and coordinate the website upgrade before promoting the story.
- Keep trusted maintainer changes separate from story submissions. Check every game when changing the validator. Merges run checks. Take a Lantern selects the reviewed catalog commit and deploys only with owner approval.
