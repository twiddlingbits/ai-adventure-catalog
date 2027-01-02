# Maintain the catalog

## Catalog development and updates

Edit [catalog.json](../catalog.json) to select published editions and set their order. Change a game’s title, description, cover or source in the publisher repository. When its publisher releases a new archive, review every selected edition that uses it before changing the package record.

## Check the proposed merge

Use Node.js 24 or later in a trusted checkout. No package installation is required.

```sh
node scripts/validate.mjs
node --test tests/*.test.mjs
```

For a submission, run `node scripts/validate.mjs ../candidate` from the trusted checkout. Both checkouts must contain the intended commits. The check reads the candidate’s Git tree and JSON only. It rejects changes outside `catalog.json`, missing selections, invalid package references and duplicate package and game key pairs. Review removals separately.

## Review a release

1. Check the publisher, release tag, exact asset and checksum. Confirm that every game key resolves in `uai.listings`. Read the credits, license, playtest results and save compatibility notes.
2. Check the [listings, covers](adventure-cards.md) and [publisher files](publisher-validation.md). The publisher runs game tests. The host decides which engines may execute.
3. [Generate the index](publisher-validation.md#generate-the-uai-player-index) from the verified archives outside the checkout. Verify the order of categories and editions, search, links and download permissions with a clean player. Publish the reviewed output as `index.json` alongside the matching directory revision.

A website deployment is a separate operation. Keep the previous reviewed catalog revision available for rollback.
