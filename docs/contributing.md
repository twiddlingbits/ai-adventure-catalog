# Submit an adventure

[Publish your game](publishing.md) in your own repository. [Open a catalog issue](https://github.com/twiddlingbits/universal-adventure-catalog/issues/new) with a link to your release, the game listing, credits, permissions and playtest results. Keep the source and media in your repository. A request for review does not by itself grant permission to republish your game. Catalog inclusion and hosting are separate decisions.

## List a published game

Any publisher can submit a game that uses a supported engine. A new engine needs a separate review. You can open an issue as described above or propose the catalog change yourself.

1. Publish the package in a GitHub release. Include only games intended for the catalog. Declare every game once under `uai.listings` in the package’s `package.json`.
2. Edit [catalog.json](../catalog.json). Under `packages`, use the name from `package.json`. To track new releases, add a record such as `"harbor-games": {"github":"your-account/harbor-games","release":"latest"}`. The catalog picks up later releases during its regular refresh. For a fixed version, use the [exact release reference](development-releases.md).
3. Run `node scripts/validate.mjs` using Node.js 24 or later. Open a catalog pull request with only the change to `catalog.json`. Include the release link, permissions and test results.

Two packages can use the same game key. Each public game ID and edition pair must be unique. Keep stories, rules, art and walkthroughs with the publisher. See the [maintainer checklist](maintaining.md) for review and index generation.

## Permissions

You keep ownership of your work. You don’t need to release your game under the catalog’s [MIT license](../LICENSE).

Listing your game in the catalog does not grant Take a Lantern permission to host it. If you also request hosting, provide separate nonexclusive, royalty-free permission to include the game in our public GitHub repositories, publish and run it on Take a Lantern, and make the technical changes needed to do so.

You must have the right to grant that permission for everything you submit, including the game source, text, artwork, audio and video.

## Game files

This [example publisher manifest](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) links game keys to their listings. The [cover guide](adventure-cards.md#prepare-the-cover) and [publisher checks](publisher-validation.md) describe the files a host needs.

## Example `listing.json`

See [Telling the Bees](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/telling-the-bees-thinking/listing.json) for a Thinking listing and [The Hollow That Answers](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-hollow-that-answers-classic/listing.json) for a Classic listing.
