// The painter: every background, character and prop is drawn in code.
// Three scenes with a clear focal point each, a character who reads by
// silhouette, hotspots that glow when they answer, and the UI chrome
// (inventory strip, dialogue box, buttons, win screen).

import { DIALOGUE_H, DIALOGUE_Y, FLOOR_Y, INVENTORY_H, INVENTORY_Y, ITEM_DEFS, PUZZLE_STEPS, SCENE_TITLES, VIEW_H, VIEW_W } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function gear(ctx, x, y, r, teeth, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  for (let i = 0; i < teeth; i++) {
    ctx.rotate((Math.PI * 2) / teeth);
    ctx.fillRect(-4, -r - 8, 8, 14);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(size * 0.7, -size * 0.3, 0, size);
  ctx.quadraticCurveTo(-size * 0.7, -size * 0.3, 0, -size);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, x, y, h, color, sway) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway, y - h * 0.6, x + sway * 2, y - h);
  ctx.stroke();
  drawLeaf(ctx, x + sway, y - h * 0.45, 16, -0.6 + sway * 0.01, color);
  drawLeaf(ctx, x + sway * 1.4, y - h * 0.7, 13, 0.7, color);
  ctx.fillStyle = '#e86a8a';
  ellipse(ctx, x + sway * 2, y - h, 7, 7);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function skyGradient(top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, 720);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    return g;
  }

  function drawMoon(x, y, r) {
    ctx.fillStyle = '#fdf6d8';
    ellipse(ctx, x, y, r, r);
    ctx.fillStyle = 'rgba(253,246,216,0.25)';
    ellipse(ctx, x, y, r * 1.6, r * 1.6);
    ctx.fillStyle = '#e8ddb0';
    ellipse(ctx, x - r * 0.3, y - r * 0.2, r * 0.18, r * 0.18);
    ellipse(ctx, x + r * 0.25, y + r * 0.3, r * 0.12, r * 0.12);
  }

  function drawFloor(color, lineColor) {
    ctx.fillStyle = color;
    ctx.fillRect(0, FLOOR_Y, VIEW_W, VIEW_H - FLOOR_Y);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, FLOOR_Y);
    ctx.lineTo(VIEW_W, FLOOR_Y);
    ctx.stroke();
  }

  function drawShed(world, t) {
    ctx.fillStyle = skyGradient('#2a2438', '#4a3a52');
    ctx.fillRect(0, 0, VIEW_W, 720);
    drawMoon(1080, 120, 46);
    // Back wall
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(60, 150, 1160, 490);
    ctx.fillStyle = '#6b5640';
    for (let x = 60; x < 1220; x += 90) ctx.fillRect(x, 150, 4, 490);
    // Window with night garden
    ctx.fillStyle = '#1c2438';
    ctx.fillRect(700, 180, 200, 140);
    ctx.fillStyle = '#2c3a5e';
    ctx.fillRect(708, 188, 184, 124);
    drawMoon(800, 240, 22);
    ctx.fillStyle = '#3f6b4f';
    ctx.beginPath();
    ctx.moveTo(708, 312);
    ctx.quadraticCurveTo(760, 250, 820, 312);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 8;
    ctx.strokeRect(700, 180, 200, 140);
    ctx.beginPath();
    ctx.moveTo(800, 180);
    ctx.lineTo(800, 320);
    ctx.moveTo(700, 250);
    ctx.lineTo(900, 250);
    ctx.stroke();
    // Workbench
    ctx.fillStyle = '#7a5a38';
    ctx.fillRect(120, 430, 240, 24);
    ctx.fillStyle = '#5a3f26';
    ctx.fillRect(130, 454, 16, 120);
    ctx.fillRect(334, 454, 16, 120);
    // tools on bench
    ctx.fillStyle = '#c98f2e';
    ctx.fillRect(150, 408, 60, 16); // oil can body
    ctx.beginPath();
    ctx.moveTo(210, 410);
    ctx.lineTo(232, 400);
    ctx.lineTo(232, 408);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(250, 414, 70, 8);
    ctx.fillRect(250, 414, 10, 18);
    // Pinned note
    ctx.fillStyle = '#f2e6c8';
    ctx.fillRect(640, 300, 90, 110);
    ctx.strokeStyle = '#4a3a28';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(650, 320 + i * 16);
      ctx.lineTo(720, 320 + i * 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, 685, 300, 7, 7);
    // Junk drawer
    ctx.fillStyle = '#6b4a2e';
    ctx.fillRect(420, 430, 150, 110);
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 3;
    ctx.strokeRect(420, 430, 150, 110);
    ctx.beginPath();
    ctx.moveTo(420, 485);
    ctx.lineTo(570, 485);
    ctx.stroke();
    ctx.fillStyle = '#d8b25a';
    ellipse(ctx, 495, 457, 10, 6);
    ellipse(ctx, 495, 512, 10, 6);
    // Door to greenhouse
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(1060, 330, 130, 310);
    ctx.fillStyle = '#4a5a3a';
    ctx.fillRect(1072, 342, 106, 286);
    ctx.fillStyle = '#2c3a28';
    ctx.fillRect(1072, 342, 106, 90);
    ctx.fillStyle = '#d8b25a';
    ellipse(ctx, 1160, 500, 8, 8);
    // hanging lantern, swaying
    const sway = Math.sin(t * 0.8) * 8;
    ctx.strokeStyle = '#2c2016';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(520 + sway, 150);
    ctx.lineTo(520 + sway, 210);
    ctx.stroke();
    ctx.fillStyle = '#f7c948';
    ellipse(ctx, 520 + sway, 225, 16, 22);
    ctx.fillStyle = 'rgba(247,201,72,0.18)';
    ellipse(ctx, 520 + sway, 225, 60, 60);
    drawFloor('#4a3826', '#3a2c1e');
    // rug
    ctx.fillStyle = '#7a3a3a';
    ctx.fillRect(560, 660, 220, 60);
    ctx.fillStyle = '#a85a4a';
    ctx.fillRect(580, 672, 180, 36);
  }

  function drawGreenhouse(world, t) {
    ctx.fillStyle = skyGradient('#1e2a3a', '#2e4a3a');
    ctx.fillRect(0, 0, VIEW_W, 720);
    drawMoon(640, 110, 40);
    // Glass roof beams
    ctx.strokeStyle = '#3a4a42';
    ctx.lineWidth = 10;
    for (let x = -100; x < 1400; x += 160) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 120, 240);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(120,180,140,0.12)';
    ctx.fillRect(0, 0, VIEW_W, 240);
    // Back wall of vines
    ctx.fillStyle = '#2e4a34';
    ctx.fillRect(0, 240, VIEW_W, 400);
    const sway = Math.sin(t * 0.6) * 6;
    for (let i = 0; i < 14; i++) {
      const x = 60 + i * 88;
      drawPlant(ctx, x, 620, 120 + (i % 3) * 40, i % 2 ? '#3f7a4f' : '#4a8a5a', sway * (i % 2 ? 1 : -1));
    }
    // Potting table
    ctx.fillStyle = '#7a5a38';
    ctx.fillRect(130, 470, 220, 20);
    ctx.fillStyle = '#5a3f26';
    ctx.fillRect(140, 490, 14, 110);
    ctx.fillRect(326, 490, 14, 110);
    ctx.fillStyle = '#e8c85a';
    ctx.fillRect(170, 440, 50, 28); // brass seed packet
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(230, 446, 40, 22);
    ctx.fillStyle = '#8a6f4d';
    ellipse(ctx, 300, 458, 18, 10);
    // Tap and basin
    ctx.fillStyle = '#8a8f96';
    ctx.fillRect(520, 380, 14, 90);
    ctx.fillRect(470, 380, 64, 12);
    ellipse(ctx, 500, 470, 34, 12);
    ctx.fillStyle = '#6fb3d8';
    ellipse(ctx, 500, 468, 28, 8);
    // Flower bed
    const planted = world.hasFlag('seed') || world.hasFlag('water') || world.hasFlag('sprout');
    const grown = world.hasFlag('water') || world.hasFlag('sprout');
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(560, 520, 320, 120);
    ctx.fillStyle = '#5a4028';
    ctx.fillRect(572, 532, 296, 96);
    if (grown) {
      // golden sprout glowing
      const glow = 0.5 + Math.sin(t * 2) * 0.2;
      ctx.fillStyle = `rgba(255,217,74,${glow * 0.35})`;
      ellipse(ctx, 720, 500, 90, 60);
      drawPlant(ctx, 720, 560, 110, '#ffd94a', sway);
      ctx.fillStyle = '#ffd94a';
      ellipse(ctx, 720, 448, 14, 14);
      ellipse(ctx, 706, 462, 9, 9);
      ellipse(ctx, 734, 462, 9, 9);
    } else if (planted) {
      drawPlant(ctx, 720, 560, 40, '#7a9a4a', sway);
    }
    // Watering can by the door
    ctx.fillStyle = '#5a8fa8';
    ctx.fillRect(1060, 500, 70, 50);
    ctx.beginPath();
    ctx.moveTo(1130, 510);
    ctx.lineTo(1160, 490);
    ctx.lineTo(1160, 500);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(1066, 486, 30, 14);
    // Bix the brass bee
    const bixY = 330 + Math.sin(t * 2.2) * 10;
    ctx.fillStyle = 'rgba(255,217,74,0.25)';
    ellipse(ctx, 965, bixY, 70, 50);
    ctx.fillStyle = '#d8b25a';
    ellipse(ctx, 965, bixY, 34, 28);
    ctx.fillStyle = '#2c2016';
    ctx.fillRect(948, bixY - 26, 8, 52);
    ctx.fillRect(972, bixY - 26, 8, 52);
    ctx.fillStyle = 'rgba(240,248,255,0.8)';
    ellipse(ctx, 940, bixY - 34, 16, 8);
    ellipse(ctx, 990, bixY - 34, 16, 8);
    ctx.fillStyle = '#2c2016';
    ellipse(ctx, 990, bixY - 8, 4, 4);
    // Doors
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(60, 330, 100, 310);
    ctx.fillStyle = '#4a5a3a';
    ctx.fillRect(70, 340, 80, 290);
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(1150, 330, 100, 310);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(1160, 340, 80, 290);
    ctx.fillStyle = '#d8b25a';
    ellipse(ctx, 1230, 490, 7, 7);
    drawFloor('#3a4a34', '#2c3a28');
  }

  function drawHeart(world, t) {
    ctx.fillStyle = skyGradient('#241a2e', '#3a2430');
    ctx.fillRect(0, 0, VIEW_W, 720);
    // big gears turning slowly
    gear(ctx, 240, 220, 70, 10, '#8a6f4d', t * 0.15);
    gear(ctx, 380, 300, 46, 8, '#6b5640', -t * 0.2);
    gear(ctx, 1040, 200, 56, 9, '#8a6f4d', -t * 0.12);
    gear(ctx, 1120, 330, 34, 7, '#6b5640', t * 0.25);
    // copper pipes
    ctx.strokeStyle = '#a85a3a';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.lineTo(1280, 180);
    ctx.stroke();
    ctx.strokeStyle = '#c98f5a';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.lineTo(1280, 180);
    ctx.stroke();
    // Automaton
    const awake = world.hasFlag('wind');
    const chestGlow = world.hasFlag('fuel') ? 0.5 + Math.sin(t * 2) * 0.25 : 0;
    const ax = 640;
    const ay = 420;
    ctx.fillStyle = 'rgba(255,217,74,0.15)';
    if (awake) ellipse(ctx, ax, ay, 220, 200);
    // legs
    ctx.fillStyle = '#6b5640';
    ctx.fillRect(ax - 60, ay + 120, 34, 100);
    ctx.fillRect(ax + 26, ay + 120, 34, 100);
    // body
    ctx.fillStyle = '#b08a4a';
    roundRect(ctx, ax - 110, ay - 60, 220, 190, 24);
    ctx.fill();
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(ax - 110, ay - 60, 220, 26);
    // chest hatch, open
    ctx.fillStyle = '#2c2016';
    roundRect(ctx, ax - 46, ay + 10, 92, 80, 10);
    ctx.fill();
    if (world.hasFlag('fuel') || awake) {
      ctx.fillStyle = `rgba(255,217,74,${0.5 + chestGlow})`;
      ellipse(ctx, ax, ay + 50, 30, 26);
    }
    // arms
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(ax - 150, ay - 40, 40, 130);
    ctx.fillRect(ax + 110, ay - 40, 40, 130);
    ctx.fillStyle = '#d8b25a';
    ellipse(ctx, ax - 130, ay + 100, 22, 18);
    ellipse(ctx, ax + 130, ay + 100, 22, 18);
    // head
    ctx.fillStyle = '#c9a45a';
    roundRect(ctx, ax - 70, ay - 170, 140, 110, 20);
    ctx.fill();
    // eyes
    const eyeColor = awake ? '#ffd94a' : '#2c2016';
    ellipse(ctx, ax - 32, ay - 120, 14, 14);
    ellipse(ctx, ax + 32, ay - 120, 14, 14);
    ctx.fillStyle = eyeColor;
    ellipse(ctx, ax - 32, ay - 120, 14, 14);
    ellipse(ctx, ax + 32, ay - 120, 14, 14);
    if (awake) {
      ctx.fillStyle = 'rgba(255,217,74,0.5)';
      ellipse(ctx, ax - 32, ay - 120, 22, 22);
      ellipse(ctx, ax + 32, ay - 120, 22, 22);
    }
    // winding key on its back
    if (!world.hasFlag('wind')) {
      ctx.strokeStyle = '#d8b25a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 170);
      ctx.lineTo(ax, ay - 210);
      ctx.stroke();
      ctx.fillStyle = '#d8b25a';
      ellipse(ctx, ax - 18, ay - 214, 14, 8);
      ellipse(ctx, ax + 18, ay - 214, 14, 8);
    }
    // smile when awake
    if (awake) {
      ctx.strokeStyle = '#2c2016';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ax, ay - 100, 26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
    // Gear wall with winding key
    ctx.fillStyle = '#5a4632';
    ctx.fillRect(130, 300, 200, 260);
    gear(ctx, 190, 360, 34, 8, '#8a6f4d', t * 0.1);
    gear(ctx, 270, 420, 26, 7, '#6b5640', -t * 0.15);
    if (!world.hasItem('winding') && !world.hasFlag('wind')) {
      ctx.strokeStyle = '#d8b25a';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(230, 480);
      ctx.lineTo(230, 520);
      ctx.stroke();
      ctx.fillStyle = '#d8b25a';
      ellipse(ctx, 214, 524, 12, 7);
      ellipse(ctx, 246, 524, 12, 7);
    }
    // Pressure gauge
    ctx.fillStyle = '#f2e6c8';
    ellipse(ctx, 970, 350, 70, 70);
    ctx.strokeStyle = '#3a2c1e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(970, 350, 70, 0, Math.PI * 2);
    ctx.stroke();
    const needle = world.hasFlag('wind') ? -0.7 : world.hasFlag('fuel') ? -0.2 : 0.7;
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(970, 350);
    ctx.lineTo(970 + Math.sin(needle) * 56, 350 - Math.cos(needle) * 56);
    ctx.stroke();
    ctx.fillStyle = '#2c2016';
    ellipse(ctx, 970, 350, 6, 6);
    // Door back
    ctx.fillStyle = '#3a2c1e';
    ctx.fillRect(60, 330, 100, 310);
    ctx.fillStyle = '#4a3a4a';
    ctx.fillRect(70, 340, 80, 290);
    drawFloor('#3a2a34', '#2c2016');
  }

  function drawWren(world) {
    const p = world.state.player;
    const bob = p.walking ? Math.sin(p.bob) * 3 : Math.sin(performance.now() / 600) * 1.5;
    const x = p.x;
    const y = FLOOR_Y + bob * 0.3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(p.facing, 1);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ellipse(ctx, 0, 4, 34, 8);
    // cloak
    ctx.fillStyle = '#4a6b8a';
    ctx.beginPath();
    ctx.moveTo(-22, -58);
    ctx.quadraticCurveTo(-30, 0, -26, 2);
    ctx.lineTo(26, 2);
    ctx.quadraticCurveTo(30, 0, 22, -58);
    ctx.closePath();
    ctx.fill();
    // belt
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(-22, -22, 44, 6);
    // head
    ctx.fillStyle = '#f2c9a0';
    ellipse(ctx, 0, -72, 16, 16);
    // hair
    ctx.fillStyle = '#6b4a2e';
    ctx.beginPath();
    ctx.arc(0, -76, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-16, -78, 6, 22);
    // wide-brim tinkerer hat
    ctx.fillStyle = '#3a5a3a';
    ellipse(ctx, 0, -84, 28, 7);
    ctx.fillRect(-12, -104, 24, 22);
    ctx.fillStyle = '#d8b25a';
    ctx.fillRect(-12, -86, 24, 4);
    // goggles on hat
    ctx.fillStyle = '#c98f2e';
    ellipse(ctx, 8, -92, 7, 7);
    ctx.fillStyle = '#bfe3f2';
    ellipse(ctx, 8, -92, 4, 4);
    // arm pointing toward walk target
    ctx.strokeStyle = '#4a6b8a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(10, -48);
    ctx.lineTo(p.walking ? 26 : 18, -30);
    ctx.stroke();
    ctx.restore();
  }

  function drawHotspotGlow(world, t) {
    const hover = world.state.hover;
    for (const h of world.hotspotsFor(world.state.scene)) {
      const isHover = hover && hover.id === h.id;
      const pulse = 0.35 + Math.sin(t * 2.5 + h.x) * 0.15;
      ctx.save();
      ctx.strokeStyle = isHover ? `rgba(255,217,74,0.95)` : `rgba(255,217,74,${pulse})`;
      ctx.lineWidth = isHover ? 3 : 2;
      ctx.setLineDash([8, 6]);
      ctx.lineDashOffset = -t * 20;
      roundRect(ctx, h.x, h.y, h.w, h.h, 12);
      ctx.stroke();
      ctx.setLineDash([]);
      if (isHover) {
        ctx.fillStyle = 'rgba(20,16,12,0.85)';
        const label = h.label;
        ctx.font = 'bold 20px Georgia, serif';
        const w = ctx.measureText(label).width + 24;
        const lx = Math.min(Math.max(h.x + h.w / 2 - w / 2, 10), VIEW_W - w - 10);
        roundRect(ctx, lx, h.y - 38, w, 30, 8);
        ctx.fill();
        ctx.fillStyle = '#ffd94a';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, lx + w / 2, h.y - 22);
      }
      ctx.restore();
    }
  }

  function drawItemIcon(ctx2, icon, x, y, size, color) {
    ctx2.save();
    ctx2.translate(x, y);
    ctx2.fillStyle = color;
    ctx2.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx2.lineWidth = 2;
    if (icon === 'oil') {
      ctx2.fillRect(-14, -8, 28, 18);
      ctx2.beginPath();
      ctx2.moveTo(14, -4);
      ctx2.lineTo(24, -10);
      ctx2.lineTo(24, 0);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillRect(-8, -16, 12, 8);
    } else if (icon === 'key') {
      ctx2.beginPath();
      ctx2.arc(-8, 0, 9, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillRect(0, -3, 24, 6);
      ctx2.fillRect(16, 3, 5, 8);
      ctx2.fillRect(22, 3, 5, 8);
    } else if (icon === 'seed') {
      ctx2.beginPath();
      ctx2.ellipse(0, 0, 10, 14, 0.4, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.strokeStyle = '#fff';
      ctx2.beginPath();
      ctx2.moveTo(0, -12);
      ctx2.lineTo(0, 12);
      ctx2.stroke();
    } else if (icon === 'can') {
      ctx2.fillRect(-14, -6, 26, 18);
      ctx2.beginPath();
      ctx2.moveTo(12, 0);
      ctx2.lineTo(24, -8);
      ctx2.lineTo(24, 2);
      ctx2.closePath();
      ctx2.fill();
      ctx2.fillRect(-10, -14, 12, 8);
    } else if (icon === 'sprout') {
      ctx2.strokeStyle = '#7a9a4a';
      ctx2.lineWidth = 4;
      ctx2.beginPath();
      ctx2.moveTo(0, 14);
      ctx2.lineTo(0, -6);
      ctx2.stroke();
      ctx2.fillStyle = color;
      ellipse(ctx2, -8, -12, 9, 5);
      ellipse(ctx2, 8, -12, 9, 5);
    } else if (icon === 'windkey') {
      ctx2.beginPath();
      ctx2.arc(-6, -6, 10, 0, Math.PI * 2);
      ctx2.fill();
      ctx2.fillRect(2, -2, 22, 5);
      ctx2.fillRect(16, 3, 5, 9);
    }
    ctx2.restore();
  }

  function drawInventory(world) {
    ctx.fillStyle = 'rgba(16,12,10,0.88)';
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, INVENTORY_Y);
    ctx.lineTo(VIEW_W, INVENTORY_Y);
    ctx.stroke();
    ctx.fillStyle = '#d8b25a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', 24, INVENTORY_Y + 24);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#cbb98a';
    const hint = world.state.selected
      ? `Using: ${ITEM_DEFS[world.state.selected].name} — click another item to combine, or a hotspot to use it.`
      : 'Click an item to select it. Combine two by clicking one, then the other.';
    ctx.fillText(hint, 24, INVENTORY_Y + 74);
    const n = world.state.inventory.length;
    const startX = 640 - (n * 96) / 2;
    world.state.inventory.forEach((id, i) => {
      const def = ITEM_DEFS[id];
      const sx = startX + i * 96;
      const sy = INVENTORY_Y + 8;
      const selected = world.state.selected === id;
      ctx.fillStyle = selected ? '#3a2f1a' : '#241c14';
      roundRect(ctx, sx, sy, 88, 80, 10);
      ctx.fill();
      ctx.strokeStyle = selected ? '#ffd94a' : '#6b5a3a';
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(ctx, sx, sy, 88, 80, 10);
      ctx.stroke();
      drawItemIcon(ctx, def.icon, sx + 44, sy + 32, 1, def.color);
      ctx.fillStyle = '#f2e6c8';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.name, sx + 44, sy + 66);
    });
    if (n === 0) {
      ctx.fillStyle = '#8a7a5a';
      ctx.font = 'italic 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— empty — click things in the scene to pick them up', 640, INVENTORY_Y + 48);
    }
  }

  function drawDialogue(world) {
    const d = world.state.dialogue;
    if (!d) return;
    ctx.fillStyle = 'rgba(16,12,10,0.92)';
    roundRect(ctx, 180, DIALOGUE_Y, 920, DIALOGUE_H, 12);
    ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 2;
    roundRect(ctx, 180, DIALOGUE_Y, 920, DIALOGUE_H, 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(d.speaker, 206, DIALOGUE_Y + 12);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '18px Georgia, serif';
    wrapText(d.text, 206, DIALOGUE_Y + 38, 868, 22);
  }

  function wrapText(text, x, y, maxW, lineH) {
    const words = text.split(' ');
    let line = '';
    let yy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
  }

  function drawHud(world, muted) {
    // Scene title + progress
    ctx.fillStyle = 'rgba(16,12,10,0.7)';
    roundRect(ctx, 16, 12, 420, 56, 10);
    ctx.fill();
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(SCENE_TITLES[world.state.scene], 30, 32);
    ctx.fillStyle = '#cbb98a';
    ctx.font = '14px Georgia, serif';
    const done = world.stepsDone();
    ctx.fillText(`Puzzles solved: ${done} / ${PUZZLE_STEPS.length}   ·   ${Math.floor(world.state.elapsed / 60)}:${String(Math.floor(world.state.elapsed % 60)).padStart(2, '0')}`, 30, 54);
    // Mute + pause buttons
    drawButton(1120, 16, 50, 40, muted ? 'MUTED' : 'SOUND', muted);
    drawButton(1180, 16, 50, 40, world.state.paused ? 'PLAY' : 'PAUSE', world.state.paused);
  }

  function drawButton(x, y, w, h, label, active) {
    ctx.fillStyle = active ? '#5a4a2a' : 'rgba(16,12,10,0.7)';
    roundRect(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = '#d8b25a';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, h, 8);
    ctx.stroke();
    ctx.fillStyle = '#f2e6c8';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  }

  function drawTitleCard(world) {
    // First-seconds title overlay: fades after the opening line.
    if (world.state.elapsed > 9 || world.state.won) return;
    const alpha = world.state.elapsed < 6 ? 0.92 : 0.92 * (1 - (world.state.elapsed - 6) / 3);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#14101c';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Clockwork Garden', 640, 300);
    ctx.fillStyle = '#cbb98a';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('A point-and-click adventure in three scenes', 640, 360);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Wren must wake the Garden Automaton before dawn.', 640, 430);
    ctx.fillText('Click anywhere to walk. Click glowing spots to look and use.', 640, 470);
    ctx.fillText('Combine items in your pocket. Right-click to look closer.', 640, 500);
    ctx.restore();
  }

  function drawWin(world) {
    ctx.fillStyle = 'rgba(10,8,14,0.82)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Garden Wakes!', 640, 220);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('The Automaton stretches, the gears sing, and golden light', 640, 290);
    ctx.fillText('runs through every vine. Dawn will find flowers, not rust.', 640, 322);
    // stars
    const stars = world.rating();
    for (let i = 0; i < 3; i++) {
      const sx = 640 + (i - 1) * 70;
      ctx.fillStyle = i < stars ? '#ffd94a' : '#5a4a2a';
      drawStar(sx, 400, 26);
    }
    ctx.fillStyle = '#cbb98a';
    ctx.font = '18px Georgia, serif';
    const mins = Math.floor(world.state.winTime / 60);
    const secs = Math.floor(world.state.winTime % 60);
    ctx.fillText(`Puzzles solved: ${world.stepsDone()} / ${PUZZLE_STEPS.length}   ·   Time: ${mins}:${String(secs).padStart(2, '0')}   ·   Clicks: ${world.state.moves}`, 640, 470);
    ctx.fillText('Bix the brass bee will tell this story for years.', 640, 505);
    drawButton(490, 640, 150, 50, 'PLAY AGAIN', false);
    drawButton(650, 640, 150, 50, 'KEEP EXPLORING', false);
    ctx.fillStyle = '#a89a7a';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('Thanks for playing The Clockwork Garden.', 640, 730);
  }

  function drawStar(x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      const px = x + Math.cos(ang) * rr;
      const py = y + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawPaused(world) {
    ctx.fillStyle = 'rgba(10,8,14,0.7)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#ffd94a';
    ctx.font = 'bold 48px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused', 640, 400);
    ctx.fillStyle = '#f2e6c8';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P or click PAUSE to keep tinkering.', 640, 450);
  }

  function render(world, t, muted) {
    ctx.clearRect(0, 0, VIEW_W, VIEW_H);
    const scene = world.state.scene;
    if (scene === 'shed') drawShed(world, t);
    else if (scene === 'greenhouse') drawGreenhouse(world, t);
    else drawHeart(world, t);
    drawHotspotGlow(world, t);
    if (!world.state.won) drawWren(world);
    drawInventory(world);
    drawDialogue(world);
    drawHud(world, muted);
    drawTitleCard(world);
    if (world.state.won) drawWin(world);
    else if (world.state.paused) drawPaused(world);
  }

  return { render, drawItemIcon };
}
