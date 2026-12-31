# Take a Lantern Catalog

This repository contains the complete games published on [Take a Lantern](https://www.takealantern.com/). Each game folder holds its playable source, listing, cover and any media and tests.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. Playtest your game before submitting. Then open one pull request in this repository.

Upload one complete folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/).

**[See the submission checklist](docs/contributing.md)**

## Licenses

The [catalog license](LICENSE) covers the catalog tools and their tests and documentation. Authors keep the rights to their games. See the [submission permissions](docs/contributing.md#permissions).

The Classic edition of *The Hollow That Answers* has a [separate license](the-hollow-that-answers-classic/LICENSE) for its [source code and walkthroughs](https://github.com/twiddlingbits/classic-adventure-kit/blob/main/docs/ports.md).
