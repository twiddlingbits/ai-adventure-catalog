# Universal Adventure Catalog

The Universal Adventure Catalog is a directory of text adventures that use the [Universal Adventure Interface (UAI)](https://github.com/twiddlingbits/universal-adventure-interface). You can browse games ranging from a 1970s classic like *Colossal Cave Adventure* to an illustrated RPG run by an AI Game Master.

With UAI, you can publish an adventure once and make it playable in a browser, a terminal, or someone else’s app. The catalog tells Take a Lantern and other apps where to find each edition and which engine it needs.

[Play on Take a Lantern](https://www.takealantern.com/) · [View the catalog](catalog.json) · [Submit a game](docs/contributing.md) · [Requirements](REQUIREMENTS.md)

## Who does what

| Who | Responsibility |
| --- | --- |
| Game authors and publishers | Create and test games. Keep the game files, artwork and audio in their own repositories and publish releases. |
| [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) and [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit) | Provide the game engines and tools for writing, testing and validating adventures. |
| Universal Adventure Catalog | Lists reviewed games from any publisher and links each edition to a specific release. |
| [Universal Adventure Interface](https://github.com/twiddlingbits/universal-adventure-interface) | Defines how a host app and a game engine work together. Its terminal and browser players can load and run compatible games. |
| [Take a Lantern](https://www.takealantern.com/) | Publishes games from the Universal Adventure Catalog. Maintains a list of trusted game engines. |

## Where the games live

One game can have several editions. For example, *The Hollow That Answers* has a Classic edition that follows written rules and a Thinking edition run by an AI Game Master.

| Game repository | What you’ll find there |
| --- | --- |
| [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) | *The Dragon’s Small Lair*, *Telling the Bees* and both editions of *The Hollow That Answers* |
| [Anthony Wood’s early adventures](https://github.com/twiddlingbits/uai-ports-aw-early-adventures) | Four TRS-80 games from 1983 |
| [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) | Two editions of *Colossal Cave Adventure* and the Scott Adams adventures |

## Submit an adventure

Anyone can submit a game. **You must attach your game package to a public GitHub Release.** A link to the source repository alone isn’t enough.

Follow the [publishing guide](docs/publishing.md) to build and attach `<package-name>-<version>.tgz`, then [request a catalog review](docs/contributing.md) with a link to the published release.

## The catalog.json format

[`catalog.json`](catalog.json) lists packages. Each package supplies its own games. Here’s a catalog with one package.

```json
{
  "version": 1,
  "packages": {
    "original-adventure-collection": {
      "github": "twiddlingbits/original-adventure-collection",
      "release": "latest"
    }
  }
}
```

| Field | Meaning |
| --- | --- |
| `version` | The catalog format version. Use `1`. |
| `packages` | One entry per game package. Each key must match the `name` in that package’s `package.json`. |
| `github` | The public repository in `owner/repository` form. You must attach the game package (`.tgz`) to a **public GitHub Release** in this repository. |
| `release` | Use `"latest"` to follow the newest full GitHub Release with a matching package, or specify a release’s Git tag to pin it. |
| `asset` | For a pin only, the exact filename of the attached `.tgz` archive. |
| `sha256` | For a pin only, the archive’s SHA-256 checksum as 64 lowercase hexadecimal characters. |

The package name tells the catalog which attachment to look for. In this example, the daily refresh looks for `original-adventure-collection-<version>.tgz`. It proposes the most recently published release with a matching attachment, skipping drafts and prereleases. The same repository can publish other packages under different names. See [how to pin a release](docs/development-releases.md#pin-one-release).

Every entry in the package’s `uai.listings` map points to a `listing.json` file. Each listing names its own engine. For example, the collection uses `original-adventure-collection/cave` for Colossal Cave and `original-adventure-collection/scott-free` for Scott Adams games. Both engines ship in the same archive and run independently.

### How the catalog finds *The Dragon’s Small Lair*

1. [`catalog.json`](catalog.json) lists the `lantern-games` package and points to the latest release in [Anthony Wood’s kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures). A catalog refresh records the exact release tag, archive filename and SHA-256 checksum in `resolved-catalog.json`.
2. The package’s [`package.json`](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) lists four editions under `uai.listings`. The key `the-dragons-small-lair-thinking` points to [`the-dragons-small-lair-thinking/listing.json`](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-dragons-small-lair-thinking/listing.json).
3. That listing gives the game its public ID, `dragon`, and edition, `thinking`. It names the engine `ai-adventure-kit/engine` and says the game requires an AI service.
4. When you play, the host starts the engine with `module.aak.md` from the same folder as the listing. The AI Game Master uses that file to run the adventure.

The [index generator](docs/publisher-validation.md#generate-the-uai-player-index) reads listings as data and groups games by engine. It produces `index.json` so players can search without downloading the games. The [maintainer guide](docs/maintaining.md) explains the checks for package updates, downloads and website links.
