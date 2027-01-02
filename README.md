# Universal Adventure Catalog

The Universal Adventure Catalog is the authoritative list of publicly available games that use the [Universal Adventure Interface (UAI)](https://github.com/twiddlingbits/universal-adventure-interface). You can browse games ranging from a 1970s classic like *Colossal Cave Adventure* to an illustrated RPG run by an AI Game Master.

With UAI, you can publish an adventure once and make it playable in a browser, a terminal, or someone else’s app.

[Play on Take a Lantern](https://www.takealantern.com/) · [View the catalog](catalog.json) · [Publish a game](#publish-a-game) · [Submit an adventure](#submit-an-adventure) · [Catalog format](#the-catalogjson-format) · [Requirements](REQUIREMENTS.md)

## Who does what

| Who | Responsibility |
| --- | --- |
| Game authors and publishers | Create and test games. Keep the game files, artwork and audio in their own repositories and publish releases. |
| [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) and [AI Adventure Kit](https://github.com/twiddlingbits/ai-adventure-kit) | Provide the game engines and tools for writing, testing and validating adventures. |
| Universal Adventure Catalog | Lists reviewed games from any publisher and links each edition to a specific release. |
| [Universal Adventure Interface](https://github.com/twiddlingbits/universal-adventure-interface) | Defines how a host app and a game engine work together. Its terminal and browser players can load and run compatible games. |
| [Take a Lantern](https://www.takealantern.com/) | Publishes games from the Universal Adventure Catalog. Maintains a list of trusted game engines. |

## Where games are published

Game authors maintain their own GitHub repositories and publish their games as downloadable packages using GitHub Releases. The catalog discovers every game listed in each package. A package can contain multiple games, editions and game engines.

### Example game repositories

- [Some Adventure Kit games](https://github.com/twiddlingbits/aw-uai-kit-adventures) — Classic and AI-powered adventures.
- [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) — Colossal Cave and Scott Adams adventures.

## Submit an adventure

Anyone can submit a game. **Attach your game package to a public GitHub Release.** A source repository or Git tag alone isn’t enough. If you haven’t published a package yet, follow [Publish a game](#publish-a-game).

[Open a catalog issue](https://github.com/twiddlingbits/universal-adventure-catalog/issues/new) with the release link, listings, credits, permissions and playtest results. Mention any new engine so maintainers can review it.

You can also open a pull request. Add your package to [`catalog.json`](catalog.json), run `node scripts/validate.mjs` with Node.js 24 or later and include the same information. Change only `catalog.json`. Keep game files, artwork, media and tests in your repository.

### Permissions

You retain ownership of your game. The [catalog’s MIT license](LICENSE) covers the catalog tools, tests and documentation. Listing a game gives no permission to redistribute or host it.

If you request hosting on Take a Lantern, include nonexclusive, royalty-free permission to include the game in our public GitHub repositories, run and publish it on Take a Lantern and make necessary technical changes. Make sure you can grant those rights for the game and all its media.

## The catalog.json format

[`catalog.json`](catalog.json) has one entry per package. For example, this entry covers both engines and every game in the Original Adventure Collection.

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
| `version` | Catalog format version. Use `1`. |
| `packages` | Each key must match the `name` in the publisher’s `package.json`. |
| `github` | Lowercase `owner/repository`. You must attach the package to a **public GitHub Release** in this repository. |
| `release` | Use `"latest"` to follow updates or a release’s Git tag to pin one version. |
| `asset` | For a pin only, the exact filename of the attached `.tgz` archive. |
| `sha256` | For a pin only, the archive’s SHA-256 checksum in 64 lowercase hexadecimal characters. |

The daily refresh finds the most recently published full release with a matching `<package-name>-<version>.tgz` attachment. It skips drafts, prereleases and unrelated packages in the same repository. The release must have exactly one matching archive with a GitHub SHA-256 digest.

To update a game tracked by `"latest"`, publish a new package version. The refresh proposes the update without changing `catalog.json`.

### Pin one release

Copy the package record from the publisher’s `dist/release-review.json` under `catalog` into `packages`. Confirm the tag, filename and checksum match the public download. To follow updates again, set `release` to `"latest"` and remove `asset` and `sha256`.

### How the catalog finds *The Dragon’s Small Lair*

1. [`catalog.json`](catalog.json) names the `lantern-games` package. The refresh records the exact release, archive and checksum in `resolved-catalog.json`.
2. The publisher’s [`package.json`](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) maps the key `the-dragons-small-lair-thinking` in `uai.listings` to [the game’s listing](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-dragons-small-lair-thinking/listing.json).
3. The listing identifies the game as `dragon`, edition `thinking`. It names `ai-adventure-kit/engine`, requires an AI service and tells the host to open `module.aak.md` beside the listing.

## Publish a game

To publish a game, create a package containing your adventure, its listing and any supporting media. Attach the package to a public GitHub Release, then [submit it to the Universal Adventure Catalog](#submit-an-adventure).

You can publish multiple games in a single package.

### Game listings

Declare each `listing.json` once in `package.json` under `uai.listings`. Include only editions you want listed. A key such as `harbor` belongs to its package. The combination of `id` and `edition` must be unique across the catalog.

Each listing chooses its engine. For example, the Original Adventure Collection ships two independent engines, `original-adventure-collection/cave` and `original-adventure-collection/scott-free`.

For a kit adventure, match `id` and `title` to the game source. Include `edition`, `engine`, `entry`, `requires`, `description`, `difficulty`, `duration` and `updated`.

| Example listing | `engine` | `entry` | `requires` |
| --- | --- | --- | --- |
| [Classic](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-hollow-that-answers-classic/listing.json) | `classic-adventure-kit/engine` | `adventure.cak.json` | `[]` |
| [Thinking](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/telling-the-bees-thinking/listing.json) | `ai-adventure-kit/engine` | `module.aak.md` | `["ai"]` |

Describe the goal in 15–30 words without spoilers. Use playtests to estimate duration and select Easy, Moderate, Hard or Expert.

### Dating an edition

Set `updated` to the last change to the playable story, rules, puzzles or in-game media. Use a real date such as `"2026-12-27"`. Preserve known historical precision with `"1983"` or `"1983-08"`. Keep the existing date when only the packaging, listing copy, cover or engine changes.

### Prepare the cover

Place `cover.webp` beside each Classic or Thinking listing. Historical editions may omit it. Aim for a 16:9 landscape image, 768 × 432 pixels and 200 KB or less. Keep the subject near the center. Avoid lettering and spoilers. Check the crop on a phone.

Credit the artist and source, document permissions and edits, and suggest short alt text in your submission. Identify generated artwork and keep the [prompt history](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/ILLUSTRATIONS.md#keep-a-prompt-history) with the source.

### Prepare the package

Use Node.js 24 or later and install any kit your game uses. To add the `uai release` command to your project, run `npm install --save-dev universal-adventure-interface` in your game repository or install a locally built UAI archive.

Adapt this Classic example in your `package.json`. Supply your own game, tests and repository. Add `dist/` to `.gitignore`.

```json
{
  "name": "harbor-games",
  "version": "1.0.0",
  "private": true,
  "files": ["harbor-classic/listing.json", "harbor-classic/adventure.cak.json", "harbor-classic/cover.webp"],
  "uai": { "listings": { "harbor": "./harbor-classic/listing.json" } },
  "uaiRelease": { "github": "your-account/harbor-games" },
  "scripts": {
    "test": "node --test test/game.test.mjs",
    "release:prepare": "npm test && npm pack --ignore-scripts --pack-destination dist",
    "release": "uai release"
  }
}
```

`private` prevents accidental npm publication. The GitHub files are public. Include all playable media and compiled engine files. Keep tests, TypeScript source, credentials and private notes out of the archive.

Under `uaiRelease`, set `packageDir` if the prepared package lives outside the repository root. The default `tagPrefix` is `v`. Use distinct prefixes for multiple packages in one repository. List additional credit or license files in `notices`.

### Release on GitHub

1. From your clean, committed checkout, run `npm run release`. Your `release:prepare` script runs locally with your permissions. Run it only on trusted source.
2. Inspect the archive, `dist/release-review.json` and `dist/SHA256SUMS`. Test a fresh installation, including media and saved games.
3. Push the reviewed commit to the default branch. Sign in with the [GitHub CLI](https://cli.github.com/) and run `npm run release -- --draft` to upload the verified files as a draft.
4. Review the tag, commit, attachments and notices on GitHub. Choose **Publish release**. Verify the download and checksum while signed out, then [submit your adventure](#submit-an-adventure). Give each subsequent release a new version.

## Maintain the catalog
Use Node.js 24 or later and Python 3 in a trusted catalog checkout. Run `node scripts/validate.mjs` and `node --test tests/*.test.mjs`. Check a proposed submission from this checkout with `node scripts/validate.mjs ../candidate`. The catalog reads package data without running publisher code.

### Check a game package
For Classic and Thinking games, run `node scripts/validate-publisher.mjs ../your-game ../extracted/package` to compare the source with a verified extraction of the archive. Omit the last path to check just the source. The validator checks the listing, entry, cover, media references and file hashes. Publishers test playability and fix game issues.

### Refresh the catalog
Run `node scripts/refresh.mjs ../refresh` with a new output folder outside the repository. The command downloads packages to `../refresh/archives/` and writes two files.
- `resolved-catalog.json` records exact releases and checksums.
- `index.json` lets players search without downloading games. It groups editions by engine under Thinking, Classic or Original, preserving package and listing order within each group.

### Generate the UAI player index
The first refresh omits download and website links. To rebuild the index from verified archives, run `node scripts/public-index.mjs ../refresh/archives ../refresh/checked-index.json` with a new output filename.
- Append each approved archive’s full SHA-256 to allow downloads. A changed archive requires a new approval.
- Append `--hosted=dragon/thinking` for a verified website link, using the actual game ID and edition. Hosts independently decide which engines to run.
- Check the result with a clean UAI installation. Commit the reviewed index as `index.json` alongside `resolved-catalog.json`. Keep the archives outside Git.
- For later updates, run `node scripts/refresh.mjs ../next-refresh --previous=index.json`. Download approvals require the same publisher, package and checksum. Website links carry forward only when the publisher, package, game key, public edition and engine still match.
- The [daily workflow](.github/workflows/refresh.yml) needs permission to open pull requests. Review changed listings and approvals before merging.
