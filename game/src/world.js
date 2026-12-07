// The world: scenes, hotspots, inventory, dialogue and the puzzle chain.
// Everything the player can do lives here; render.js only draws it.
// Wren walks to a hotspot, then the hotspot answers. Bix the brass bee
// remembers what the player has done and changes her lines.

import { FLOOR_Y, PLAYER_START, PUZZLE_STEPS, WALK_SPEED } from './config.js';

export function createWorld(audio) {
  const state = {
    scene: 'shed',
    player: { x: PLAYER_START.x, y: FLOOR_Y, targetX: null, facing: 1, walking: false, bob: 0 },
    inventory: [], // item ids, in pickup order
    selected: null, // selected inventory item id, or null
    flags: {}, // puzzle step ids -> true
    dialogue: null, // { speaker, text, until }
    bixMet: false,
    bixWatered: false,
    hover: null,
    paused: false,
    won: false,
    winTime: 0,
    startedAt: 0,
    elapsed: 0,
    moves: 0,
    sceneLog: [],
  };

  function say(speaker, text, ms = 4200) {
    state.dialogue = { speaker, text, until: performance.now() + ms };
  }

  function hasFlag(id) { return !!state.flags[id]; }
  function setFlag(id) {
    if (!state.flags[id]) {
      state.flags[id] = true;
      state.sceneLog.push(id);
    }
  }
  function hasItem(id) { return state.inventory.includes(id); }
  function addItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
    state.selected = id;
  }
  function removeItem(id) {
    state.inventory = state.inventory.filter((i) => i !== id);
    if (state.selected === id) state.selected = null;
  }
  function replaceItem(oldId, newId) {
    const i = state.inventory.indexOf(oldId);
    if (i >= 0) state.inventory[i] = newId;
    state.selected = newId;
  }

  function stepsDone() { return PUZZLE_STEPS.filter((s) => hasFlag(s.id)).length; }

  // ---- hotspots -----------------------------------------------------------
  // Each hotspot: id, rect (x,y,w,h in view coords), label, and what happens
  // when Wren arrives and uses it. `use` gets the world helpers.
  function hotspotsFor(scene) {
    if (scene === 'shed') {
      return [
        {
          id: 'workbench', label: 'Workbench', x: 120, y: 380, w: 240, h: 150,
          look: 'My workbench. Spanners, springs, and — ah — the oil can. Still half full.',
          use() {
            if (hasItem('oilcan')) { say('Wren', 'The oil can is already in my pocket. Grease waits for no one.'); return; }
            addItem('oilcan');
            audio.pickup();
            say('Wren', 'Oil can, pocketed. Everything in this garden squeaks — this will help.');
          },
        },
        {
          id: 'drawer', label: 'Junk Drawer', x: 420, y: 430, w: 150, h: 110,
          look: 'A drawer of lost things: bent nails, a thimble, and a key so rusted it looks asleep.',
          use() {
            if (hasItem('rustkey') || hasItem('oiledkey') || hasFlag('door')) {
              say('Wren', 'Just bent nails and a thimble now. The key is already mine.');
              return;
            }
            addItem('rustkey');
            audio.pickup();
            say('Wren', 'A rusted key! It barely turns in my hand. A drop of oil would wake it up.');
          },
        },
        {
          id: 'note', label: 'Pinned Note', x: 640, y: 300, w: 90, h: 110,
          look: 'A note in my own handwriting: "Oil the key. Open the greenhouse. Plant the seed. Wake the Heart."',
          use() { say('Wren', 'My own reminder: oil the key, open the greenhouse, plant the seed, wake the Heart.'); },
        },
        {
          id: 'door', label: 'Greenhouse Door', x: 1060, y: 330, w: 130, h: 310,
          look: 'The greenhouse door. Locked, and the lock is older than I am.',
          use() {
            if (hasFlag('door')) { goScene('greenhouse'); return; }
            if (hasItem('oiledkey')) {
              removeItem('oiledkey');
              setFlag('door');
              audio.unlockDoor();
              say('Wren', 'The oiled key turns like butter! The greenhouse is open.');
              setTimeout(() => goScene('greenhouse'), 900);
              return;
            }
            if (hasItem('rustkey')) {
              say('Wren', 'The rusted key jams halfway. It needs oil first — the workbench has a can.');
              audio.error();
              return;
            }
            say('Wren', 'Locked. There must be a key somewhere in this shed.');
            audio.error();
          },
        },
        {
          id: 'window', label: 'Shed Window', x: 700, y: 180, w: 200, h: 140,
          look: 'Through the window: the garden, grey and still. Dawn is coming. I have about an hour.',
          use() { say('Wren', 'Dawn is coming. One hour to wake the garden, or it sleeps another year.'); },
        },
      ];
    }
    if (scene === 'greenhouse') {
      return [
        {
          id: 'bix', label: 'Bix, the Brass Bee', x: 900, y: 300, w: 130, h: 130,
          look: 'A brass bee the size of a teapot, wings ticking like a watch. She has guarded this greenhouse for decades.',
          use() {
            if (!state.bixMet) {
              state.bixMet = true;
              say('Bix', 'Bzz-tick! A tinkerer! The Heart sleeps and the beds are dry. Plant a brass seed, water it well, and carry the sprout to the Heart.');
            } else if (hasFlag('water')) {
              say('Bix', 'The sprout glows, little tinkerer! Pick it gently — the Automaton dreams of golden light.');
            } else if (hasItem('seed')) {
              say('Bix', 'Plant the seed in the flower bed, then water it with the can. The tap by the door still runs, bzz.');
            } else {
              say('Bix', 'The seed packet is on the potting table, bzz-tick. The Heart will not wake on an empty stomach.');
            }
          },
        },
        {
          id: 'table', label: 'Potting Table', x: 130, y: 420, w: 220, h: 130,
          look: 'Seed packets, dried cuttings, and one packet that glints brass in the moonlight.',
          use() {
            if (hasItem('seed') || hasFlag('seed')) { say('Wren', 'Only dried cuttings left. The brass seed is already mine.'); return; }
            addItem('seed');
            audio.pickup();
            say('Wren', 'A brass seed! Warm as a coin fresh from the mint. This is what the Heart eats.');
          },
        },
        {
          id: 'tap', label: 'Water Tap', x: 480, y: 380, w: 110, h: 160,
          look: 'A brass tap, dripping patiently into a stone basin. The water is cold and clear.',
          use() {
            if (hasItem('can')) {
              replaceItem('can', 'fullcan');
              audio.water();
              say('Wren', 'Can filled to the brim. Cold, clear moon-water.');
            } else if (hasItem('fullcan')) {
              say('Wren', 'The can is already full.');
            } else {
              say('Wren', 'I need something to carry water in. That watering can by the door would do.');
            }
          },
        },
        {
          id: 'canspot', label: 'Watering Can', x: 1060, y: 470, w: 120, h: 120,
          look: 'A dented watering can, left by the door. It has watered a thousand gardens.',
          use() {
            if (hasItem('can') || hasItem('fullcan')) { say('Wren', 'I already have the watering can.'); return; }
            addItem('can');
            audio.pickup();
            say('Wren', 'Watering can, acquired. Now fill it at the tap.');
          },
        },
        {
          id: 'bed', label: 'Flower Bed', x: 560, y: 520, w: 320, h: 120,
          look: 'The flower bed: dry soil, a few brave weeds, and one patch that still smells of rain.',
          use() {
            if (hasFlag('water')) {
              if (hasItem('sprout')) { say('Wren', 'The sprout is already in my pocket, glowing softly.'); return; }
              addItem('sprout');
              setFlag('sprout');
              audio.pickup();
              say('Wren', 'The golden sprout! It hums like a struck tuning fork. The Heart will love this.');
              return;
            }
            if (hasFlag('seed')) {
              if (hasItem('fullcan')) {
                removeItem('fullcan');
                addItem('can');
                setFlag('water');
                state.bixWatered = true;
                audio.water();
                setTimeout(() => audio.grow(), 500);
                say('Wren', 'Water sinks in… and look! A golden sprout uncurls, glowing like sunrise!');
              } else {
                say('Wren', 'The seed is planted. It needs water — fill the can at the tap.');
              }
              return;
            }
            if (hasItem('seed')) {
              removeItem('seed');
              setFlag('seed');
              audio.chime();
              say('Wren', 'Seed planted in the dry soil. Now it needs water.');
              return;
            }
            say('Wren', 'Dry soil. If I had a seed, this is where it would go.');
          },
        },
        {
          id: 'backdoor', label: 'Back to the Shed', x: 60, y: 330, w: 100, h: 310,
          look: 'The door back to the potting shed.',
          use() { goScene('shed'); },
        },
        {
          id: 'heartdoor', label: 'Door to the Heart', x: 1150, y: 330, w: 100, h: 310,
          look: 'A heavy iron door, warm to the touch. Beyond it, something ticks very slowly.',
          use() {
            if (hasFlag('sprout') || hasItem('sprout')) { goScene('heart'); return; }
            say('Wren', 'The Heart chamber. I should bring the golden sprout first — the Automaton wakes hungry.');
          },
        },
      ];
    }
    // heart
    return [
      {
        id: 'automaton', label: 'The Garden Automaton', x: 480, y: 220, w: 320, h: 420,
        look: 'The Automaton: a gentle giant of brass and copper, eyes dark, chest open like an empty pantry.',
        use() {
          if (hasFlag('wind')) { say('Wren', 'It is awake! Listen — the whole garden is humming.'); return; }
          if (hasFlag('fuel')) {
            if (hasItem('winding')) {
              removeItem('winding');
              setFlag('winding');
              setFlag('wind');
              audio.wind();
              setTimeout(() => audio.fanfare(), 900);
              say('Automaton', 'WREN… I DREAMED OF SUNLIGHT. THANK YOU, LITTLE TINKERER.');
              setTimeout(() => winGame(), 1600);
            } else {
              say('Wren', 'The sprout is in its chest, glowing. Now I need the winding key — it hangs by the gear wall.');
            }
            return;
          }
          if (hasItem('sprout')) {
            removeItem('sprout');
            setFlag('fuel');
            audio.chime();
            say('Automaton', '…warmth… light… I can almost… remember the sun…');
            return;
          }
          say('Wren', 'The Automaton sleeps. Its chest is open — it needs fuel, and then a winding.');
        },
      },
      {
        id: 'gearwall', label: 'Gear Wall', x: 130, y: 300, w: 200, h: 260,
        look: 'A wall of gears, some turning, some stuck. A brass winding key hangs from a hook, catching the light.',
        use() {
          if (hasItem('winding') || hasFlag('wind')) { say('Wren', 'The gears turn smoothly now. The winding key did its work.'); return; }
          addItem('winding');
          setFlag('winding');
          audio.pickup();
          say('Wren', 'The winding key! Big as my forearm. One good turn should wake the Automaton.');
        },
      },
      {
        id: 'gauge', label: 'Pressure Gauge', x: 900, y: 280, w: 140, h: 140,
        look: 'A pressure gauge, its needle trembling at zero. "FUEL: EMPTY — WIND: 0 TURNS", it reads.',
        use() {
          if (hasFlag('wind')) say('Wren', 'FUEL: FULL. WIND: 12 TURNS. The garden is awake!');
          else if (hasFlag('fuel')) say('Wren', 'FUEL: FULL. WIND: 0 TURNS. It needs the winding key now.');
          else say('Wren', 'FUEL: EMPTY. WIND: 0 TURNS. No wonder it sleeps.');
        },
      },
      {
        id: 'backdoor', label: 'Back to the Greenhouse', x: 60, y: 330, w: 100, h: 310,
        look: 'The door back to the greenhouse.',
        use() { goScene('greenhouse'); },
      },
    ];
  }

  function goScene(scene) {
    state.scene = scene;
    state.player.x = scene === 'shed' ? 1080 : 200;
    state.player.targetX = null;
    state.player.walking = false;
    state.selected = null;
    audio.click();
  }

  function winGame() {
    if (state.won) return;
    state.won = true;
    state.winTime = state.elapsed;
    say('Automaton', 'THE GARDEN WAKES! Thank you, Wren — dawn will find flowers, not rust.');
  }

  function rating() {
    // Stars from steps done and time: all 8 steps is the full chain.
    const done = stepsDone();
    if (done >= 8 && state.winTime < 420) return 3;
    if (done >= 8) return 2;
    return 1;
  }

  function dismissTitle() {
    // A click anywhere skips the opening title card.
    state.startedAt = performance.now() - 10000;
  }

  function reset() {
    state.scene = 'shed';
    state.player.x = PLAYER_START.x;
    state.player.targetX = null;
    state.player.walking = false;
    state.inventory = [];
    state.selected = null;
    state.flags = {};
    state.dialogue = null;
    state.bixMet = false;
    state.bixWatered = false;
    state.paused = false;
    state.won = false;
    state.winTime = 0;
    state.elapsed = 0;
    state.moves = 0;
    state.startedAt = performance.now();
    say('Wren', 'Dawn is an hour away. Oil the key, open the greenhouse, plant the seed — and wake the Heart!');
  }

  function update(dt) {
    if (!state.startedAt) state.startedAt = performance.now();
    state.elapsed = (performance.now() - state.startedAt) / 1000;
    if (state.paused || state.won) return;
    if (state.dialogue && performance.now() > state.dialogue.until) state.dialogue = null;
    const p = state.player;
    if (p.targetX !== null) {
      const dx = p.targetX - p.x;
      const step = WALK_SPEED * dt;
      p.walking = true;
      p.facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) <= step) {
        p.x = p.targetX;
        p.targetX = null;
        p.walking = false;
        if (p.pendingUse) {
          const fn = p.pendingUse;
          p.pendingUse = null;
          fn();
        }
      } else {
        p.x += Math.sign(dx) * step;
        p.bob += dt * 10;
        if (Math.floor(p.bob) % 2 === 0 && Math.random() < 0.02) audio.step();
      }
    } else {
      p.walking = false;
    }
  }

  // ---- clicking -----------------------------------------------------------
  function hotspotAt(x, y) {
    return hotspotsFor(state.scene).find((h) => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) || null;
  }

  function inventorySlotAt(x, y) {
    if (y < 748 + 8 || y > 748 + 88) return -1;
    const startX = 640 - (state.inventory.length * 96) / 2;
    for (let i = 0; i < state.inventory.length; i++) {
      const sx = startX + i * 96;
      if (x >= sx && x <= sx + 88) return i;
    }
    return -1;
  }

  function click(x, y) {
    if (state.won) {
      // Win screen buttons.
      if (x >= 490 && x <= 640 && y >= 640 && y <= 690) { reset(); return; }
      if (x >= 650 && x <= 800 && y >= 640 && y <= 690) { state.won = false; state.dialogue = null; return; }
      return;
    }
    // Top-right buttons work while paused too, so the player can resume.
    if (x >= 1180 && x <= 1230 && y >= 16 && y <= 56) { state.paused = !state.paused; audio.click(); return; }
    if (x >= 1120 && x <= 1170 && y >= 16 && y <= 56) { return 'mute'; }
    if (state.paused) return;
    // Inventory strip first.
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const id = state.inventory[slot];
      if (state.selected && state.selected !== id) {
        combine(state.selected, id);
      } else {
        state.selected = state.selected === id ? null : id;
        audio.click();
      }
      return;
    }
    const h = hotspotAt(x, y);
    if (h) {
      state.moves++;
      const centerX = Math.min(Math.max(h.x + h.w / 2, 140), 1140);
      state.player.targetX = centerX;
      state.player.pendingUse = () => {
        if (state.selected) {
          // A selected item with no defined use on this hotspot falls back
          // to the hotspot's own use, so a selected item never blocks play.
          if (!useItemOn(state.selected, h)) h.use();
        } else {
          h.use();
        }
      };
      return;
    }
    // Empty floor: just walk there.
    if (y >= 560 && y <= 740) {
      state.player.targetX = Math.min(Math.max(x, 90), 1190);
      state.player.pendingUse = null;
    }
  }

  function useItemOn(itemId, hotspot) {
    // Item + hotspot combinations. Returns true when the pair is defined
    // (even when it only gives a hint); false means "no special use", and
    // the caller falls back to the hotspot's own use.
    if (itemId === 'oilcan' && hotspot.id === 'door') {
      say('Wren', 'The lock needs the key oiled, not the door. The key is in the drawer.');
      return true;
    }
    if (itemId === 'rustkey' && hotspot.id === 'door') {
      say('Wren', 'It jams! Oil it first — select the oil can, then the key in my pocket.');
      return true;
    }
    if (itemId === 'seed' && hotspot.id === 'bed') { hotspot.use(); return true; }
    if ((itemId === 'can' || itemId === 'fullcan') && hotspot.id === 'bed') { hotspot.use(); return true; }
    if (itemId === 'fullcan' && hotspot.id === 'tap') { hotspot.use(); return true; }
    if (itemId === 'sprout' && hotspot.id === 'automaton') { hotspot.use(); return true; }
    if (itemId === 'winding' && hotspot.id === 'automaton') { hotspot.use(); return true; }
    return false;
  }

  function combine(a, b) {
    // Item + item combinations, in the inventory strip.
    const pair = [a, b].sort().join('+');
    if (pair === 'oilcan+rustkey') {
      removeItem('oilcan');
      removeItem('rustkey');
      addItem('oiledkey');
      setFlag('oil');
      audio.chime();
      say('Wren', 'A drop of oil… and the key turns smooth as silk! Now, the greenhouse door.');
      return;
    }
    say('Wren', 'Those two do not go together.');
    audio.error();
  }

  function lookAt(x, y) {
    const h = hotspotAt(x, y);
    if (h) { say('Wren', h.look, 5000); return true; }
    return false;
  }

  reset();
  return {
    state,
    hotspotsFor,
    hotspotAt,
    inventorySlotAt,
    click,
    lookAt,
    combine,
    useItemOn,
    goScene,
    reset,
    dismissTitle,
    update,
    say,
    hasItem,
    hasFlag,
    stepsDone,
    rating,
    winGame,
  };
}
