# AI Adventure catalog

This repository contains the source files for the adventures on [Take a Lantern](https://www.takealantern.com/). Each game has its own folder with the story, listing, tests and any media.

The [AI Adventure repository](https://github.com/twiddlingbits/ai-adventure) provides the game engines, players and authoring tools. The separate Take a Lantern website packages a reviewed version of this catalog with the [published toolkit](https://www.npmjs.com/package/ai-adventure). A change here goes live with a website release.

**Spoilers ahead.** [Play first](https://www.takealantern.com/) if you’d rather discover the solutions yourself. The source includes the Game Master’s private directions and answers.

## Explore the collection

| Story | Classic | Thinking |
| --- | --- | --- |
| The Hollow That Answers | [Rules](classic/the-hollow-that-answers/) | [Module](thinking/the-hollow-that-answers/) |
| Colossal Cave Adventure | [Original](classic/colossal-cave-original/) · [350 points](classic/colossal-cave-350/) | |
| The Dragon’s Small Lair | | [Module](thinking/the-dragons-small-lair/) |
| Telling the Bees | | [Module](thinking/telling-the-bees/) |

[catalog.json](catalog.json) sets the display order.

## Submit an adventure

Add your story, `listing.json`, media and tests in a single folder. Register it in [catalog.json](catalog.json) and open a data-only pull request. Include credits and permissions. Leave out scripts, private notes, keys, builds and real saves.

[Submission checklist and accepted files](docs/contributing.md#submit-an-adventure) · [Review a contribution](docs/contributing.md#review-a-contribution) · [AI instructions](AGENTS.md)

## Credits and license

The initial six games and their tests come from [AI Adventure at `4b2e329`](https://github.com/twiddlingbits/ai-adventure/tree/4b2e329cc606440931966047ba4bae963e091839/adventures). The Colossal Cave editions adapt Will Crowther's original adventure and the 350-point version by Crowther and Don Woods.

The [MIT license](LICENSE) covers this repository's tooling code. Stories, adaptations, illustrations and other third-party material retain their respective rights and notices. Inclusion here grants no additional rights to that material.
