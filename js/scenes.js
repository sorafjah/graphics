// 10の場面。draw(c, t, V, g): t=場面の中の秒、g=全体の秒。前の場面の最後の絵＝次の場面の最初の絵。
const G = 3360;                       // 重力。1拍半ではなく「1秒はねると420の高さ」
const hop = (t, a, b) => { const u = t - a, T = b - a; return u < 0 || u > T ? 0 : G * u * (T - u) / 2; };

// ============ 1 点 ============
const S0 = {
  hits: [1, 2, 3, 3.5, 4],
  draw(c, t, V) {
    bg(c, V, W);
    const F = 120, r = 60, last = S0.hits[4];
    let y = 0, sq = 0;
    if (t < 1) { const u = 1 - t; y = G * u * u / 2; }
    else for (let i = 0; i < 4; i++) y += hop(t, S0.hits[i], S0.hits[i + 1]);
    for (const h of S0.hits) if (t >= h) sq = spring(t - h, 3.4, h === last ? 5 : 9) * .42;
    const vel = t < 1 ? 1 - t : 0; if (t < 1) sq = -Math.min(.35, vel * .1 + .16);
    if (y > 40) sq = Math.min(sq, 0) - .1 * clamp(y / 400);
    // 広がる地面の色 → 次の空
    const wipe = eIO(prog(t, 5.05, 6));
    // 着地の波紋
    S0.hits.forEach((h, i) => {
      const q = (t - h) / .9; if (q < 0 || q > 1) return;
      const s = [1, 1, 1, .55, .8][i], e = eO5(q);
      c.strokeStyle = [Y, B, P, B, Y][i]; c.lineWidth = 46 * (1 - q) * s; c.beginPath(); c.ellipse(0, F, 90 + 520 * e * s, (90 + 520 * e * s) * .2, 0, 0, TAU); c.stroke();
      c.strokeStyle = K; c.lineWidth = 9 * (1 - q); c.lineCap = 'round';
      for (let k = 0; k < 9; k++) { const a = -Math.PI * (k + .5) / 9, d = 95 + 150 * e * s; c.beginPath(); c.moveTo(Math.cos(a) * d, F - 14 + Math.sin(a) * d * .7); c.lineTo(Math.cos(a) * (d + 46 * (1 - e)), F - 14 + Math.sin(a) * (d + 46 * (1 - e)) * .7); c.stroke(); }
    });
    // 着地の勢いで文字が飛び出す
    const words = [['ま', 'る', '、'], ['い', 'っ', 'て'], ['く', 'る', '。']], sz = 104;
    words.forEach((w, i) => w.forEach((ch, j) => {
      const at = [1, 2, 3][i] + j * .06, q = t - at; if (q < 0) return;
      const n = i * 3 + j, x = (n - 4) * sz * .98 + 6, u = eEl(clamp(q / .75));
      const jolt = S0.hits.reduce((s, h) => s + (t > h && h > at ? spring(t - h - Math.abs(n - 4) * .025, 3, 8) * -14 * (t > h + Math.abs(n - 4) * .025) : 0), 0);
      const fall = eI(prog(t, 4.45 + n * .05, 5.05 + n * .05)) * (V.hh + 100);
      glyph(c, ch, x, F + 230 + jolt + fall, sz, K, { sx: lerp(1.5, 1, u), sy: u, rot: fall / 1600 * (n % 2 ? 1 : -1) });
    }));
    if (wipe > 0) { c.fillStyle = B; c.beginPath(); c.arc(0, F - r, wipe * (Math.hypot(V.hw, V.hh) + 140), 0, TAU); c.fill(); }
    const ln = eIO(prog(t, 4.5, 5.5)) * (V.hw + 40);
    if (ln > 0) { c.strokeStyle = K; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(-ln, F + 8); c.lineTo(ln, F + 8); c.stroke(); }
    if (y < 500) { c.fillStyle = 'rgba(22,32,63,.13)'; c.beginPath(); c.ellipse(0, F + 4, r * (1 - y / 700), 9 * (1 - y / 700), 0, 0, TAU); c.fill(); }
    const crouch = Math.sin(prog(t, 5.5, 6) * Math.PI) * .22; sq += crouch;
    ball(c, 0, F - y - r * (1 - sq), r, 1 + sq * .8, 1 - sq);
  }
};

