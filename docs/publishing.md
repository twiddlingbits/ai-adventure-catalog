# Publish a game from GitHub

Use a public repository for your source and GitHub Releases for the package players download. A single package can contain several games, editions and engines. The Universal Adventure Interface (UAI) terminal player and Take a Lantern can read the same tested archive. You can publish a game without an npm account.

Install UAI and any kits you use through npm. During a prerelease review, install the reviewed UAI tarball in place of the registry version. Use Node.js 24 or newer. The publisher examples use npm 11.16.0. The [GitHub CLI](https://cli.github.com/) is needed only for uploading the draft.

## Set up the publisher once

In a project you trust, install a UAI version with the `uai release` command as a development dependency. Check `uai --help` with your project's binary. Ignore `dist/` in Git. Keep your game’s package name and listing keys stable across versions.

Here is a small example for a Classic game. Replace the repository name and game details. Supply a real test in `test/game.test.mjs` and a [listing](adventure-cards.md) that names your game and its engine.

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

The npm `private` flag prevents accidental registry publication. The repository and published game files will still be public. Inspect the actual archive. npm can include files such as the README and license automatically. Keep secrets, personal information, development notes, unlicensed material and unintended solutions out of public files and Git history.

Your `release:prepare` script runs with your permissions. Run it only in a reviewed publisher checkout. It must test the game and produce `dist/<package>-<version>.tgz`. Build the engine first when needed. Supply its compiled entry points and resources. A player should never have to run a publisher’s build or install scripts. If necessary, pack a clean runtime directory with an explicit list of files.

| Setting in `uaiRelease` | Use |
| --- | --- |
| `github` | Public GitHub owner and repository in lowercase, such as `your-account/harbor-games` |
| `packageDir` | Directory containing the game package manifest after preparation. Defaults to the repository root. |
| `tagPrefix` | Prefix before the package version. Defaults to `v`. Give each package in a collection a distinct prefix. |
| `notices` | Optional array of paths to trusted text or Markdown notices to include alongside the archive |

## Prepare and review

1. Commit the version, listings, playable files, tests and build instructions. Install dependencies and prepare any external build inputs first. Use a clean working tree.
2. Run `npm run release`. This runs the publisher checks locally with npm in offline mode. The UAI command verifies the packed manifest, listing identities and dates, entry files and bundled engine paths. It reads the package as data. Your own tests are responsible for gameplay and media.
3. Review `dist/release-review.json`. It lists the commit, edition keys, proposed catalog record and file hashes. `dist/SHA256SUMS` contains the archive checksum. Compare the archive contents with the files you meant to share. Check author credits, rights and compatibility with existing saves.
4. Try a clean installation using the reviewed archive. Install any required kit separately. Play the game in its supported hosts and check saved positions. If anything changes, prepare and review again. Use a new version for any change to a published package.

## Upload a draft after review

Push the reviewed commit to your repository’s default branch. Sign in to the GitHub CLI with access to that repository. From the same clean checkout, run the following command.

```sh
npm run release -- --draft
```

The command checks the local files against the review, verifies the GitHub repository and commit, then uploads a draft with the archive, checksum and any notices. It verifies the attachment hashes. A retry can add missing files to a matching unpublished draft. It stops for a conflicting file, tag or target. Review any partial draft on GitHub before retrying. The command never publishes a release.

After final approval, check the target commit, tag, attachments and notes on GitHub and choose **Publish release**. Confirm the asset downloads without signing in and its SHA-256 matches the reviewed archive. Keep published tags and assets unchanged.

## Request catalog inclusion

[Submit your game](contributing.md) with the release link and test results. For a repository that publishes regular updates, a maintainer can add `{"github":"owner/harbor-games","release":"latest"}` under its package name in [catalog.json](../catalog.json). To pin one version, use the exact `catalog` record from the review instead. The catalog generator records the chosen tag, archive name and SHA-256 in `resolved-catalog.json`. Review changes to the release and its contents when updating. Engine changes require separate host approval. The catalog includes every edition named in the package’s `uai.listings` map. The generator reads each listing’s engine to group the games. To leave an edition out, omit it and its listing from the public package. A website separately reviews executable code and decides what it hosts. See the [maintainer checks](maintaining.md).

## Working examples

- [Kit adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) package three Thinking editions and a Classic JSON game with their playable media.
- [Early TRS-80 adventures](https://github.com/twiddlingbits/uai-ports-aw-early-adventures) ship four programs and two engines with Node and browser builds.
- [Original Adventure Collection](https://github.com/twiddlingbits/original-adventure-collection) packages both Colossal Cave editions and the Scott Adams adventures together. Each listing selects the Cave or ScottFree engine.
