# AI Adventure catalog

Twenty units of lamp oil. One very dark mountain. Can you bring the sunstone home?

*The Hollow That Answers* takes you into the same mountain twice. In Classic, an AI interprets your words and the engine applies the author’s rules. In Thinking, the AI Game Master runs the adventure from a plain-English module. Try the same idea in both versions and see what happens.

This is the collection of games behind [Take a Lantern](https://www.takealantern.com/). Each folder holds one adventure for the [AI Adventure toolkit](https://github.com/twiddlingbits/ai-adventure), its playtests and any illustrations, videos, narration or sound effects.

**Spoilers ahead.** [Play first](https://www.takealantern.com/) if you’d rather discover the solutions yourself. The source includes the Game Master’s private directions and answers.

## Explore the collection

| Story | Classic | Thinking |
| --- | --- | --- |
| The Hollow That Answers | [Rules](classic/the-hollow-that-answers/) | [Module](thinking/the-hollow-that-answers/) |
| Colossal Cave Adventure | [Original](classic/colossal-cave-original/) · [350 points](classic/colossal-cave-350/) | |
| The Dragon’s Small Lair | | [Module](thinking/the-dragons-small-lair/) |
| Telling the Bees | | [Module](thinking/telling-the-bees/) |

[catalog.json](catalog.json) sets the display order. Run `npm exec --offline -- ai-adventure guide --thinking` or `--classic` after installation for the matching author guide.

## Check and play locally

**Using the preview branch?** Games that need a newer toolkit stay on a local integration branch until its release. Use the [candidate package procedure](docs/contributing.md#catalog-development-and-updates) in a disposable checkout. For example, the 0.4.2 validator cannot check the newer story format.

Use Node.js 24 or newer. On `main` in a trusted checkout, install the locked [AI Adventure npm package](https://www.npmjs.com/package/ai-adventure) and run the offline checks. This works without cloning the engine or website.

```sh
npm ci --ignore-scripts
npm test
```

The checks validate both formats and replay every Classic `.case.json` file. Thinking checks the listing, module size and picture references. Rehearse the opening and the scenarios in its `tests/` folder separately to judge the story and the Game Master's decisions.

In a separate working copy, try [playing with your coding assistant](docs/local-play.md) without a separate API key. You can also [use your own OpenAI key](docs/local-play.md#use-paid-openai-calls) in a private `.env` file.

## Submit an adventure

Add your story, `listing.json`, media and tests in a single folder. Register it in [catalog.json](catalog.json) and open a data-only pull request. Include credits and permissions. Leave out scripts, private notes, keys, builds and real saves.

[Submission checklist and accepted files](docs/contributing.md#submit-an-adventure) · [Review a contribution](docs/contributing.md#review-a-contribution) · [AI instructions](AGENTS.md)

## Catalog development and updates

Follow the [update procedure](docs/contributing.md#catalog-development-and-updates) for validator changes, compatible releases and rollback. Pushing or merging a game leaves the live site unchanged until its next approved deployment.

## Credits and license

The initial six games and their tests come from [AI Adventure at `4b2e329`](https://github.com/twiddlingbits/ai-adventure/tree/4b2e329cc606440931966047ba4bae963e091839/adventures). The Colossal Cave editions adapt Will Crowther's original adventure and the 350-point version by Crowther and Don Woods.

The [MIT license](LICENSE) covers this repository's tooling code. Stories, adaptations, illustrations and other third-party material retain their respective rights and notices. Inclusion here grants no additional rights to that material.
