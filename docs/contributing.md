# Submit an adventure

Open **one pull request** in the [Take a Lantern Catalog](https://github.com/twiddlingbits/take-a-lantern-catalog). Publishing is free.

## Before you submit

- [ ] Play the game yourself. Try to finish it, make a mistake and see if you can recover.
- [ ] Ask an AI assistant to play without reading the source or a walkthrough. Fix any problems and try again.
- [ ] Create one folder at the top level of the catalog. Include [`listing.json`](../the-hollow-that-answers-classic/listing.json) and **`cover.webp`**. Use a wide cover image up to 4 MiB.
- [ ] In the pull request, summarize both playtests, credit the creators and confirm you can share the game and its media. Leave out keys, private logs and saves.

## Game files

**AI (Thinking)** — Name the folder after your game, like [`telling-the-bees-thinking/`](../telling-the-bees-thinking/). Add `module.md` and the media it uses.

**Classic** — Use the game ID followed by `-classic`, like [`the-hollow-that-answers-classic/`](../the-hollow-that-answers-classic/). Put just the listing and cover in the folder. Attach a ZIP of your game source to the pull request or link to it in the description.

## Example listing

```json
{
  "description": "The last ferry is leaving. Can you get the mail aboard?",
  "difficulty": "Moderate",
  "duration": "10–15 min"
}
```

Choose Easy, Moderate, Hard or Expert. Test files are optional.

We handle the checks, menu and website release. We’ll follow up on your pull request if we need anything else.
