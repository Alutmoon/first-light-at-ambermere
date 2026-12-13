// Drawing the fish: one painter, parameterised by each species' shape,
// colours and markings, so a perch, a pike, an eel and the Moonfin read
// as different animals at a glance — in the water, on the line, in the log.

const SHAPES = {
  perch:   { depth: 0.42, snout: 0.10, tail: 0.30, dorsal: 'spiny', marks: 'stripes' },
  minnow:  { depth: 0.26, snout: 0.06, tail: 0.26, dorsal: 'small', marks: 'stripe' },
  carp:    { depth: 0.46, snout: 0.08, tail: 0.34, dorsal: 'long', marks: 'scales' },
  bass:    { depth: 0.44, snout: 0.16, tail: 0.32, dorsal: 'spiny', marks: 'stripe' },
  trout:   { depth: 0.34, snout: 0.12, tail: 0.30, dorsal: 'small', marks: 'spots' },
  pike:    { depth: 0.24, snout: 0.30, tail: 0.26, dorsal: 'back', marks: 'pale-spots' },
  catfish: { depth: 0.36, snout: 0.18, tail: 0.30, dorsal: 'small', marks: 'whiskers' },
  eel:     { depth: 0.15, snout: 0.08, tail: 0.16, dorsal: 'ribbon', marks: 'glowline' },
  moonfin: { depth: 0.38, snout: 0.10, tail: 0.34, dorsal: 'sail', marks: 'moons' },
};

