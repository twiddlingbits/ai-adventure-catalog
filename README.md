# Universal Adventure Catalog

[**Open the game directory**](catalog.json) · [Play on Take a Lantern](https://www.takealantern.com/)

This directory tells players which adventures are available and where to find them. Publishers keep the games, artwork, sound and tests in their own repositories.

## How it works

[`catalog.json`](catalog.json) lists the games in order on three shelves — Thinking, Classic and Original. Each entry names a publisher package and a game in that package.

```json
{
  "package": "lantern-games",
  "game": "the-hollow-that-answers-classic"
}
```

The package record gives the GitHub repository, release, archive filename and SHA-256 checksum. The [publisher’s manifest](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) points to the [game listing](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-hollow-that-answers-classic/listing.json).

Players browse a generated `index.json` without downloading the games. [Release instructions](docs/maintaining.md) explain how to build and verify it.

## Submit an adventure

Keep your game in your own repository. [Request a catalog review](docs/contributing.md) with a link to your release. [AW UAI Kit Adventures](https://github.com/twiddlingbits/aw-uai-kit-adventures) is one publisher in the directory.
