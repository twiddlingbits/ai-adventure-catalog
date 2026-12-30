# Take a Lantern Catalog

This repository contains the complete games published on [Take a Lantern](https://www.takealantern.com/). Each game folder holds its playable source, listing, cover and any media and tests.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. Playtest your game before submitting. Then open one pull request in this repository.

Upload one complete folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/).

**[See the submission checklist](docs/contributing.md)**

## Play from source

From a trusted clone of this repository, use Node.js 24 or newer. For example, play the TypeScript edition of *The Hollow That Answers* and run the same walkthroughs against both Classic editions.

```sh
npm ci --ignore-scripts
npx cak play the-hollow-that-answers-classic/game.ts --ansi
npx cak test the-hollow-that-answers-classic --both
```

To play the [JSON edition](the-hollow-that-answers-classic/adventure.json), use `adventure.json` in place of `game.ts`. The [Thinking edition](the-hollow-that-answers-thinking/) uses an [AI Game Master](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/PLAY.md).

The [Classic Hollow license](the-hollow-that-answers-classic/LICENSE) covers the [ported game source and walkthroughs](https://github.com/twiddlingbits/classic-adventure-kit/blob/main/docs/ports.md). See the [catalog license](LICENSE) for the tools and the terms for contributed work.
