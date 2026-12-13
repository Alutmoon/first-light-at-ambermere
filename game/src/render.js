// Composing one frame: sky, water, shadows, dock and angler, the line
// and whatever is on the end of it, then the reading layer on top.

import { PANEL_X, bobberYForX } from './config.js';
import { drawDockAndAngler, drawSkyAndHills, drawWater } from './scenery.js';
import { drawFish, drawShadowFish } from './fish-art.js';
import {
  drawBanner, drawCaughtCard, drawDayEnd, drawInstructionBar, drawLogPanel,
  drawPaused, drawPowerMeter, drawShop, drawSpotLabels, drawTensionMeter,
  drawTitle, drawTopHud,
} from './hud-panels.js';

export function renderFrame(ctx, state) {
  drawSkyAndHills(ctx, state);
  drawWater(ctx, state);

  // Fish cruising under the surface.
  for (const s of state.shadows) {
    drawShadowFish(ctx, s.x, s.y + Math.sin(s.wobble) * 6, s.len, s.dir, s.wobble * 2.4);
  }

  // Ripples and splash droplets.
  ctx.lineWidth = 2.4;
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${r.alpha})`;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const { tipX, tipY } = drawDockAndAngler(ctx, state);

  if (state.mode === 'idle' || state.mode === 'charging') drawAimMarker(ctx, state);
  drawLineAndTackle(ctx, state, tipX, tipY);

  ctx.fillStyle = 'rgba(230,248,255,0.95)';
  for (const d of state.droplets) {
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSpotLabels(ctx, state);
  drawTopHud(ctx, state);
  drawLogPanel(ctx, state);
  drawInstructionBar(ctx, state);
  drawPowerMeter(ctx, state);
  drawTensionMeter(ctx, state);
  drawBanner(ctx, state);
  if (state.mode === 'title') drawTitle(ctx, state);
  if (state.mode === 'shop') drawShop(ctx, state);
  drawCaughtCard(ctx, state);
  if (state.mode === 'dayend') drawDayEnd(ctx, state);
  drawPaused(ctx, state);
}

function drawAimMarker(ctx, state) {
  const x = state.aimX;
  const y = bobberYForX(x);
  const pulse = 1 + Math.sin(state.elapsed * 4) * 0.12;
  ctx.strokeStyle = 'rgba(255,217,77,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, 30 * pulse, 11 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y, 15 * pulse, 6 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(x, y - 34);
  ctx.lineTo(x - 9, y - 50);
  ctx.lineTo(x + 9, y - 50);
  ctx.closePath();
  ctx.fill();
}

function drawLineAndTackle(ctx, state, tipX, tipY) {
  let endX = null, endY = null, taut = 0.25;

  if (state.mode === 'flying' && state.cast) {
    const c = state.cast;
    const t = c.t;
    endX = c.fromX + (c.toX - c.fromX) * t;
    endY = c.fromY + (c.toY - c.fromY) * t - Math.sin(t * Math.PI) * c.arc;
    taut = 0.55;
    drawBobber(ctx, endX, endY, 0);
  } else if (state.bobber && (state.mode === 'waiting' || state.mode === 'bite')) {
    const bob = Math.sin(state.elapsed * 2.6) * 3;
    endX = state.bobber.x;
    endY = state.bobber.y + bob + state.bobber.dip;
    drawBobber(ctx, endX, endY, state.mode === 'bite' ? 0.5 : 0);
    if (state.mode === 'bite') drawBiteMark(ctx, endX, endY, state.elapsed);
    else if (state.wait && state.wait.nibbled > 0) drawNibbleMark(ctx, endX, endY);
  } else if (state.mode === 'fighting' && state.fight) {
    const f = state.fight;
    endX = f.fishX;
    endY = f.fishY;
    taut = 0.35 + f.tension * 0.65;
    drawFightingFish(ctx, state);
  } else if (state.mode === 'idle' || state.mode === 'charging' || state.mode === 'title') {
    // A short dangling line with the bait on it, waiting for the cast.
    endX = tipX + 26 + Math.sin(state.elapsed * 1.7) * 5;
    endY = tipY + 74;
    drawBobber(ctx, endX, endY, 0);
  }
  if (endX === null) return;

  // The line itself: slack curves, a loaded line pulls straight and
  // shudders when the fish surges.
  const surging = state.mode === 'fighting' && state.elapsed < state.fight.surgingUntil;
  const shudder = surging ? Math.sin(state.elapsed * 55) * 2.4 : 0;
  const midX = (tipX + endX) / 2;
  const midY = (tipY + endY) / 2 + (1 - taut) * 90;
  ctx.strokeStyle = surging ? 'rgba(255,240,200,0.98)' : 'rgba(245,250,255,0.9)';
  ctx.lineWidth = state.mode === 'fighting' ? 2.6 : 2;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.quadraticCurveTo(midX + shudder, midY, endX, endY);
  ctx.stroke();
}

function drawBobber(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#e84a3d';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#8a2f26';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ctx.fillRect(-2, -24, 4, 14);
  ctx.beginPath(); ctx.arc(0, -26, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBiteMark(ctx, x, y, elapsed) {
  const bounce = Math.abs(Math.sin(elapsed * 9)) * 10;
  ctx.fillStyle = '#e84a3d';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.font = '900 54px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeText('!', x, y - 52 - bounce);
  ctx.fillText('!', x, y - 52 - bounce);
  ctx.font = '900 25px "Trebuchet MS", Verdana, sans-serif';
  ctx.strokeText('BITE!', x, y - 92 - bounce);
  ctx.fillText('BITE!', x, y - 92 - bounce);
  ctx.textAlign = 'left';
}

function drawNibbleMark(ctx, x, y) {
  ctx.fillStyle = 'rgba(255,246,223,0.95)';
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('nibble…', x, y - 44);
  ctx.textAlign = 'left';
}

function drawFightingFish(ctx, state) {
  const f = state.fight;
  const len = 96 + Math.min(120, f.fish.kg * 24);
  const jumping = f.jumpT >= 0;
  // Underwater the fish is a strong shape; out of it, full colour.
  const angle = jumping
    ? -0.7 + f.jumpT * 1.5
    : Math.PI + Math.sin(state.elapsed * 5) * 0.14; // nose toward the dock, pulling away
  if (!jumping) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(f.fishX, f.fishY - 16, len * 0.55, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawFish(ctx, f.fish.species, f.fishX, f.fishY, len, angle, state.elapsed * 11, jumping ? 1 : 0.92);
  // Name plate so the fight reads at a glance.
  ctx.font = '800 19px "Trebuchet MS", Verdana, sans-serif';
  const label = `${f.fish.species.name} · ${f.fish.kg.toFixed(2)} kg`;
  const w = ctx.measureText(label).width + 28;
  const lx = Math.max(300, Math.min(PANEL_X - w - 8, f.fishX - w / 2));
  const ly = Math.max(108, f.fishY - 118);
  ctx.fillStyle = 'rgba(10,38,52,0.88)';
  ctx.beginPath(); ctx.roundRect(lx, ly, w, 34, 17); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + w / 2, ly + 18);
  ctx.textAlign = 'left';
}
