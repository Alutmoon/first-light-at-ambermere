// The lake itself: sky and sun that travel dawn to dusk, layered hills,
// water with moving light, the four spots dressed with reeds, lily pads,
// sunken logs and a deep-water buoy, plus the dock and the angler.

import { PANEL_X, SPOTS, W, WATER_Y, bobberYForX } from './config.js';
import { hashNoise } from './random.js';

function lerp(a, b, t) { return a + (b - a) * t; }
function mixColour(c1, c2, t) {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
}

// Sky palettes keyed by hour: [top, horizon, waterTop, waterBottom, sun]
const SKIES = [
  { h: 6, top: [58, 74, 138], hor: [255, 166, 102], wTop: [64, 110, 150], wBot: [18, 54, 84], sun: [255, 190, 110] },
  { h: 9, top: [84, 158, 224], hor: [196, 232, 248], wTop: [52, 140, 180], wBot: [16, 72, 110], sun: [255, 240, 190] },
  { h: 13, top: [66, 150, 232], hor: [210, 240, 250], wTop: [44, 148, 188], wBot: [14, 78, 118], sun: [255, 248, 210] },
  { h: 17, top: [92, 140, 214], hor: [255, 214, 150], wTop: [52, 128, 172], wBot: [16, 66, 104], sun: [255, 220, 150] },
  { h: 20, top: [44, 44, 96], hor: [255, 122, 84], wTop: [52, 78, 128], wBot: [12, 34, 66], sun: [255, 140, 90] },
];

export function skyAt(minutes) {
  const h = minutes / 60;
  let i = 0;
  while (i < SKIES.length - 2 && h > SKIES[i + 1].h) i++;
  const a = SKIES[i], b = SKIES[i + 1];
  const t = Math.max(0, Math.min(1, (h - a.h) / (b.h - a.h)));
  return {
    top: mixColour(a.top, b.top, t), horizon: mixColour(a.hor, b.hor, t),
    waterTop: mixColour(a.wTop, b.wTop, t), waterBottom: mixColour(a.wBot, b.wBot, t),
    sun: mixColour(a.sun, b.sun, t),
    sunT: Math.max(0, Math.min(1, (minutes - 360) / 840)),
  };
}

export function drawSkyAndHills(ctx, state) {
  const sky = skyAt(state.time);
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.top);
  grad.addColorStop(1, sky.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, WATER_Y);

  // Sun on its arc, with a warm halo.
  const sunX = 130 + sky.sunT * 760;
  const sunY = 268 - Math.sin(sky.sunT * Math.PI) * 196;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
  halo.addColorStop(0, 'rgba(255,225,160,0.85)');
  halo.addColorStop(1, 'rgba(255,225,160,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hashNoise(i * 7.3) * 1200 + state.elapsed * (4 + i)) % 1350) - 60;
    const cy = 44 + hashNoise(i * 3.1) * 110;
    const s = 0.7 + hashNoise(i * 5.7) * 0.9;
    cloud(ctx, cx, cy, s);
  }
  if (state.weather.id === 'drizzle') {
    ctx.fillStyle = 'rgba(90,110,140,0.35)';
    ctx.fillRect(0, 0, W, WATER_Y);
  }

  // Two hill layers and a tree line on the far shore.
  hillLayer(ctx, 252, 46, 'rgba(70,120,96,0.55)', 1.7);
  hillLayer(ctx, 282, 30, 'rgba(44,96,70,0.85)', 4.2);
  ctx.fillStyle = '#2c5f43';
  for (let i = 0; i < 46; i++) {
    const x = i * 28 + hashNoise(i * 9.4) * 14;
    const hgt = 22 + hashNoise(i * 2.9) * 30;
    pineTree(ctx, x, WATER_Y + 4, hgt);
  }
  ctx.fillStyle = '#356b4a';
  ctx.fillRect(0, WATER_Y - 2, W, 8);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 52 * s, 17 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 34 * s, y + 5 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 36 * s, y + 6 * s, 38 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 4 * s, y - 12 * s, 34 * s, 15 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function hillLayer(ctx, baseY, amp, colour, seed) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 4);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - hashNoise(x * 0.01 + seed) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
}

function pineTree(ctx, x, baseY, hgt) {
  ctx.beginPath();
  ctx.moveTo(x, baseY - hgt);
  ctx.lineTo(x - hgt * 0.3, baseY - hgt * 0.35);
  ctx.lineTo(x - hgt * 0.14, baseY - hgt * 0.35);
  ctx.lineTo(x - hgt * 0.34, baseY);
  ctx.lineTo(x + hgt * 0.34, baseY);
  ctx.lineTo(x + hgt * 0.14, baseY - hgt * 0.35);
  ctx.lineTo(x + hgt * 0.3, baseY - hgt * 0.35);
  ctx.closePath();
  ctx.fill();
}

