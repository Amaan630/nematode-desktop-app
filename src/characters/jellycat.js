// Jellycat: a blush plush bunny who hops, with long ears that really flop. Overlay character: bottom of file.
// Units are px at zoom 1, ground = 0, up = negative.
const JELLYCAT_INK = {
  outline: '#7d4639', base: '#f6c0ac', shade: '#e09c88', light: '#fbd6c6', tail: '#fffaf1', tailShade: '#ead9cc',
  nose: '#ee8f8f', eye: '#2b1a18', cheek: '#f09a92',
};
const mixJ = (a, b, t) => a + (b - a) * t;

// pose: { sit 0..1, air 0..1 (feet off the ground), arms 0..1 (raised), lean, blink, sniff, hat, face,
//         ears: { [-1]: points, [1]: points } in this same local space (from JellycatEars) }
function drawJellycat(ctx, p) {
  const C = JELLYCAT_INK, f = p.face, s = p.sit, base = ctx.getTransform(), hit = new Path2D();
  ctx.save(); ctx.lineJoin = ctx.lineCap = 'round';
  const shape = (path, fill = C.base, shade = C.shade, dx = -2.2, dy = -2.2) => {
    hit.addPath(path, base.inverse().multiply(ctx.getTransform()));
    ctx.save(); ctx.clip(path); ctx.fillStyle = shade; ctx.fill(path);
    ctx.translate(dx, dy); ctx.fillStyle = fill; ctx.fill(path); ctx.restore();
    ctx.strokeStyle = C.outline; ctx.lineWidth = 1.8; ctx.stroke(path);
  };
  const line = (d, color = C.shade, w = 1.3) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.stroke(new Path2D(d)); };
  const oval = (x, y, rx, ry, rot = 0) => { const e = new Path2D(); e.ellipse(x, y, rx, ry, rot, 0, 7); return e; };
  const down = 6 * s; // how far the body sinks when he sits

  // Tail: a cream pom-pom behind him.
  const tail = new Path2D(), tx = -20 * f, ty = -16 + down * .6;
  for (let i = 0; i <= 9; i++) {
    const a = i / 9 * Math.PI * 2, b = a - Math.PI / 9;
    if (!i) tail.moveTo(tx + 6.6, ty);
    else tail.quadraticCurveTo(tx + 9 * Math.cos(b), ty + 9 * Math.sin(b), tx + 6.6 * Math.cos(a), ty + 6.6 * Math.sin(a));
  }
  shape(tail, C.tail, C.tailShade, -1.5, -1.8);

  // Feet: big and round. Standing they point ahead; sitting, the soles come round to face you.
  const foot = side => {
    const far = side === f;
    const x = mixJ(side * 8.5 + 3 * f, side * 15 + 1.5 * f, s), y = mixJ(-5.2, -7.6, s) + (far ? -1 * (1 - s) : 0) + 2 * p.air;
    shape(oval(x - 1.5 * f * p.air, y, mixJ(9.6, 9, s), mixJ(5.4, 7.8, s), f * .5 * p.air + side * .12 * s));
    if (s > .5) { ctx.globalAlpha = (s - .5) * 2; ctx.fillStyle = C.light; ctx.fill(oval(x - .4, y + .2, 5, 4.2, side * .12)); ctx.globalAlpha = 1; }
  };
  if (s < .5) { foot(f); foot(-f); }

  // Body: a soft pear.
  ctx.save(); ctx.translate(0, -46 + down); ctx.scale(1 + .05 * s, 1 - .12 * s); ctx.translate(0, 46);
  shape(new Path2D('M-9-46C-15-38-19.5-26-19-16C-18.500-6-10-3 0-3C10-3 18.500-6 19-16C19.500-26 15-38 9-46Z'));
  line(`M${-3 * f} -24l-1.500 3M${4 * f} -19l-1.500 3M${-5 * f} -14l-1.500 3`);
  ctx.restore();
  if (s >= .5) { foot(f); foot(-f); }

  // Arms: long paddles from the shoulder. They hang, rest on his lap, or fly up.
  for (const side of [f, -f]) {
    ctx.save(); ctx.translate(side * 10.5, -41 + down);
    ctx.rotate(-side * mixJ(mixJ(.3, .1, s), 2.05, p.arms));
    shape(new Path2D('M-4-1C-5 8-6.500 16-6 21C-5.500 28 5.500 28 6 21C6.500 16 5 8 4-1C3-5-3-5-4-1Z'));
    ctx.restore();
  }

  // Ears: a ribbon around each simulated spine, narrow where it is sewn on, wide and round at the tip.
  const ear = side => {
    const pts = p.ears[side], W = [4.6, 6.2, 7.8, 8.8, 8.8, 7], L = [], R = [];
    pts.forEach(([x, y], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / d * W[i], ny = (b[0] - a[0]) / d * W[i];
      L.push([x + nx, y + ny]); R.push([x - nx, y - ny]);
    });
    const [q, e] = pts.slice(-2), d = Math.hypot(e[0] - q[0], e[1] - q[1]) || 1;
    const [q0, e0] = [pts[1], pts[0]], d0 = Math.hypot(e0[0] - q0[0], e0[1] - q0[1]) || 1;
    const tip = [e[0] + (e[0] - q[0]) / d * 7, e[1] + (e[1] - q[1]) / d * 7];
    const root = [e0[0] + (e0[0] - q0[0]) / d0 * 4, e0[1] + (e0[1] - q0[1]) / d0 * 4];
    const loop = [...L, tip, ...R.reverse(), root], path = new Path2D(), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    path.moveTo(...mid(loop.at(-1), loop[0]));
    loop.forEach((v, i) => path.quadraticCurveTo(...v, ...mid(v, loop[(i + 1) % loop.length])));
    path.closePath();
    shape(path, C.base, C.shade, -2.6, -1.6);
    // The soft fold down the middle.
    line('M' + pts.slice(1, 5).map(v => v.join(' ')).join('L'), C.shade, 1.5);
  };

  // Head: wide, soft, low cheeks. The far ear is tucked behind it, the near one is sewn on in front.
  ctx.save();
  ear(f);
  ctx.translate(0, down); // ears are already in body space; the head follows
  const hx = 2 * f;
  shape(new Path2D(`M${hx - 21}-59C${hx - 21}-72 ${hx - 11}-80 ${hx}-80C${hx + 11}-80 ${hx + 21}-72 ${hx + 21}-59
    C${hx + 21}-48 ${hx + 12}-42 ${hx}-42C${hx - 12}-42 ${hx - 21}-48 ${hx - 21}-59Z`), C.base, C.shade, -2, -3);
  line(`M${hx - 3}-76l1.500 3M${hx + 2}-77l.5 3`);
  const lx = 6 * f; // face looks the way he is heading
  ctx.fillStyle = C.light; ctx.fill(oval(lx, -50.5, 8.5, 5.6));
  for (const side of [-1, 1]) {
    const ex = lx + side * 10.5;
    ctx.fillStyle = C.cheek; ctx.globalAlpha = .55; ctx.fill(oval(ex + side * 1.2, -52.5, 3.4, 2)); ctx.globalAlpha = 1;
    if (p.blink) line(`M${ex - 2.6}-59Q${ex}-56.500 ${ex + 2.6}-59`, C.eye, 1.6);
    else {
      ctx.fillStyle = C.eye; ctx.fill(oval(ex, -59, 2.5, 2.9));
      ctx.fillStyle = '#fff'; ctx.fill(oval(ex + .8, -60.1, .8, .8));
    }
  }
  const ny = -54.5 - p.sniff;
  const nose = new Path2D(`M${lx - 3.6} ${ny - 1.6}Q${lx} ${ny - 3.2} ${lx + 3.6} ${ny - 1.6}Q${lx + 2.6} ${ny + 1.6} ${lx} ${ny + 2.2}Q${lx - 2.6} ${ny + 1.6} ${lx - 3.6} ${ny - 1.6}Z`);
  ctx.fillStyle = C.nose; ctx.fill(nose); ctx.strokeStyle = C.outline; ctx.lineWidth = 1; ctx.stroke(nose);
  line(`M${lx} ${ny + 2.4}V-49.800M${lx - 3.4}-48.800Q${lx - 1.6}-47.400 ${lx}-49.800Q${lx + 1.6}-47.400 ${lx + 3.4}-48.800`, C.outline, 1.2);
  ctx.translate(0, -down);
  ear(-f);
  if (p.hat && typeof drawHat === 'function') {
    ctx.translate(hx, -75 + down); ctx.scale(1.12 * f, 1.12);
    hit.addPath(drawHat(ctx, p.hat), base.inverse().multiply(ctx.getTransform()));
  }
  ctx.restore(); ctx.restore();
  return hit;
}