// ============ 2 線 ============
const TRACK = (() => {
  const seg = [[520, 0], [420, .62], [460, -1.05], [340, .43], [260, 0], [2350, -TAU], [420, 0], [460, -.7], [520, 1.5], [520, -.8], [120, 0], [1900, -TAU], [520, 0], [380, .5], [900, -1.72]];
  const st = 10, X = [], Yy = [], T = []; let x = 0, y = 0, th = 0;
  for (const [L, turn] of seg) { const n = Math.round(L / st); for (let i = 0; i < n; i++) { X.push(x); Yy.push(y); T.push(th); th += turn / n * (1 - Math.cos(TAU * (i + .5) / n)); x += Math.cos(th) * st; y += Math.sin(th) * st; } }
  X.push(x); Yy.push(y); T.push(th);
  // 落ちれば速く、登れば遅く（エネルギー保存）
  const time = [0], v = []; for (let i = 0; i < X.length; i++) v.push(Math.sqrt(Math.max(9e5, 1.75e6 + 2 * 1500 * Yy[i])));
  for (let i = 1; i < X.length; i++) { const start = clamp(i * st / 420, .12, 1); time.push(time[i - 1] + st / v[i] / start); }
  const k = 6.7 / time[time.length - 1];
  return { X, Y: Yy, T, time: time.map(q => q * k), vEnd: v[v.length - 1] / k, N: X.length, st };
})();
function trackAt(t) {
  const A = TRACK; let lo = 0, hi = A.N - 1; if (t <= 0) return 0; if (t >= A.time[hi]) return hi;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; A.time[m] <= t ? lo = m : hi = m; }
  return lo + (t - A.time[lo]) / (A.time[hi] - A.time[lo]);
}
function trackPos(t, r = 60) {
  const A = TRACK, f = trackAt(t), i = Math.min(A.N - 2, Math.floor(f)), u = f - i, th = lerp(A.T[i], A.T[i + 1], u);
  let x = lerp(A.X[i], A.X[i + 1], u) + Math.sin(th) * (r + 8), y = lerp(A.Y[i], A.Y[i + 1], u) - Math.cos(th) * (r + 8);
  if (t > 6.7) { const d = t - 6.7, v = 1500; x += Math.cos(th) * v * d; y += Math.sin(th) * v * d + 1300 * d * d / 2; }
  return [x, y, th, f];
}
const S1 = {
  draw(c, t, V) {
    bg(c, V, B);
    const [px, py] = trackPos(t); let sy = 0, n = 0;
    for (let k = -8; k <= 8; k++) { sy += trackPos(clamp(t + k * .07, 0, 9))[1]; n++; } sy /= n;
    const inn = eIO(prog(t, 0, 1.2)), out = eIO(prog(t, 6.3, 7.6));
    const z = lerp(lerp(1, V.P ? .86 : .66, inn), 1, eIO(prog(t, 7.1, 8)));
    const scx = lerp(lerp(0, -V.hw * .28, inn), 0, out), scy = lerp(lerp(60, (py - sy) * z * .75 + 40, inn), 0, out);
    const camX = px - scx / z, camY = py - scy / z;
    // 背景（遠いほどゆっくり）
    for (let L = 0; L < 2; L++) {
      const par = [.16, .34][L], span = 760, r0 = [250, 120][L], cx = camX * par, cy = camY * par * .5;
      for (let k = Math.floor((cx - V.hw) / span) - 1; k <= (cx + V.hw) / span + 1; k++) {
        const h = hash(k * 3.1 + L * 50), x = k * span + h * 300 - cx, y = (h - .5) * V.hh * 1.5 - cy, r = r0 * (.7 + h * .6) * eBack(prog(t, .1 + L * .15, .9 + L * .15));
        c.fillStyle = L ? W : mix(B, W, .38);
        if (L) { c.beginPath(); c.arc(x, y, r * .5, 0, TAU); c.arc(x + r * .55, y + r * .08, r * .38, 0, TAU); c.arc(x - r * .55, y + r * .12, r * .34, 0, TAU); c.fill(); }
        else { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); }
      }
    }
    c.save(); c.scale(z, z); c.translate(-camX, -camY);
    const A = TRACK, f = trackAt(t), head = Math.min(A.N - 1, Math.floor(f + lerp(110, 85, inn))), tail = Math.max(0, Math.floor(f - 260));
    // 平行な線が遅れて生えてくる
    c.lineJoin = 'round'; c.lineCap = 'round';
    const lay = [[212, C, 34, 50], [158, P, 34, 36], [104, Y, 34, 22], [50, W, 34, 9], [0, K, 18, 0]];
    for (const [off, col, w, lag] of lay) {
      const o = off * inn, h2 = Math.max(tail + 1, head - lag); c.strokeStyle = col; c.lineWidth = off ? w * inn : w; if (off && inn < .02) continue;
      c.beginPath(); if (tail === 0) c.moveTo(A.X[0] - 1400, A.Y[0] + o);
      for (let i = tail; i <= h2; i += 2) c.lineTo(A.X[i] - Math.sin(A.T[i]) * o, A.Y[i] + Math.cos(A.T[i]) * o);
      c.stroke();
    }
    // 残像
    for (let k = 14; k > 0; k--) { const [x, y] = trackPos(t - k * .016); if (t - k * .016 > .1) ball(c, x, y, 60 * (1 - k / 15), 1, 1, 0, mix(R, Y, k / 15)); }
    const [ax, ay] = trackPos(t - .012), [bx, by] = trackPos(t + .012), v = Math.hypot(bx - ax, by - ay) / .024, st = clamp(v / 9000, 0, .28) * inn * (1 - out);
    ball(c, px, py, 60, 1 + st, 1 - st * .7, Math.atan2(by - ay, bx - ax));
    c.restore();
  }
};

// ============ 3 形 ============
const SEQ = ['circle', 'square', 'tri', 'star', 'hexa', 'heart', 'cross', 'flower', 'burst', 'circle', 'circle', 'circle', 'circle'].map(k => SHAPE[k]);
const S2 = {
  draw(c, t, V) {
    bg(c, V, B);
    const cols = [W, Y, P, K, W, C, Y, P, W, K, B, Y], cover = Math.hypot(V.hw, V.hh) * 1.75;
    const morph = q => { const k = Math.max(0, Math.floor(q)), u = q - k; return [SEQ[Math.min(k, 12)], SEQ[Math.min(k + 1, 12)], eBack(prog(u, 0, .55), 1.4), (k + eIO(prog(u, 0, .7))) * Math.PI / 4]; };
    // 拍ごとに中心で生まれ、広がって背景になる。外側ほど遅れて変身する
    for (let k = 0; k < 12; k++) {
      const a = t - k * .5 + .1; if (a <= 0) continue;
      const e = a / 2.1, r = k === 11 ? eI(prog(a, 0, .58)) * cover : cover * Math.pow(clamp(e), 2.1) + 128 * eO(clamp(a / .3));
      if (e > 1.6) continue;
      const [p, q, m, rot] = morph(Math.max(0, t / .5 - a * .55)); shape(c, p, q, m, 0, 0, r, rot + a * .22, cols[k]);
    }
    const [p, q, m, rot] = morph(t / .5), pulse = spring(t % .5, 2.4, 9);
    const r = lerp(lerp(60, 125, eIO(prog(t, 0, .4))), 60, eIO(prog(t, 5.2, 5.9))) * (1 + pulse * .13 * prog(t, 0, .1) * (1 - prog(t, 5.4, 6)));
    // まわる小さな仲間
    const orb = eIO(prog(t, 1, 2)) * (1 - eIO(prog(t, 4.6, 5.4)));
    if (orb > 0) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .9, d = 270 * orb + pulse * 26; ball(c, Math.cos(a) * d, Math.sin(a) * d, 15 * orb * (i % 2 ? 1 : 1.7), 1, 1, 0, i % 2 ? K : R); }
    shape(c, p, q, m, 0, 0, r, rot, R);
  }
};