export function drawWater(ctx, state) {
  const sky = skyAt(state.time);
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, 720);
  grad.addColorStop(0, sky.waterTop);
  grad.addColorStop(1, sky.waterBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, W, 720 - WATER_Y);

  // Spot tints and boundary shimmer.
  for (const spot of SPOTS) {
    ctx.fillStyle = spot.tint;
    ctx.fillRect(spot.x0, WATER_Y, spot.x1 - spot.x0, 720 - WATER_Y);
  }

  // Sun glitter path.
  const sunX = 130 + sky.sunT * 760;
  ctx.fillStyle = 'rgba(255,230,170,0.5)';
  for (let i = 0; i < 42; i++) {
    const row = i / 42;
    const y = WATER_Y + 12 + row * 330;
    const spread = 26 + row * 150;
    const x = sunX + (hashNoise(i * 13.7 + Math.floor(state.elapsed * 2)) - 0.5) * spread * 2;
    const wdt = 12 + hashNoise(i * 4.3) * (26 + row * 60);
    ctx.globalAlpha = 0.16 + hashNoise(i * 8.9) * 0.3;
    ctx.fillRect(x - wdt / 2, y, wdt, 3);
  }
  ctx.globalAlpha = 1;

  // Moving surface strokes.
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = WATER_Y + 18 + hashNoise(i * 6.1) * 380;
    const speed = 6 + hashNoise(i * 3.3) * 14;
    const x = ((hashNoise(i * 11.9) * 1100 + state.elapsed * speed) % 1080) - 40;
    const len = 22 + hashNoise(i * 7.7) * 54;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y - 3, x + len, y);
    ctx.stroke();
  }

  drawSpotDressing(ctx, state);

  if (state.weather.id === 'drizzle') drawRain(ctx, state);
  if (state.weather.id === 'breeze') drawWindStreaks(ctx, state);
}