// Floppy ears: two hanging chains, simulated in world space and pinned to the head. Because they only know where the
// head is, every real movement (hops, stomps, drags, throws, spins) flops them, and holding still lets them rest.
class JellycatEars {
  static N = 6; static SEGMENT = 9.8;
  // toWorld maps body space to world; down is how far he has sunk into sitting; floor is a world y or Infinity.
  step(dt, toWorld, down, face, floor) {
    const at = (x, y) => { const q = toWorld.transformPoint({ x, y: y + down }); return [q.x, q.y]; };
    const roots = { [-1]: at(2 * face - 14, -74), [1]: at(2 * face + 14, -74) };
    // A little stuffing: the first joints want to stick outward before gravity wins.
    const out = { [-1]: at(2 * face - 23, -74), [1]: at(2 * face + 23, -74) };
    const head = at(2 * face, -60), belly = at(0, -24);
    const jumped = this.last && Math.hypot(head[0] - this.last[0], head[1] - this.last[1]) > 250;
    if (!this.ears || jumped) { // first frame, or moved somewhere new: start at rest
      this.ears = {}; this.time = 0;
      for (const side of [-1, 1]) this.ears[side] = Array.from({ length: JellycatEars.N }, (_, i) => {
        const x = roots[side][0] + side * Math.min(i, 1.4) * 8, y = roots[side][1] + i * JellycatEars.SEGMENT;
        return { x, y, px: x, py: y };
      });
      this.last = head; this.from = { roots, out, head, belly };
      for (let i = 0; i < 240; i++) this.tick(1 / 120, roots, out, head, belly, floor);
    }
    // Fixed small steps keep the flop the same on 60 Hz and 144 Hz screens; the head glides between frames.
    this.time += Math.min(dt, .05);
    const H = 1 / 240, steps = Math.floor(this.time / H + 1e-6), a = this.from, b = { roots, out, head, belly };
    const lerp = (p, q, t) => [mixJ(p[0], q[0], t), mixJ(p[1], q[1], t)];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, pair = k => ({ [-1]: lerp(a[k][-1], b[k][-1], t), [1]: lerp(a[k][1], b[k][1], t) });
      this.tick(H, pair('roots'), pair('out'), lerp(a.head, b.head, t), lerp(a.belly, b.belly, t), floor);
    }
    if (steps) { this.time -= steps * H; this.from = b; }
    this.last = head;
    return this.ears;
  }
  tick(h, roots, out, head, belly, floor) {
    const G = 2100, drag = Math.exp(-5 * h), L = JellycatEars.SEGMENT;
    for (const side of [-1, 1]) {
      const e = this.ears[side];
      for (const q of e) {
        const vx = (q.x - q.px) * drag, vy = (q.y - q.py) * drag;
        q.px = q.x; q.py = q.y; q.x += vx; q.y += vy + G * h * h;
      }
      const [dx, dy] = [out[side][0] - roots[side][0], out[side][1] - roots[side][1]];
      e[1].x += (roots[side][0] + dx - e[1].x) * .06; e[1].y += (roots[side][1] + dy - e[1].y) * .06;
      for (let k = 0; k < 6; k++) {
        e[0].x = roots[side][0]; e[0].y = roots[side][1];
        for (let i = 1; i < e.length; i++) this.link(e[i - 1], e[i], L, i === 1 ? 0 : .5);
        for (let i = 2; i < e.length; i++) { // plush doesn't fold flat
          const d = Math.hypot(e[i].x - e[i - 2].x, e[i].y - e[i - 2].y);
          if (d < L * 1.86) this.link(e[i - 2], e[i], L * 1.86, i === 2 ? 0 : .5, .5);
        }
        for (let i = 1; i < e.length; i++) { // drape around the head and tummy, lie on the floor
          const q = e[i];
          for (const [cx, cy, r] of [[...head, 25], [...belly, 29]]) {
            const x = q.x - cx, y = q.y - cy, d = Math.hypot(x, y) || 1;
            if (d < r) { q.x += x / d * (r - d); q.y += y / d * (r - d); }
          }
          if (q.y > floor - 6) { q.y = floor - 6; q.px = mixJ(q.px, q.x, .1); }
        }
      }
    }
  }
  link(a, b, length, share, strength = 1) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - length) / d * strength;
    a.x += dx * k * share; a.y += dy * k * share; b.x -= dx * k * (1 - share); b.y -= dy * k * (1 - share);
  }
}