// ============ 4 文字 ============
const swA = V => Math.min(1, (V.P ? 400 : 560) / V.hh);
const WORDS = [['おちる', Y], ['はねる', W], ['ころがる', P], ['のびる', Y], ['ちぢむ', B], ['ゆれる', W], ['ばらばら', P], ['とまる', Y]];
const S3 = {
  layout(i, V) { const s = [...WORDS[i][0]], n = s.length, sz = Math.min(250, 900 / (n + .45)); return { s, n, sz, x: k => (k - (n - 1) / 2 - .2) * sz, dx: (n / 2 + .03) * sz, base: sz * .45, dr: sz * .15 }; },
  dot(i, u, V) { // 句点になった赤いまる
    const L = S3.layout(i, V), y = L.base - L.dr; let x = L.dx, yy = y, r = L.dr, sq = 0;
    if (i === 0) sq = spring(u - .56, 4, 8) * .3;
    if (i === 1) yy -= Math.abs(Math.sin(clamp(u, 0, 1) * Math.PI * 2 - .9)) * 90;
    if (i === 2) x += eO(prog(u, .1, .7)) * 0;
    if (i === 3) { const e = eBack(prog(u, .28, .55), 1.2) * (1 - eIO(prog(u, .85, 1))); yy = lerp(y, y + Math.min(V.hh * .62, 520) - 40, e); }
    if (i === 4) x = lerp(L.dx, L.dx * .36 + 34, eBack(prog(u, .3, .6), 1.4));
    if (i === 5) { const a = Math.sin(u * TAU * 1.5 - 1.5) * .5 * Math.exp(-u * 1.1) * swA(V) * .55; x += Math.sin(a) * (V.hh + 60) * .8 - (V.P ? 18 : 0); yy -= (1 - Math.cos(a)) * (V.hh + 60); }
    if (i === 6) { const e = eO(prog(u, .42, .95)); x = lerp(L.dx, 0, e); yy = lerp(y, 0, e) - Math.sin(e * Math.PI) * 160; }
    return [x, yy, r, sq];
  },
  draw(c, t, V) {
    const i = Math.min(7, Math.floor(t)), u = t - i, L = S3.layout(i, V), { s, sz, base } = L; bg(c, V, WORDS[i][1]);
    const put = (k, x, y, o) => glyph(c, s[k], x, y, o?.size ?? sz, K, o);
    if (i === 0) s.forEach((_, k) => { const at = .16 + k * .13, q = prog(u, 0, at), y = base - (1 - q * q) * (V.hh + 300) , a = u - at; const sq = a > 0 ? spring(a, 3.6, 9) * .4 : -.18; put(k, L.x(k), y, { sx: 1 + sq * .7, sy: 1 - sq, rot: a > 0 ? spring(a, 2, 7) * .06 * (k - 1) : 0 }); });
    if (i === 1) s.forEach((_, k) => { const f = (u * 2 - k * .16 + 2) % 1, h = 4 * f * (1 - f), sq = f < .14 ? (1 - f / .14) * .34 : f > .88 ? (f - .88) / .12 * .34 : -h * .14; put(k, L.x(k), base - h * 230 * Math.min(1, u * 5), { sx: 1 + sq * .7, sy: 1 - sq, rot: (k - 1) * h * .13 }); });
    if (i === 2) s.forEach((_, k) => { const q = eO(prog(u, k * .035, .62 + k * .035)), d = (1 - q) * (V.hw + 700), jig = u > .6 ? spring(u - .62, 2.5, 7) * .12 : 0; put(k, L.x(k) - d, base, { mid: 1, rot: -d / (sz * .45) + jig }); });
    if (i === 3) { const mx = Math.min(V.hh * 1.24, 1040) / sz, pre = Math.sin(prog(u, 0, .28) * Math.PI) * .25, e = eBack(prog(u, .28, .55), 1.2) * (1 - eIO(prog(u, .85, 1))); s.forEach((_, k) => { const d = prog(u - k * .03, .28, .55), ee = Math.min(e, eBack(d, 1.2)); put(k, L.x(k), lerp(base, base + Math.min(V.hh * .62, 520) - 40, e), { sy: lerp(1, mx, ee) - pre, sx: lerp(1, .86, ee) + pre * .5 }); }); }
    if (i === 4) { const e = eBack(prog(u, .3, .6), 1.4); s.forEach((_, k) => { const z = lerp(1, .36, e), sh = u < .3 ? Math.sin(u * 90 + k) * 9 * u / .3 : 0; put(k, L.x(k) * z + sh, base * lerp(1, .8, e), { sx: z * (1 + Math.sin(e * Math.PI) * .15), sy: z }); }); const rr = prog(u, .45, .95); if (rr > 0 && rr < 1) { c.strokeStyle = W; c.lineWidth = 40 * (1 - rr); c.beginPath(); c.arc(0, 0, lerp(700, 170, eO(rr)), 0, TAU); c.stroke(); } }
    if (i === 5) s.forEach((_, k) => { const a = Math.sin(u * TAU * 1.5 - k * .5) * .5 * Math.exp(-u * 1.1) * swA(V), len = V.hh + 60, px = L.x(k); c.save(); c.translate(px, -V.hh - 60); c.rotate(-a * .55); c.strokeStyle = K; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, len + base - sz * .84); c.stroke(); glyph(c, s[k], 0, len + base, sz, K, { rot: 0 }); c.restore(); });
    if (i === 6) {
      const e = eO(prog(u, .4, 1)), g = Math.max(0, u - .4), hit = u < .4 ? 1 + Math.sin(u / .4 * Math.PI) * .06 : 1;
      s.forEach((ch, k) => {
        if (u < .4) { put(k, L.x(k) + (u > .25 ? Math.sin(u * 120 + k * 2) * 7 : 0), base, { sx: hit, sy: hit }); return; }
        for (let n = 0; n < 8; n++) {
          const gx = n >> 1 & 1, gy = n >> 2, h = sz * .5, x0 = -h + gx * h, y0 = -sz * .95 + gy * h, id = k * 8 + n, cx = L.x(k) + x0 + h / 2, cy = base + y0 + h / 2;
          const an = Math.atan2(cy, cx) + (hash(id) - .5) * .9, d = e * (380 + hash(id + 9) * 560);
          c.save(); c.translate(cx + Math.cos(an) * d, cy + Math.sin(an) * d + 900 * g * g); c.rotate((hash(id + 5) - .5) * 9 * e);
          c.beginPath(); const q = h / 2 + .6; if (n & 1) { c.moveTo(-q, -q); c.lineTo(q, -q); c.lineTo(-q, q); } else { c.moveTo(q, q); c.lineTo(q, -q); c.lineTo(-q, q); } c.closePath(); c.clip();
          glyph(c, ch, L.x(k) - cx, base - cy, sz, K); c.restore();
        }
      });
    }
    if (i === 7) {
      const q = eO5(prog(u, 0, .3)), d = (1 - q) * (V.hw + 900), sk = u < .3 ? (1 - q) * .8 : -spring(u - .3, 3, 8) * .3;
      const out = eIO(prog(u, .62, .92));
      s.forEach((_, k) => { const z = 1 - out, x = L.x(k); if (z > .01) put(k, lerp(x - d, 0, out), lerp(base, 0, out), { skew: -sk, sx: z, sy: z }); });
    }
    let [x, y, r, sq] = S3.dot(i, u, V);
    if (i === 0) { const e = eIO(prog(u, 0, .22)); x = lerp(0, x, e); y = lerp(0, y, e) - Math.sin(e * Math.PI) * 90; r = lerp(60, r, e); }
    else if (u < .2) { const [a, b, q] = S3.dot(i - 1, 1, V), e = eIO(u / .2); y = lerp(b, y, e) - Math.sin(e * Math.PI) * 70; x = lerp(a, x, e); r = lerp(q, r, e); }
    if (i === 7) { const e = eIO(prog(u, .62, .95)); x = lerp(x, 0, e); y = lerp(y, 0, e); r = lerp(r, 60, eBack(e, 2)); }
    ball(c, x, y, r, 1 + sq * .6, 1 - sq);
  }
};

