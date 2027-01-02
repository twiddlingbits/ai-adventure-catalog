# Catalog releases for the UAI development deployment

Use [catalog.json](../catalog.json) for the local rehearsal, development and eventual production release. This is the only editable list. Its ordered shelves are `thinking`, `classic` and `original`. Each item selects one package and a key from its `uai.listings` map. Each package has one reviewed GitHub release, asset and SHA-256 digest under `packages`. Ten editions currently share three packages. Changing a class or order should never change edition identity or save keys.

Local author testing can use installed working copies. For release testing use the same pinned artifacts in a clean environment, validate them, and promote the tested revision as a unit. A generated public index must omit private downloads. An entry here grants no right to redistribute its files.

These are **local release candidates**. The referenced assets have not been published. Do not treat this file as a list of downloadable releases. The live site remains pinned to its previous four-game revision until the new build is approved. The four-edition publisher validator checks the AW UAI Kit Adventures source and pack. The historical adapters validate the remaining six entries.

The website sync job reads this data alongside the website's separately reviewed engine approvals. A catalog change cannot authorize code. Keep each release immutable. Review its selector, game and edition, companion files, license, cover, update date, engine and walkthroughs before replacing a pointer. A package can supply several games or several engines. Changes in an upstream repository alone must not change the deployed library.

Test a release by supplying this file and the reviewed archive cache to the Take a Lantern operator job described in the site's `docs/catalog-synchronization.md`. For public launch, replace the candidate pointers with verified published assets. The historical teaching fixtures and operator tests do not belong on the shelves.
