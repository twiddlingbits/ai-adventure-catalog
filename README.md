# Universal Adventure Catalog

The Universal Adventure Catalog is a directory of text adventures for the [Universal Adventure Interface (UAI)](https://github.com/twiddlingbits/universal-adventure-interface). It tells Take a Lantern and the UAI terminal and browser players which games are available and where to find each edition.

[Play on Take a Lantern](https://www.takealantern.com/) · [View the catalog](catalog.json) · [Submit a game](docs/contributing.md)

## Where the games live

Authors keep their games, artwork, audio and tests in their own repositories. One game can have several editions. For example, *The Hollow That Answers* has a Classic edition that follows written rules and a Thinking edition run by an AI Game Master.

| Game repository | What you’ll find there |
| --- | --- |
| [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) | *The Dragon’s Small Lair*, *Telling the Bees* and both editions of *The Hollow That Answers* |
| [Anthony Wood’s early adventures](https://github.com/twiddlingbits/uai-ports-aw-early-adventures) | Four TRS-80 games from 1983, including *Germany 1942* |
| [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) | Two editions of *Colossal Cave Adventure* |

## Submit an adventure

You can write a game with [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) or [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit). [Publish your game](docs/publishing.md) in your own repository, then [request a catalog review](docs/contributing.md) with a link to your GitHub release.

## How it works

[`catalog.json`](catalog.json) groups games into Thinking, Classic and Original adventures. It sets the order in which games appear and identifies the release that contains each edition. The [maintainer guide](docs/maintaining.md) explains how to check the releases and generate `index.json` so players can search the catalog without downloading any games.