// ============ 5 立体 ============
const NOTE = [2, 3, 4, 3, 5, 4, 6, 5, 4, 6, 7, 6, 8], NB = 13, BW = 68; let BU = 50; // 縦画面ではグラフを高く
const S4 = {
  // 跳ぶ先のマスと着地の時刻
  hops: [[1.5, 0, 0], [2.5, 0, 0], [3, 3, 1], [3.5, 1, 4], [4, -3, 3], [4.5, -4, -1], [5, -1, -4], [5.5, 3, -3], [6, 0, 0], [7, -6, 6]],
  height(i, j, t) {
    const d = Math.hypot(i, j), rise = eBack(prog(t, .5 + d * .09, 1.15 + d * .09), 1.3);
    let h = lerp(-3.3, 0, rise); if (!i && !j) h = 0;
    for (const [at, a, b] of S4.hops.slice(1, 9)) { const q = t - at - Math.hypot(i - a, j - b) * .07; if (q > 0 && q < 1.6) h += Math.sin(q * 9) * Math.exp(-q * 3.4) * -.85; }
    const city = eIO(prog(t, 4.6 + d * .06, 5.5 + d * .06)) * (1 - eIO(prog(t, 6.2, 7)));
    h += city * Math.pow(hash(i * 7.7 + j * 13.3), 2) * 4.6 * (d > .5 ? 1 : .2);
    return lerp(h, NOTE[i + 6] * BU / BW, eIO(prog(t, 6.3 + (i + 6) * .03, 7.3 + (i + 6) * .03)));
  },
  draw(c, t, V) {
    BU = V.P ? 80 : 50; const end = eIO(prog(t, 6.4, 7.7)), zo = eIO(prog(t, -.25, 1.9)) , mid = V.P ? 50 : 64, ground = mix(K, W, prog(t, 6.9, 7.6)); bg(c, V, ground);
    const s = Math.exp(lerp(Math.log(2700), Math.log(lerp(mid, BW, end)), zo)) * (t < .02 ? 1.2 : 1);
    const ph = lerp(lerp(Math.PI / 2, .6, eIO(prog(t, .5, 2.2))), 0, end), yaw = lerp(Math.PI / 4 * eIO(prog(t, .4, 2.4)) + Math.max(0, t - 2) * .16 * (1 - end), 0, end);
    const ca = Math.cos(yaw), sa = Math.sin(yaw), cp = Math.cos(ph), sp = Math.sin(ph), oy = lerp(0, 250, end) + 40 * zo * (1 - end), base = lerp(-3.4, 0, end);
    const pt = (x, y, z) => { const X = x * ca - z * sa, Z = x * sa + z * ca; return [X * s, oy - y * s * cp + Z * s * sp, Z]; };
    // 玉の位置
    let bx = 0, bz = 0, by = 0, sq = 0; const H = S4.hops;
    if (t >= H[0][0]) for (let k = 0; k < H.length; k++) {
      if (k === H.length - 1 || t < H[k + 1][0]) {
        const [t0, a, b] = H[k]; if (k === H.length - 1) { bx = a; bz = b; by = S4.height(a, b, t); }
        else { const [t1, a2, b2] = H[k + 1], u = (t - t0) / (t1 - t0); bx = lerp(a, a2, u); bz = lerp(b, b2, u); by = lerp(S4.height(a, b, t), S4.height(a2, b2, t), eIO(u)) + 4 * u * (1 - u) * (t1 - t0) * 3.4; }
        if (k) sq = spring(t - t0, 3.4, 11) * .34; break;
      }
    }
    const rp = lerp(lerp(60, 34, zo), 28, end), cells = [];
    for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) cells.push([i, j, i * sa + j * ca]);
    cells.push([99, 0, Math.round(bx) * sa + Math.round(bz) * ca + .01]); cells.sort((a, b) => a[2] - b[2]);
    const quad = (a, b, d, e, col) => { c.fillStyle = c.strokeStyle = col; c.lineWidth = 1; poly(c, [a, b, d, e]); c.fill(); c.stroke(); };
    for (const [i, j] of cells) {
      if (i === 99) { const [x, y] = pt(bx, by, bz); ball(c, x, y - rp * (1 - sq) * cp, rp, 1 + sq * .7, 1 - sq); continue; }
      const h = S4.height(i, j, t); if (h < base + .01) continue;
      // 踏まれたマスと街の色
      let top = (i + j) & 1 ? C : mix(C, B, .3); if (!i && !j) top = Y;
      for (const [at, a, b] of H.slice(2, 9)) if (t > at && Math.hypot(i - a, j - b) < 1.1) top = mix(top, [P, Y, W][(a + b + 9) % 3], prog(t, at + Math.hypot(i - a, j - b) * .07, at + .2 + Math.hypot(i - a, j - b) * .07));
      top = mix(top, C, end);
      const x0 = i - .5, x1 = i + .5, z0 = j - .5, z1 = j + .5, front = mix(mix(top, K, .28), C, end), side = mix(top, K, .52);
      if (ca > .01) quad(pt(x0, h, z1), pt(x1, h, z1), pt(x1, base, z1), pt(x0, base, z1), front);
      if (sa > .01) quad(pt(x1, h, z1), pt(x1, h, z0), pt(x1, base, z0), pt(x1, base, z1), side);
      if (sp > .01) quad(pt(x0, h, z0), pt(x1, h, z0), pt(x1, h, z1), pt(x0, h, z1), top);
    }
    if (zo < .3) { c.fillStyle = Y; if (s > 2300) c.fillRect(-V.hw, -V.hh, V.hw * 2, V.hh * 2); if (s > 2300) ball(c, 0, 0, rp); }
  }
};

