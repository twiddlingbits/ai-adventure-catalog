# Universal Adventure Catalog

The Universal Adventure Catalog is a directory of text adventures that use the [Universal Adventure Interface (UAI)](https://github.com/twiddlingbits/universal-adventure-interface). It tells Take a Lantern and the UAI terminal and browser players which games are available and where to find each edition.

[Play on Take a Lantern](https://www.takealantern.com/) · [View the catalog](catalog.json) · [Submit a game](docs/contributing.md)

## Who does what

| Who | Responsibility |
| --- | --- |
| Game authors and publishers | Create and test games. Keep the game files, artwork and audio in their own repositories and publish releases. |
| [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) and [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit) | Provide the game engines and tools for writing, testing and validating adventures. |
| Universal Adventure Catalog | Lists reviewed games from any publisher and links each edition to a specific release. |
| [Universal Adventure Interface](https://github.com/twiddlingbits/universal-adventure-interface) | Defines how players and engines work together. Its terminal and browser players can load and run compatible games. |
| [Take a Lantern](https://www.takealantern.com/) | Chooses which games to host and which engines to run on the website. |

## Where the games live

One game can have several editions. For example, *The Hollow That Answers* has a Classic edition that follows written rules and a Thinking edition run by an AI Game Master.

| Game repository | What you’ll find there |
| --- | --- |
| [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) | *The Dragon’s Small Lair*, *Telling the Bees* and both editions of *The Hollow That Answers* |
| [Anthony Wood’s early adventures](https://github.com/twiddlingbits/uai-ports-aw-early-adventures) | Four TRS-80 games from 1983, including *Germany 1942* |
| [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) | Two editions of *Colossal Cave Adventure* |

## Submit an adventure

Anyone can submit a game. [Publish your game](docs/publishing.md) in your own repository, then [request a catalog review](docs/contributing.md) with a link to your GitHub release. Take a Lantern reviews games separately for hosting.

## How it works

[`catalog.json`](catalog.json) lists each game package once. The catalog includes every game listed in that package. To fix a game, the author publishes a new package. Updating the package reference picks up the changes for all its games.

For example, here’s how a player finds *Germany 1942*.

1. **Find the release.** The `aw-early-adventures` record in [`catalog.json`](catalog.json) gives the GitHub repository, release tag, archive filename and SHA-256 checksum.
2. **Find the game.** In the verified archive, [`package.json`](https://github.com/twiddlingbits/uai-ports-aw-early-adventures/blob/main/package.json) lists four games under `uai.listings`. The `germany-1942` entry points to [`microadv/games/germany-1942/listing.json`](https://github.com/twiddlingbits/uai-ports-aw-early-adventures/blob/main/microadv/games/germany-1942/listing.json).
3. **Open the game.** The listing identifies the engine as `aw-early-adventures/microadv` and the game file as `GERMDSK.CMD` in the same folder. A player that supports this engine can open the game.

The [index generator](docs/publisher-validation.md#generate-the-uai-player-index) reads listings as data and groups games by engine. It produces `index.json` so players can search without downloading the games. The [maintainer guide](docs/maintaining.md) explains the checks for package updates, downloads and website links.
