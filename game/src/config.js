// The Clockwork Garden — a point-and-click adventure.
// Wren, a young tinkerer, must wake the sleeping Garden Automaton and
// restore a broken clockwork garden before dawn.
// Vanilla JS + canvas, no libraries, no network, all art drawn in code,
// all sound synthesised with WebAudio.

export const VIEW_W = 1280;
export const VIEW_H = 860;

// Layout of the play area inside the 1280x860 canvas.
export const FLOOR_Y = 640; // ground line the character walks on
export const INVENTORY_Y = 748; // top of the inventory strip
export const INVENTORY_H = 96;
export const DIALOGUE_Y = 560; // top of the dialogue box
export const DIALOGUE_H = 84;

export const SCENES = ['shed', 'greenhouse', 'heart'];

export const SCENE_TITLES = {
  shed: 'The Potting Shed',
  greenhouse: 'The Overgrown Greenhouse',
  heart: 'The Clockwork Heart',
};

export const SCENE_BLURBS = {
  shed: 'Dawn is an hour away. The garden sleeps in rust and weeds — Wren needs oil, a key, and a way through the locked door.',
  greenhouse: 'Moonlight through cracked glass. Something hums among the vines — and a brass bee watches from the trellis.',
  heart: 'The Garden Automaton sleeps in the dark, its chest open, its gears still. It needs fuel and a winding.',
};

// Puzzle chain, in story order. Each step records a flag when done.
export const PUZZLE_STEPS = [
  { id: 'oil', label: 'Oil the rusted key' },
  { id: 'door', label: 'Unlock the greenhouse door' },
  { id: 'seed', label: 'Plant the brass seed' },
  { id: 'water', label: 'Water the seed bed' },
  { id: 'sprout', label: 'Pick the golden sprout' },
  { id: 'winding', label: 'Take the winding key' },
  { id: 'fuel', label: 'Feed the sprout to the Automaton' },
  { id: 'wind', label: 'Wind the Automaton awake' },
];

export const ITEM_DEFS = {
  oilcan: { name: 'Oil Can', color: '#c98f2e', icon: 'oil' },
  rustkey: { name: 'Rusted Key', color: '#8a6f4d', icon: 'key' },
  oiledkey: { name: 'Oiled Key', color: '#d8b25a', icon: 'key' },
  seed: { name: 'Brass Seed', color: '#e8c85a', icon: 'seed' },
  can: { name: 'Watering Can', color: '#5a8fa8', icon: 'can' },
  fullcan: { name: 'Full Watering Can', color: '#6fb3d8', icon: 'can' },
  sprout: { name: 'Golden Sprout', color: '#ffd94a', icon: 'sprout' },
  winding: { name: 'Winding Key', color: '#d8b25a', icon: 'windkey' },
};

export const WALK_SPEED = 260; // px per second
export const PLAYER_START = { x: 640, y: FLOOR_Y };