// ============ 6 数 ============
const TOTAL = 72;
const S5 = {
  draw(c, t, V, g) {
    BU = V.P ? 80 : 50; const wipe = eIO(prog(t, 5.2, 6)); bg(c, V, W);
    const bend = eIO(prog(t, 3.1, 4)), pct = g / TOTAL, r0 = 235, r1 = 345, base = 250, step = .25;
    const cur = Math.floor(t / step), grid = eO(prog(t, 0, .6)) * (1 - eIO(prog(t, 2.9, 3.3)));
    if (grid > 0) { c.strokeStyle = mix(W, K, .16); c.lineWidth = 3; for (let k = 0; k <= 8; k += 2) { const y = base - k * BU; c.beginPath(); c.moveTo(-470 * grid, y); c.lineTo(470 * grid, y); c.stroke(); } }
    // 棒 → 輪の一部（同じ四角形を曲げている）
    for (let i = 0; i < NB; i++) {
      const hit = t - i * step, x = (i - 6) * BW, w = BW * lerp(.5, .5 - .09 * eO(prog(t, .05, .5)), 1), h = NOTE[i] * BU * (1 + (hit > 0 ? spring(hit, 3, 8) * -.1 : 0));
      const a0 = -Math.PI / 2 + i / NB * TAU, a1 = a0 + TAU / NB, done = pct * NB - i, bd = eIO(prog(t, 3.1 + i * .03, 3.7 + i * .03)), pts = [], n = 8;
      let col = hit > 0 ? mix([Y, C, P][i % 3], C, 0) : mix(C, C, 0); if (hit > 0) col = mix(C, [Y, P, B][i % 3], prog(hit, 0, .12));
      const seg = (from, to, cc) => {
        const p = []; for (let k = 0; k <= n; k++) { const u = lerp(from, to, k / n), a = lerp(a0, a1, u); p.push([lerp(x - w + 2 * w * u, Math.cos(a) * r1, bd), lerp(base - h, Math.sin(a) * r1, bd)]); }
        for (let k = n; k >= 0; k--) { const u = lerp(from, to, k / n), a = lerp(a0, a1, u); p.push([lerp(x - w + 2 * w * u, Math.cos(a) * r0, bd), lerp(base, Math.sin(a) * r0, bd)]); }
        c.fillStyle = c.strokeStyle = cc; c.lineWidth = 1.5 * bd; poly(c, p); c.fill(); if (bd > .5) c.stroke();
      };
      const f = eIO(prog(t, 3.8, 4.5)), pale = mix(col, mix(W, K, .1), f);
      seg(0, 1, pale); const fill = clamp(pct * eIO(prog(t, 3.9, 4.9)) * NB - i); if (fill > 0 && t > 3.8) seg(0, fill, C);
    }
    // 頂点をむすぶ線
    const line = 1 - eIO(prog(t, 3, 3.3)); if (line > 0 && cur >= 1) { c.strokeStyle = K; c.lineWidth = 9 * line; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= Math.min(12, cur); i++) c.lineTo((i - 6) * BW, base - NOTE[i] * BU - 28); c.stroke(); }
    // 数字
    const ap = eBack(prog(t, 3.8, 4.3)) * (1 - eI(prog(t, 5.2, 5.6)));
    if (ap > .01) {
      const n = Math.floor(pct * 100 * eIO(prog(t, 3.9, 4.9))), s = String(n);
      [...s, '%'].forEach((ch, k, a) => glyph(c, ch, (k - (a.length - 1) / 2) * 104 + (ch === '%' ? 14 : 0), 60, ch === '%' ? 110 : 170, K, { sy: ap, sx: ap }));
      [...'ここまで'].forEach((ch, k) => glyph(c, ch, (k - 1.5) * 50, -95, 48, K, { sy: ap, sx: ap }));
    }
    // 玉
    let x, y, r = 28, sq = 0; const last = 12 * step;
    if (t < last) { const i = cur, u = (t - i * step) / step; x = (i + u - 6) * BW; y = lerp(NOTE[i], NOTE[i + 1], u); y = base - y * BU - 28 - 4 * u * (1 - u) * 62; sq = i ? spring(u * step, 4, 14) * .3 : 0; }
    else {
      const e = eIO(prog(t, last, 3.9)), a = -Math.PI / 2 + pct * eIO(prog(t, 3.9, 4.9)) * TAU, rr = r1 + 40;
      x = lerp(6 * BW, Math.cos(a) * rr, e); y = lerp(base - 8 * BU - 28, Math.sin(a) * rr, e) - Math.sin(e * Math.PI) * 110;
      const m = eIO(prog(t, 5.1, 5.8)); x = lerp(x, 0, m); y = lerp(y, 0, m); r = lerp(28, 150, eBack(m, 1.6));
    }
    if (wipe > 0) { c.fillStyle = P; c.beginPath(); c.arc(0, 0, wipe * Math.hypot(V.hw, V.hh) * 1.02, 0, TAU); c.fill(); }
    ball(c, x, y, r, 1 + sq * .6, 1 - sq);
  }
};

