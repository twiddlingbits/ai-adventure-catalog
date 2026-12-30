# Take a Lantern Catalog

This repository contains the catalog of games published on [Take a Lantern](https://www.takealantern.com/). There are two kinds of text adventures.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write your adventure in plain English, much like a tabletop RPG module. Players describe what they want to do. An AI Game Master uses your module to play the characters and decide what happens next.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You define the rules in JSON or write functions in TypeScript. A parser turns player commands into actions. AI can help interpret unfamiliar wording, but your rules decide what happens.

## Submit an adventure

Publishing on Take a Lantern is free. Start with the files for your kind of adventure.

- **AI** — Create a game folder under [`thinking/`](thinking/). Add `module.md` and put your playtest scenarios in `tests/`. You can also include illustrations, video and audio.
- **Classic** — Have your game and walkthroughs reviewed in Classic Adventure Kit. Once Take a Lantern registers the game, create `classic/<id>/` and put the registered ID in [`kit.json`](classic/the-hollow-that-answers/kit.json). The game files stay in Classic Adventure Kit.

Then follow the same [submission checklist](docs/contributing.md#submit-an-adventure) for either kind of adventure.

1. Add [`listing.json`](classic/the-hollow-that-answers/listing.json) to your game folder with just `description`, `difficulty` and `duration`. You can also include `cover.webp`.
2. Add the folder name to the `thinking` or `classic` list in [`catalog.json`](catalog.json).
3. [Run the catalog checks](docs/contributing.md#set-up-a-trusted-checkout) and open a pull request against `main`. Describe what you playtested and include credits and permissions for the material you submit. Leave out scripts, keys, private notes and player saves.

Once we review and merge your submission, we publish the game as part of a website release.
