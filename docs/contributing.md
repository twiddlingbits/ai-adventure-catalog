# Submit an adventure

Publish your game in your own repository. [Open a catalog issue](https://github.com/twiddlingbits/universal-adventure-catalog/issues/new) with a link to your release, the game listing, credits, permissions and playtest results. Keep the source and media in your repository. A request for review does not by itself grant permission to republish your game. Catalog inclusion and hosting are separate decisions.

## List a published game

Maintainers check that the package and engine are supported first. The current Classic and Thinking shelves accept the `lantern-games` package. A different publisher needs a separate compatibility review and a change to the validation rules before its games can be listed.

1. Find the publisher’s GitHub release, archive filename and SHA-256 checksum. Check the release permissions and the game’s key in the package’s `uai.listings` map.
2. Edit [catalog.json](../catalog.json). Reference the release once in `packages`. Add the package name and game key to the appropriate shelf in `shelves`. If you update a shared release, check every game that uses it.
3. Run `node scripts/validate.mjs` using Node.js 24 or later. Open a catalog pull request with only the change to `catalog.json`. Include the release link, permissions and test results.

Keep stories, rules, art and walkthroughs with the publisher. See the [maintainer checklist](maintaining.md) for review and index generation.

## Permissions

You keep ownership of your work. You don’t need to release your game under the catalog’s [MIT license](../LICENSE).

By submitting your adventure, you give Take a Lantern nonexclusive, royalty-free permission to include it in our public GitHub repositories, publish and run it on Take a Lantern, and make the technical changes needed to do so.

You must have the right to grant that permission for everything you submit, including the game source, text, artwork, audio and video.

## Game files

The [publisher manifest](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/package.json) links game keys to their listings. The [cover guide](adventure-cards.md#prepare-the-cover) and [publisher checks](publisher-validation.md) describe the files a host needs.

## Example `listing.json`

See [Telling the Bees](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/telling-the-bees-thinking/listing.json) for a Thinking listing and [The Hollow That Answers](https://github.com/twiddlingbits/aw-uai-kit-adventures/blob/main/the-hollow-that-answers-classic/listing.json) for a Classic listing.
