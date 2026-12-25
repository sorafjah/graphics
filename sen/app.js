(() => {
  const $ = s => document.querySelector(s), film = $('#film'), cx = film.getContext('2d'), body = document.body, touch = { x: 0, y: 0, s: 0, v: 0, on: 0 };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = 13.2; let vt = calm ? still : 9.5, playing = false, rate = 1, muted = false, ac, gain, buf, src, a0 = 0, v0 = 0, last = 0, seekWas = false, dirty = true;

  const live = new Map();
  const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = film.clientWidth || innerWidth, h = film.clientHeight || innerHeight; film.width = Math.round(w * d); film.height = Math.round(h * d); dirty = true; };
  addEventListener('resize', size); size();

  // ---- 音。映像は音の時計に合わせる
  const raw = fetch('audio/sen.mp3').then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);
  let ready;
  function audio() {
    if (!ready) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return ready = Promise.resolve();
      ac = new A(); gain = ac.createGain(); gain.connect(ac.destination);
      ready = raw.then(b => b && new Promise(ok => ac.decodeAudioData(b, x => { buf = x; ok(); }, () => ok())));
    }
    if (ac && ac.state !== 'running') ac.resume().catch(() => {});
    return ready;
  }
  function stopSrc() { if (src) { try { src.stop(); } catch (e) {} src.disconnect(); src = null; } }
  function startSrc() {
    stopSrc(); v0 = vt; a0 = ac ? ac.currentTime : 0; if (!buf || vt >= END) return;
    gain.gain.cancelScheduledValues(0); gain.gain.setValueAtTime(muted ? 0 : 1, ac.currentTime);
    src = ac.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate; src.connect(gain); src.start(0, Math.max(0, vt));
  }
  async function play() {
    if (playing) return; const p = audio(); body.classList.remove('poster'); dock(true);
    await Promise.race([p, new Promise(r => setTimeout(r, 4000))]);
    if (ac && ac.state !== 'running') await Promise.race([ac.resume().catch(() => {}), new Promise(r => setTimeout(r, 400))]);
    if (!$('#sheet').hidden) return; playing = true; startSrc(); icon();
  }
  function pause() { playing = false; stopSrc(); icon(); }
  function seek(t) { vt = clamp(t, 0, END - .01); dirty = true; if (playing) startSrc(); }
  function icon() { $('#ppi').setAttribute('d', playing ? 'M6 5h4v14H6zM14 5h4v14h-4z' : 'M7 4.5v15l13-7.5z'); $('#pp').setAttribute('aria-label', playing ? '一時停止' : '再生'); }
  // 操作欄は映像の下に置く（かぶせない）
  function dock(on) { $('#bar').hidden = !on; body.classList.toggle('dock', on); if (!on) menu(false); size(); }
  function menu(on) { $('#menu').hidden = !on; $('#more').setAttribute('aria-expanded', on); }

  // ---- 操作
  const chips = AT.map((at, i) => { const b = document.createElement('button'); b.textContent = RECIPES[i][0][0]; b.setAttribute('aria-label', RECIPES[i][0]); b.onclick = () => { seek(at); menu(false); if (!playing) play(); }; $('#chips').append(b); return b; });
  $('#more').onclick = () => menu($('#menu').hidden);
  $('#hide').onclick = () => dock(false);
  $('#go').onclick = () => { vt = 0; play(); };
  $('#pp').onclick = () => playing ? pause() : play();
  $('#slow').onclick = e => { rate = rate === 1 ? .4 : 1; e.currentTarget.setAttribute('aria-pressed', rate !== 1); if (playing) startSrc(); };
  $('#snd').onclick = e => { muted = !muted; e.currentTarget.setAttribute('aria-pressed', !muted); if (gain) gain.gain.setValueAtTime(muted ? 0 : 1, ac.currentTime); };
  // 白黒・カラー
  function color(on) { COLOR = on; body.classList.toggle('color', on); dirty = true; document.querySelectorAll('[data-col]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.col === '1') === on)); for (const o of live.values()) o.drawn = false; try { localStorage.setItem('sen-color', on ? 1 : 0); } catch (e) {} }
  document.querySelectorAll('[data-col]').forEach(b => b.onclick = () => color(b.dataset.col === '1'));
  const sk = $('#seek');
  sk.addEventListener('pointerdown', () => { seekWas = playing; if (playing) pause(); });
  sk.addEventListener('input', () => { seek(+sk.value); });
  sk.addEventListener('change', () => { if (seekWas) play(); seekWas = false; });
  const at2 = e => { const r = film.getBoundingClientRect(), s = Math.min(r.width, r.height * 1.05) / 1000; touch.x = (e.clientX - r.left - r.width / 2) / s; touch.y = (e.clientY - r.top - r.height / 2) / s; };
  let dn = 0, dx = 0, dy = 0, drag = false;
  film.addEventListener('pointerdown', e => { at2(e); touch.on = 1; dn = e.timeStamp; dx = e.clientX; dy = e.clientY; drag = false; try { film.setPointerCapture(e.pointerId); } catch (_) {} });
  film.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { at2(e); touch.on = 1; } else if (touch.on) at2(e); if (Math.hypot(e.clientX - dx, e.clientY - dy) > 10) drag = true; });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) film.addEventListener(k, e => { if (k !== 'pointerup' || e.pointerType !== 'mouse') touch.on = 0; });
  film.addEventListener('click', e => {
    if (drag || e.timeStamp - dn > 350) return; // なぞった時は一時停止にしない
    if (body.classList.contains('poster')) return;
    if (!$('#menu').hidden) return menu(false);
    if ($('#bar').hidden) return dock(true);
    playing ? pause() : play();
  });
  addEventListener('keydown', e => {
    if ($('#help').open) return;
    if (!$('#sheet').hidden) { if (e.key === 'Escape') closeSheet(); return; }
    if (e.target.matches('button,input') && e.key !== 'Escape') return;
    if (e.key === ' ') { e.preventDefault(); if (body.classList.contains('poster')) vt = 0; playing ? pause() : play(); }
    if (body.classList.contains('poster')) return;
    if (e.key === 'ArrowRight') seek(vt + 2); if (e.key === 'ArrowLeft') seek(vt - 2); if (e.key === 'Escape') menu(false);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && playing) pause(); });

  // ---- 毎フレーム
  let shownI = -1;
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    if (playing) {
      vt += dt * rate;
      if (src && ac.state === 'running') { const lat = Math.min(.2, ac.outputLatency || ac.baseLatency || 0), at = v0 + (ac.currentTime - a0 - lat) * rate, er = at - vt; vt = Math.abs(er) > .12 ? at : vt + er * .08; vt = Math.max(v0, vt); }
      if (vt >= END) { vt = calm ? still : 0; playing = false; stopSrc(); body.classList.add('poster'); dock(false); }
      dirty = true;
    } else if (body.classList.contains('poster') && !calm) { vt = (vt + dt) % END; dirty = true; } // 表紙では音なしで流しておく
    // 指でふれた所のへこみ。離すと揺れてもどる
    if (touch.on || Math.abs(touch.s) > .004 || Math.abs(touch.v) > .004) { const h = Math.min(dt, .033); touch.v += ((touch.on - touch.s) * 90 - touch.v * 9) * h; touch.s += touch.v * h; dirty = true; }
    if (dirty && $('#sheet').hidden) {
      paint(cx, film.width, film.height, vt, touch); dirty = false;
      if (!$('#bar').hidden) { sk.value = vt; sk.style.setProperty('--v', vt / END * 100 + '%'); const i = sceneAt(vt); if (i !== shownI) { shownI = i; chips.forEach((b, k) => b.setAttribute('aria-current', k === i)); } }
    }
    if (!$('#sheet').hidden) cards(now);
    requestAnimationFrame(frame);
  }

  // ---- 頼み方
  let built = false;
  function build() {
    if (built) return; built = true;
    const io = new IntersectionObserver(es => es.forEach(e => { live.get(e.target).on = e.isIntersecting; }), { root: $('#sheet'), rootMargin: '80px' });
    RECIPES.forEach(([title, can, ask, a, b], i) => {
      const el = document.createElement('article'); el.className = 'card';
      el.innerHTML = '<canvas width="600" height="450" role="img"></canvas><div><h3></h3><p class="d"></p><div class="ask"><p></p><button class="copy">コピー</button></div></div>';
      const cv = el.querySelector('canvas'); cv.setAttribute('aria-label', title + 'の動き'); el.querySelector('h3').textContent = title; el.querySelector('.d').textContent = can;
      const p = el.querySelector('.ask p'); p.id = 'ask' + i; p.textContent = ask; el.querySelector('.copy').dataset.copy = p.id;
      $('#cards').append(el); live.set(cv, { on: false, c: cv.getContext('2d'), a, b, drawn: false }); io.observe(cv);
    });
  }
  function cards(now) { for (const [cv, o] of live) if (o.on && (!calm || !o.drawn)) { paint(o.c, cv.width, cv.height, calm ? (o.a + o.b) / 2 : o.a + now / 1000 % (o.b - o.a)); o.drawn = true; } }
  let from;
  function openSheet(e) { from = e.currentTarget; menu(false); if (playing) pause(); build(); $('#sheet').hidden = false; $('#stage').inert = true; $('#close').focus({ preventScroll: true }); }
  function closeSheet() { $('#sheet').hidden = true; $('#stage').inert = false; dirty = true; from && from.focus({ preventScroll: true }); }
  document.querySelectorAll('[data-sheet]').forEach(b => b.onclick = openSheet); $('#close').onclick = closeSheet;
  document.querySelectorAll('[data-help]').forEach(b => b.onclick = () => { if (playing) pause(); menu(false); $('#help').showModal(); $('#help').scrollTop = 0; });
  $('#help').addEventListener('click', e => { if (e.target === $('#help')) $('#help').close(); });
  document.addEventListener('click', async e => {
    const id = e.target.dataset && e.target.dataset.copy; if (!id) return; const n = document.getElementById(id); let ok = true;
    try { await navigator.clipboard.writeText(n.textContent); } catch (_) { const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ok = document.execCommand('copy'); }
    const t = $('#toast'); t.textContent = ok ? 'コピーしました' : '文を選びました。長押しでコピーできます'; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), 1800);
  });

  window.__G = { get t() { return vt; }, get playing() { return playing; }, get audio() { return !!buf; }, seek, play, pause };
  { let q = new URLSearchParams(location.search).get('color'); try { q = q ?? localStorage.getItem('sen-color'); } catch (e) {} color(q === '1'); }
  requestAnimationFrame(t => { last = t; frame(t); });
})();