if (typeof CHARACTERS !== 'undefined') CHARACTERS.jellycat = {
  name: 'Jellycat', width: 86, height: 84, seated: { width: 136, height: 78 }, dust: '#f3cdbf',
  gait: { hz: 2.5, pace: phase => phase < .3 ? .3 : 1.3 }, // bunny hop: gather, then spring
  ears: new JellycatEars(), lift: 0, arms: 0, lean: 0,
  create() { return { ...this, ears: new JellycatEars(), lift: 0, arms: 0, lean: 0 }; }, // each visitor flops on its own
  draw(ctx, at, m) {
    const zoom = at.zoom ?? 1, dt = at.dt, face = at.face < 0 ? -1 : 1;
    const seated = ['sit', 'cuddle'].includes(m.state), sit = seated ? m.sit ?? 1 : 0, loose = ['held', 'fly', 'leap'].includes(m.state);
    let crouch = 0, lean = 0, arms = loose ? (m.state === 'held' ? .8 : 1) : m.airborne ? .75 : 0;
    if (m.state === 'walk') {
      const u = m.phase;
      if (u < .3) { this.lift = 0; crouch = Math.sin(Math.PI * u / .3); }
      else { const v = (u - .3) / .7; this.lift = 15 * Math.sin(Math.PI * v); lean = -.16 * Math.cos(Math.PI * v); arms = .38 * Math.sin(Math.PI * v); }
    } else this.lift = Math.max(0, this.lift - 170 * dt); // finish the last hop instead of snapping down
    this.arms += (arms - this.arms) * Math.min(1, dt * 16);
    this.lean += (lean * face - this.lean) * Math.min(1, dt * 24);

    const squash = Math.max(.65, m.stretch * (1 - .13 * crouch - .15 * m.crouch - .12 * m.impact)), wide = 1 / Math.sqrt(squash);
    const local = new DOMMatrix().translate(at.x / zoom, (at.ground - m.hop) / zoom - this.lift)
      .translate(0, -40).rotate((at.rot || 0) * 180 / Math.PI).translate(0, 40)
      .rotate(this.lean * 180 / Math.PI).scale(wide, squash);
    // In the air (thrown, held, leaping) there is no floor under the ears; sliding along it, there is.
    const still = this.ground !== undefined && Math.abs(at.ground - this.ground) < .01; this.ground = at.ground;
    const floor = !loose || (m.state === 'fly' && still) ? at.ground / zoom : Infinity;
    const ears = this.ears.step(dt, local, 6 * sit, face, floor), back = local.inverse(), spines = {};
    for (const side of [-1, 1]) spines[side] = ears[side].map(q => { const v = back.transformPoint({ x: q.x, y: q.y }); return [v.x, v.y]; });

    const base = ctx.getTransform();
    ctx.save(); ctx.scale(zoom, zoom); ctx.transform(local.a, local.b, local.c, local.d, local.e, local.f);
    const hat = at.appearance?.accessories?.hat || at.hat;
    const hit = drawJellycat(ctx, {
      face, sit, ears: spines, arms: this.arms, air: loose ? 1 : Math.min(1, this.lift / 8), hat: hat === 'none' ? null : hat,
      blink: (m.state === 'cuddle' && m.cuddle > .4) || (at.now / 1000) % 4.1 < .12,
      sniff: m.state === 'idle' && (at.now / 1000) % 3 < .6 ? .5 + .5 * Math.sin(at.now / 1000 * 30) : 0,
    });
    const outline = new Path2D(); outline.addPath(hit, base.inverse().multiply(ctx.getTransform()));
    ctx.restore(); return outline;
  },
};
