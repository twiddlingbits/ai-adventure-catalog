# Maintain the catalog

## Catalog development and updates

[Catalog entries](development-releases.md) identify packages. Each package supplies every game declared under `uai.listings` in its `package.json`. The generator groups games by engine under Thinking, Classic or Original. Within each group it follows package order, then listing order.

Publish game fixes in the publisher repository. Packages tracking `latest` need no edit to `catalog.json` when their authors release a new version. The publisher owns playtesting and fixes.

## Check the proposed merge

Use Node.js 24 or later and Python 3 in a trusted checkout. The tests use local fixtures.

```sh
node scripts/validate.mjs
node --test tests/*.test.mjs
```

For a submission, run `node scripts/validate.mjs ../candidate` from the trusted checkout. The command checks the candidate commit’s package references without downloading games. A submission may add or update packages in `catalog.json`. Handle package removals separately.

## Refresh the catalog

For the initial release, run the following command from the catalog repository, using a new folder outside the checkout.

```sh
node scripts/refresh.mjs ../refresh
```

The command reads public GitHub releases, verifies each archive and writes three outputs.

| Output | Purpose |
| --- | --- |
| `resolved-catalog.json` | Exact releases and checksums for hosts such as Take a Lantern |
| `index.json` | Searchable game listings for players |
| `archives/` | Temporary local downloads for verification |

Initially there are no website or download links. To include them, supply the [approved archive checksums and hosted editions](publisher-validation.md#generate-the-uai-player-index) to the refresh command or regenerate the index from the downloaded archives. Include only the two JSON files in the initial catalog release.

After the first release, use the following command to retain existing approvals where possible.

```sh
node scripts/refresh.mjs ../next-refresh --previous=index.json
```

The [refresh workflow](../.github/workflows/refresh.yml) checks daily and can also be started manually. It proposes changes to the two generated files in a pull request. It requires GitHub Actions permission to create pull requests. A maintainer merges the update. The workflow waits for any open refresh request before proposing another.

## Review a release

1. Compare the changed package references and listings. Check that additions or removals match the publisher’s intent. The checks reject ambiguous archives, checksum mismatches, undeclared listings and duplicate public identities.
2. Downloads carry forward only for unchanged checksums from the same repository and package. Review a new archive before enabling its download. An existing website link can carry forward only when the previous index identifies the same publisher, package, game key, public edition and engine. Supply explicit approvals for web-only entries whose publisher cannot be verified from the prior index.
3. Check the [generated index](publisher-validation.md#generate-the-uai-player-index) with a clean player. Commit `resolved-catalog.json` and `index.json` together. Leave all archives outside the repository.

The catalog reads package data without executing game code. Host engine approval and website deployment are separate operations.
