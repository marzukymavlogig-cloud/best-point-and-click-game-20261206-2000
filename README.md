# The Clockwork Garden

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/marzukymavlogig-cloud/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/marzukymavlogig-cloud/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Wren, a young tinkerer, has one hour before dawn to wake the sleeping Garden
Automaton and restore a broken clockwork garden. Explore three painted scenes —
the Potting Shed, the Overgrown Greenhouse, and the Clockwork Heart — click to
walk, look at everything, and solve an eight-step puzzle chain: oil the rusted
key, unlock the greenhouse, plant the brass seed, water it, pick the golden
sprout, and wind the Automaton awake. Bix, a brass bee the size of a teapot,
remembers what you have done and changes her advice as you go.

## How to play

- **Walk:** click anywhere on the floor. Wren walks there.
- **Look:** right-click a glowing hotspot to read about it.
- **Use:** click a glowing hotspot — Wren walks over and uses it.
- **Inventory:** click an item to select it, then click a hotspot to use it
  on, or click a second item to combine the two (oil can + rusted key).
- **Keyboard:** arrows / A / D to walk, Tab to browse hotspots, Enter to use
  the highlighted one, P to pause, M to mute, R to restart.
- **Win:** wake the Automaton. Your ending is rated with one to three stars
  on puzzles solved and time.

## The puzzle chain

1. Take the oil can from the workbench.
2. Take the rusted key from the junk drawer.
3. Combine oil can + rusted key in the inventory → oiled key.
4. Unlock the greenhouse door.
5. Take the brass seed from the potting table, the watering can by the door.
6. Fill the can at the tap, plant the seed in the flower bed, water it.
7. Pick the golden sprout; take the winding key from the gear wall.
8. Feed the sprout to the Automaton, then wind it awake.

## Tech

Vanilla JavaScript + canvas, no libraries, no network. All art is drawn in
code, all sound is synthesised with WebAudio. `game/index.html` opens in
desktop Chrome and plays with zero network requests.

Serve it locally with `node serve.ts`, then open http://localhost:8080.
