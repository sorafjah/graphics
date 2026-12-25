// 動きの道具箱。すべて「時刻 → 形」の関数だけで書き、状態を持たない（だから巻き戻せる）。
const TAU = Math.PI * 2;
const K = '#16203F', W = '#F6F7F9', R = '#F0412A', Y = '#FFC629', B = '#9FD8F0', P = '#FFB0C4', C = '#2A5BD7';
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eO = x => 1 - Math.pow(1 - x, 3);
const eO5 = x => 1 - Math.pow(1 - x, 5);
const eI = x => x * x * x;
const eBack = (x, s = 1.9) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
const eEl = x => x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -9 * x) * Math.sin((x * 9 - .75) * TAU / 3) + 1;
const spring = (t, f = 3, d = 6) => t < 0 ? 0 : Math.exp(-d * t) * Math.cos(TAU * f * t); // 1から0へ揺れて止まる
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixCache = new Map();
function mix(a, b, t) {
  t = Math.round(clamp(t) * 64) / 64;
  if (t === 0) return a; if (t === 1) return b;
  const k = a + b + t; let v = mixCache.get(k);
  if (!v) { const p = hex(a), q = hex(b); v = '#' + p.map((x, i) => Math.round(lerp(x, q[i], t)).toString(16).padStart(2, '0')).join(''); mixCache.set(k, v); }
  return v;
}
const FONT = 'Maru, "Zen Maru Gothic", "Hiragino Maru Gothic ProN", sans-serif';

function bg(c, V, col) { c.fillStyle = col; c.fillRect(-V.hw - 2, -V.hh - 2, V.hw * 2 + 4, V.hh * 2 + 4); }
function ball(c, x, y, r, sx = 1, sy = 1, rot = 0, col = R) {
  if (r <= 0) return;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy);
  c.fillStyle = col; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
}
// 1文字。(x,y)は文字の下端中央。ここを支点に伸び縮み・回転する
function glyph(c, ch, x, y, size, col, o = {}) {
  c.save(); c.translate(x, y); if (o.rot && !o.mid) c.rotate(o.rot);
  if (o.skew) c.transform(1, 0, o.skew, 1, 0, 0);
  c.scale(o.sx ?? 1, o.sy ?? 1);
  if (o.mid) { c.translate(0, -size * .45); c.rotate(o.rot || 0); c.translate(0, size * .45); }
  c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = col;
  c.fillText(ch, 0, -size * .08); c.restore();
}
function poly(c, pts, close = true) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  if (close) c.closePath();
}

// ---- 形（中心から見た半径の並び）。どの形どうしでもなめらかに変身できる
const RN = 180;
function polar(pts) {
  const out = new Float32Array(RN);
  for (let i = 0; i < RN; i++) {
    const a = i / RN * TAU, dx = Math.cos(a), dy = Math.sin(a); let best = 0;
    for (let j = 0; j < pts.length; j++) {
      const [x1, y1] = pts[j], [x2, y2] = pts[(j + 1) % pts.length], ex = x2 - x1, ey = y2 - y1;
      const den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      const r = (x1 * ey - y1 * ex) / den, s = (x1 * dy - y1 * dx) / den;
      if (r > 0 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.max(best, r);
    }
    out[i] = best;
  }
  return out;
}
const ngon = (n, r, off = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(off + i / n * TAU) * r, Math.sin(off + i / n * TAU) * r]);
const starP = (n, r1, r2) => Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? r2 : r1, a = -Math.PI / 2 + i / n / 2 * TAU; return [Math.cos(a) * r, Math.sin(a) * r]; });
const heartP = Array.from({ length: 90 }, (_, i) => { const a = i / 90 * TAU; return [16 * Math.pow(Math.sin(a), 3) / 15, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15 - .05]; });
const flower = new Float32Array(RN).map((_, i) => .92 + .2 * Math.cos(i / RN * TAU * 6));
const crossP = [[-.36, -1.05], [.36, -1.05], [.36, -.36], [1.05, -.36], [1.05, .36], [.36, .36], [.36, 1.05], [-.36, 1.05], [-.36, .36], [-1.05, .36], [-1.05, -.36], [-.36, -.36]];
const SHAPE = {
  circle: new Float32Array(RN).fill(1), square: polar(ngon(4, 1.28, Math.PI / 4)), tri: polar(ngon(3, 1.36)),
  star: polar(starP(5, 1.38, .66)), hexa: polar(ngon(6, 1.12)), heart: polar(heartP), flower, cross: polar(crossP), burst: polar(starP(12, 1.22, .84)),
};
function shape(c, a, b, t, x, y, r, rot, col) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.beginPath();
  for (let i = 0; i < RN; i++) { const q = (a[i] + (b[i] - a[i]) * t) * r, w = i / RN * TAU; c.lineTo(Math.cos(w) * q, Math.sin(w) * q); }
  c.closePath(); c.fill(); c.restore();
}

