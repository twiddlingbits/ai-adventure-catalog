# Take a Lantern Catalog

This repository is the catalog of games published on [Take a Lantern](https://www.takealantern.com/). It includes two kinds of text adventures.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. **Playtest your game yourself and ask an AI assistant to play it independently.** Try a solution, a mistake and a way to recover. Fix any problems and test again.

Give each game its own folder at the top level of this repository.

- **AI** — Use the title in lowercase with hyphens and add `-thinking`. Include `module.md`, your test scenarios in `tests/` and any media the game uses. See [`telling-the-bees-thinking/`](telling-the-bees-thinking/).
- **Classic** — First submit your game and walkthroughs to Classic Adventure Kit for review. We register approved games and give you the ID. Name the folder `<id>-classic/` and put the ID in [`kit.json`](the-hollow-that-answers-classic/kit.json). The game and tests stay in the kit.

Include [`listing.json`](the-hollow-that-answers-classic/listing.json) with `description`, `difficulty` and `duration`. You can add a `cover.webp`. Add the full folder name to the matching list in [`catalog.json`](catalog.json). The suffix belongs to the folder name. Keep the game ID unchanged.

Follow the [submission checklist](docs/contributing.md#submit-an-adventure) and open a pull request against `main`. [We review the submission](docs/contributing.md#review-a-contribution), test it on the website and publish accepted games in a separate website release.
