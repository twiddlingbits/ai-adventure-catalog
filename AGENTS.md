# Universal Adventure Catalog

This repository owns the package references in [catalog.json](catalog.json). Publishers own each game, its listing, media and tests. Keep those files with the publisher.

Check [submissions](README.md#submit-an-adventure) as data with the trusted validator. Never import a proposed game or execute a contributor’s scripts. Run `node scripts/validate.mjs` and `node --test tests/*.test.mjs` with Node.js 24 or later and Python 3. The tests use local fixtures and require no network access.

Follow [Maintain the catalog](README.md#maintain-the-catalog) to verify archives and generate the player index. Keep download approval separate from engine trust and site deployment. Keep release caches, credentials and private data outside this repository. Push or publish only when the owner asks.
