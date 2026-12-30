# AI Adventure Catalog of Games

[Play on Take a Lantern](https://www.takealantern.com/) or explore the sources behind the games. You can work with an AI assistant to design puzzles, write scenes and test your adventures. During play, the two engines handle your commands differently.

Compare the two editions of *The Hollow That Answers*. In Thinking, an AI Game Master runs the adventure from a plain-English [AI Adventure](https://github.com/twiddlingbits/ai-adventure) module. In Classic, [Classic Adventure Kit](https://github.com/twiddlingbits/classic-adventure-kit) parses commands locally and the author's TypeScript or JSON rules decide what happens. A host can ask AI to interpret unfamiliar phrasing.

This repository holds the Thinking stories and tests, plus listings and covers for both editions. Each Classic entry points to a reviewed kit game by ID. Changes here go live with a website release.

**Spoilers ahead.** [Play first](https://www.takealantern.com/) if you’d rather discover the solutions yourself. The source includes the Game Master’s private directions and answers.

## Explore the collection

| Story | Classic | Thinking |
| --- | --- | --- |
| The Hollow That Answers | [Listing](classic/the-hollow-that-answers/) · [Both versions and walkthroughs](https://github.com/twiddlingbits/classic-adventure-kit/tree/main/games/the-hollow-that-answers) | [Module](thinking/the-hollow-that-answers/) |
| The Dragon’s Small Lair | | [Module](thinking/the-dragons-small-lair/) |
| Telling the Bees | | [Module](thinking/telling-the-bees/) |

[catalog.json](catalog.json) sets the display order. The [earlier Classic sources](archive/classic/) include both Colossal Cave editions, which are off the shelf until their ports are ready.

## Submit an adventure

For Thinking, add your story, listing, media and tests in one folder. For Classic, submit a listing and kit ID once the game and walkthroughs have been reviewed in Classic Adventure Kit. Register it in [catalog.json](catalog.json) and open a data-only pull request. Include credits and permissions. Leave out scripts, private notes, keys, builds and real saves.

[Submission checklist and accepted files](docs/contributing.md#submit-an-adventure) · [Review a contribution](docs/contributing.md#review-a-contribution) · [AI instructions](AGENTS.md)

## Credits and license

The initial six games and their tests come from [AI Adventure at `4b2e329`](https://github.com/twiddlingbits/ai-adventure/tree/4b2e329cc606440931966047ba4bae963e091839/adventures). The Colossal Cave editions adapt Will Crowther's original adventure and the 350-point version by Crowther and Don Woods.

The [MIT license](LICENSE) covers this repository's tooling code. Stories, adaptations, illustrations and other third-party material retain their respective rights and notices. Inclusion here grants no additional rights to that material.