// ============ 7 いのち ============
const S6 = {
  draw(c, t, V) {
    const nt = prog(t, 5.6, 7.7), sky = mix(P, K, eIO(nt)); bg(c, V, sky);
    const gy = 300, walk = eIO(prog(t, 1.9, 2.5)) * (1 - eIO(prog(t, 6.6, 7))), dist = t < 2 ? 0 : (Math.min(t, 6.8) - 2 - .25 * prog(t, 2, 2.5)) * 330, in0 = eIO(prog(t, .7, 1.7)), out = eIO(prog(t, 7, 7.8));
    // 星
    if (nt > .3) for (let i = 0; i < 40; i++) { const a = prog(nt, .4 + hash(i) * .4, .7 + hash(i) * .3); ball(c, (hash(i + 20) - .5) * 2 * V.hw, (hash(i + 70) - 1) * V.hh, 5 * a * (.5 + hash(i + 3)), 1, 1, 0, Y); }
    const drop = (1 - in0) * (V.hh + 300) + eI(prog(t, 7, 7.9)) * (V.hh + 500);
    // 太陽が沈む
    const sun = eBack(prog(t, .8, 1.5)); ball(c, V.hw * .35, lerp(-190, 380, eIO(prog(t, 3.5, 7.2))) + drop, 135 * sun, 1, 1, 0, mix(W, Y, prog(t, 4, 6)));
    c.save(); c.translate(0, drop);
    const hill = (par, y, amp, len, col, seed) => { c.fillStyle = col; c.beginPath(); c.moveTo(-V.hw - 10, V.hh + 900); for (let x = -V.hw - 10; x <= V.hw + 30; x += 24) { const u = (x + dist * par) / len; c.lineTo(x, y - amp * (Math.sin(u + seed) + .5 * Math.sin(u * 2.3 + seed * 2))); } c.lineTo(V.hw + 30, V.hh + 900); c.fill(); };
    const nite = (a, k = .6) => mix(a, K, eIO(nt) * k);
    hill(.12, 150, 70, 260, nite(mix(P, W, .45), .8), 1); hill(.3, 240, 55, 190, nite(B, .7), 3);
    const row = (par, span, fn) => { const cx = dist * par; for (let k = Math.floor((cx - V.hw - 300) / span); k <= (cx + V.hw + 300) / span; k++) fn(k * span + hash(k * 5.5 + par) * span * .5 - cx, k, hash(k * 9.1 + par)); };
    const pop = k => eEl(prog(t, 1.2 + ((k % 5 + 5) % 5) * .1, 2.1 + ((k % 5 + 5) % 5) * .1));
    row(.6, 330, (x, k, h) => { // 木と家
      const p = pop(k), y = gy + 6; c.save(); c.translate(x, y); c.scale(p, p);
      if (h < .62) { const hh = 150 + h * 190, sw = Math.sin(t * 2.2 + k) * .03; c.rotate(sw); c.fillStyle = nite(K); c.fillRect(-7, -hh, 14, hh); shape(c, h < .3 ? SHAPE.circle : SHAPE.tri, SHAPE.flower, 0, 0, -hh - 30, 78, 0, nite([C, W, Y][(k % 3 + 3) % 3], .45)); }
      else { const w = 170; c.fillStyle = nite(W, .45); c.fillRect(-w / 2, -150, w, 150); c.fillStyle = nite(C, .45); poly(c, [[-w * .62, -146], [0, -250], [w * .62, -146]]); c.fill(); c.fillStyle = nt > .45 ? Y : nite(K); c.fillRect(-50, -112, 38, 42); c.fillRect(14, -112, 38, 42); }
      c.restore();
    });
    c.fillStyle = nite(Y, .55); c.fillRect(-V.hw - 5, gy, V.hw * 2 + 10, V.hh + 900);
    c.fillStyle = nite(mix(Y, W, .5), .55); row(1, 240, (x, k, h) => { c.beginPath(); c.ellipse(x, gy + 60 + h * 150, 44 + h * 60, 11, 0, 0, TAU); c.fill(); });
    c.restore();
    // みんな
    const jump = (d) => { let a = 0; for (const j of [4.5, 5.5]) a += hop(t - d, j, j + .5) * 1.35; return a; };
    const step = t * 2, look = t < 1.9 ? [Math.sin(t * 4) * .9 * prog(t, .7, .9), 0] : t > 6.6 ? [0, -1] : [.9, 0];
    const cx = lerp(0, V.P ? 190 : 260, walk);
    const pal = [[SHAPE.square, Y, 74, -230], [SHAPE.tri, C, 72, -430], [SHAPE.flower, W, 66, -620], [SHAPE.star, B, 70, -810]];
    pal.forEach(([sh, col, r, off], i) => {
      const inn = eO(prog(t, 2.4 + i * .5, 3.2 + i * .5)), bye = eI(prog(t, 6.5, 7.2)), x = cx + off - (1 - inn) * 600 - bye * 900; if (x < -V.hw - 120 || inn <= 0) return;
      creature(c, x, gy + drop, { r, shape: sh, col, step: step + (i % 2), walk: bye > 0 ? 1 : walk, air: jump(.09 * (i + 1)), look: bye > 0 ? [-.8, 0] : [.9, 0], blink: blinkAt(t + i * .7) , ink: nite(K, 0) });
    });
    const R0 = lerp(lerp(150, 92, in0), 60, out), body = gy - 92 * 1.05 * .9 - 92 * .86, limbs = eBack(prog(t, 1.2, 1.7)) * (1 - prog(t, 6.95, 7.3));
    const wave = eIO(prog(t, 3.1, 3.3)) * (1 - eIO(prog(t, 4.1, 4.3)));
    if (limbs > .02) {
      const legY = 92 * 1.05 * .9; // 足が出ても体の位置が飛ばないように補正
      const air = jump(0) - 0, lift = (1 - in0) * (gy - legY - 92 * .86);
      creature(c, cx, gy, { r: R0, leg: R0 * 1.05, col: R, step, walk, air: air + lift, look, blink: blinkAt(t + .9), limbs, wave, wt: t, sq: eIO(prog(t, 6.75, 7)) * .5, shadow: in0 > .9 && drop < 5 ? 1 : 0 });
    } else {
      const f = t < 2 ? eBack(prog(t, .35, .65)) : 1 - prog(t, 7.2, 7.5), y0 = lerp(0, gy - 92 * .86, in0), y = t < 2 ? y0 : lerp(gy - 60 * .8, 0, eBack(prog(t, 7.25, 8), 1.1));
      ball(c, cx * (t < 2 ? 1 : 1 - out), y, R0);
      if (f > 0) for (const s of [-1, 1]) { const bl = f * (t < 2 ? blinkAt(t + 1.55) : 1); c.fillStyle = W; c.beginPath(); c.ellipse(s * R0 * .27 + look[0] * R0 * .22, y - R0 * .16, R0 * .2, R0 * .25 * bl, 0, 0, TAU); c.fill(); c.fillStyle = K; c.beginPath(); c.ellipse(s * R0 * .27 + look[0] * R0 * .3, y - R0 * .16, R0 * .105, R0 * .14 * bl, 0, 0, TAU); c.fill(); }
    }
  }
};

