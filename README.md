# Take a Lantern Catalog

This repository is the catalog of games published on [Take a Lantern](https://www.takealantern.com/). It includes two kinds of text adventures.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. Both kinds of game start with **one pull request in this repository**.

1. Playtest the adventure yourself. Ask an AI assistant to try it too, without seeing the solution.
2. Create a top-level folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/). Include [`listing.json`](the-hollow-that-answers-classic/listing.json) and `cover.webp`. See the [submission checklist](docs/contributing.md) for the game files to include.
3. Open a pull request against `main`. Tell us what you and the AI tried and include credits and permission to share the game.

We review the game, add it to the catalog and test it on the website before publishing.
