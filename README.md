# Universal Adventure Catalog

The Universal Adventure Catalog is a directory of text adventures that use the [Universal Adventure Interface (UAI)](https://github.com/twiddlingbits/universal-adventure-interface). It tells Take a Lantern and the UAI terminal and browser players which games are available and where to find each edition.

[Play on Take a Lantern](https://www.takealantern.com/) · [View the catalog](catalog.json) · [Submit a game](docs/contributing.md) · [Requirements](REQUIREMENTS.md)

## Who does what

| Who | Responsibility |
| --- | --- |
| Game authors and publishers | Create and test games. Keep the game files, artwork and audio in their own repositories and publish releases. |
| [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) and [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit) | Provide the game engines and tools for writing, testing and validating adventures. |
| Universal Adventure Catalog | Lists reviewed games from any publisher and links each edition to a specific release. |
| [Universal Adventure Interface](https://github.com/twiddlingbits/universal-adventure-interface) | Defines how players and engines work together. Its terminal and browser players can load and run compatible games. |
| [Take a Lantern](https://www.takealantern.com/) | Publishes games from the Universal Adventure Catalog. Maintains a list of trusted game engines. |

## Where the games live

One game can have several editions. For example, *The Hollow That Answers* has a Classic edition that follows written rules and a Thinking edition run by an AI Game Master.

| Game repository | What you’ll find there |
| --- | --- |
| [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) | *The Dragon’s Small Lair*, *Telling the Bees* and both editions of *The Hollow That Answers* |
| [Anthony Wood’s early adventures](https://github.com/twiddlingbits/uai-ports-aw-early-adventures) | Four TRS-80 games from 1983 |
| [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) | Two editions of *Colossal Cave Adventure* |

## Submit an adventure

Anyone can submit a game. **You must attach your game package to a public GitHub Release.** A link to the source repository alone isn’t enough.

Follow the [publishing guide](docs/publishing.md) to build and attach `<package-name>-<version>.tgz`, then [request a catalog review](docs/contributing.md) with a link to the published release.

## How it works

[`catalog.json`](catalog.json) lists each game package once. Each package supplies all the games it lists. With `"release": "latest"`, the next daily refresh proposes the author’s newly published release. A maintainer can also pin a package to a specific release.

### How the catalog finds *The Dragon’s Small Lair*

1. [`catalog.json`](catalog.json) lists the `lantern-games` package and points to the latest release in [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures). A catalog refresh records the exact release tag, archive filename and SHA-256 checksum in `resolved-catalog.json`.
2. The package’s [`package.json`](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) lists four editions under `uai.listings`. The key `the-dragons-small-lair-thinking` points to [`the-dragons-small-lair-thinking/listing.json`](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-dragons-small-lair-thinking/listing.json).
3. That listing gives the game its public ID, `dragon`, and edition, `thinking`. It names the engine `ai-adventure-kit/engine` and says the game requires an AI service.
4. When you play, the host starts the engine with `module.aak.md` from the same folder as the listing. The AI Game Master uses that file to run the adventure.

The [index generator](docs/publisher-validation.md#generate-the-uai-player-index) reads listings as data and groups games by engine. It produces `index.json` so players can search without downloading the games. The [maintainer guide](docs/maintaining.md) explains the checks for package updates, downloads and website links.
