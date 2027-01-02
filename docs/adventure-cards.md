# Adventure cards

A player should be able to glance at the card and tell what they’ll be trying to do. Start with the opening scene and save the discoveries for play.

## Write the listing

Use the game’s short, accurate title. Aim for **15–30 words** of description. This is a guide, and a shorter provenance note can be enough for a historical edition. Give the premise, a goal or a reason to act. Leave out solutions, late surprises and claims you can’t support. Avoid repeating metadata already shown below the title. Base difficulty and playing time on playtests of this edition. Verify its availability, required services and playable media before submission.

For example, [Telling the Bees](../telling-the-bees-thinking/listing.json) gives the player a task and leaves a question open.

> Tam’s bees have left their hives. Bring them home and tell them the sad news.

Choose the instructions for the files you’re submitting.

- **Game folder in this catalog.** The module or Classic game supplies the title. Use exactly `description`, `difficulty` and `duration` in [`listing.json`](contributing.md#example-listingjson). Put `cover.webp` beside it. Both files are required.
- **Staged AW UAI Kit Adventures package.** Follow the [publisher listing rules](publisher-validation.md). Match the title and ID to the game source. Use the actual engine, entry file and required services. A cover is required here too.
- **Historical package.** Follow its publisher’s format. Some [historical editions](development-releases.md) have no cover. Identify the edition by its author, year and distinguishing features. For example, distinguish Will Crowther’s March 31, 1977 original from the 350-point expansion by Crowther and Don Woods.

The historical year identifies the edition. Where the listing uses [`updated`](publisher-validation.md#dating-an-edition), record the last change to playable content at the precision you know. A cover, description or packaging change leaves that date alone. Don’t add a `year` field.

## How Take a Lantern uses the catalog

The [catalog](../catalog.json) names each package once and selects its editions under Thinking, Classic or Original. The [website’s author guides](https://www.takealantern.com/authoring/index.html) cover writing and testing the games. On a card, the type label interrupts a single border in the button color. The centered title follows the picture. Leave room for the metadata, summary and action to wrap.

Thinking and Classic show difficulty, duration and playable media when known. Leave out “Modern”. Original shows the verified edition or platform and year, any distinguishing score limit and the playable media. Use the description for more precise provenance. Media can include Illustrations, Video and Audio. Text only describes play even when a card has art. A site fallback occupies the same area when a cover is missing or unavailable.

## Prepare the cover

Prefer original artwork you’re authorized to use. Compose a **16:9 landscape** with one clear subject near the center. When making new art, a source of **1600 × 900 pixels** or larger gives you room to refine the crop. Preserve authorized historical art at its native quality. Leave room around faces, hands and important objects for cropping. Check details against the game. Keep text, interface elements, borders, logos and spoilers out of the picture. Avoid scenes that suggest gameplay the adventure does not offer.

For a catalog folder, aim for **768 × 432 pixels** and **200 KB or less** in WebP. These sizes are recommendations. Compare the optimized file with the source at phone and desktop widths, checking for lost details in fine lines and shadows. Keep the original artwork so other hosts can present it differently.

| Take a Lantern card | How to preview the art |
| --- | --- |
| Thinking | A rich full-color illustration of a scene from the game |
| Classic, a modern traditional text adventure | Restrained warm sepia on aged paper, applied by the site’s CSS. Keep the original colors in the file. |
| Original, a historical game | Use authorized original art where possible. For a new interpretation, aim for monochrome pen and ink or engraving with details true to the period. |

## Credit and describe the image

In your [submission](contributing.md#permissions), credit the artist and source, document permission and note any cropping, restoration or new work. Identify modern AI-generated art as a new interpretation of the game. For generated Thinking art, keep [prompt history](https://github.com/twiddlingbits/ai-adventure-kit/blob/main/authoring/ILLUSTRATIONS.md#keep-a-prompt-history) in `ART-PROMPTS.md`. For Classic, include those notes in the pull request.

Supply short, spoiler-free alt text through the publisher’s supported channel. For this catalog, suggest it in the pull request. The listing has no alt text or credit fields. If a host supplies a shared fallback, treat it as decorative and keep the actual title and edition in text. Never package that fallback as the game’s artwork. A cover alone does not count as an illustration during play.

## Optional prompts for artwork and copy

**Thinking**

> Create a full-color, atmospheric landscape illustration of [place/subject] for [adventure], [mood], using only [verified scene details]. Keep a clear focal point in a 16:9 frame. Omit titles, logos, interface elements and spoilers.

**Classic**

> Create a landscape cover for a modern traditional text adventure, [place/subject], [mood], composed to work in restrained warm sepia on aged paper. Use [verified story details] and a 16:9 frame. Omit text, logos, interface elements and spoilers.

**Original**

> Create a B&W ink/engraving-style landscape of [historically appropriate opening scene], clear focal point, 16:9, using [verified period and setting details]. Make an original interpretation. Omit text, logos, interface elements and spoilers.

**Listing description**

> Using only these game facts [opening scene, player role, goal and stakes], write a vivid 15–30 word invitation in plain English. Show why the player should act. Leave out spoilers, solutions, repeated metadata and unsupported claims. If a key fact is missing, ask for it.
