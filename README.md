# Take a Lantern Catalog

This repository is the catalog of games published on [Take a Lantern](https://www.takealantern.com/). It includes two kinds of text adventures.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. Playtest your game yourself and ask an AI assistant to try it too. Then open one pull request in this repository.

Each game has its own top-level folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/).

**[See the submission checklist and example `listing.json`](docs/contributing.md)**
