// Original map, objects and player-facing prose. See docs/ports.md for provenance.
export default {
  id: "the-hollow-that-answers",
  title: "The Hollow That Answers",
  titleArt: [
    "\u001b[33m╒═══════════════╤══════╡ \u001b[93m✦ \u001b[33m╞══════╤═══════════════╕\u001b[0m",
    "\u001b[33m│               │       \u001b[93m╭─╮       \u001b[33m│               │\u001b[0m",
    "\u001b[33m│       \u001b[36m·       \u001b[33m◇      \u001b[93m╭╯ ╰╮      \u001b[33m◇      \u001b[36m·        \u001b[33m│\u001b[0m",
    "\u001b[33m│    \u001b[96m✧                \u001b[33m╱\u001b[93m═════\u001b[33m╲               \u001b[96m✧     \u001b[33m│\u001b[0m",
    "\u001b[33m│             \u001b[36m·    \u001b[33m▐\u001b[93m▀▀▀▀▀▀▀▀▀▀▀\u001b[33m▌    \u001b[36m·             \u001b[33m│\u001b[0m",
    "\u001b[33m╞╡     \u001b[34m╭  \u001b[36m╭  \u001b[96m╭      \u001b[33m║    \u001b[93m·    \u001b[33m║      \u001b[96m╮  \u001b[36m╮  \u001b[34m╮     \u001b[33m╞╡\u001b[0m",
    "\u001b[33m│     \u001b[34m╭╯ \u001b[36m╭╯ \u001b[96m╭╯      \u001b[33m║    \u001b[93m▟    \u001b[33m║      \u001b[96m╰╮ \u001b[36m╰╮ \u001b[34m╰╮     \u001b[33m│\u001b[0m",
    "\u001b[93m◆     \u001b[34m│  \u001b[36m│  \u001b[96m│   \u001b[93m─ ─ \u001b[33m║   \u001b[93m▟\u001b[97m█\u001b[93m▙   \u001b[33m║ \u001b[93m─ ─   \u001b[96m│  \u001b[36m│  \u001b[34m│     \u001b[93m◆\u001b[0m",
    "\u001b[33m│     \u001b[34m╰╮ \u001b[36m╰╮ \u001b[96m╰╮      \u001b[33m║   \u001b[33m▜\u001b[97m█\u001b[33m▛   \u001b[33m║      \u001b[96m╭╯ \u001b[36m╭╯ \u001b[34m╭╯     \u001b[33m│\u001b[0m",
    "\u001b[33m╞╡     \u001b[34m╰  \u001b[36m╰  \u001b[96m╰      \u001b[33m╚\u001b[93m════╧════\u001b[33m╝      \u001b[96m╯  \u001b[36m╯  \u001b[34m╯     \u001b[33m╞╡\u001b[0m",
    "\u001b[33m│               \u001b[36m·  \u001b[33m▟\u001b[93m▄▄▄▄▄▄▄▄▄▄▄\u001b[33m▙  \u001b[36m·               \u001b[33m│\u001b[0m",
    "\u001b[33m╘═══════════════╧═════════════════╧═══════════════╛\u001b[0m",
    "                         \u001b[0m",
    "            \u001b[93m·   T H E   H O L L O W   ·\u001b[0m",
    "                         \u001b[0m",
    "              \u001b[96mT H A T   A N S W E R S\u001b[0m",
    "            \u001b[34m─── ── ─  \u001b[36m◇  \u001b[93m✦  \u001b[36m◇  \u001b[34m─ ── ───\u001b[0m"
  ].join('\n'),
  opening: "Twenty units of oil. One very dark mountain. Bring the sunstone back to the survey hut. The silver cricket earns a bonus.",
  help: "Try LIGHT, EXTINGUISH, FILL, POUR, READ, HOLD, LISTEN, CALL, THROW, TAP, PULL or SIGN. Name both objects when using one with another. WAIT lets a moment pass.",
  parser: { threeLetters:true, twoWords:false },
  start: "hut",
  locations: [
    {
      id: "hut",
      name: "Survey hut",
      description: "Daylight slips through the survey hut's roof in more places than the surveyor intended.",
      exits: [
        {
          id: "east",
          destinationId: "ledge",
          label: "East through the tunnel",
          aliases: ["east", "e", "tunnel", "path", "through the tunnel", "through tunnel"]
        },
        {
          id: "down",
          destinationId: "vault",
          label: "Down the shaft",
          aliases: ["down", "d", "shaft", "descend", "climb down the shaft", "ladder", "down the ladder", "climb down", "climb down ladder", "climb down the ladder", "climb down shaft"],
          hidden: true
        }
      ]
    },
    {
      id: "ledge",
      name: "Drip ledge",
      description: "A narrow ledge skirts a well of black water.",
      exits: [
        {
          id: "west",
          destinationId: "hut",
          label: "West through the tunnel to the hut",
          aliases: ["west", "w", "hut", "tunnel", "back", "through the tunnel", "through tunnel"]
        },
        {
          id: "east",
          destinationId: "roost",
          label: "East through the low passage",
          aliases: ["east", "e", "passage", "low passage", "through the low passage"]
        }
      ]
    },
    {
      id: "roost",
      name: "Stonewing roost",
      description: "Tiny claw marks pit the ceiling. Every few heartbeats, a drop of water strikes the stone with a faint tap. The echo that comes back from the pool tunnel to the south is louder than the drip itself.",
      exits: [
        {
          id: "west",
          destinationId: "ledge",
          label: "West to the ledge",
          aliases: ["west", "w", "ledge"]
        },
        {
          id: "east",
          destinationId: "vault",
          label: "East to the vault",
          aliases: ["east", "e", "vault"]
        },
        {
          id: "south",
          destinationId: "pool",
          label: "South to the pool",
          aliases: ["south", "s", "pool", "fossil pool", "tunnel", "pool tunnel", "through the tunnel", "through tunnel", "through the pool tunnel", "through pool tunnel", "into the tunnel", "into tunnel", "into the pool tunnel", "into pool tunnel", "down the tunnel", "down the pool tunnel"]
        }
      ]
    },
    {
      id: "pool",
      name: "Fossil pool",
      description: "A hundred stone fish swim in the floor of a clear pool. Even the smallest sound comes back magnified. Each time you wait a moment, another drip booms through the tunnel.",
      exits: [
        {
          id: "north",
          destinationId: "roost",
          label: "North to the roost",
          aliases: ["north", "n", "roost", "back", "back north", "tunnel", "pool tunnel", "through the tunnel", "through tunnel", "through the pool tunnel", "through pool tunnel", "into the tunnel", "into tunnel", "into the pool tunnel", "into pool tunnel", "down the tunnel", "down the pool tunnel"]
        }
      ]
    },
    {
      id: "vault",
      name: "Sunstone vault",
      description: "A stone slab hums under your feet. Its rim is cut with the words ANSWER THE HOLLOW.",
      exits: [
        {
          id: "west",
          destinationId: "roost",
          label: "West to the roost",
          aliases: ["west", "w", "back", "roost"]
        },
        {
          id: "up",
          destinationId: "hut",
          label: "Up the shaft",
          aliases: ["up", "u", "shaft", "climb", "climb shaft", "climb the shaft", "ascend", "ladder", "up the ladder", "climb up", "climb up ladder", "climb up the ladder", "climb the ladder", "climb ladder", "climb up shaft", "climb up the shaft"],
          hidden: true
        }
      ]
    }
  ],
  objects: [
    {
      id: "lamp",
      name: "Brass lamp",
      at: "hut",
      portable: true,
      aliases: ["lamp", "lantern", "light", "lamplight"],
      description: "A small steel wheel beside the wick lets you strike a spark. The oil gauge has twenty notches, one for each unit of oil. Someone has scratched a warning into the brass beneath it.\n\nONE NOTCH PER TURN WHILE LIT. EVEN A LOOK."
    },
    {
      id: "reservoir",
      name: "Oil drum",
      at: "hut",
      aliases: ["drum", "reservoir", "oil supply", "tap"],
      description: "A battered iron drum fitted with a brass tap. A shallow groove beneath the tap fits the base of a miner's lamp."
    },
    {
      id: "flask",
      name: "Oil flask",
      at: "ledge",
      portable: true,
      aliases: ["flask", "oil", "emergency flask", "bottle", "oil from the flask", "oil from my flask", "oil from flask"],
      description: "A small glass flask, full of golden lamp oil. Its neck is sealed with wax. The label reads SIX UNITS. USE ALL AT ONCE."
    },
    {
      id: "notebook",
      name: "Field notebook",
      at: "hut",
      portable: true,
      aliases: ["notebook", "book", "cloth", "cover", "cloth cover", "notebook cover", "pinpricks", "page", "paper", "notes", "note", "loop", "cloth loop"],
      description: "Pinpricks run along the ragged edge of the page. Without light behind the paper they are hard to make out. The loose cloth cover is held by a single loop. A sketch shows the surveyor holding the page up to a lamp."
    },
    {
      // The cover is a separate object only while it is loose.
      id: "cloth",
      name: "Cloth cover",
      at: "nowhere",
      portable: true,
      aliases: ["cloth", "cover", "notebook cover", "loop", "cloth loop"],
      description: "Soft, thick cloth with a loop at one corner."
    },
    {
      id: "drip",
      name: "Well of black water",
      at: "ledge",
      aliases: ["well", "black water", "water", "drip", "dripping", "dripping water", "sound", "echo"],
      description: "A drop strikes the water. Its echo comes back louder than the splash."
    },
    {
      id: "slab",
      name: "Humming slab",
      at: "vault",
      aliases: ["slab", "rim", "hollow", "inscription", "stone slab"],
      description: "The slab hums at the slightest touch. The rim reads ANSWER THE HOLLOW."
    },
    {
      id: "stone",
      name: "Sunstone",
      at: "vault",
      portable: true,
      aliases: ["stone", "gem", "sun stone", "amber stone"],
      description: "Fine seams run through the amber stone."
    },
    {
      id: "lever",
      name: "Release lever",
      at: "vault",
      aliases: ["lever", "release", "handle"],
      description: "An iron handle is connected by a chain to the bars of the shaft."
    },
    {
      id: "chalk",
      name: "Chalk lettering",
      at: "hut",
      aliases: ["chalk", "writing", "door", "message", "lettering"],
      description: "The surveyor pressed so hard that the letters left grooves in the wood. BRING BACK THE SUNSTONE. Below, in finer strokes: BONUS FOR THE SILVER CRICKET. IF YOU DARE."
    },
    {
      id: "shaft-mouth",
      name: "Shaft",
      at: "hut",
      aliases: ["bars", "iron bars", "opening"],
      description: "The stone lip of the shaft is worn smooth."
    },
    {
      id: "shaft-foot",
      name: "Shaft",
      at: "vault",
      aliases: ["bars", "iron bars", "opening"],
      description: "Square footholds are cut into the wall of the shaft."
    },
    {
      id: "pebbles",
      name: "Loose pebbles",
      at: "ledge",
      portable: true,
      aliases: ["pebble", "pebbles", "rock", "rocks", "some pebbles", "handful of pebbles", "another pebble"],
      description: "A handful would last you a while. One rolls away, clattering like a pair of boots."
    },
    {
      id: "pool-mouth",
      name: "Pool tunnel",
      at: "roost",
      aliases: ["pool", "tunnel", "pool entrance", "south", "fossil pool"],
      description: "A faint scuff aimed into the tunnel comes back much louder from the far end, as if someone down by the pool made it."
    },
    {
      id: "cricket",
      name: "Silver cricket",
      at: "pool",
      portable: true,
      aliases: ["cricket", "insect", "bell"],
      description: "A beautifully crafted silver cricket, no bigger than your thumb. One antenna curls like a question mark. Its head is tilted to one side, as if listening for something. Through a gap in its folded wings, you can see a tiny bell."
    },
    {
      id: "register",
      name: "Expedition register",
      at: "hut",
      aliases: ["register", "expedition register", "logbook"],
      description: "The register lies open, a pencil tied to its spine with string. A note in the surveyor’s hand reads:\n\n“Sign here when your expedition is complete. Only treasures in your possession will count. Once you sign, there’s no going back.”"
    },
    {
      id: "stonewings",
      name: "Stonewings",
      at: "roost",
      aliases: ["flock", "wings", "stonewing"],
      description: "A fringe of hooked feet clings to the rock. The wings turn toward the slightest sound."
    }
  ]
}
