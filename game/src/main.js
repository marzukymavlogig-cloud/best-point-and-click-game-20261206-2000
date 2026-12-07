// Entry point: wires the world, the renderer, input and audio together
// and runs the game loop. The canvas is fixed at 1280x860 internally and
// scaled by CSS to fit the window; clicks are mapped back by input.js.

import { VIEW_H, VIEW_W } from './config.js';
import { makeRandom } from './random.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { createWorld } from './world.js';
import { createRenderer } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || '1') || 1;
const random = makeRandom(seed);
void random; // the seed is reserved for deterministic decoration; scenes are hand-placed.

const audio = createAudio();
const world = createWorld(audio);
const renderer = createRenderer(canvas);
window.__clockwork = { world, audio }; // play-test handle; harmless in play.

let muted = false;
let lastStatus = '';

function setStatus(text) {
  if (text !== lastStatus) {
    lastStatus = text;
    status.textContent = text;
  }
}

function onClick(x, y, button) {
  audio.unlock();
  audio.startAmbient();
  if (world.state.elapsed < 9 && !shot) {
    world.dismissTitle();
    return;
  }
  if (button === 2) {
    // Right-click looks closer instead of walking.
    if (world.lookAt(x, y)) return;
    return;
  }
  const result = world.click(x, y);
  if (result === 'mute') {
    muted = audio.toggleMute();
    return;
  }
  if (result !== undefined) return;
}

function onKey(key) {
  if (key === 'm' || key === 'M') {
    muted = audio.toggleMute();
    return;
  }
  if (key === 'p' || key === 'P' || key === 'Escape') {
    if (!world.state.won) {
      world.state.paused = !world.state.paused;
      audio.click();
    }
    return;
  }
  if (key === 'r' || key === 'R') {
    world.reset();
    return;
  }
  if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
    world.state.player.targetX = Math.max(90, world.state.player.x - 90);
    world.state.player.pendingUse = null;
  }
  if (key === 'ArrowRight' || key === 'd' || key === 'D') {
    world.state.player.targetX = Math.min(1190, world.state.player.x + 90);
    world.state.player.pendingUse = null;
  }
  if (key === 'Tab') {
    // Cycle hotspots: a keyboard way to browse what answers back.
    const spots = world.hotspotsFor(world.state.scene);
    const i = spots.findIndex((h) => world.state.hover && h.id === world.state.hover.id);
    world.state.hover = spots[(i + 1) % spots.length];
  }
  if (key === 'Enter' || key === ' ') {
    if (world.state.hover) {
      const h = world.state.hover;
      world.state.player.targetX = Math.min(Math.max(h.x + h.w / 2, 140), 1140);
      world.state.player.pendingUse = () => h.use();
    }
  }
}

const input = createInput(canvas, onClick, onKey);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// Screenshot presets run before the first frame. The clock is wound past
// the title card, and the dialogue is set fresh so it stays on screen.
const shot = params.get('shot');
if (shot) {
  applyShot(world, shot);
  world.state.startedAt = performance.now() - 61000;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  // Hover tracking for hotspot labels and the cursor.
  const m = input.mouse;
  if (m.inside) {
    const h = world.hotspotAt(m.x, m.y);
    if (h && !world.state.won && !world.state.paused) {
      world.state.hover = h;
      canvas.style.cursor = 'pointer';
    } else {
      if (!shot) world.state.hover = null;
      canvas.style.cursor = 'default';
    }
  }
  world.update(dt);
  renderer.render(world, t, muted);
  const d = world.state.dialogue;
  setStatus(
    d
      ? `${d.speaker}: ${d.text}`
      : `The Clockwork Garden — ${world.state.scene}. Puzzles solved ${world.stepsDone()} of 8.`,
  );
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
