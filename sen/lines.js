// 線は、息をする。  64本の線（1本181点）だけで全場面を描く。場面＝点の並べ方の式。あいだは同じ点が動くだけ。
const TAU = Math.PI * 2, N = 64, M = 181, GA = 2.399963;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t, prog = (t, a, b) => clamp((t - a) / (b - a));
const eIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eS = x => x * x * (3 - 2 * x), eO = x => 1 - Math.pow(1 - x, 3);
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const breath = t => .5 - .5 * Math.cos(TAU * t / 4);            // 4秒で1回の呼吸
const END = 90, AT = [0, 8, 18, 28, 38, 48, 60, 70, 84];
const ngonR = (n, a) => { const w = TAU / n, q = ((a % w) + w) % w; return Math.cos(w / 2) / Math.cos(q - w / 2); };
const star8 = (a, inn) => { const w = TAU / 16, k = Math.floor(a / w + 1e-6), f = ((a - k * w) % w) / w, r0 = k % 2 ? inn : 1, r1 = k % 2 ? 1 : inn, s = Math.sin(w); return r0 * r1 * s / (r0 * Math.sin(f * w) + r1 * Math.sin((1 - f) * w)); };
const C = new Float32Array(M), S = new Float32Array(M); for (let j = 0; j < M; j++) { C[j] = Math.cos(j / 180 * TAU - Math.PI / 2); S[j] = Math.sin(j / 180 * TAU - Math.PI / 2); }

