# UAI Adventure Catalog

The [catalog](catalog.json) selects the editions and reading order for [Take a Lantern](https://www.takealantern.com/). Thinking and Classic game folders contain source, listings, covers and tests. The Original shelf points to historical publisher packages. See [release status](docs/development-releases.md) for availability.

- **AI adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.

## Submit an adventure

Publishing is free. Playtest your game before submitting. Then open one pull request in this repository.

Upload one complete folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/).

[Write the card description and prepare your cover](docs/adventure-cards.md).

**[See the submission checklist](docs/contributing.md)**

## Licenses

The [catalog license](LICENSE) covers the catalog tools and their tests and documentation. Authors keep the rights to their games. See the [submission permissions](docs/contributing.md#permissions).