// ---- 手足のある「いきもの」。足は歩幅と拍から逆算した2関節のうで
function limb(c, x1, y1, x2, y2, len, bend, w, col) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.min(Math.hypot(dx, dy), len * .999), h = Math.sqrt(len * len / 4 - d * d / 4) * bend;
  const k = Math.hypot(dx, dy) || 1, mx = (x1 + x2) / 2 - dy / k * h, my = (y1 + y2) / 2 + dx / k * h;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(2 * mx - (x1 + x2) / 2, 2 * my - (y1 + y2) / 2, x2, y2); c.stroke();
}
// o: r 半径, leg 足の長さ, step 歩調(1で1歩), walk 0..1, air 空中の高さ, face 0..1, look[x,y], blink, limbs 0..1, wave 0..1
function creature(c, x, ground, o) {
  const r = o.r, limbs = o.limbs ?? 1, leg = (o.leg ?? r * 1.05) * limbs, walk = o.walk ?? 0, air = o.air ?? 0, st = o.step ?? 0;
  const bob = Math.abs(Math.cos(st * Math.PI)) * r * .13 * walk, sq = o.sq ?? 0, face = o.face ?? 1;
  const by = ground - air - leg * .9 - r * .86 - bob + sq * r * .5, lean = walk * .07 + (o.lean ?? 0), stride = r * .85;
  const ink = o.ink ?? K, w = r * .15;
  if (o.shadow !== 0) { c.fillStyle = 'rgba(22,32,63,.16)'; c.beginPath(); c.ellipse(x, ground + r * .06, r * .95 * (1 - clamp(air / 700) * .6), r * .13, 0, 0, TAU); c.fill(); }
  const foot = i => {
    const f = ((st / 2 + i * .5) % 1 + 1) % 1; let fx, fy;
    if (f < .5) { fx = lerp(1, -1, f / .5); fy = 0; } else { const q = (f - .5) / .5; fx = lerp(-1, 1, eIO(q)); fy = Math.sin(q * Math.PI) * .42; }
    const tuck = clamp(air / 60) * .3 * leg;
    return [x + lerp((i ? 1 : -1) * r * .34, fx * stride * .62, walk) * limbs, ground - air - (fy * r * walk + tuck) * limbs];
  };
  const arm = i => {
    const s = i ? 1 : -1, sw = Math.sin(st * Math.PI + (i ? 0 : Math.PI)) * walk;
    let ax = x + s * r * (1.22 - .1 * walk) + sw * r * .5, ay = by + r * .55 - Math.abs(sw) * r * .15 - clamp(air / 150) * r * .9;
    ax = lerp(ax, x + s * r * 1.45, clamp(air / 120)); // 空中では腕を外へ開く
    if (o.wave && i) { ax = lerp(ax, x + r * 1.35 + Math.sin((o.wt ?? 0) * TAU * 2) * r * .28, o.wave); ay = lerp(ay, by - r * 1.05, o.wave); }
    return [lerp(x + s * r * .7, ax, limbs), lerp(by, ay, limbs)];
  };
  if (limbs > .02) {
    for (const i of [0, 1]) {
      const [fx, fy] = foot(i); limb(c, x + (i ? 1 : -1) * r * .3, by + r * .6, fx, fy - w * .45, leg * 1.35, -.9, w, ink);
      c.fillStyle = ink; c.beginPath(); c.ellipse(fx + r * .1, fy - w * .5, r * .24 * limbs, r * .13 * limbs, 0, 0, TAU); c.fill();
    }
    const [ax, ay] = arm(0); limb(c, x - r * .7, by + r * .1, ax, ay, r * .8, .8, w * .85, ink);
  }
  const sh = o.shape ?? SHAPE.circle;
  c.save(); c.translate(x, by + r); c.scale(1 + sq * .22, 1 - sq * .25); c.translate(0, -r);
  shape(c, sh, sh, 0, 0, 0, r, lean, o.col ?? R);
  if (face > 0) {
    const [lx, ly] = o.look ?? [0, 0], bl = (o.blink ?? 1) * face, ex = lx * r * .22, ey = -r * .16 + ly * r * .2;
    for (const s of [-1, 1]) {
      c.fillStyle = W; c.beginPath(); c.ellipse(ex + s * r * .27, ey, r * .2, r * .25 * bl, 0, 0, TAU); c.fill();
      c.fillStyle = K; c.beginPath(); c.ellipse(ex + s * r * .27 + lx * r * .08, ey + ly * r * .09, r * .105, r * .14 * bl, 0, 0, TAU); c.fill();
    }
    if (o.smile !== 0) { c.strokeStyle = K; c.lineWidth = r * .065; c.lineCap = 'round'; c.beginPath(); c.arc(ex, ey + r * .3, r * .2 * face, .25, Math.PI - .25); c.stroke(); }
  }
  c.restore();
  if (limbs > .02) { const [ax, ay] = arm(1); limb(c, x + r * .7, by + r * .1, ax, ay, r * (.8 + .75 * (o.wave || 0)), o.wave > .5 ? .7 : -.8, w * .85, ink); }
  return by;
}
const blinkAt = t => { const f = t % 2.7; return f > 2.55 ? Math.abs((f - 2.625) / .075) : 1; };