// 心拍：t秒に打った波が中央から左右へ走る
function beatY(x, t, hw) {
  let y = 0; const c = Math.floor(t);
  for (let k = c - 1; k <= c; k++) { if (k < 1) continue; const q = t - k, d = Math.abs(x) / hw - q * .85, a = Math.exp(-q * 1.5) * Math.min(1, q * 12); y += a * Math.exp(-d * d * 260) * Math.sin(d * 42 + 1.2); }
  return y;
}
// 場面。(出力, t=場面の秒, V)
const F = [
  function one(o, t, V) { // 1 一本：重なった64本
    const open = [0, .1, .24, .45, .7, 1, 1, 1, 1], b = Math.min(7, Math.floor(t)), sp = lerp(open[b], open[b + 1], eO(clamp((t - b) * 2)));
    for (let i = 0, p = 0; i < N; i++) { const v = (i + .5) / N * 2 - 1; for (let j = 0; j < M; j++) { const x = (j / 180 * 2 - 1) * V.hw * 1.1; o[p++] = x; o[p++] = beatY(x, t, V.hw) * (190 + v * 330 * sp) + v * sp * 150 * Math.exp(-Math.pow(x / V.hw * 1.5, 2)) * breath(t); } }
  },
  function para(o, t, V) { // 2 平行：下で何かが息をしている
    const r = 235, a = eS(prog(t, .6, 3)) * (.45 + .55 * breath(t)), cx = Math.sin(t * .42) * V.hw * .42, cy = Math.cos(t * .33) * V.hh * .36;
    for (let i = 0, p = 0; i < N; i++) { const y0 = ((i + .5) / N * 2 - 1) * V.hh * 1.06; for (let j = 0; j < M; j++) {
      const x = (j / 180 * 2 - 1) * V.hw * 1.1; let y = y0 + 20 * Math.sin(x * .0052 + t * .9 + y0 * .003);
      for (const s of [1, -1]) { const dx = x - cx * s, dy = y0 - cy * s, d = (dx * dx + dy * dy) / (r * r); y += dy * 1.25 * a * Math.exp(-d * 1.1) - s * 105 * a * Math.exp(-d * .8); }
      o[p++] = x; o[p++] = y; } }
  },
  function rings(o, t, V) { // 3 円：2組の同心円が重なる
    const R = V.dg * 1.12, d = 150 * Math.sin(t * .5) * eS(prog(t, 1, 3)), a = t * .32, ox = Math.cos(a) * d, oy = Math.sin(a) * d;
    for (let i = 0, p = 0; i < N; i++) { const s = i % 2 ? 1 : -1, n = (i >> 1) + 1, r = n / 32 * R * (1 + .035 * Math.sin(t * TAU / 4 - n * .4)); for (let j = 0; j < M; j++) { o[p++] = C[j] * r + ox * s; o[p++] = S[j] * r + oy * s; } }
  },
  function poly(o, t, V) { // 4 多角形：少しずつ回した入れ子
    const n = [4, 3, 6, 4], q = t / 3.1, k = clamp(Math.floor(q), 0, 2), m = eIO(prog(q - k, .55, 1)), tw = .085 * Math.sin(t * TAU / 8) + .02, base = t * .07;
    for (let i = 0, p = 0; i < N; i++) { const f = i / N, r = V.dg * 1.75 * Math.pow(1 - f, 1.25) + 6, ro = base + i * tw * (.35 + .65 * f), c = Math.cos(ro), s = Math.sin(ro);
      for (let j = 0; j < M; j++) { const a = j / 180 * TAU, rr = r * lerp(ngonR(n[k], a), ngonR(n[k + 1], a), m), x = C[j] * rr, y = S[j] * rr; o[p++] = x * c - y * s; o[p++] = x * s + y * c; } }
  },
  function string(o, t, V) { // 5 糸かけ：まっすぐな糸だけで曲線が浮かぶ
    const ks = [2, 3, 4, 5, 6], q = t / 2.25, z = clamp(Math.floor(q), 0, 3), k = lerp(ks[z], ks[z + 1], eIO(prog(q - z, .25, 1))), R = 455 * (1 + .03 * Math.sin(t * TAU / 4)), ro = -Math.PI / 2 + t * .05;
    const P = (a, x) => { const y = 1 + (V.P ? .0 : 0); return x ? Math.sin(a + ro) * R * y : Math.cos(a + ro) * R; };
    for (let i = 0, p = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const c = Math.min(5, Math.floor(j / 30)), w = (j - c * 30) / 30, a = (i + c / 6) / N * TAU, up = c % 2 === 0, A = up ? a : a * k, B = up ? a * k : a;
      o[p++] = lerp(P(A, 0), P(B, 0), w); o[p++] = lerp(P(A, 1), P(B, 1), w); }
  },
  function tile(o, t, V) { // 6 文様：七宝 → 市松 → 八芒星
    const c = Math.max(V.hw, V.hh) * 2.12 / 8, R = c / Math.SQRT2;
    for (let i = 0, p = 0; i < N; i++) { const gx = i % 8 - 3.5, gy = (i >> 3) - 3.5, d = Math.hypot(gx, gy), l = d * .16;
      const sq = eIO(prog(t - l, 3, 4.6)), st = eIO(prog(t - l, 6.2, 7.8)), sp = eIO(prog(t - l, 3.4, 5.6)) * Math.PI / 2 + eIO(prog(t - l, 8.6, 10.8)) * Math.PI / 4;
      const inn = .54 + .16 * Math.sin((t - l) * TAU / 4), r = R * (1 + .07 * Math.sin((t - l * 1.5) * TAU / 4) * (1 - sq)) * lerp(1, .76 + .17 * Math.sin((t - l * 2) * TAU / 4), sq * (1 - st)), cs = Math.cos(sp + Math.PI / 4 * sq), sn = Math.sin(sp + Math.PI / 4 * sq);
      for (let j = 0; j < M; j++) { const a = j / 180 * TAU, q = r * lerp(lerp(1, ngonR(4, a), sq), star8(a, inn) * 1.06, st), x = C[j] * q, y = S[j] * q; o[p++] = gx * c + x * cs - y * sn; o[p++] = gy * c + x * sn + y * cs; } }
  },
  function bloom(o, t, V) { // 7 花：黄金角で並ぶ花びら
    const R = V.P ? 620 : 520, ro = t * .06;
    for (let i = 0, p = 0; i < N; i++) { const f = Math.sqrt((i + 1) / N), b = Math.sin((t - f * 1.3) * TAU / 4), L = R * f * (1 + .1 * b), wd = L * (.2 + .05 * b), a = i * GA + ro + .22 * (1 - f) * b, c = Math.cos(a), s = Math.sin(a);
      for (let j = 0; j < M; j++) { const h = j / 180 * TAU, al = L * (.5 - .5 * Math.cos(h)), w = wd * Math.sin(h) * (1.15 - .45 * Math.cos(h)) ; o[p++] = al * c - w * s; o[p++] = al * s + w * c; } }
  },
  function jelly(o, t, V) { // 8 くらげ：64本の経線
    const z = V.P ? 1.32 : .9, per = 2.8, ph = q => { const f = ((q / per) % 1 + 1) % 1; return f < .28 ? eS(f / .28) : 1 - eS((f - .28) / .72); };
    const tilt = .42 + .1 * Math.sin(t * .5), ct = Math.cos(tilt), st = Math.sin(tilt), sway = Math.sin(t * .37) * 60, lean = Math.sin(t * .37 + .8) * .16, cl = Math.cos(lean), sl = Math.sin(lean), rise = -170 - 34 * ph(t - .45) - eS(prog(t, 11.2, 14)) * 260;
    for (let i = 0, p = 0; i < N; i++) { const a = i / N * TAU + t * .12, ca = Math.cos(a), sa = Math.sin(a), long = i % 4 === 0, len = long ? 620 + 240 * hash(i) : i % 2 ? 60 : 250 + 90 * hash(i);
      for (let j = 0; j < M; j++) { const u = j / 180; let r, y, w = 0;
        if (u < .42) { const s = u / .42, k = ph(t - s * .3); r = 285 * Math.sin(s * 1.92) * (1 - .3 * k * s * s) ; y = -245 * Math.cos(s * 1.72) * (1 + .13 * k) + 14 * Math.sin(a * 8) * s * s * s; }
        else { const s = (u - .42) / .58, k = ph(t - .3 - s * 1.5), k0 = ph(t - .3); r = lerp(285 * Math.sin(1.92) * (1 - .3 * k0), long ? 95 : 175, Math.pow(s, .6)) * (1 - .2 * (k - k0) * s) ; y = -245 * Math.cos(1.72) * (1 + .13 * k0) + 14 * Math.sin(a * 8) * (1 - s) + s * len * (1 - .1 * k); w = Math.sin(s * 7 - t * 2.1 + i * .9) * 34 * s; }
        const x0 = ca * r + w, z0 = sa * r + w * .5, y1 = y * ct + z0 * st, zz = z0 * ct - y * st, q = z / (1 - zz * .0005);
        const X = x0 * q, Y = y1 * q; o[p++] = X * cl - Y * sl + sway; o[p++] = X * sl + Y * cl + rise * z; } }
  },
  function home(o, t, V) { // 9 一本にもどる
    const sp = 1 - eIO(prog(t, 0, 2.6)); for (let i = 0, p = 0; i < N; i++) { const v = (i + .5) / N * 2 - 1; for (let j = 0; j < M; j++) { const x = (j / 180 * 2 - 1) * V.hw * 1.1; o[p++] = x; o[p++] = beatY(x, t, V.hw) * (190 + v * 200 * sp) + v * 90 * sp * Math.sin(x * .006 + t * 2 + i * .05); } }
  },
];
const WID = [4.5, 13, 2.4, 2.4, 1.5, 2.6, 2.2, 1.9, 4.5];
// 塗り（重なりが白黒反転する）の強さ
const fillAt = t => Math.max(eS(prog(t, 20.2, 21.6)) * (1 - eS(prog(t, 25.4, 26.4))), eS(prog(t, 30, 31.4)) * (1 - eS(prog(t, 35.4, 36.5))), eS(prog(t, 50.4, 51.6)) * (1 - eS(prog(t, 57.4, 58.5))), eS(prog(t, 62.2, 63.6)) * (1 - eS(prog(t, 67.2, 68.4))));
// 地の色を裏返す円 [始まり, 終わり]
const FLIP = [[26.6, 29.2], [47, 49.4], [67.8, 70.6], [84.2, 86.8]];
const A = new Float32Array(N * M * 2), B = new Float32Array(N * M * 2);
const sceneAt = t => { let k = AT.length - 1; while (k && t < AT[k]) k--; return k; };
const HALF = 1.35;
// ---- 色。場面ごとに [黒い所の3色, 白い所の3色]
let COLOR = false;
const one3 = h => [h, h, h], PAL = [
  [['#E0263C', '#B5179E', '#3A2FD0'], one3('#FFF1E0')], [['#0B4FD6', '#0E8296', '#5B2BD9'], one3('#EAF6FF')], [['#E5322D', '#D1147A', '#5A1FBF'], one3('#FFF3B8')],
  [one3('#1B0B3B'), ['#FF7A59', '#FFD23F', '#FF5FA2']], [one3('#04263A'), ['#5CF2C8', '#7FD0FF', '#F4FF7A']], [['#C4122F', '#5A1F9C', '#0C4FB0'], one3('#FFE3E8')],
  [['#D81E6A', '#E0401A', '#6A1FC0'], one3('#F3FFE6')], [one3('#07103A'), ['#FF8FB8', '#8FB5FF', '#7DFFE0']], [['#E0263C', '#B5179E', '#3A2FD0'], one3('#FFF1E0')],
].map(p => p.map(q => q.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))));
const CT = [[6.6, 9.4], [16.6, 19.4], [26.6, 29.2], [36.6, 39.4], [47, 49.4], [58.6, 61.4], [67.8, 70.6], [84.2, 86.8]];
function tint(t) { let k = 0; while (k < 8 && t >= CT[k][1]) k++; const m = k < 8 ? eS(prog(t, ...CT[k])) : 0, a = PAL[k], b = PAL[Math.min(8, k + 1)]; return a.map((q, i) => q.map((z, j) => `rgb(${z.map((v, n) => Math.round(lerp(v, b[i][j][n], m)))})`)); }
function paint(c, w, h, t, touch) {
  t = clamp(t, 0, END); const s = Math.min(w, h * 1.05) / 1000, V = { hw: w / 2 / s, hh: h / 2 / s, P: h > w }; V.dg = Math.hypot(V.hw, V.hh);
  const W2 = i => i === 1 ? V.hh * .0125 : WID[i]; let k = sceneAt(t), from = k, to = k, m = 0;
  if (k < 8 && t > AT[k + 1] - HALF) { to = k + 1; m = (t - AT[k + 1] + HALF) / (2 * HALF); } else if (k > 0 && t < AT[k] + HALF) { from = k - 1; m = (t - AT[k] + HALF) / (2 * HALF); }
  F[from](A, t - AT[from], V); let wd = W2(from);
  if (to !== from) { // 線ごとに少しずつ遅れて移る
    F[to](B, t - AT[to], V); wd = lerp(W2(from), W2(to), eS(m));
    for (let i = 0; i < N; i++) { const lag = (to % 2 ? i / 63 : 1 - i / 63), e = eIO(clamp(m * 1.5 - lag * .5)); for (let p = i * M * 2, z = p + M * 2; p < z; p++) A[p] += (B[p] - A[p]) * e; }
  }
  if (touch && Math.abs(touch.s) > .004) { const R2 = 2 * 150 * 150; for (let p = 0; p < A.length; p += 2) { const dx = A[p] - touch.x, dy = A[p + 1] - touch.y, d2 = dx * dx + dy * dy; if (d2 > 4e5) continue; const g = 125 * touch.s * Math.exp(-d2 / R2) / Math.sqrt(d2 + 400); A[p] += dx * g; A[p + 1] += dy * g; } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
  c.setTransform(s, 0, 0, s, w / 2, h / 2); c.beginPath();
  for (let i = 0, p = 0; i < N; i++) { c.moveTo(A[p], A[p + 1]); p += 2; for (let j = 1; j < M; j++, p += 2) c.lineTo(A[p], A[p + 1]); }
  const fl = fillAt(t); c.fillStyle = c.strokeStyle = '#fff';
  if (fl > 0) { c.globalAlpha = fl; c.fill('evenodd'); c.globalAlpha = 1; }
  c.lineJoin = 'round'; c.lineWidth = Math.max(wd * (1 - .55 * fl), (w > 700 ? 1.3 : .9) / s); c.stroke();
  // 白地にするには差の合成で裏返す
  c.globalCompositeOperation = 'difference'; c.fillRect(-V.hw - 1, -V.hh - 1, V.hw * 2 + 2, V.hh * 2 + 2);
  for (const [a, b] of FLIP) { const q = prog(t, a, b); if (q > 0) { c.beginPath(); c.arc(0, 0, eIO(q) * V.dg * 1.01, 0, TAU); c.fill(); } }
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (COLOR) { // 黒い所と白い所を、それぞれゆっくり回る3色の帯に置きかえる
    const [D, L] = tint(t), a = t * .22, x = Math.cos(a) * w * .5, y = Math.sin(a) * h * .5;
    const band = q => { const g = c.createLinearGradient(w / 2 - x, h / 2 - y, w / 2 + x, h / 2 + y); q.forEach((z, i) => g.addColorStop(i / 2, z)); return g; };
    c.globalCompositeOperation = 'screen'; c.fillStyle = band(D); c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'multiply'; c.fillStyle = band(L); c.fillRect(0, 0, w, h);
  } else { c.globalCompositeOperation = 'multiply'; c.fillStyle = '#F1F2F0'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'lighten'; c.fillStyle = '#0D0E11'; c.fillRect(0, 0, w, h); }
  c.globalCompositeOperation = 'source-over';
}