// ============ 8 むれ ============
const NS = 4096, GA = 2.399963;
let GLYPH = null;
function sampleText(word) { // 文字の形に点をならべる
  const cv = document.createElement('canvas'), w = cv.width = 900, h = cv.height = 330, x = cv.getContext('2d', { willReadFrequently: true });
  x.font = `900 280px ${FONT}`; x.textAlign = 'center'; x.fillText(word, w / 2, 260); const d = x.getImageData(0, 0, w, h).data, p = [];
  for (let yy = 0; yy < h; yy += 3) for (let xx = 0; xx < w; xx += 3) if (d[(yy * w + xx) * 4 + 3] > 128) p.push([xx - w / 2, yy - 160]);
  const out = new Float32Array(NS * 2); for (let i = 0; i < NS; i++) { const q = p[Math.floor(hash(i * 1.37) * p.length)] || [0, 0]; out[i * 2] = q[0] + (hash(i) - .5) * 3; out[i * 2 + 1] = q[1] + (hash(i + .5) - .5) * 3; }
  return out;
}
const S7 = {
  draw(c, t, V) {
    bg(c, V, K); if (!GLYPH) GLYPH = sampleText('うごく');
    const lv = clamp(t * 4, 0, 12), k = Math.floor(lv), u = eBack(prog(lv - k, 0, .8), 1.3), n0 = 1 << k, n1 = Math.min(NS, n0 * 2);
    const disc = (i, n) => { const q = Math.sqrt((i + (n > 1 ? .5 : 0)) / n) * (n > 1 ? 400 * (.45 + .55 * Math.log2(n) / 12) : 0), a = i * GA; return [Math.cos(a) * q, Math.sin(a) * q]; };
    const rad = n => 60 / Math.pow(n, .3) * (n > 256 ? Math.pow(256 / n, .04) : 1) * (n > 1 ? .78 : 1);
    const r = k >= 12 ? rad(NS) : lerp(rad(n0), rad(n1), clamp(u)), N = k >= 12 ? NS : n1;
    const sph = eIO(prog(t, 3.2, 4.1)), txt = prog(t, 5, 5.9), back = prog(t, 7, 7.85), rotY = t * 1.1, cr = Math.cos(rotY), sr = Math.sin(rotY), ct = Math.cos(.42), st = Math.sin(.42);
    const cols = [R, Y, P, B, W], path = cols.map(() => []);
    for (let i = 0; i < N; i++) {
      let x, y, rr = r;
      if (k >= 12) [x, y] = disc(i, NS); else { const from = i < n0 ? i : i - n0, [ax, ay] = disc(from, n0), [bx, by] = disc(i, n1); x = lerp(ax, bx, u); y = lerp(ay, by, u); }
      if (sph > 0) {
        const sy = 1 - 2 * (i + .5) / NS, q = Math.sqrt(1 - sy * sy), a = i * GA, wob = 1 + .12 * Math.sin(a * 0 + sy * 7 + t * 5) * sph, X = Math.cos(a) * q, Z = Math.sin(a) * q, X2 = X * cr - Z * sr, Z2 = X * sr + Z * cr, Y3 = sy * ct - Z2 * st, Z3 = sy * st + Z2 * ct, pz = 1 / (1 - Z3 * .28);
        const swirl = Math.sin(sph * Math.PI) * .7, sx = X2 * 390 * wob * pz, syy = Y3 * 390 * wob * pz; x = lerp(x, sx, sph) + Math.sin(i) * swirl * 60; y = lerp(y, syy, sph) + Math.cos(i * 1.7) * swirl * 60; rr = lerp(r, r * (.55 + .75 * (Z3 + 1) / 2) , sph);
        if (Z3 < -.15 && txt <= 0 && sph >= 1) rr *= .55;
      }
      if (txt > 0) { const e = eIO(prog(txt, hash(i + 2) * .45, .55 + hash(i + 2) * .45)), gx = GLYPH[i * 2] * 1.24, gy = GLYPH[i * 2 + 1] * 1.24, wv = Math.sin(gx * .012 - t * 6) * 26 * prog(t, 5.8, 6.2); x = lerp(x, gx, e) + Math.sin(e * Math.PI) * (hash(i) - .5) * 420; y = lerp(y, gy + wv, e) + Math.sin(e * Math.PI) * (hash(i + 4) - .5) * 420; rr = lerp(rr, 6, e); }
      if (back > 0) { const e = eI(prog(back, hash(i + 6) * .35, .65 + hash(i + 6) * .35)), a = e * 2.6, x2 = x * Math.cos(a) - y * Math.sin(a), y2 = x * Math.sin(a) + y * Math.cos(a); x = x2 * (1 - e); y = y2 * (1 - e); }
      path[i < 1 ? 0 : i % 5].push(x, y, rr);
    }
    for (let q = 4; q >= 0; q--) { c.fillStyle = cols[q]; c.beginPath(); const p = path[q]; for (let i = 0; i < p.length; i += 3) { c.moveTo(p[i] + p[i + 2], p[i + 1]); c.arc(p[i], p[i + 1], Math.max(.1, p[i + 2]), 0, TAU); } c.fill(); }
    if (back > 0) ball(c, 0, 0, 60 * eBack(prog(t, 7.25, 7.9), 2.2)); else if (k === 0) ball(c, 0, 0, r);
    // いくつ？
    const show = prog(t, .25, .4) * (1 - prog(t, 3.9, 4.2)); if (show > 0) { const s = (1 << Math.min(12, k)).toLocaleString('en-US'), z = 1 + .25 * (1 - prog(lv - k, 0, .6)) * (k < 12 ? 1 : 0); c.save(); c.globalAlpha = show; [...s].forEach((ch, i, a) => glyph(c, ch, (i - (a.length - 1) / 2) * 62, Math.min(V.hh - 24, 640) - (V.P ? 0 : 0), 92 * (V.P ? 1 : .8), W, { sx: z, sy: z })); c.restore(); }
  }
};

// ============ 9 奥 ============
const ZF = 20, NEST = [[S1, 2.35, 6], [S4, 2.9, 28], [S6, 2.7, 42], [S2, 1.6, 14], [S7, 4.1, 50]];
const S8 = {
  draw(c, t, V) {
    const uu = clamp(t, 0, 6), k = Math.floor(uu), u = k + lerp(uu - k, eIO(uu - k), .6), V2 = { hw: 1210, hh: 1210, P: false };
    bg(c, V, K); const cover = Math.max(1200, Math.hypot(V.hw, V.hh));
    for (let j = 0; j <= 5; j++) {
      const rr = 60 * Math.pow(cover / 60, u - j); if (rr < 1.5) break; if (rr > cover * ZF * 1.2) continue;
      c.save(); if (rr < cover * 1.05) { c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.clip(); }
      const fade = prog(rr, 70, 190);
      if (j < 5 && fade > 0) { c.save(); const s = rr / 1200; if (s < 21) { c.scale(s, s); c.beginPath(); c.rect(-1210, -1210, 2420, 2420); c.clip(); const [S, t0, at] = NEST[j], tt = t0 + Math.max(0, t - j) * .85; S.draw(c, Math.min(tt, S === S2 ? 4.9 : 5.9), V2, at + tt); } c.restore(); }
      if (fade < 1 || j === 5) { c.globalAlpha = j === 5 ? 1 : 1 - fade; ball(c, 0, 0, rr + 1); c.globalAlpha = 1; }
      c.restore();
      if (rr < cover * 1.05 && j < 5) { c.strokeStyle = R; c.lineWidth = Math.max(2, rr * .05); c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.stroke(); }
    }
  }
};

