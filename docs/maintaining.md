# Maintain the catalog

## Catalog development and updates

Each package in [catalog.json](../catalog.json) contributes every listing declared in its `package.json`. The generator uses each listing’s engine to group games under Thinking, Classic or Original. Within each group it follows package order, then the order of entries in `uai.listings`.

Make game changes in the publisher repository. When the publisher releases an update, replace the package’s `release`, `asset` and `sha256`. Regenerate the index and compare the results with the previous version. Check the games that changed, including any additions or removals.

## Check the proposed merge

Use Node.js 24 or later in a trusted checkout. No package installation is required.

```sh
node scripts/validate.mjs
node --test tests/*.test.mjs
```

For a submission, run `node scripts/validate.mjs ../candidate` from the trusted checkout. Both checkouts must contain the intended commits. The check reads the candidate’s Git tree and JSON only. It checks package references without downloading games. It rejects changes outside `catalog.json` and removal of existing packages. Review package removals separately.

## Review a release

1. Check the publisher, release tag, exact asset and checksum. Check changes to credits, license, playtest results and save compatibility notes.
2. Check the [listings, covers](adventure-cards.md) and [publisher files](publisher-validation.md). The publisher runs game tests. The host decides which engines may execute.
3. [Generate the index](publisher-validation.md#generate-the-uai-player-index) from the verified archives outside the checkout. Verify the order of categories and editions, search, links and download permissions with a clean player. Publish the reviewed output as `index.json` alongside the matching directory revision.

A website deployment is a separate operation. Keep the previous reviewed catalog revision available for rollback.
