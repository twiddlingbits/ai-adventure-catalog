# Catalog releases for the UAI development deployment

[The development catalog](../catalog.development.json) selects ten editions from three reviewed package archives. Each entry supplies an exact GitHub release, asset name and SHA-256 digest plus a selector from the package's `uai.listings` map. The selectors are independent of folder names. The shelves use stable IDs and preserve the order of the entries.

These are **local release candidates**. The referenced assets have not been published. Do not treat this file as a list of downloadable releases. The existing `catalog.json` remains in use by the live site. The four-edition publisher validator checks the Lantern Games source and pack. The historical adapters validate the remaining six entries.

The website sync job reads this data alongside the website's separately reviewed engine approvals. A catalog change cannot authorize code. Keep each release immutable. Review its selector, game and edition, companion files, license, cover, update date, engine and walkthroughs before replacing a pointer. A package can supply several games or several engines. Changes in an upstream repository alone must not change the deployed library.

Test a release by supplying this file and the reviewed archive cache to the Take a Lantern operator job described in the site's `docs/catalog-synchronization.md`. For public launch, replace the candidate pointers with verified published assets. The historical teaching fixtures and operator tests do not belong on the shelves.
