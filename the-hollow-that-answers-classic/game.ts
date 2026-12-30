import { defineGame } from 'classic-adventure-kit'
import setting from './setting.ts'

export default defineGame({
  ...setting,
  initial: { on:false, oil:20, spent:false, open:false, pulled:false, wrapped:false,
    alerted:false, covered:false, cameFrom:-1, traveled:0 },
  register(g) {
    g.standard(['inventory'])
    g.standard(['look', 'drop'], {turns:1})
    const noisy = () => g.held('cricket') && !g.state.wrapped
    const lit = (room = g.room) => room==='hut' || (g.state.on && (g.objects.lamp.at===room || g.held('lamp'))) ||
      (g.state.open && (g.objects.stone.at===room || g.held('stone')))
    const roomIndex = (id:string) => setting.rooms.findIndex(r=>r.id===id)
    const noise = "The cricket's little bell rattles. The wings overhead follow the sound."
    const warning = 'A screech splits the air. The stonewings dive low, losing track of your boots only during the boom of a drip. Another exposed crossing will kill you.'
    function scene() {
      const dark = !lit()
      g.location.description = dark ? "It's dark." : setting.rooms[roomIndex(g.room)].description
      if (!dark && g.room==='roost' && g.objects.cricket.at==='pool')
        g.location.description += ' A painted cricket points south.'
      if (!dark && g.state.covered && g.here('stonewings')) g.location.description += ' The echo is still booming. It will cover your very next step.'
      if (g.data.outcome==='victory') g.location.description += ' The signed register records the expedition’s end.'
      else if (g.room==='hut' && g.held('stone'))
        g.location.description += ' The expedition is still open. Signing the register ends it. There is time to resupply or head back out.'
      for (const o of Object.values(g.objects)) {
        o.hidden = dark && g.here(o.id) && !['lamp','flask','drip','slab','pool-mouth','cricket'].includes(o.id)
      }
      g.objects.cricket.name = g.state.wrapped ? 'Silver cricket (muffled)' : 'Silver cricket'
      g.objects.lamp.name = 'Brass lamp (oil '+g.state.oil+'/20, '+(g.state.on?'lit':'unlit')+')'
    }
    g.on('start',scene)
    g.on('start',()=>{g.data.objective='Bring the sunstone home and sign the survey register.'})
    g.on('enter',()=>{
      if(g.room==='pool') g.data.objective='Bring the sunstone home and sign the survey register. For the bonus, have the silver cricket in hand when you sign.'
    })
    const touch: Record<string,string> = {
      'lamp':'Your fingers find the striker of the brass lamp.',
      'flask':'Your hand brushes the neck of an oil flask.',
      'drip':'A drip lands far below and comes back a little louder.',
      'slab':'The slab hums under your feet.',
      'pool-mouth':'A cool draft marks the tunnel to the pool.',
      'cricket':'Your fingertips find a small metal cricket.'
    }
    g.action('examine|x|look at|read|inspect|check|look through|look down|peer down|look up|look inside|look in|look closely at|read through', a => {
      const id = a.noun
      if (a.target) {
        if (id==='notebook' && a.target==='lamp' && ['with','using','by'].includes(a.preposition ?? ''))
          return readByLamp()
        return g.fail('Try a simpler command.', {turns:0})
      }
      if (!id) return g.fail('Examine what?')
      if (!lit() && touch[id]) return g.ok(touch[id])
      if (id==='flask' && g.state.spent) return g.ok('The flask is empty.')
      if (id==='notebook' && g.state.wrapped) return g.ok('The pinpricks still run along the page. The cloth cover is now wrapped around the cricket.')
      if (id==='cricket' && g.state.wrapped) return g.ok('The notebook cover is wrapped snugly around the silver cricket. Its bell is silent.')
      return g.examine(id)
    }, {turns:1})
    function burnOil() {
      if (g.state.on) {
        const oil = --g.state.oil
        if (oil===4 && !g.data.outcome) g.say(g.held('flask') && !g.state.spent
          ? 'Four units of oil left. You can refill the lamp from your flask.'
          : 'Four units of oil left. You can refill the lamp at the hut.')
        if (oil===1 && !g.data.outcome) g.say('One unit of oil left. The flame will go out after one more action.')
        if (oil===0) {
          g.state.on=false
          if (!g.data.outcome) g.say('The wick is dry. Refill the lamp before lighting it.')
        }
      }
    }
    g.on('end',() => { burnOil(); scene() })
    g.on('turnEnd', a => {
      burnOil()
      if (g.here('stonewings') && g.state.alerted &&
          (a.verb==='look' || (a.verb!=='wait' && g.state.covered && g.status==='ok'))) g.say(warning)
      if (a.verb!=='wait') g.state.covered=false
      scene()
    })
    // One bit per undirected passage. Both directions become familiar at once.
    const path = (to:string) => {
      const [i,j] = [roomIndex(g.room),roomIndex(to)].sort((a,b)=>a-b)
      return 1 << (i*setting.rooms.length+j)
    }
    g.on('leave', a => {
      g.state.cameFrom = roomIndex(g.room)
      g.state.traveled |= path(g.exits.find(e=>e.id===a.noun)!.to)
    })
    g.on('enter', () => {
      g.state.alerted=false
      scene()
      if (!g.here('stonewings')) return
      g.say('A rustle overhead. Blind stonewings track the scrape of your boots. Each booming drip drowns out your footsteps and the wings fall still for a heartbeat.')
      return g.attention(noisy() ? noise : '')
    })
    g.action('take|get|pick up|grab|lift|gather', a => {
      if (a.noun==='stonewings') return g.fail('You reach up. At the whisper of your sleeve, a dozen pairs of hooked claws reach back. You reconsider.')
      if (a.noun==='stone' && !g.state.open) return g.fail('Iron claws hold the sunstone fast.')
      return g.take(a.noun)
    }, {args:'noun', turns:1})
    g.action('go|walk|head|run|continue|enter', a => {
      const to = g.exits.find(e=>e.id===a.noun)?.to
      if (!to) return g.fail('Go where?')
      if (!(g.state.traveled & path(to)) && (!lit() || !lit(to)))
        return g.fail("It's too dark to explore that way without a light.")
      if (!g.here('stonewings')) return g.go(a)
      if (roomIndex(to)===g.state.cameFrom) return noisy() ? g.fail(noise+' You stop before stepping out. The bell would give you away.') : g.go(a)
      if (g.state.covered && !noisy()) return g.go(a)
      if (g.state.alerted) return g.lose('The stonewings strike. Your last sound is a scattering of pebbles, falling for a very long time.')
      g.state.alerted=true
      return g.fail("A screech splits the air. You scramble back into the roost as hooked claws rake the stone where you stood.\n\nA drop of water falls from the ceiling and strikes the rock. For a heartbeat, its echo swallows the scrape of your boots.\n\nThe stonewings circle overhead, listening for your boots. If they hear you cross again, they'll kill you.")
    }, {args:'noun', turns:1})
    g.on('after', a => {
      if (a.verb==='take' && a.noun==='cricket' && noisy() && g.here('stonewings')) {
        g.state.alerted=true
        g.say(noise)
        return g.attention(warning)
      }
    })
    g.action('wait|z', () => {
      if (!g.here('stonewings')) return g.ok('A moment passes.')
      if (noisy()) return g.attention(noise+' You wait for a drip, but its echo cannot mask the bell.')
      g.state.covered=true
      return g.ok('The next drop strikes. Its echo masks footsteps for one immediate crossing.')
    }, {meaning:"Let one turn pass, for example to wait for the next recurring sound.", args:'none', turns:1})
    g.action('light|ignite|turn on', a => {
      if (a.noun!=='lamp') return g.fail('Light what?')
      if (g.state.on) return g.fail('The lamp is already lit.')
      if (!g.state.oil) return g.fail('The wick is dry. Refill the lamp before lighting it.')
      g.state.on=true
      return g.ok(g.state.oil===1 ? 'The wick flares briefly.' : 'The built-in striker lights the wick. The lamp gives amber light.')
    }, {meaning:"Light a lamp.", turns:1})
    g.action('extinguish|douse|turn off|put out', a => {
      if (a.noun!=='lamp') return g.fail('Extinguish what?')
      if (!g.state.on) return g.fail('The lamp is already out.')
      g.state.on=false
      return g.ok('The lamp goes out.')
    }, {meaning:"Put out a light.", turns:1})
    function fromFlask() {
      if (!g.held('flask')) return g.fail('You need the flask in hand.')
      if (!g.inScope('lamp')) return g.fail("You can't reach what you want to refill.")
      if (g.state.spent) return g.fail('The oil flask is empty.')
      if (g.state.oil===20) return g.fail('The brass lamp is already full.')
      g.state.oil=Math.min(20,g.state.oil+6)
      g.state.spent=true
      return g.ok('The last drop runs from the flask into the lamp. The flask is empty.')
    }
    g.action('refill|fill|refuel|top up', ({noun,target,preposition}) => {
      if (preposition && !['with','from','using'].includes(preposition)) return g.fail('Fill the lamp FROM an oil supply.')
      if (noun==='flask') return g.fail(g.state.spent ? 'The flask is empty. Its single-use seal is broken.' : 'The flask is already full. Its wax seal is unbroken.')
      if (noun && noun!=='lamp' && noun!=='reservoir') return g.fail('Only the lamp takes oil.')
      if (!noun || !g.inScope('lamp'))
        return g.fail("You can't reach what you want to refill.")
      if (noun==='reservoir' && target) return g.fail('Name the lamp as the item to fill.')
      if (target && target!=='flask' && target!=='reservoir') return g.fail('You need the oil drum or a flask of oil to fill the lamp.')
      if (target==='flask' || (!target && !g.here('reservoir') && g.inScope('flask'))) return fromFlask()
      if (!g.here('reservoir')) return g.fail('You need the oil drum or a flask of oil to fill the lamp.')
      if (g.state.oil===20) return g.fail('The brass lamp is already full.')
      g.state.oil=20
      return g.ok(g.state.on ? 'The gauge stops one mark below full as the wick draws oil.' : 'The brass gauge rises to the top.')
    }, {meaning:"Refill from an oil supply.", turns:1})
    g.action('pour|pour oil from|pour the oil from', ({noun,target,preposition}) => {
      if (preposition && !['in','into','to'].includes(preposition)) return g.fail('Pour oil INTO the lamp.')
      if (target && target!=='lamp') return g.fail('Only the lamp takes oil. The flask stays as it is.')
      if (noun!=='flask') return g.fail('You need the flask in hand.')
      return fromFlask()
    }, {meaning:"Pour a liquid from its container.", turns:1})

    g.action('backlight|hold|shine|put|use', ({noun,target}) => {
      if (noun!=='notebook' && target!=='notebook') return g.fail(noun ? 'That won’t help here.' : 'Backlight what?')
      const light = noun==='notebook' ? target : noun
      if (target && light!=='lamp' && light!=='stone') return g.fail('Hold the page up to a light source.')
      if (light!=='lamp' && g.state.open && g.inScope('stone'))
        return g.ok('In the sunstone’s glow the pinpricks form two short marks and one long mark, in that order.')
      if (light==='stone') return g.fail('The stone is still dark.')
      return readByLamp()
    }, {meaning:"Hold something up to a light.", turns:1})
    function readByLamp() {
      if (!g.inScope('lamp')) return g.fail('There is no lamp here.')
      if (!g.state.on) return g.fail('The lamp is out.')
      return g.ok('Backlit notebook pinpricks form two short marks and one long mark, in that order.')
    }
    g.action('listen|listen to|listen for', () => {
      if (g.room==='ledge') return g.ok('The drip has a booming echo. Try calling out from the ledge.')
      if (g.room==='vault') return g.ok('The slab hums underfoot. A faint echo comes from the ledge.')
      if (g.here('stonewings')) return g.ok('The wings rustle between drips. For a heartbeat each booming drop drowns out your steps.')
      if (g.room==='roost') return g.ok('The rustling has moved south. Only the drip remains.')
      return g.ok(g.room==='pool' ? 'Even your breathing echoes across the pool.' : 'You hear the wind through the roof of the hut.')
    }, {meaning:'Listen to your surroundings.', turns:1})
    g.action('call|shout|yell|call out|call out from the ledge|call out from ledge|shout hello|call hello|call out hello|yell hello', () => {
      if (!g.here('drip')) return g.fail('There is no echo here.')
      return g.ok('The echo returns as two short notes and one long note, in that order. The sound dies at the bend in the low passage.')
    }, {meaning:"Call out and listen for a reply.", turns:1})
    const rhythms = [
      'short short long', 'twice quickly and once slowly', 'twice briefly and once slowly', 'two short notes and one long note',
      '..-', 'twice short and once long', 'two short and one long', 'two short one long', 'two short taps and one long tap'
    ]
    g.action('perform|tap|tap slab|tap the slab|tap stone slab|tap the stone slab|sing|play|answer|hum|knock|knock on slab|knock on the slab|knock slab|knock the slab', a => {
      if (!g.here('slab')) return g.fail('There is no slab here.')
      if (a.target && a.target!=='slab') return g.fail('Only the slab hums in reply.')
      if (g.state.open) return g.fail('The claws are already open.')
      if (!a.literal) return g.fail('How does your rhythm go? Type TAP followed by the beats in order.')
      if (!rhythms.includes(a.literal.toLowerCase().trim().replace(/\s+/g,' ')))
        return g.fail('The slab gives a hollow thud. A faint reply drifts in from the ledge.')
      g.state.open=true
      g.place('stonewings','roost')
      return g.ok('The slab answers in tune. The iron claws fold away and the sunstone shines free. You hear the stonewings settling in the roost.')
    }, {meaning:"Perform a sequence of notes or taps.", literal:true, turns:1})
    g.on('after', a => {
      if (a.verb!=='examine') return
      if (a.noun==='shaft-mouth' || a.noun==='shaft-foot') g.say(g.state.pulled ?
        'The bars are raised. A ladder connects the vault and hut.' : 'Iron bars block the way.')
      if (a.noun==='stone') g.say(g.state.open ? 'Warm light pours from the loose sunstone.' : 'Iron claws grip the sunstone.')
    })
    function loosen(noun?:string) {
      if (noun==='cricket' && g.state.wrapped) return g.fail('The cover stays wrapped around the cricket to keep the bell silent.')
      if (noun!=='notebook') return g.fail('There is nothing to untie there.')
      if (g.state.wrapped) return g.fail('The pinpricks still run along the page. The cloth cover is now wrapped around the cricket.')
      if (g.held('notebook')) return g.fail('The cover is looped onto the notebook in your hand. You can wrap something in it without taking it off first.')
      return g.fail('The cover is looped onto the notebook. You can wrap something in it without taking it off first. Take the notebook to bring the cover with you.')
    }
    g.action('remove|untie|unwrap', a => loosen(a.noun), {turns:1})
    g.action('pull', a => {
      if (a.noun==='notebook' || (a.noun==='cricket' && g.state.wrapped)) return loosen(a.noun)
      if (a.noun!=='lever') return g.fail('Pull what?')
      if (g.state.pulled) return g.fail('The shaft is already open.')
      g.state.pulled=true
      for (const id of ['hut','vault']) g.rooms[id].exits!.find(e=>e.to===(id==='hut'?'vault':'hut'))!.hidden=false
      return g.ok('The lever drops. Bars lift at both ends of the shaft, exposing a ladder up to the hut.')
    }, {meaning:"Pull a lever or handle.", turns:1})
    g.action('toss|throw', a => {
      if (a.noun==='pebbles' && a.target==='drip')
        return g.held('pebbles') ? g.ok('A pebble plips into the well. The splash echoes twice. What would the hollow do with a shout?') : g.fail('You have no pebbles in hand.')
      if (a.target && a.target!=='pool-mouth' && a.target!=='drip') return g.fail('Try throwing a pebble toward a passage.')
      if (!g.here('pool-mouth') || !['pool-mouth','pebbles'].includes(a.noun??'')) return g.fail('Toss where?')
      if (!g.held('pebbles')) return g.fail('You have no pebbles in hand.')
      if (!g.here('stonewings')) return g.fail('The stonewings have already flown to the pool.')
      g.place('stonewings','pool')
      return g.ok('One pebble clatters down the tunnel. The stonewings rush after it toward the pool. You still have a handful.')
    }, {meaning:"Throw something toward a destination.", turns:1})
    g.action('whistle', a => {
      if (!g.here('pool-mouth')) return g.fail('No pool tunnel here.')
      if (a.noun!=='pool-mouth') return g.fail('Which way do you whistle?')
      if (!g.here('stonewings')) return g.fail('The stonewings have already flown to the pool.')
      g.place('stonewings','pool')
      return g.ok('The sound echoes louder from the pool than from the tunnel mouth. The stonewings fly south toward the louder sound.')
    }, {meaning:"Make a whistling sound.", turns:1})
    g.action('wrap|muffle|cover', a => {
      if (a.noun!=='cricket') return g.fail('Wrap what?')
      if (a.target && a.target!=='notebook') return g.fail('That will not muffle the bell.')
      if (g.state.wrapped) return g.fail('The bell is already muffled.')
      if (!g.held('notebook')) return g.fail('You need some soft cloth to muffle that bell.')
      g.state.wrapped=true
      g.objects.notebook.aliases=["notebook","book","pinpricks","page","paper","notes","note"]
      g.objects.cricket.aliases=["cricket","insect","bell","cloth","cover","cloth cover","notebook cover","loop","cloth loop"]
      return g.ok("The notebook cover muffles the rattle of the cricket's bell.")
    }, {meaning:"Cover an object to dampen its sound.", turns:1})
    g.action('sign', a => {
      if (a.noun!=='register') return g.fail('Sign what?')
      if (!g.held('stone')) return g.fail('The register needs the sunstone in hand before signing.')
      g.data.score = g.held('cricket') ? 15 : 10
      return g.win(g.held('cricket') ?
        'The register is signed. The sunstone sends little suns dancing over the rafters. In your pocket, the silver cricket gives one soft chirp. From deep in the mountain comes an answering chirp.' :
        "The register is signed. The sunstone is back in the surveyor's hut. In daylight it casts a dozen little suns on the wall.")
    }, {meaning:"Add your name to a document.", turns:1})
  }
})