function drawSpotDressing(ctx, state) {
  const t = state.elapsed;
  // Reed Shallows: cattail clumps.
  for (let i = 0; i < 9; i++) {
    const x = 352 + i * 19 + hashNoise(i * 3.7) * 10;
    const baseY = 520 + hashNoise(i * 5.1) * 130;
    const sway = Math.sin(t * 1.3 + i) * 4;
    ctx.strokeStyle = '#3f7d4a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway, baseY - 60, x + sway * 1.6, baseY - 118 - hashNoise(i) * 36);
    ctx.stroke();
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.ellipse(x + sway * 1.5, baseY - 104 - hashNoise(i) * 36, 5, 17, sway * 0.02, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lily Cove: pads and two flowers.
  for (let i = 0; i < 11; i++) {
    const x = 528 + hashNoise(i * 8.3) * 140;
    const y = 386 + hashNoise(i * 4.9) * 240;
    const r = 15 + hashNoise(i * 2.2) * 17;
    ctx.fillStyle = i % 2 ? '#3e9e5f' : '#358a52';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath();
    ctx.fill();
    if (i === 2 || i === 7) {
      ctx.fillStyle = '#ffb7d5';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 7, y - 4 + Math.sin(a) * 4, 7, 4.4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(x, y - 4, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Sunken Logs: two drowned trunks with branch stubs.
  logShape(ctx, 700, 560, 150, 0.1);
  logShape(ctx, 742, 438, 104, -0.06);
  // Deep Channel: darker pool and a bobbing buoy.
  ctx.fillStyle = 'rgba(8,30,70,0.35)';
  ctx.beginPath();
  ctx.ellipse(902, 520, 74, 128, 0, 0, Math.PI * 2);
  ctx.fill();
  const buoyY = 392 + Math.sin(t * 1.8) * 4;
  ctx.fillStyle = '#e84a3d';
  ctx.beginPath();
  ctx.moveTo(902, buoyY - 22); ctx.lineTo(916, buoyY + 8); ctx.lineTo(888, buoyY + 8);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(892, buoyY - 6, 20, 6);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(902, buoyY + 12, 24 + Math.sin(t * 1.8) * 4, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function logShape(ctx, x, y, len, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#5d4630';
  ctx.beginPath();
  ctx.roundRect(0, -13, len, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#7a5c3e';
  ctx.beginPath();
  ctx.ellipse(6, 0, 9, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#4a3826';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 8, -8 + i * 7);
    ctx.lineTo(len - 18, -8 + i * 7);
    ctx.stroke();
  }
  ctx.strokeStyle = '#5d4630';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(len * 0.62, -8);
  ctx.lineTo(len * 0.72, -38);
  ctx.stroke();
  ctx.restore();
}

function drawRain(ctx, state) {
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 90; i++) {
    const x = (hashNoise(i * 7.1) * 1280 + state.elapsed * 130) % 1280;
    const y = (hashNoise(i * 3.9) * 720 + state.elapsed * 520) % 720;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 15);
  }
  ctx.stroke();
}

function drawWindStreaks(ctx, state) {
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 7; i++) {
    const y = 90 + hashNoise(i * 6.7) * 260;
    const x = ((hashNoise(i * 9.1) * 1300 + state.elapsed * 190) % 1450) - 120;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 44, y - 8, x + 92, y);
    ctx.stroke();
  }
}

// The dock, a lantern, a creel, and the angler holding the rod.
// Returns the rod tip so the line can be drawn from it.
export function drawDockAndAngler(ctx, state) {
  // Posts and planks.
  ctx.fillStyle = '#6b4a2f';
  for (const px of [36, 150, 252]) ctx.fillRect(px, 448, 16, 190);
  ctx.fillStyle = '#8a623e';
  ctx.fillRect(0, 436, 286, 18);
  ctx.fillStyle = '#75522f';
  for (let x = 6; x < 282; x += 34) ctx.fillRect(x, 436, 3, 18);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, 436, 286, 4);

  // Creel basket and lantern on the dock.
  ctx.fillStyle = '#b5854d';
  ctx.beginPath(); ctx.roundRect(24, 398, 52, 40, 7); ctx.fill();
  ctx.strokeStyle = '#8a623e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(50, 398, 20, Math.PI, 0); ctx.stroke();
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(26, 408 + i * 10); ctx.lineTo(74, 408 + i * 10); ctx.stroke(); }
  const glow = state.time > 1050 || state.time < 430;
  if (glow) {
    const halo = ctx.createRadialGradient(104, 402, 4, 104, 402, 74);
    halo.addColorStop(0, 'rgba(255,205,110,0.75)');
    halo.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(24, 322, 160, 160);
  }
  ctx.fillStyle = '#3d3d4d';
  ctx.fillRect(94, 384, 20, 8);
  ctx.fillStyle = glow ? '#ffd98a' : '#cfd8e2';
  ctx.fillRect(96, 392, 16, 22);
  ctx.fillStyle = '#3d3d4d';
  ctx.fillRect(93, 414, 22, 7);

  // The angler: boots, coat, scarf, hat. Leans into a fight.
  const lean = state.mode === 'fighting' ? -0.1 - (state.fight?.tension || 0) * 0.12
    : state.mode === 'charging' ? -0.16 : 0.03;
  const ax = 168, ay = 436;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(lean);
  ctx.fillStyle = '#4a3b2c';                       // legs / boots
  ctx.fillRect(-13, -52, 11, 52);
  ctx.fillRect(4, -52, 11, 52);
  ctx.fillStyle = '#2e241a';
  ctx.fillRect(-16, -8, 18, 8);
  ctx.fillRect(3, -8, 18, 8);
  ctx.fillStyle = '#c65b39';                       // coat
  ctx.beginPath();
  ctx.moveTo(-19, -52); ctx.lineTo(-15, -112); ctx.lineTo(17, -112); ctx.lineTo(21, -52);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a84a2d';
  ctx.fillRect(-19, -62, 40, 8);
  ctx.fillStyle = '#f2c49b';                       // head
  ctx.beginPath(); ctx.arc(2, -128, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b23d';                       // hat
  ctx.beginPath(); ctx.ellipse(2, -140, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.roundRect(-13, -162, 30, 24, 8); ctx.fill();
  ctx.fillStyle = '#2f6f6a';                       // scarf
  ctx.fillRect(-11, -114, 27, 10);
  ctx.fillRect(-15, -104, 9, 26);
  // Arms reaching to the rod grip.
  ctx.strokeStyle = '#c65b39';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -102); ctx.lineTo(48, -84); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -92); ctx.lineTo(38, -70); ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath(); ctx.arc(50, -84, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Rod: grip to tip, bending with cast power or line tension.
  const gripX = ax + 50, gripY = ay - 84;
  let bend = 0;
  let tipAngle = -0.72;
  if (state.mode === 'charging') { bend = state.power * 46; tipAngle = -0.72 - state.power * 0.5; }
  if (state.mode === 'flying') { bend = 10; tipAngle = -0.35; }
  if (state.mode === 'fighting') { bend = 18 + (state.fight?.tension || 0) * 58; tipAngle = -0.66; }
  if (state.mode === 'waiting' || state.mode === 'bite') { bend = 8; tipAngle = -0.6; }
  const rodLen = 196;
  const tipX = gripX + Math.cos(tipAngle) * rodLen;
  const tipY = gripY + Math.sin(tipAngle) * rodLen + bend * 0.35;
  ctx.strokeStyle = state.rodTier === 2 ? '#8a5a20' : state.rodTier === 1 ? '#7d9e57' : '#9c7a4a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gripX - 22, gripY + 14);
  ctx.quadraticCurveTo(
    gripX + Math.cos(tipAngle) * rodLen * 0.55,
    gripY + Math.sin(tipAngle) * rodLen * 0.55 + bend,
    tipX, tipY,
  );
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#3d3d4d';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9cfda';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 12, 5, 0, Math.PI * 2); ctx.fill();
  return { tipX, tipY, gripX, gripY };
}

export function spotLabelY() { return 688; }
export { bobberYForX, PANEL_X };
