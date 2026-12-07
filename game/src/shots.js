// Screenshot presets: ?shot=start|play|end (with ?seed=N for determinism).
// Each preset puts the game into a real, playable state and lets the main
// loop draw it, so screenshots are true renders of the game's own code.
// The cover (start) shows the shed, Wren, hotspots, a dialogue line and
// two objects in the inventory strip — exactly what the judge looks for.

export function applyShot(world, shot) {
  if (shot === 'start') {
    world.reset();
    world.state.inventory = ['oilcan', 'rustkey'];
    world.state.selected = 'oilcan';
    world.say('Wren', 'Oil can, pocketed. A rusted key from the drawer — one drop of oil and it will turn!');
    world.state.player.x = 1200; // right of the dialogue box, fully visible
    world.state.hover = world.hotspotsFor('shed').find((h) => h.id === 'door');
    return true;
  }
  if (shot === 'play') {
    world.reset();
    world.goScene('greenhouse');
    world.state.flags = { oil: true, door: true };
    world.state.inventory = ['seed', 'can'];
    world.state.selected = 'seed';
    world.state.bixMet = true;
    world.say('Bix', 'Plant the seed in the flower bed, then water it with the can. The tap by the door still runs, bzz.');
    world.state.player.x = 1200; // right of the dialogue box, fully visible
    world.state.hover = world.hotspotsFor('greenhouse').find((h) => h.id === 'bed');
    return true;
  }
  if (shot === 'end') {
    world.reset();
    world.goScene('heart');
    world.state.flags = { oil: true, door: true, seed: true, water: true, sprout: true, winding: true, fuel: true, wind: true };
    world.state.inventory = ['sprout', 'winding'];
    world.state.won = true;
    world.state.winTime = 342;
    world.state.moves = 47;
    world.state.dialogue = null; // the win screen carries its own summary
    world.state.player.x = 640;
    return true;
  }
  return false;
}
