// Everything the player reads: the top HUD pills, the right-hand catch
// log and day's-worth board, contextual meters, banners, and the title,
// shop and day-end overlays. The interface stays out of the water.

import { BAITS, LINES, PANEL_X, RODS, SPOTS, clockText, phaseOf } from './config.js';
import { bitingHint, currentSpot, shopItems } from './state.js';
import { drawFish } from './fish-art.js';
import { speciesById } from './species.js';

export const UI = {
  shopButton: { x: PANEL_X + 16, y: 626, w: 122, h: 42 },
  baitButton: { x: PANEL_X + 150, y: 626, w: 122, h: 42 },
  startButton: { x: 398, y: 592, w: 264, h: 52 },
  againButton: { x: 448, y: 560, w: 264, h: 54 },
  closeShop: { x: 838, y: 108, w: 96, h: 40 },
};
export function shopRowRect(i) { return { x: 312, y: 196 + i * 62, w: 622, h: 54 }; }
export function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

const INK = '#17303c';
const PAPER = '#fff6df';

function rounded(ctx, x, y, w, h, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function pill(ctx, x, y, text, fill = 'rgba(16,44,58,0.82)', colour = '#ffffff', size = 19) {
  ctx.font = `700 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  const w = ctx.measureText(text).width + 30;
  rounded(ctx, x, y, w, 38, 19, fill);
  ctx.fillStyle = colour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + 20);
  ctx.textAlign = 'left';
  return w;
}

export function drawTopHud(ctx, state) {
  let x = 14;
  x += pill(ctx, x, 14, `☀ ${clockText(state.time)} · ${phaseOf(state.time)}`) + 10;
  x += pill(ctx, x, 14, `${state.weather.icon} ${state.weather.name}`) + 10;
  x += pill(ctx, x, 14, `Catches ${state.catches.length}`, 'rgba(20,90,64,0.88)') + 10;
  pill(ctx, x, 14, `Coins $${state.coins}`, 'rgba(146,96,16,0.9)');
  pill(ctx, 14, 60, state.muted ? 'M · sound off' : 'M · sound on', 'rgba(16,44,58,0.55)', '#eaf6ff', 15);
  pill(ctx, 158, 60, 'P pause · R restart', 'rgba(16,44,58,0.55)', '#eaf6ff', 15);
}

export function drawSpotLabels(ctx, state) {
  const active = currentSpot(state);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const spot of SPOTS) {
    const cx = (spot.x0 + spot.x1) / 2;
    const isActive = spot.id === active.id && state.mode !== 'title';
    ctx.font = `700 ${isActive ? 17 : 15}px "Trebuchet MS", Verdana, sans-serif`;
    const w = ctx.measureText(spot.name).width + 22;
    rounded(ctx, cx - w / 2, 634, w, 30, 15, isActive ? 'rgba(255,190,64,0.95)' : 'rgba(10,42,58,0.62)');
    ctx.fillStyle = isActive ? INK : '#eaf6ff';
    ctx.fillText(spot.name, cx, 650);
  }
  ctx.textAlign = 'left';
}

export function drawLogPanel(ctx, state) {
  const x = PANEL_X;
  rounded(ctx, x + 6, 10, 282, 700, 18, '#5d4630');
  rounded(ctx, x + 14, 18, 266, 684, 14, PAPER);
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('AMBERMERE · CATCH LOG', x + 147, 44);
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#7a5a20';
  ctx.fillText("DAY'S WORTH", x + 147, 72);
  ctx.font = '800 44px Georgia, serif';
  ctx.fillStyle = '#14663f';
  ctx.fillText(`$${state.dayWorth}`, x + 147, 110);
  ctx.font = '700 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`${state.catches.length} fish landed · $${state.coins} in pocket`, x + 147, 138);
  ctx.strokeStyle = '#d8c49a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 32, 152); ctx.lineTo(x + 262, 152); ctx.stroke();

  // The log itself: newest at the top, each with its little portrait.
  const rows = state.catches.slice(-6).reverse();
  if (rows.length === 0) {
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillStyle = '#6b7a80';
    ctx.fillText('No fish yet — the day', x + 147, 196);
    ctx.fillText('is young and the lake is kind.', x + 147, 220);
  }
  rows.forEach((c, i) => {
    const y = 168 + i * 40;
    if (i % 2 === 0) rounded(ctx, x + 24, y - 4, 246, 38, 9, 'rgba(232,214,170,0.45)');
    drawFish(ctx, speciesById(c.speciesId), x + 58, y + 15, 46, 0, i * 1.7);
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = '700 15.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(c.name, x + 92, y + 9);
    ctx.font = '600 13.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#5d6d72';
    ctx.fillText(`${c.kg.toFixed(2)} kg · ${c.spot}`, x + 92, y + 27);
    ctx.textAlign = 'right';
    ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#14663f';
    ctx.fillText(`$${c.value}`, x + 262, y + 17);
    ctx.textAlign = 'left';
  });

  // Tackle and quests under the log.
  const bait = BAITS.find((b) => b.id === state.baitId);
  const stock = bait.id === 'worm' ? '∞' : state.baitStock[bait.id];
  ctx.fillStyle = INK;
  ctx.font = '700 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`Rod: ${RODS[state.rodTier].name}`, x + 30, 438);
  ctx.fillText(`Line: ${LINES[state.lineTier].name}`, x + 30, 462);
  ctx.fillStyle = bait.colour === '#ffd94d' ? '#9a7410' : INK;
  ctx.fillText(`Bait: ${bait.name} (${stock})`, x + 30, 486);
  ctx.fillStyle = INK;
  ctx.font = '800 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('TODAY\'S QUESTS', x + 30, 520);
  ctx.font = '600 14.5px "Trebuchet MS", Verdana, sans-serif';
  state.quests.forEach((q, i) => {
    ctx.fillStyle = q.done ? '#14663f' : '#43565e';
    ctx.fillText(`${q.done ? '✓' : '○'} ${q.text}  +$${q.reward}`, x + 30, 544 + i * 24);
  });

  button(ctx, UI.shopButton, '🛒 Shop (B)', '#14663f');
  button(ctx, UI.baitButton, 'Swap bait (C)', '#7a5a20');
  ctx.textAlign = 'left';
}

function button(ctx, r, text, fill, size = 17) {
  rounded(ctx, r.x, r.y, r.w, r.h, 12, fill);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, r.x + r.w / 2, r.y + r.h / 2 + 1);
  ctx.textAlign = 'left';
}

export function drawInstructionBar(ctx, state) {
  if (state.mode === 'title' || state.mode === 'shop' || state.mode === 'dayend') return;
  rounded(ctx, 14, 672, 648, 40, 12, 'rgba(10,38,52,0.86)');
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.message || '', 30, 693);
  // "Now biting" hint: spots and times made readable.
  if (state.mode === 'idle' || state.mode === 'charging') {
    const [a, b] = bitingHint(state);
    const spot = currentSpot(state);
    pill(ctx, 14, 622, `${spot.name}: ${a.name} · ${b.name} biting`, 'rgba(255,246,223,0.94)', INK, 16);
  }
}

export function drawPowerMeter(ctx, state) {
  if (state.mode !== 'charging') return;
  const x = 330, y = 566, w = 420;
  rounded(ctx, x - 8, y - 34, w + 16, 74, 14, 'rgba(10,38,52,0.88)');
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('CAST POWER — release on the marker', x, y - 14);
  rounded(ctx, x, y, w, 22, 11, '#274b5c');
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57c785'); grad.addColorStop(0.7, '#ffd94d'); grad.addColorStop(1, '#ff7a4d');
  rounded(ctx, x, y, Math.max(22, w * state.power), 22, 11, grad);
  const perfect = (state.aimX - 330) / 640;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + w * perfect - 3, y - 6, 6, 34);
  ctx.font = '800 14px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▼ aim', x + w * perfect, y + 44);
  ctx.textAlign = 'left';
}

export function drawTensionMeter(ctx, state) {
  if (state.mode !== 'fighting' || !state.fight) return;
  const f = state.fight;
  const x = 300, y = 552, w = 480;
  const rod = RODS[state.rodTier];
  rounded(ctx, x - 10, y - 40, w + 20, 96, 14, 'rgba(10,38,52,0.9)');
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px "Trebuchet MS", Verdana, sans-serif';
  const surging = state.elapsed < f.surgingUntil;
  ctx.fillText(surging ? '⚠ IT SURGES — EASE OFF!' : 'TENSION — stay in the green', x, y - 16);
  rounded(ctx, x, y, w, 24, 12, '#274b5c');
  // Slack / sweet / danger zones.
  rounded(ctx, x, y, w * 0.34, 24, 12, '#5b84a8');
  ctx.fillStyle = '#57c785';
  ctx.fillRect(x + w * 0.34, y, w * rod.sweet, 24);
  ctx.fillStyle = '#e84a3d';
  ctx.fillRect(x + w * 0.9, y, w * 0.1, 24);
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(x + w * (0.34 + rod.sweet), y, w * (0.9 - 0.34 - rod.sweet), 24);
  ctx.font = '700 12.5px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#dceef8';
  ctx.fillText('SLACK', x + 8, y + 40);
  ctx.fillText('SWEET', x + w * 0.4, y + 40);
  ctx.fillText('SNAP!', x + w - 46, y + 40);
  // Needle.
  const nx = x + Math.min(1, f.tension) * w;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 8); ctx.lineTo(nx - 9, y - 22); ctx.lineTo(nx + 9, y - 22);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2.5, y - 4, 5, 32);
  // Distance-to-dock bar.
  ctx.fillStyle = '#dceef8';
  ctx.font = '700 13px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('hold = reel · release = ease off', x + w, y - 16);
  ctx.textAlign = 'left';
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.elapsed > state.banner.until) return;
  const fade = Math.min(1, (state.banner.until - state.elapsed) / 0.4);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.font = '800 40px Georgia, serif';
  const titleW = ctx.measureText(state.banner.text).width;
  ctx.font = '600 17px "Trebuchet MS", Verdana, sans-serif';
  const w = Math.max(titleW, ctx.measureText(state.banner.sub).width, 420) + 64;
  const x = 496 - w / 2;
  rounded(ctx, x, 118, w, 92, 18, 'rgba(255,246,223,0.96)');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, 118, w, 92, 18); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = '800 40px Georgia, serif';
  ctx.fillText(state.banner.text, 496, 162);
  ctx.font = '600 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText(state.banner.sub, 496, 192);
  ctx.restore();
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,32,48,0.34)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  const x = 150, y = 64, w = 692, h = 592;
  rounded(ctx, x, y, w, h, 24, 'rgba(255,246,223,0.97)');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a5a20';
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('A DAY ON THE LAKE · DAWN TO DUSK', x + w / 2, y + 46);
  ctx.fillStyle = INK;
  ctx.font = '800 62px Georgia, serif';
  ctx.fillText('First Light', x + w / 2, y + 112);
  ctx.fillText('at Ambermere', x + w / 2, y + 176);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText('Read the water. Read the bobber. Land the legend before dark.', x + w / 2, y + 214);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  const lines = [
    '🎯  Aim with mouse / A·D — where it lands is the spot you fish',
    '🎣  Hold SPACE to charge, release on the marker to cast',
    '👀  Nibbles tease; strike only when the bobber PLUNGES',
    '💪  Reel in the green, ease off on surges — or the line snaps',
    '🛒  Sell the day in the log; buy bait, rods and line (B)',
  ];
  lines.forEach((line, i) => ctx.fillText(line, x + 58, y + 258 + i * 35));
  ctx.font = '600 17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText('Reed Shallows · Lily Cove · Sunken Logs · Deep Channel —', x + 58, y + 448);
  ctx.fillText('different fish, different hours. The Moonfin waits for dusk.', x + 58, y + 474);
  if (state.best.worth > 0) {
    ctx.fillText(`Best day so far: $${state.best.worth} · ${state.best.catches} fish · biggest ${state.best.biggest.toFixed(2)} kg`, x + 58, y + 502);
  }
  button(ctx, UI.startButton, '▶  Start the day  (Enter)', '#14663f', 21);
  ctx.textAlign = 'left';
}

export function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(10,32,48,0.45)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  rounded(ctx, 282, 84, 682, 556, 22, 'rgba(255,246,223,0.98)');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(282, 84, 682, 556, 22); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '800 36px Georgia, serif';
  ctx.fillText('🛒  Tackle Shop', 312, 140);
  ctx.font = '700 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#14663f';
  ctx.fillText(`You have $${state.coins} · day's worth $${state.dayWorth} · ${state.catches.length} fish in the log`, 312, 172);
  button(ctx, UI.closeShop, 'Close (B)', '#7a5a20', 16);

  shopItems(state).forEach((item, i) => {
    const r = shopRowRect(i);
    const afford = state.coins >= item.price;
    rounded(ctx, r.x, r.y, r.w, r.h, 12, afford ? '#ffffff' : 'rgba(220,214,196,0.7)');
    ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    ctx.fillStyle = item.colour;
    ctx.beginPath(); ctx.arc(r.x + 30, r.y + 27, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(`${i + 1}. ${item.name}`, r.x + 56, r.y + 24);
    ctx.font = '600 15.5px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = '#5d6d72';
    ctx.fillText(item.blurb, r.x + 56, r.y + 45);
    ctx.textAlign = 'right';
    ctx.font = '800 21px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillStyle = afford ? '#14663f' : '#a33b2e';
    ctx.fillText(`$${item.price}`, r.x + r.w - 20, r.y + 26);
    if (item.owned) {
      ctx.font = '700 14px "Trebuchet MS", Verdana, sans-serif';
      ctx.fillStyle = '#7a5a20';
      ctx.fillText(item.owned, r.x + r.w - 20, r.y + 46);
    }
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#5d6d72';
  ctx.font = '600 16px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Press a number or click a row to buy. B or Esc to head back to the dock.', 312, 622);
}

export function drawCaughtCard(ctx, state) {
  if (state.mode !== 'caught' || !state.caughtFish) return;
  const fish = state.caughtFish;
  const t = 1 - Math.max(0, (state.caughtUntil - state.elapsed)) / 3.4;
  const pop = Math.min(1, t * 3);
  const len = 258 + Math.min(72, fish.kg * 18);
  ctx.fillStyle = 'rgba(10,32,48,0.3)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  rounded(ctx, 226, 150, 540, 330, 24, 'rgba(255,246,223,0.97)');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(226, 150, 540, 330, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8a5a20';
  ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`CAUGHT!  FISH #${state.catches.length} IN THE LOG`, 496, 192);
  drawFish(ctx, fish.species, 496, 292, len * (0.7 + pop * 0.3), -0.06, state.elapsed * 6);
  ctx.fillStyle = INK;
  ctx.font = '800 40px Georgia, serif';
  ctx.fillText(fish.species.name, 496, 402);
  ctx.font = '700 22px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#14663f';
  ctx.fillText(`${fish.kg.toFixed(2)} kg · worth $${fish.value} · day's worth $${state.dayWorth}`, 496, 438);
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText(fish.species.note, 496, 466);
  ctx.textAlign = 'left';
}

export function drawDayEnd(ctx, state) {
  ctx.fillStyle = 'rgba(16,20,52,0.5)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  rounded(ctx, 216, 96, 560, 548, 24, 'rgba(255,246,223,0.98)');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(216, 96, 560, 548, 24); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = INK;
  ctx.font = '800 44px Georgia, serif';
  ctx.fillText('Dusk at Ambermere', 496, 162);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText('The lantern is lit, the creel is weighed.', 496, 194);
  ctx.font = '800 58px Georgia, serif';
  ctx.fillStyle = '#14663f';
  ctx.fillText(`$${state.dayWorth}`, 496, 266);
  ctx.font = '700 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#7a5a20';
  ctx.fillText("DAY'S WORTH", 496, 294);

  const biggest = state.catches.reduce((m, c) => (c.kg > (m?.kg || 0) ? c : m), null);
  const speciesSeen = new Set(state.catches.map((c) => c.speciesId)).size;
  ctx.fillStyle = INK;
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText(`${state.catches.length} fish landed · ${speciesSeen} species`, 496, 342);
  if (biggest) {
    drawFish(ctx, speciesById(biggest.speciesId), 496, 404, 210, 0, 1.2);
    ctx.fillText(`Biggest: ${biggest.name}, ${biggest.kg.toFixed(2)} kg ($${biggest.value})`, 496, 468);
  } else {
    ctx.fillText('Not a fish all day. The lake keeps its secrets.', 496, 404);
  }
  const questsDone = state.quests.filter((q) => q.done).length;
  ctx.font = '600 18px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#5d6d72';
  ctx.fillText(`Quests done ${questsDone}/3 · best day ever $${Math.max(state.best.worth, state.dayWorth)}`, 496, 506);
  button(ctx, UI.againButton, '▶  Fish another day  (R)', '#14663f', 20);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx, state) {
  if (!state.paused) return;
  ctx.fillStyle = 'rgba(10,32,48,0.55)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 52px Georgia, serif';
  ctx.fillText('Paused', 496, 340);
  ctx.font = '700 20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('P or Esc to keep fishing', 496, 386);
  ctx.textAlign = 'left';
}
