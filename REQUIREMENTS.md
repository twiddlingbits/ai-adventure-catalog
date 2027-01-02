# Universal Adventure Catalog requirements

## Purpose

Help players find text adventures that use the Universal Adventure Interface. Anyone can submit a package from their own public GitHub repository. The catalog supports multiple publishers, including several using the same game engine.

## Who owns what

- The publisher owns the games, listings, artwork, media, tests and releases. The publisher is responsible for game quality, rights, compatibility and fixes.
- The catalog maintains the list of packages and builds a searchable index. It does not store game files or run publisher code.
- The Universal Adventure Interface defines how a player communicates with an engine. Its players use the index for discovery.
- Take a Lantern publishes games from the catalog and maintains its trusted engine list. Each host controls which executable code it runs.

## One entry per package

1. Keep only the format version and package references in [catalog.json](catalog.json). A publisher can supply one game or several, including games made with different engines.
2. Include every game in a published package. The publisher must put only games intended for listing in the archive and declare each listing once in `package.json` under `uai.listings`.
3. A key in `uai.listings` is local to its package. The public identity is the pair of `id` and `edition` in the listing. Two publishers may use the same local key. Two listings cannot claim the same public identity.
4. Read the title, engine, entry file and other game details from the listing. Group games by their engine under Thinking, Classic or Original. Preserve package order and then listing order within each group. Authors do not repeat a category in their listings.

## Updates

- `"release": "latest"` follows the most recently published full GitHub release containing the package. Ignore drafts, releases marked as prereleases and releases for other packages. A publisher can fix a game with a new release without editing the catalog.
- A fixed reference names the exact GitHub release, archive and SHA-256 checksum. Leave it unchanged until the reference is edited.
- Resolve releases when refreshing the catalog. Record exact references in `resolved-catalog.json` and generate `index.json` from the same verified archives. Browsing and starting a game do not trigger a search for a new version.
- Verify package identity, checksums, listing structure, supported engine names and unique edition identities. A malformed or ambiguous release must produce a clear error. The catalog does not test gameplay, guarantee an update works or roll back a game on the publisher’s behalf.
- Keep catalog inclusion, permission to distribute an archive, website links and trust in executable code separate. Updating a game grants no new execution privileges.

See [Publish a game](README.md#publish-a-game) and [Maintain the catalog](README.md#maintain-the-catalog) for procedures.
