import { defineGame } from 'classic-adventure-kit'
import setting from './setting.ts'

export default defineGame({
  ...setting,
  saveVersion: 2,
  initial: {
    lampLit: false,
    lampOil: 20,
    flaskEmpty: false,
    sunstoneReleased: false,
    shaftOpen: false,
    cricketMuffled: false,
    stonewingsAlerted: false,
    footstepsMasked: false,
    previousRoomIndex: -1, // No previous location at the start.
    exploredPassages: 0 // One bit for each passage the player has used.
  },

  // The engine passes g, the game object, to register. Use g to read and change
  // the world and register handlers for commands and events.
  register(g) {
    // g.standard installs built-in commands. Inventory is free. LOOK and DROP cost a turn.
    g.standard(['inventory'])
    g.standard(['look', 'drop'], { turns: 1 })

    // g.held checks whether the player carries an object directly.
    // g.state holds this game's variables, starting with the values in initial.
    const noisy = () => g.held('cricket') && !g.state.cricketMuffled

    // g.locationId identifies where the player is. Check the destination for light, too.
    // g.objects looks up each object by ID. Its "at" field tells us where it is.
    const lit = (locationId = g.locationId) =>
      locationId === 'hut' ||
      (g.state.lampLit && (g.objects.lamp.at === locationId || g.held('lamp'))) ||
      (g.state.sunstoneReleased && (g.objects.stone.at === locationId || g.held('stone')))

    const locationIndex = (id: string) => setting.locations.findIndex(location => location.id === id)

    const noise = "The cricket's little bell rattles. The wings overhead follow the sound."
    const warning =
      'A screech splits the air. The stonewings dive low, ' +
      'losing track of your boots only during the boom of a drip. ' +
      'Another exposed crossing will kill you.'

    function refreshScene() {
      const dark = !lit()

      // g.location holds the current location record. Start with the original description
      // each time so a clue never appears twice.
      g.location.description = dark ? "It's dark." : setting.locations[locationIndex(g.locationId)].description

      if (!dark && g.locationId === 'roost' && g.objects.cricket.at === 'pool') {
        g.location.description += ' \n\nA painted cricket points south, toward the pool.'
      }
      // g.here checks for an object in this location, even when darkness hides it.
      if (!dark && g.state.footstepsMasked && g.here('stonewings')) {
        g.location.description += ' The echo is still booming. It will cover your very next step.'
      }

      // g.data holds the full game state, including the outcome, objective and score.
      if (g.data.outcome === 'victory') {
        g.location.description += ' The signed register records the expedition’s end.'
      } else if (g.locationId === 'hut' && g.held('stone')) {
        g.location.description +=
          ' The expedition is still open. Signing the register ends it. ' +
          'There is time to resupply or head back out.'
      }

      // Some things can still be found by touch or sound in the dark.
      for (const object of Object.values(g.objects)) {
        object.hidden =
          dark &&
          g.here(object.id) &&
          !['lamp', 'flask', 'drip', 'slab', 'pool-mouth', 'cricket'].includes(object.id)
      }

      g.objects.cricket.name = g.state.cricketMuffled ? 'Silver cricket (muffled)' : 'Silver cricket'
      g.objects.flask.name = g.state.flaskEmpty ? 'Oil flask (empty)' : 'Oil flask'
      g.objects.lamp.name =
        'Brass lamp (oil ' + g.state.lampOil + '/20, ' + (g.state.lampLit ? 'lit' : 'unlit') + ')'
    }

    // g.on registers a function to run when an event occurs, here when play starts.
    g.on('start', refreshScene)

    g.on('start', () => {
      g.data.objective = 'Bring the sunstone home and sign the survey register.'
    })

    g.on('enter', () => {
      if (g.locationId === 'pool') {
        g.data.objective =
          'Bring the sunstone home and sign the survey register. For the bonus, ' +
          'have the silver cricket in hand when you sign.'
      }
    })

    const touch: Record<string, string> = {
      lamp: 'Your fingers find the striker of the brass lamp.',
      flask: 'Your hand brushes the neck of an oil flask.',
      drip: 'A drip lands far below and comes back a little louder.',
      slab: 'The slab hums under your feet.',
      'pool-mouth': 'A cool draft marks the tunnel to the pool.',
      cricket: 'Your fingertips find a small metal cricket.'
    }

    // g.action registers one handler for a verb and its aliases, separated by |.
    // The parser has already turned object names into IDs when the handler runs.
    g.action(
      'examine|x|look at|read|inspect|check|look through|look down|peer down|look up|' +
        'look inside|look in|look closely at|read through',
      action => {
        const id = action.noun
        if (action.target) {
          if (
            id === 'notebook' &&
            action.target === 'lamp' &&
            ['with', 'using', 'by'].includes(action.preposition ?? '')
          ) {
            return readByLamp()
          }
          // g.fail blocks the action. Override the usual one-turn cost for this reply.
          return g.fail('Try a simpler command.', { turns: 0 })
        }
        if (!id) return g.fail('Examine what?')

        // g.ok reports success and supplies the text the player reads.
        if (!lit() && touch[id]) return g.ok(touch[id])
        if (id === 'flask' && g.state.flaskEmpty) return g.ok('The flask is empty.')
        if (id === 'notebook' && g.state.cricketMuffled) {
          return g.ok(
            'The pinpricks still run along the page. The cloth cover is now wrapped around the cricket.'
          )
        }
        if (id === 'cricket' && g.state.cricketMuffled) {
          return g.ok(
            'Snug in its little cloth blanket, the silver cricket looks almost comfortable. Its bell is silent.'
          )
        }

        // g.examine supplies the object's usual description for all other cases.
        return g.examine(id)
      },
      { turns: 1 }
    )

    function burnOil() {
      if (g.state.lampLit) {
        const oil = --g.state.lampOil
        if (oil === 4 && !g.data.outcome) {
          // g.say adds a message to the reply without changing the action's result.
          g.say(
            g.held('flask') && !g.state.flaskEmpty
              ? 'Four units of oil left. You can refill the lamp from your flask.'
              : 'Four units of oil left. You can refill the lamp at the hut.'
          )
        }
        if (oil === 1 && !g.data.outcome) {
          g.say('One unit of oil left. The flame will go out after one more action.')
        }
        if (oil === 0) {
          g.state.lampLit = false
          if (!g.data.outcome) g.say('The wick is dry. Refill the lamp before lighting it.')
        }
      }
    }

    // A winning or losing move skips turnEnd, so burn the last turn’s oil here.
    g.on('end', () => {
      burnOil()
      refreshScene()
    })

    g.on('turnEnd', action => {
      burnOil()

      // g.status tells us how the action turned out, even when a failed attempt cost a turn.
      if (
        g.here('stonewings') &&
        g.state.stonewingsAlerted &&
        (action.verb === 'look' ||
          (action.verb !== 'wait' && g.state.footstepsMasked && g.status === 'ok'))
      ) {
        g.say(warning)
      }

      // After WAIT, the echo lasts until the next timed action other than WAIT.
      if (action.verb !== 'wait') g.state.footstepsMasked = false
      refreshScene()
    })

    // Players can retrace familiar passages in the dark. Sorting the location indexes
    // gives both directions the same bit in the saved travel history.
    const passageBit = (to: string) => {
      const [i, j] = [locationIndex(g.locationId), locationIndex(to)].sort((a, b) => a - b)
      return 1 << (i * setting.locations.length + j)
    }

    g.on('leave', action => {
      g.state.previousRoomIndex = locationIndex(g.locationId)
      // g.exits lists the visible exits from the location we're about to leave.
      g.state.exploredPassages |= passageBit(g.exits.find(exit => exit.id === action.noun)!.destinationId)
    })

    g.on('enter', () => {
      g.state.stonewingsAlerted = false
      refreshScene()
      if (!g.here('stonewings')) return
      g.say(
        'Your boot scrapes the rock. A dozen pairs of wings rustle overhead. ' +
          'The stonewings are blind, but they heard you.'
      )
      // g.attention stops any remaining commands so the player can react to the danger.
      return g.attention(noisy() ? noise : '')
    })

    g.action(
      'take|get|pick up|grab|lift|gather',
      action => {
        if (action.noun === 'stonewings') {
          return g.fail(
            'You reach up. At the whisper of your sleeve, ' +
              'a dozen pairs of hooked claws reach back. You reconsider.'
          )
        }
        if (action.noun === 'stone' && !g.state.sunstoneReleased) {
          return g.fail('Iron claws hold the sunstone fast.')
        }

        // g.take checks reach and portability, then adds the object to the inventory.
        return g.take(action.noun)
      },
      { args: 'noun', turns: 1 }
    )

    g.action(
      'go|walk|head|run|continue|enter',
      action => {
        const to = g.exits.find(exit => exit.id === action.noun)?.destinationId
        if (!to) return g.fail('Go where?')
        if (!(g.state.exploredPassages & passageBit(to)) && (!lit() || !lit(to))) {
          return g.fail("It's too dark to explore that way without a light.")
        }

        // g.go follows the chosen exit, running the leave and enter events along the way.
        if (!g.here('stonewings')) return g.go(action)

        // A quiet retreat is safe. Any other crossing needs the echo of a drip.
        if (locationIndex(to) === g.state.previousRoomIndex) {
          return noisy()
            ? g.fail(noise + ' You stop before stepping out. The bell would give you away.')
            : g.go(action)
        }
        if (g.state.footstepsMasked && !noisy()) return g.go(action)

        if (g.state.stonewingsAlerted) {
          // g.lose ends the game in defeat and gives the player the final message.
          return g.lose(
            'The stonewings strike. Your last sound is a scattering of pebbles, falling for a very long time.'
          )
        }

        g.state.stonewingsAlerted = true
        const echo = noisy()
          ? 'A drop of water strikes the rock. For a heartbeat, its echo swallows the scrape of your boots. ' +
            'Above it all, clear as day, comes the tiny chime of the silver cricket.'
          : 'A drop of water falls from the ceiling and strikes the rock. ' +
            'For a heartbeat, its echo swallows the scrape of your boots.'
        return g.fail(
          'A screech splits the air. ' +
            'You scramble back into the roost as hooked claws rake the stone where you stood.\n\n' +
            `${echo}\n\n` +
            'The stonewings circle lower now. One passes close enough to stir your hair. ' +
            "You doubt you'll be that lucky twice."
        )
      },
      { args: 'noun', turns: 1 }
    )

    g.on('after', action => {
      const soundedBell = action.verb === 'ring' || (action.verb === 'take' && g.held('cricket'))
      if (soundedBell && action.noun === 'cricket' && !g.state.cricketMuffled && g.here('stonewings')) {
        g.state.stonewingsAlerted = true
        g.say(noise)
        return g.attention(warning)
      }
    })

    g.action(
      'wait|z|wait drop|wait water|wait drip|wait for drop|wait for a drop|wait for the drop|' +
        'wait for drip|wait for a drip|wait for the drip|wait for a water drop|wait for the water drop',
      () => {
        if (!g.here('stonewings')) return g.ok('A moment passes.')
        if (noisy()) {
          return g.attention(noise + ' You wait for a drip, but its echo cannot mask the bell.')
        }
        g.state.footstepsMasked = true
        return g.ok('The next drop strikes. Its echo masks footsteps for one immediate crossing.')
      },
      {
        meaning: 'Let one turn pass. If the player asks to time an action with a drip or use water or its echo to cover noise, WAIT immediately before that action, even if the timing is mentioned last. If the echo is already sounding, act directly. Wanting to be quiet alone does not imply waiting.',
        args: 'none',
        turns: 1
      }
    )

    g.action(
      'light|ignite|turn on',
      action => {
        if (action.noun !== 'lamp') return g.fail('Light what?')
        if (g.state.lampLit) return g.fail('The lamp is already lit.')
        if (!g.state.lampOil) return g.fail('The wick is dry. Refill the lamp before lighting it.')
        g.state.lampLit = true
        return g.ok(
          g.state.lampOil === 1
            ? 'The wick flares briefly.'
            : 'The built-in striker lights the wick. The lamp gives amber light.'
        )
      },
      { meaning: 'Light a lamp.', turns: 1 }
    )

    g.action(
      'extinguish|douse|turn off|put out',
      action => {
        if (action.noun !== 'lamp') return g.fail('Extinguish what?')
        if (!g.state.lampLit) return g.fail('The lamp is already out.')
        g.state.lampLit = false
        return g.ok('The lamp goes out.')
      },
      { meaning: 'Put out a light.', turns: 1 }
    )

    function fromFlask() {
      if (!g.held('flask')) return g.fail('You need the flask in hand.')
      // g.inScope checks visibility. The lamp can be in the location or in the player's inventory.
      if (!g.inScope('lamp')) return g.fail("You can't reach what you want to refill.")
      if (g.state.flaskEmpty) return g.fail('The oil flask is empty.')
      if (g.state.lampOil === 20) return g.fail('The brass lamp is already full.')
      g.state.lampOil = Math.min(20, g.state.lampOil + 6)
      g.state.flaskEmpty = true
      // The lit wick will use one unit at turn end, before the player sees the gauge.
      const reading = g.state.lampOil - (g.state.lampLit ? 1 : 0)
      return g.ok(
        `You pour the golden oil into the lamp. The needle rises to ${reading} of 20. The flask is empty.`
      )
    }

    g.action(
      'refill|fill|refuel|top up',
      ({ noun, target, preposition }) => {
        if (preposition && !['with', 'from', 'using'].includes(preposition)) {
          return g.fail('Fill the lamp FROM an oil supply.')
        }
        if (noun === 'flask') {
          return g.fail(
            g.state.flaskEmpty
              ? 'The flask is empty. Its single-use seal is broken.'
              : 'The flask is already full. Its wax seal is unbroken.'
          )
        }
        if (noun && noun !== 'lamp' && noun !== 'reservoir') return g.fail('Only the lamp takes oil.')
        if (!noun || !g.inScope('lamp')) return g.fail("You can't reach what you want to refill.")
        if (noun === 'reservoir' && target) return g.fail('Name the lamp as the item to fill.')
        if (target && target !== 'flask' && target !== 'reservoir') {
          return g.fail('You need the oil drum or a flask of oil to fill the lamp.')
        }

        if (target === 'flask' || (!target && !g.here('reservoir') && g.inScope('flask'))) {
          return fromFlask()
        }

        if (!g.here('reservoir')) {
          return g.fail('You need the oil drum or a flask of oil to fill the lamp.')
        }
        if (g.state.lampOil === 20) return g.fail('The brass lamp is already full.')
        g.state.lampOil = 20
        return g.ok(
          g.state.lampLit
            ? 'The gauge stops one mark below full as the wick draws oil.'
            : 'The brass gauge rises to the top.'
        )
      },
      { meaning: 'Refill from an oil supply.', turns: 1 }
    )

    g.action(
      'pour|pour oil from|pour the oil from',
      ({ noun, target, preposition }) => {
        if (preposition && !['in', 'into', 'to'].includes(preposition)) {
          return g.fail('Pour oil INTO the lamp.')
        }
        if (target && target !== 'lamp') {
          return g.fail('Only the lamp takes oil. The flask stays as it is.')
        }
        if (noun !== 'flask') return g.fail('You need the flask in hand.')
        return fromFlask()
      },
      { meaning: 'Pour a liquid from its container.', turns: 1 }
    )

    g.action(
      'backlight|hold|shine|illuminate|put|use',
      ({ noun, target }) => {
        if (noun !== 'notebook' && target !== 'notebook') {
          return g.fail(noun ? 'That won’t help here.' : 'Backlight what?')
        }

        // HOLD NOTEBOOK TO LAMP and SHINE LAMP ON NOTEBOOK reverse the two objects.
        const light = noun === 'notebook' ? target : noun
        if (target && light !== 'lamp' && light !== 'stone') {
          return g.fail('Hold the page up to a light source.')
        }
        if (light !== 'lamp' && g.state.sunstoneReleased && g.inScope('stone')) {
          return g.ok(
            'In the sunstone’s glow the pinpricks form two short marks and one long mark, in that order.'
          )
        }
        if (light === 'stone') return g.fail('The stone is still dark.')
        return readByLamp()
      },
      { meaning: 'Hold something up to a light.', turns: 1 }
    )

    function readByLamp() {
      if (!g.inScope('lamp')) return g.fail('There is no lamp here.')
      if (!g.state.lampLit) return g.fail('The lamp is out.')
      return g.ok('Backlit notebook pinpricks form two short marks and one long mark, in that order.')
    }

    g.action(
      'listen|listen to|listen for',
      () => {
        if (g.locationId === 'ledge') {
          return g.ok('The drip has a booming echo. Try calling out from the ledge.')
        }
        if (g.locationId === 'vault') {
          return g.ok('The slab hums underfoot. A faint echo comes from the ledge.')
        }
        if (g.here('stonewings')) {
          return g.ok(
            'The wings rustle between drips. For a heartbeat each booming drop drowns out your steps.'
          )
        }
        if (g.locationId === 'roost') return g.ok('The rustling has moved south. Only the drip remains.')
        return g.ok(
          g.locationId === 'pool'
            ? 'Even your breathing echoes across the pool.'
            : 'You hear the wind through the roof of the hut.'
        )
      },
      { meaning: 'Listen to your surroundings.', turns: 1 }
    )

    const echo =
      'The echo returns as two short notes and one long note, in that order. ' +
      'The sound dies at the bend in the low passage.'

    g.action(
      'call|shout|call out|call out from the ledge|call out from ledge|shout hello|' +
        'call hello|call out hello|yell hello',
      () => {
        if (!g.here('drip')) return g.fail('There is no echo here.')
        return g.ok(echo)
      },
      { meaning: 'Call out and listen for a reply.', turns: 1 }
    )

    // With literal: true, TAP passes the whole rhythm to the game as text.
    const rhythms = [
      'short short long',
      'twice quickly and once slowly',
      'twice briefly and once slowly',
      'two short notes and one long note',
      '..-',
      '. . -',
      'dot dot long',
      'dot dot dash',
      'two short marks and one long mark',
      'twice short and once long',
      'two short and one long',
      'two short one long',
      'two short taps and one long tap'
    ]

    g.action(
      'perform|say|speak|yell|tap|tap slab|tap the slab|tap stone slab|tap the stone slab|sing|play|' +
        'answer|hum|knock|knock on slab|knock on the slab|knock slab|knock the slab',
      action => {
        if (g.here('drip') && !action.literal && !action.target) return g.ok(echo)
        if (!g.here('slab')) return g.fail('There is no slab here.')
        if (action.target && action.target !== 'slab') return g.fail('Only the slab hums in reply.')
        if (g.state.sunstoneReleased) return g.fail('The claws are already open.')
        const beats = action.literal?.toLowerCase().trim().replace(/\s+/g, ' ')
        if (!beats || ['pattern', 'the pattern', 'marks', 'the marks', 'patern'].includes(beats)) {
          return g.fail('How does your rhythm go? Type TAP followed by the beats in order.')
        }
        if (!rhythms.includes(beats)) {
          return g.fail('The slab gives a hollow thud. A faint reply drifts in from the ledge.')
        }

        g.state.sunstoneReleased = true
        // g.place moves an object to a different location.
        g.place('stonewings', 'roost')
        return g.ok(
          'The slab answers in tune. The iron claws fold away. The sunstone lights up the vault. ' +
            'You hear the stonewings settling in the roost.'
        )
      },
      { meaning: 'Say or perform the beats the player supplied, in order.', literal: true, turns: 1 }
    )

    g.on('after', action => {
      if (action.verb !== 'examine') return
      if (action.noun === 'shaft-mouth' || action.noun === 'shaft-foot') {
        g.say(
          g.state.shaftOpen
            ? 'The bars are raised. A ladder connects the vault and hut.'
            : 'Iron bars block the way.'
        )
      }
      if (action.noun === 'stone') {
        g.say(
          g.state.sunstoneReleased
            ? 'Warm light pours from the loose sunstone.'
            : 'Iron claws grip the sunstone.'
        )
      }
    })

    const pageAliases = ['notebook', 'book', 'pinpricks', 'page', 'paper', 'notes', 'note']

    function removeCover(noun?: string, target?: string) {
      if (noun === 'cricket' && g.state.cricketMuffled) {
        return g.fail('The cover stays wrapped around the cricket to keep the bell silent.')
      }
      if (noun === 'cloth') return g.fail('The cloth cover is already loose.')
      if (noun !== 'notebook') return g.fail('There is nothing to untie there.')
      if (g.state.cricketMuffled) {
        return g.fail(
          'The pinpricks still run along the page. The cloth cover is now wrapped around the cricket.'
        )
      }
      if (target && target !== 'notebook') return g.fail('There is nothing to untie there.')
      if (g.objects.cloth.at !== 'nowhere') return g.fail('The cloth cover is already loose.')

      // Once loose, the cloth travels independently of the notebook.
      g.place('cloth', 'carried')
      g.objects.notebook.aliases = pageAliases
      g.objects.notebook.description =
        'The cover is off. Pinpricks run along the ragged edge of the page. ' +
        'A sketch shows the surveyor holding the page up to a lamp.'
      return g.ok('You slip the loop free and take the cloth cover.')
    }

    // In "get cloth from notebook", the notebook is the object being unwrapped.
    g.action(
      'remove|untie|unwrap|unloop|detach|' +
        'get cover of|get the cover of|get cover from|get the cover from|' +
        'get cloth from|get the cloth from|get cloth cover from|get the cloth cover from|' +
        'take cover of|take the cover of|take cover from|take the cover from|' +
        'take cloth from|take the cloth from|take cloth cover from|take the cloth cover from',
      action => removeCover(action.noun, action.target),
      { meaning: 'Unfasten the cloth cover and take it.', turns: 1 }
    )

    g.action(
      'pull',
      action => {
        if (action.noun === 'notebook' || action.noun === 'cloth' || (action.noun === 'cricket' && g.state.cricketMuffled)) {
          return removeCover(action.noun, action.target)
        }
        if (action.noun !== 'lever') return g.fail('Pull what?')
        if (g.state.shaftOpen) return g.fail('The shaft is already open.')

        g.state.shaftOpen = true
        // g.locations gives access to every location by ID. Reveal the ladder at both ends.
        for (const id of ['hut', 'vault']) {
          g.locations[id].exits!.find(exit => exit.destinationId === (id === 'hut' ? 'vault' : 'hut'))!.hidden = false
        }
        return g.ok(
          'The lever drops. Bars lift at both ends of the shaft, exposing a ladder up to the hut.'
        )
      },
      { meaning: 'Pull a lever or handle.', turns: 1 }
    )

    g.action(
      'toss|throw',
      action => {
        if (action.noun === 'pebbles' && action.target === 'drip') {
          return g.held('pebbles')
            ? g.ok(
                'A pebble plips into the well. The splash echoes twice. What would the hollow do with a shout?'
              )
            : g.fail('You have no pebbles in hand.')
        }
        if (action.target && action.target !== 'pool-mouth' && action.target !== 'drip') {
          return g.fail('Try throwing a pebble toward a passage.')
        }
        if (!g.here('pool-mouth') || !['pool-mouth', 'pebbles'].includes(action.noun ?? '')) {
          return g.fail('Toss where?')
        }
        if (!g.held('pebbles')) return g.fail('You have no pebbles in hand.')
        if (!g.here('stonewings')) return g.fail('The stonewings have already flown to the pool.')
        g.place('stonewings', 'pool')
        return g.ok(
          'One pebble clatters down the tunnel. ' +
            'The stonewings rush after it toward the pool. You still have a handful.'
        )
      },
      { meaning: 'Throw something toward a destination.', turns: 1 }
    )

    g.action(
      'whistle',
      action => {
        if (!g.here('pool-mouth')) return g.fail('No pool tunnel here.')
        if (action.noun !== 'pool-mouth') return g.fail('Which way do you whistle?')
        if (!g.here('stonewings')) return g.fail('The stonewings have already flown to the pool.')
        g.place('stonewings', 'pool')
        return g.ok(
          'The sound echoes louder from the pool than from the tunnel mouth. ' +
            'The stonewings fly south toward the louder sound.'
        )
      },
      { meaning: 'Make a whistling sound.', turns: 1 }
    )

    g.action(
      'ring',
      action => {
        if (action.noun !== 'cricket') return g.fail('That has no bell.')
        if (g.state.cricketMuffled) return g.ok('The cloth muffles the bell. All you hear is a soft tick.')
        // Near the stonewings, the same noise and warning apply as when picking it up.
        return g.here('stonewings')
          ? g.ok('You give the cricket a gentle shake.')
          : g.ok("The cricket's tiny bell gives a bright chirp.")
      },
      { meaning: 'Sound a bell.', args: 'noun', turns: 1 }
    )

    g.action(
      'wrap|muffle|cover',
      action => {
        if (action.noun !== 'cricket') return g.fail('Wrap what?')
        if (action.target && action.target !== 'notebook' && action.target !== 'cloth') {
          return g.fail('That will not muffle the bell.')
        }
        if (g.state.cricketMuffled) return g.fail('The bell is already muffled.')
        const attached = g.objects.cloth.at === 'nowhere'
        if (!attached && action.target === 'notebook') return g.fail('The notebook has no cover on it.')
        if (attached ? !g.held('notebook') : !g.held('cloth')) {
          return g.fail('You need some soft cloth to muffle that bell.')
        }

        // WRAP can unloop the cover and use it in a single turn.
        g.state.cricketMuffled = true
        g.place('cloth', 'nowhere')
        g.objects.notebook.aliases = pageAliases
        g.objects.cricket.aliases = [
          'cricket',
          'insect',
          'bell',
          'cloth',
          'cover',
          'cloth cover',
          'notebook cover',
          'loop',
          'cloth loop'
        ]
        return g.ok("The notebook cover muffles the rattle of the cricket's bell.")
      },
      { meaning: 'Cover an object to dampen its sound.', turns: 1 }
    )

    g.action(
      'sign',
      action => {
        if (action.noun !== 'register') return g.fail('Sign what?')
        if (!g.held('stone')) return g.fail('The register needs the sunstone in hand before signing.')

        g.data.score = g.held('cricket') ? 15 : 10
        // g.win ends the game in victory. The cricket changes the score and the ending.
        return g.win(
          g.held('cricket')
            ? 'The register is signed. The sunstone sends little suns dancing over the rafters. ' +
                'In your pocket, the silver cricket gives one soft chirp. ' +
                'From deep in the mountain comes an answering chirp.\n\n' +
                'Score: 15 out of 15. You earned 5 bonus points for bringing back the silver cricket.'
            : "The register is signed. The sunstone is back in the surveyor's hut. " +
                'In daylight it casts a dozen little suns on the wall.\n\n' +
                'Score: 10 out of 15. Next time, bring back the silver cricket to earn 5 bonus points.'
        )
      },
      { meaning: 'Add your name to a document.', turns: 1 }
    )
  }
})