// Draw a fish centred at (x, y), `len` long, nose pointing along `angle`
// (0 = to the right). `wiggle` bends the tail for swimming / struggling.
export function drawFish(ctx, species, x, y, len, angle = 0, wiggle = 0, alpha = 1) {
  const shape = SHAPES[species.shape] || SHAPES.perch;
  const half = len / 2;
  const depth = len * shape.depth;
  const bend = Math.sin(wiggle) * len * 0.06;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Tail fin, forked (crescent for the Moonfin).
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  const tailBase = -half + len * 0.06;
  const tailTip = -half - len * shape.tail;
  ctx.moveTo(tailBase, -depth * 0.28);
  ctx.quadraticCurveTo(tailTip, -depth * 0.85 + bend, tailTip + len * 0.05, bend * 1.4);
  ctx.quadraticCurveTo(tailTip, depth * 0.85 + bend, tailBase, depth * 0.28);
  ctx.quadraticCurveTo(tailBase - len * 0.08, 0, tailBase, -depth * 0.28);
  ctx.fill();

  // Body: nose at +half, tapering to the tail.
  const grad = ctx.createLinearGradient(0, -depth / 2, 0, depth / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(half, 0);
  ctx.quadraticCurveTo(half - len * shape.snout, -depth * 0.52, len * 0.08, -depth * 0.5);
  ctx.quadraticCurveTo(-half * 0.72, -depth * 0.34, tailBase, -depth * 0.16 + bend * 0.4);
  ctx.lineTo(tailBase, depth * 0.16 + bend * 0.4);
  ctx.quadraticCurveTo(-half * 0.72, depth * 0.36, len * 0.08, depth * 0.5);
  ctx.quadraticCurveTo(half - len * shape.snout, depth * 0.5, half, 0);
  ctx.fill();

  // Markings, clipped to the body.
  ctx.save();
  ctx.clip();
  drawMarkings(ctx, species, shape, len, depth);
  ctx.restore();

  // Dorsal fin.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  if (shape.dorsal === 'spiny') {
    const spikes = 6;
    ctx.moveTo(len * 0.22, -depth * 0.46);
    for (let i = 0; i < spikes; i++) {
      const fx = len * 0.22 - i * len * 0.075;
      ctx.lineTo(fx - len * 0.035, -depth * (0.78 - i * 0.045));
      ctx.lineTo(fx - len * 0.075, -depth * 0.44);
    }
  } else if (shape.dorsal === 'sail') {
    ctx.moveTo(len * 0.24, -depth * 0.42);
    ctx.quadraticCurveTo(-len * 0.05, -depth * 1.15, -len * 0.3, -depth * 0.4);
  } else if (shape.dorsal === 'back') {
    ctx.moveTo(-len * 0.18, -depth * 0.4);
    ctx.quadraticCurveTo(-len * 0.3, -depth * 0.85, -len * 0.42, -depth * 0.32);
  } else if (shape.dorsal === 'ribbon') {
    ctx.moveTo(len * 0.3, -depth * 0.4);
    ctx.quadraticCurveTo(-len * 0.1, -depth * 0.95, -half, -depth * 0.2);
    ctx.lineTo(-half, depth * 0.1);
    ctx.quadraticCurveTo(-len * 0.1, -depth * 0.55, len * 0.3, -depth * 0.25);
  } else if (shape.dorsal === 'long') {
    ctx.moveTo(len * 0.26, -depth * 0.44);
    ctx.quadraticCurveTo(-len * 0.12, -depth * 0.8, -len * 0.34, -depth * 0.36);
  } else {
    ctx.moveTo(len * 0.18, -depth * 0.46);
    ctx.quadraticCurveTo(0, -depth * 0.85, -len * 0.2, -depth * 0.42);
  }
  ctx.closePath();
  ctx.fill();

  // Pectoral fin, gill curve, eye, mouth.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, depth * 0.22, len * 0.11, depth * 0.16, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = species.mark;
  ctx.lineWidth = Math.max(1.4, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, depth * 0.42, -1.15, 1.15);
  ctx.stroke();
  ctx.fillStyle = '#17202b';
  ctx.beginPath();
  ctx.arc(half - len * (0.1 + shape.snout * 0.5), -depth * 0.14, Math.max(2, len * 0.032), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(half - len * (0.09 + shape.snout * 0.5), -depth * 0.2, Math.max(0.9, len * 0.013), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = species.mark;
  ctx.beginPath();
  ctx.moveTo(half - len * 0.01, depth * 0.05);
  ctx.quadraticCurveTo(half - len * 0.09, depth * 0.13, half - len * 0.16, depth * 0.08);
  ctx.stroke();

  if (shape.marks === 'whiskers') {
    ctx.strokeStyle = species.mark;
    ctx.lineWidth = Math.max(1.2, len * 0.014);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(half - len * 0.04, depth * 0.1 * s);
      ctx.quadraticCurveTo(half + len * 0.16, depth * 0.34 * s, half + len * 0.3, depth * 0.3 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(half - len * 0.08, depth * 0.16 * s);
      ctx.quadraticCurveTo(half + len * 0.1, depth * 0.5 * s, half + len * 0.22, depth * 0.52 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMarkings(ctx, species, shape, len, depth) {
  ctx.fillStyle = species.mark;
  ctx.strokeStyle = species.mark;
  if (shape.marks === 'stripes') {
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 5; i++) {
      const x = len * 0.24 - i * len * 0.14;
      ctx.beginPath();
      ctx.moveTo(x, -depth * 0.55);
      ctx.quadraticCurveTo(x - len * 0.05, 0, x, depth * 0.55);
      ctx.lineTo(x - len * 0.055, depth * 0.55);
      ctx.quadraticCurveTo(x - len * 0.1, 0, x - len * 0.055, -depth * 0.55);
      ctx.fill();
    }
  } else if (shape.marks === 'stripe') {
    ctx.globalAlpha *= 0.6;
    ctx.fillRect(-len * 0.5, -depth * 0.09, len, depth * 0.18);
  } else if (shape.marks === 'spots' || shape.marks === 'pale-spots') {
    ctx.globalAlpha *= 0.75;
    for (let i = 0; i < 26; i++) {
      const px = -len * 0.42 + ((i * 37) % 80) / 80 * len * 0.82;
      const py = -depth * 0.36 + ((i * 53) % 70) / 70 * depth * 0.66;
      ctx.beginPath();
      ctx.arc(px, py, len * 0.02 + (i % 3) * len * 0.007, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape.marks === 'scales') {
    ctx.globalAlpha *= 0.4;
    ctx.lineWidth = Math.max(1, len * 0.012);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const px = len * 0.34 - col * len * 0.1 + (row % 2) * len * 0.05;
        const py = -depth * 0.3 + row * depth * 0.2;
        ctx.beginPath();
        ctx.arc(px, py, len * 0.052, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (shape.marks === 'glowline') {
    ctx.globalAlpha *= 0.9;
    ctx.lineWidth = Math.max(1.6, len * 0.03);
    ctx.beginPath();
    ctx.moveTo(len * 0.44, 0);
    ctx.quadraticCurveTo(0, depth * 0.14, -len * 0.48, 0);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.arc(len * 0.36 - i * len * 0.12, depth * 0.05, len * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (shape.marks === 'moons') {
    ctx.globalAlpha *= 0.85;
    for (let i = 0; i < 6; i++) {
      const px = len * 0.28 - i * len * 0.13;
      const py = -depth * 0.18 + (i % 2) * depth * 0.3;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, len * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = species.body;
      ctx.beginPath();
      ctx.arc(px + len * 0.03, py - len * 0.014, len * 0.038, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = species.mark;
    }
  }
}

// A plain dark silhouette for fish cruising under the surface.
export function drawShadowFish(ctx, x, y, len, dir, wiggle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(10, 40, 55, 0.34)';
  const bend = Math.sin(wiggle) * len * 0.05;
  ctx.beginPath();
  ctx.moveTo(len / 2, 0);
  ctx.quadraticCurveTo(0, -len * 0.2, -len / 2, bend);
  ctx.quadraticCurveTo(0, len * 0.2, len / 2, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len / 2, bend);
  ctx.lineTo(-len / 2 - len * 0.24, -len * 0.18 + bend);
  ctx.lineTo(-len / 2 - len * 0.24, len * 0.18 + bend);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
