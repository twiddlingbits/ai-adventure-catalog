# Universal Adventure Catalog

The [catalog](catalog.json) selects the editions and their order for Universal Adventure Interface (UAI) players, including Take a Lantern. Edit this file to change the three shelves. Each entry points to a reviewed publisher package. See [release status and index generation](docs/development-releases.md).

- **Thinking adventures** use the Thinking engine in [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). You write a module in plain English. An AI Game Master plays the characters and decides what happens when players try something.
- **Classic adventures** use [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit). You write the rules in JSON or TypeScript. A parser turns the player’s words into actions and your rules decide what happens.
- **Original adventures** run historical games through compatible engines. The publisher supplies the edition, its game data and the engine.

The game folders here support submissions and regression tests. For the UAI release, update the playable files in the owning publisher project and pin the reviewed package here. Generate the public index from the catalog. Keep private downloads out of the index.

## Submit an adventure

Publishing is free. Playtest your game before submitting. Then open one pull request in this repository.

Upload one complete folder ending in [`-thinking`](telling-the-bees-thinking/) or [`-classic`](the-hollow-that-answers-classic/).

[Write the card description and prepare your cover](docs/adventure-cards.md).

**[See the submission checklist](docs/contributing.md)**

## Licenses

The [catalog license](LICENSE) covers the catalog tools and their tests and documentation. Authors keep the rights to their games. See the [submission permissions](docs/contributing.md#permissions).