// ============ 10 ただいま ============
const S9 = {
  draw(c, t, V) {
    bg(c, V, W); const F = 130, r = 60;
    // 紙ふぶき（形ぜんぶ）
    const keys = ['circle', 'square', 'tri', 'star', 'heart', 'cross', 'flower', 'hexa'], cols = [Y, P, B, C, R, K];
    for (const [at, n, sd] of [[3, 60, 0], [4, 60, 100], [5, 80, 200]]) {
      const q = t - at; if (q < 0 || q > 2.4) continue;
      for (let i = 0; i < n; i++) { const h = hash(i + sd), h2 = hash(i * 2.3 + sd), a = -Math.PI / 2 + (h - .5) * 2.3, v = 900 + h2 * 1500, dr = (1 - Math.exp(-q * 1.7)) / 1.7; const x = Math.cos(a) * v * dr, y = F - 60 + Math.sin(a) * v * dr + 520 * q * q, z = (14 + h2 * 24) * (1 - prog(q, 1.9, 2.4)); c.save(); c.translate(x, y); c.scale(Math.cos(q * (4 + h * 7) + i), 1); const s = SHAPE[keys[i % 8]]; shape(c, s, s, 0, 0, 0, z, q * (h - .5) * 9, cols[(i * 7 + sd) % 6]); c.restore(); }
    }
    const beat = (d = 0) => { let a = 0; for (const j of [3, 3.5, 4, 4.5, 5, 5.5]) a += hop(t - d, j, j + .5); return a; };
    const pal = [[SHAPE.square, Y, 72, -205, 1.5], [SHAPE.tri, C, 72, 205, 2], [SHAPE.flower, P, 64, -390, 2.25], [SHAPE.star, B, 68, 390, 2.5]];
    pal.forEach(([sh, col, rr, x, at], i) => {
      const s = x < 0 ? -1 : 1, inn = prog(t, at - .5, at), ex = eI(prog(t, 6 + i * .07, 6.6 + i * .07)); if (inn <= 0 || ex >= 1) return;
      const land = spring(t - at, 3, 8) * (t > at ? 1 : 0), a = hop(t, at - .5, at) * 2 + beat(.02 * i);
      creature(c, x + s * (1 - inn) * 520, F + ex * (V.hh + 500), { r: rr, shape: sh, col, air: a, sq: land * .4, look: [-s * .7, 0], blink: blinkAt(t + i), shadow: ex > 0 ? 0 : 1, wave: beat() > 0 && s > 0 ? 1 : 0, wt: t });
    });
    // 帰ってきた文字
    [...'まる、ただいま。'].forEach((ch, n) => { const at = 1 + n * .07 + (n > 2 ? .5 : 0), q = t - at; if (q < 0) return; const e = eEl(clamp(q / .8)), f = eI(prog(t, 6.2 + n * .05, 6.9 + n * .05)) * (V.hh + 200), bt = t > 3 && t < 6 ? spring((t - n * .03 + 10) % .5, 2, 9) * .1 : 0; glyph(c, ch, (n - 3.5) * 110 + 8, F + 240 + f, 116, K, { sy: e - bt, sx: lerp(1.5, 1, e) + bt * .6, rot: f / 1700 * (n % 2 ? 1 : -1) }); });
    // 主役
    const cover = Math.hypot(V.hw, V.hh) + 10;
    if (t < 1) { const e = eIO(prog(t, 0, .62)), rr = Math.exp(lerp(Math.log(cover), Math.log(r), e)), f = prog(t, .62, 1); ball(c, 0, lerp(0, F - r, f * f), rr); return; }
    const q = spring(t - 1, 3.4, 7) * .4, up = t > 7 ? t - 7 : 0;
    for (const h of [1, 3, 4, 5]) { const z = (t - h) / .9; if (z > 0 && z < 1) { c.strokeStyle = [Y, B, P][h % 3]; c.lineWidth = 40 * (1 - z); c.globalCompositeOperation = 'destination-over'; c.globalCompositeOperation = 'source-over'; c.beginPath(); c.ellipse(0, F, 90 + 480 * eO5(z), (90 + 480 * eO5(z)) * .2, 0, 0, TAU); c.globalAlpha = .8; c.stroke(); c.globalAlpha = 1; } }
    const limbs = eBack(prog(t, 1.5, 1.95)) * (1 - prog(t, 6.2, 6.5)), rr = lerp(r, 84, eBack(prog(t, 1.4, 1.9))) + (60 - 84) * eIO(prog(t, 6.2, 6.6));
    if (limbs > .02) creature(c, 0, F, { r: rr, col: R, limbs, leg: rr * 1.05, air: beat(), face: eBack(prog(t, 1.5, 1.8)) * (1 - prog(t, 6.2, 6.45)), look: t < 2.8 ? [t < 2 ? -.8 : .8, 0] : [0, 0], blink: blinkAt(t + .2), wave: beat() > 0 ? 1 : 0, wt: t });
    else {
      const cr = eIO(prog(t, 6.55, 6.95)) * (up > 0 ? 0 : .42), y = up > 0 ? -2900 * up + G * .25 * up * up : 0, s = up > 0 ? -.25 * (1 - up * .5) : q * (t < 2 ? 1 : 0) + cr;
      if (up < .95) ball(c, 0, F - r * (1 - s) + y, r, 1 + s * .8, 1 - s);
    }
  }
};

const SCENES = [
  { S: S0, at: 0, kanji: '点' }, { S: S1, at: 6, kanji: '線' }, { S: S2, at: 14, kanji: '形' }, { S: S3, at: 20, kanji: '字' }, { S: S4, at: 28, kanji: '立' },
  { S: S5, at: 36, kanji: '数' }, { S: S6, at: 42, kanji: '命' }, { S: S7, at: 50, kanji: '群' }, { S: S8, at: 58, kanji: '奥' }, { S: S9, at: 64, kanji: '帰' },
];
const sceneAt = g => { let i = 9; while (i && g < SCENES[i].at) i--; return i; };
function paint(ctx, w, h, g) {
  const s = Math.min(w, h * 1.05) / 1000, V = { hw: w / 2 / s, hh: h / 2 / s, P: h > w }, i = sceneAt(g);
  ctx.setTransform(s, 0, 0, s, w / 2, h / 2); ctx.globalAlpha = 1; SCENES[i].S.draw(ctx, g - SCENES[i].at, V, g);
}
