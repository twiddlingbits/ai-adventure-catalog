# Submit an adventure

Open **one pull request** in the [Take a Lantern Catalog](https://github.com/twiddlingbits/take-a-lantern-catalog). Publishing is free.

## Before you submit

- [ ] Play the game yourself. Try to finish it, make a mistake and see if you can recover.
- [ ] Ask an AI assistant to play without reading the source or a walkthrough. Fix any problems and try again.
- [ ] [Fork the catalog](https://github.com/twiddlingbits/take-a-lantern-catalog/fork) to make your own copy on GitHub. You can do the rest in your browser without cloning it.
- [ ] Prepare one [game folder](#game-files) with [`listing.json`](#example-listingjson) and `cover.webp`. Leave out keys, private logs and saves.
- [ ] At the top level of your fork, choose **Add file → Upload files**. Drag in the folder and commit the changes.
- [ ] [Open a pull request](https://docs.github.com/en/pull-requests/how-tos/create-pull-requests/creating-a-pull-request-from-a-fork) from your fork to this catalog’s `main` branch. Summarize both playtests, credit the creators and confirm the [permissions](#permissions) below.

## Permissions

You keep ownership of your work. You don’t need to release your game under the catalog’s [MIT license](../LICENSE).

By submitting your adventure, you give Take a Lantern nonexclusive, royalty-free permission to include it in our public GitHub repositories, publish and run it on Take a Lantern, and make the technical changes needed to do so.

You must have the right to grant that permission for everything you submit, including text, artwork, audio, video and any game source you attach or link to in your pull request.

## Game files

**AI (Thinking)** — Name the folder after your game, like [`telling-the-bees-thinking/`](../telling-the-bees-thinking/). Add `module.md` and the media it uses.

**Classic** — Use the game ID followed by `-classic`, like [`the-hollow-that-answers-classic/`](../the-hollow-that-answers-classic/). Put just the listing and cover in the folder. Attach a ZIP of your game source to the pull request or link to it in the description.

## Example `listing.json`

Save your cover as `cover.webp` beside `listing.json`. Take a Lantern finds it by filename, so leave it out of the JSON. We recommend **768 × 432 pixels** (16∶9) and 200 KB or less.

Describe the game without giving away the solution. Set `difficulty` to `Easy`, `Moderate`, `Hard` or `Expert`. Use `duration` for the estimated playing time.

```json
{
  "description": "The last ferry is leaving. Can you get the mail aboard?",
  "difficulty": "Moderate",
  "duration": "10–15 min"
}
```
