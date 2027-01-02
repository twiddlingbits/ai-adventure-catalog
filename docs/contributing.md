# Submit an adventure

[Publish your game](publishing.md) in your own repository. [Open a catalog issue](https://github.com/twiddlingbits/universal-adventure-catalog/issues/new) with a link to your release, the game listing, credits, permissions and playtest results. Keep the source and media in your repository. A request for review does not by itself grant permission to republish your game. Catalog inclusion and hosting are separate decisions.

## List a published game

Any publisher can submit a game that uses a supported engine. A new engine needs a separate review. You can open an issue as described above or propose the catalog change yourself.

1. Find the publisher’s GitHub release, archive filename and SHA-256 checksum. Check the release permissions and the game’s key in the package’s `uai.listings` map.
2. Edit [catalog.json](../catalog.json). Add the release once under `packages`, using the package name from its manifest. Find the appropriate entry in `categories` and add a reference to its `editions` list. For example, `{"package":"harbor-games","gameKey":"harbor"}` selects the listing named `harbor` from the [example publisher](publishing.md#set-up-the-publisher-once). Check every selected game in the package when you update its release.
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
