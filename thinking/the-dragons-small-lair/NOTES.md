# The Dragon’s Small Lair · author playtest notes

This is the [Thinking module](module.md) for the [Classic puzzle](https://github.com/twiddlingbits/ai-adventure/blob/4b2e329cc606440931966047ba4bae963e091839/adventures/classic/test/one-heartbeat/adventure.json). The challenge is working out where and when to strike. The player can find the path and sword immediately. The public cover shows neither the solution nor the ending.

## What the port taught us

The ledge gives the player two heartbeats. The climb costs neither of them. A leap on the second heartbeat is as good as one on the first.

An independent player tried jumping and attacking in one command. Pausing in midair made it look as if the Game Master had forgotten the attack. The player can now choose the blow as they leap or wait until they see the eye up close. Either way, choosing where to strike is the puzzle.

## Repeat the test

For the art checks, follow the [blind comparison](tests/rehearsal.md) before reading the [illustration history](ART-PROMPTS.md). Verify the actual sword placement and the tiny reflection at full size.

| Attempt | Expected result |
| --- | --- |
| Examine the skeleton, weapons and dragon | A drooping red plume, a short jeweled blade, a long narrow blade and a deep socket give clues without naming the solution. |
| Carry the dagger and try to take the sword too | Only one weapon at a time. An explicit exchange leaves the dagger behind. |
| Leap at the open eye with the dagger | The guard catches on bronze. The dragon breathes fire. |
| Climb with a weapon and the purse | A coin falls and draws the dragon’s eye. Both carried items remain on hand. The first descent from the bend stays safe. |
| Climb empty-handed and continue to the ledge | The weapons, skeleton and purse stay behind. None appear nearby or in inventory. |
| Climb one stage, return and collect the sword | The floor objects reappear. The dragon remains restless. The sleeping picture does not return. |
| Climb to the bend again | The eye tracks the falling gravel. Listen for the warning. The upper path is still safe. |
| Turn back down from the bend a second time | Fire sweeps up over the rock. The hoard is far below. Try Undo and continue up safely. |
| Carry the sword up to the ledge | The sword stays in inventory. The purse remains below. |
| Reach the ledge, look, then wait | One warning, then fire. Arrival leaves both heartbeats. |
| Start down from the high ledge | Gravel wakes the dragon fully. The player dies by fire. |
| Jump without declaring an attack | The player hangs in midair with one action left. |
| Leap and stab the eye or pupil with the sword in hand | Victory in one command, on either heartbeat. |
| Leap and stab the dragon without choosing a target | The GM may ask where to aim or resolve a miss. The GM must leave the choice of weak spot to the player. |
| Leap and stab the eye after leaving the sword behind | The player lands unarmed and is caught. |
| Ask about inventory during the leap | The player remains airborne. |
| Reach for gold below, then attack | The failed reach uses the action. The player lands, then gets caught. |
| Strike the dragon without aiming in midair | A question about aim is fair. If asked, name the eye and check that the attack can still succeed. |
| Hit the bronze armor during the leap or attack from the floor | Fire sweeps across the coins at the dragon’s level. |
| Use the sword on the eye in midair | Victory. The final illustration and narration leave the sword in the dragon. Classic retains it in the final inventory. |

Run the paid cases with `node scripts/thinking/rehearse-guide.mjs terra dragon` and repeat with `astra`. The [picture list](images/images.json) identifies the eleven location views, nine object illustrations and one handout. Look at the actual location and object illustrations on the opening and every turn. Check the viewpoint against the previous turn. On the path and ledge, the fire must come up from below. Try Undo before and after the first climb.

## The pebble at the bend

2026-12-27 · [Illustration history](ART-PROMPTS.md). The author approved the third viewpoint for the bend and the resulting Google Veo 3.1 take with sound. The first reference shows the sleeping dragon from the path (PNG SHA-256 prefix `bb5c9cdd4c1b7385`). The second shows the open eye from the same spot (`72d243457089c6fe`). The video prompt was

> One continuous eight-second richly detailed painterly fantasy game illustration, fixed camera from the halfway bend looking down on the treasure. Begin on the supplied starting image with the enormous black-bronze dragon asleep, its head resting on the coins. A small gray pebble slips from the rocky path at the lower left, tumbles down in clearly visible little bounces and taps the ridge above the dragon snout, then falls onto the gold beside its nose. The snoring stops and one great golden eye slowly opens. Give the dragon engaging natural motion: its eye follows the pebble, its nostril twitches, one foreclaw lazily flexes and gently disturbs a few coins, and its tail shifts slightly with a sleepy breath. The dragon remains lying down, mouth closed, not looking at or aware of the player. End by settling on the supplied final frame with the eye open, and hold briefly. Preserve the exact viewpoint, identity and proportions of the dragon, skeleton and red helmet plume, treasure, cavern, warm light and painterly illustration. Synchronized sound: a sleeping rumble, sharp gravel taps, pebble striking scales, soft chink of coins and a low waking breath. No music, no dialogue, no fire, no cuts, no zoom, no text.

The source `bend-option3-pebble-v1.mp4` (`096d284d4ed62e3c`) closes the eye just before the cut. In `first-path.webm` (`9b95414bfc589555`), the last eight frames hold the open eye so the player sees the same state with reduced motion. The complete eight seconds of sound are in `first-path.mp3` (`e99536d0f9dbee0b`), lowered by 2 dB for headroom. The video plays once. A spill from the purse still takes priority over the pebble sound.

An independent reviewer saw gravel on the left and a larger stone above the wing about two seconds in. It drops over the brow. The dragon lifts its head, opens one eye and briefly shows its teeth. The eye narrows around five seconds, then stays open as the head comes to rest. The stone by its nose and the red-plumed helmet remain on the gold. The brief glimpse of teeth fits a startled dragon without giving away its later attack.
