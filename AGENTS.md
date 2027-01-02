# Universal Adventure Catalog

This repository owns the selection and order of editions and the release references in [catalog.json](catalog.json). Publishers own each game, its listing, media and tests. Keep those files with the publisher.

Check [submissions](docs/contributing.md) as data with the trusted validator. Never import a proposed game or execute a contributor’s scripts. Run `node scripts/validate.mjs` and `node --test tests/*.test.mjs` with Node.js 24 or later. The checks require no installation or network access.

Follow the [maintainer guide](docs/maintaining.md) to verify archives and generate the player index. Keep download approval separate from engine trust and site deployment. Keep release caches, credentials and private data outside this repository. Push or publish only when the owner asks.
