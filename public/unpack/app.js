// One cardboard box follows the scroll. Each project scene rises out of it and can be played.
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- page state: tabs, puzzles, dialog ---------- */
const IDS = ['irth', 'advarra', '', 'fyniq', 'orbit', '', '', 'silvr'], done = new Set();
const COPY = {
  1: [['Land manages land rights and the people behind them. I led UX support here, with more than 20 screens redesigned.', 'Three parcels are out of place. Tap them.'],
    ['Utilisphere is the core platform for utility operations. I worked on wireframes and prototypes to bring its modules together.', 'Tap the network to send a signal.'],
    ['DigTix handles excavation tickets. I supported clearer flows, so requests are easier to track.', 'Tap to dig. Mind the buried cable.'],
    ['Training helps clients learn the platform. I helped break text-heavy lessons into lighter steps.', 'Tap to take the next step.']],
  2: [['CIRBI covers regulatory management and ethics review. I worked on documentation, personas and mockups, including a document editor.', 'One page changed between versions. Find it.'],
    ['Site ID helps teams choose research centers for a study. I made its advanced search easier, with filters by metric and plain language.', 'Nine centers. Ask to narrow them down.']] };
const mode = { 1: 0, 2: 0 }, said = { 1: [], 2: [] };
const sec = i => $(`[data-s="${i}"]`), tell = (i, t) => { $('[data-play]', sec(i)).textContent = t; if (said[i]) said[i][mode[i]] = t; };
const setMode = (i, m) => { mode[i] = m; const s = sec(i); $$('[data-tabs] button', s).forEach((b, k) => b.setAttribute('aria-pressed', k === m)); $('[data-txt]', s).textContent = COPY[i][m][0]; $('[data-play]', s).textContent = said[i][m] || COPY[i][m][1]; $$('[data-m]', s).forEach(e => e.hidden = +e.dataset.m !== m || e.dataset.gone); };
[1, 2].forEach(i => { $$('[data-tabs] button', sec(i)).forEach((b, k) => b.onclick = () => setMode(i, k)); setMode(i, 0); });
let burst = () => {};
const win = (key, i, text) => { tell(i, text); if (!done.has(key)) { done.add(key); burst(i - 1); } };
const drop = b => { b.dataset.gone = 1; b.hidden = true; };
/* ---------- case viewer: screens first, story below ---------- */
const dlg = $('#case'), stage = $('#cst'); let cas = null, grp = 0, shot = 0;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
const showShot = (n, dir = 1) => {
  const L = cas.groups[grp][1]; shot = (n + L.length) % L.length; const [src, cap, kind = '', area] = L[shot], box = el('span', 'fm ' + kind), im = el('img'); stage.classList.remove('zoom');
  box.id = 'ci'; if (kind.startsWith('web')) { const t = el('span', 'tb'); t.append(el('i')); box.append(t); } const long = kind === 'phone scroll'; if (long) { const sc = el('span', 'sw'), vw = el('span', 'vw'); vw.append(im); sc.append(vw, ...['top', 'nav'].map(n => { const b = el('img', 'b' + n); b.alt = ''; b.src = ASSETS + src.replace('.jpg', `-${n}.jpg`); return b; })); box.append(sc); } else if (area) { const w = el('span', 'ws'), v = el('span', 'vw'), g = el('img'); ['left', 'top', 'width', 'height'].forEach((k, i) => { v.style[k] = area[i] + '%'; }); g.alt = ''; g.src = ASSETS + src.replace('.jpg', '-long.jpg'); v.append(g); w.append(im, v); box.append(w); } else box.append(im); if (kind.startsWith('phone')) box.append(el('span', 'is')); im.alt = window.LANG ? LANG.t(cap) : cap; box.style.setProperty('--d', dir); const at = shot; im.onload = im.onerror = () => { if (at !== shot || cas.groups[grp][1] !== L) return; const tall = im.naturalHeight > im.naturalWidth; stage.classList.toggle('tall', tall); stage.classList.toggle('full', !kind.startsWith('phone') && !tall); $('#ci').replaceWith(box); if ((long || area) && !calm) { const v = box.querySelector('.vw'); let stop = false, t0 = 0; ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => v.addEventListener(n, () => { stop = true; }, { once: true, passive: true })); const step = t => { t0 ||= t; const p = (t - t0 - 900) / 3600; if (stop || !v.isConnected || p >= 1) return; if (p > 0) v.scrollTop = Math.sin(p * Math.PI) ** 2 * Math.min(v.scrollHeight - v.clientHeight, v.clientHeight * .9); requestAnimationFrame(step); }; requestAnimationFrame(step); } }; im.src = ASSETS + src;
  $('#cc').textContent = cap; $('#cx').textContent = `${shot + 1} / ${L.length}`; $$('#cth button').forEach((b, k) => { b.setAttribute('aria-current', k === shot); if (k === shot) $('#cth').scrollTo({ left: b.offsetLeft - $('#cth').clientWidth / 2 + 30, behavior: calm ? 'auto' : 'smooth' }); });
  [L[(shot + 1) % L.length]].forEach(([q]) => { new Image().src = ASSETS + q; });
};
const showGroup = g => {
  grp = g; $$('#ck button').forEach((b, k) => b.setAttribute('aria-pressed', k === g));
  $('#cth').replaceChildren(...cas.groups[g][1].map(([src, cap], k) => { const b = el('button'), i = el('img'); i.src = ASSETS + src; i.alt = ''; b.setAttribute('aria-label', window.LANG ? LANG.t(cap) : cap); b.append(i); b.onclick = () => showShot(k, k < shot ? -1 : 1); return b; })); showShot(0);
};
const openCase = id => {
  $('#ci').replaceChildren(); cas = CASES[id]; dlg.style.setProperty('--cb', cas.bg); dlg.style.setProperty('--cs', cas.stage); $('#ct').textContent = cas.title; $('#cm').replaceChildren(el('span', '', cas.meta)); if (cas.link) { const a = el('a', '', cas.link[0]); a.href = cas.link[1]; a.target = '_blank'; a.rel = 'noopener'; $('#cm').append(a); }
  $('#ck').hidden = cas.groups.length < 2; $('#ck').replaceChildren(...cas.groups.map(([n], g) => { const b = el('button', 'btn', n); b.onclick = () => showGroup(g); return b; }));
  $('#cb').replaceChildren(...cas.story.map(([h, ...ps]) => { const g = el('div', 'g'), d = el('div'); g.append(el('h3', '', h), d); ps.forEach(t => d.append(el('p', '', t))); return g; }));
  showGroup(0); dlg.showModal(); dlg.scrollTop = 0; document.body.style.overflow = 'hidden';
};
$$('[data-case]').forEach(b => b.onclick = () => openCase(b.dataset.case));
$('#cp').onclick = () => showShot(shot - 1, -1); $('#cn').onclick = () => showShot(shot + 1);
$('#cz').onclick = () => { if (swiped) return void (swiped = false); stage.style.setProperty('--sh', stage.offsetHeight + 'px'); const f = $('#cz'), on = stage.classList.toggle('zoom'); if (on) { f.scrollLeft = (f.scrollWidth - f.clientWidth) / 2; f.scrollTop = 0; } };
let swiped = false, sw = null; stage.addEventListener('touchstart', e => { sw = stage.classList.contains('zoom') || e.touches.length > 1 ? null : [e.touches[0].clientX, e.touches[0].clientY]; swiped = false; }, { passive: true });
stage.addEventListener('touchend', e => { if (!sw) return; const x = e.changedTouches[0].clientX - sw[0], y = e.changedTouches[0].clientY - sw[1]; sw = null; if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) { swiped = true; setTimeout(() => { swiped = false; }, 400); showShot(shot + (x < 0 ? 1 : -1), x < 0 ? 1 : -1); } }, { passive: true });
dlg.addEventListener('keydown', e => { if (e.key === 'ArrowRight') showShot(shot + 1); else if (e.key === 'ArrowLeft') showShot(shot - 1, -1); else return; e.preventDefault(); });
$('#closeCase').onclick = () => dlg.close(); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
// contact: a shipping label that sends a message. The box at the end shuts once it's on its way
let sent = false;
{
  const d = $('#msg'), f = $('#mf'), say = $('#ms'), go = $('#mgo'), T1 = x => window.LANG ? window.LANG.t(x) : x;
  const note = (txt, bad) => { say.textContent = txt ? T1(txt) : ''; say.classList.toggle('bad', !!bad); };
  const bad = { name: 'I need a name for the label', email: 'This email looks incomplete', message: 'The box is empty. Tell me something' };
  const check = i => { const v = i.value.trim(), ok = i.name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) : !!v; i.setAttribute('aria-invalid', !ok); $('#e-' + i.name).textContent = ok ? '' : T1(bad[i.name]); return ok; };
  const fields = ['name', 'email', 'message'].map(n => f.elements[n]);
  $('#write').onclick = () => { d.classList.remove('done'); note(''); d.showModal(); document.body.style.overflow = 'hidden'; fields[0].focus(); };
  d.onclose = () => { document.body.style.overflow = ''; };
  $('#mx').onclick = $('#mok').onclick = () => d.close();
  d.addEventListener('mousedown', e => { if (e.target === d) d.close(); });
  fields.forEach(i => i.addEventListener('input', () => i.getAttribute('aria-invalid') === 'true' && check(i)));
  f.addEventListener('submit', async e => {
    e.preventDefault(); const wrong = fields.filter(i => !check(i)); if (wrong.length) { wrong[0].focus(); return; }
    go.disabled = true; note('On its way...');
    try {
      const r = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: fields[0].value.trim(), email: fields[1].value.trim(), message: fields[2].value.trim(), website: f.elements.website.value }) });
      if (!r.ok) throw r.status;
      const j = await r.json(); if (!j.ok) throw 0;
      $('#mto').textContent = fields[1].value.trim(); f.reset(); note(''); d.classList.add('done'); $('#mok').focus(); sent = true;
    } catch (err) { note(err === 429 ? 'That was a lot of boxes. Try again in a few minutes.' : 'This one didn\'t ship. Try again, or write to hi@paulaxi.co.', true); }
    go.disabled = false;
  });
}
dlg.onclose = () => { document.body.style.overflow = ''; };
// the label stays until it is packed (or someone taps), then the view pulls back until it sits on the real box
const reveal = aim => { const l = $('#load'); if (!l) return; if (!calm && !__load.skip && performance.now() - __load.t < 4550) return setTimeout(reveal, 60, aim);
  const f = $('.face0', l), lab = $('.lab', l), bg = $('.bg', l), out = (ms, fn) => { l.style.pointerEvents = 'none'; l.style.transition = `opacity ${ms}ms`; l.style.opacity = 0; setTimeout(() => { l.remove(); fn && fn(); }, ms); }, to4 = aim && !calm && scrollY < innerHeight * .2 ? aim() : null; if (!to4) return out(calm ? 0 : 400);
  l.style.animation = 'none'; const r = f.getBoundingClientRect(), P = r.width, from = [[r.left, r.top], [r.right, r.top], [r.right, r.bottom], [r.left, r.bottom]], cv0 = document.createElement('canvas'); cv0.width = to4.art.width; cv0.height = to4.art.height; cv0.getContext('2d').drawImage(to4.art, 0, 0); f.prepend(cv0); l.classList.add('go'); l.style.pointerEvents = 'none'; const t0 = performance.now();
  const step = now => { const t = Math.max(0, Math.min(1, (now - t0) / 1050)), k = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, goal = aim().at, [a, b, c, d] = from.map((p, i) => [p[0] + (goal[i][0] - p[0]) * k, p[1] + (goal[i][1] - p[1]) * k]);
    const x1 = b[0] - c[0], y1 = b[1] - c[1], x2 = d[0] - c[0], y2 = d[1] - c[1], sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], D = x1 * y2 - x2 * y1, g = (sx * y2 - x2 * sy) / D, h = (x1 * sy - sx * y1) / D;
    f.style.transform = `matrix3d(${(b[0] - a[0] + g * b[0]) / P},${(b[1] - a[1] + g * b[1]) / P},0,${g / P},${(d[0] - a[0] + h * d[0]) / P},${(d[1] - a[1] + h * d[1]) / P},0,${h / P},0,0,1,0,${a[0]},${a[1]},0,1)`;
    const q = Math.max(0, Math.min(1, (k - .02) / .4)); cv0.style.opacity = Math.min(1, t * 6); lab.style.opacity = 1 - Math.max(0, Math.min(1, (k - .5) / .2)); bg.style.opacity = 1 - q; if (t < 1) requestAnimationFrame(step); else { to4.land(); out(140); } };
  requestAnimationFrame(step); };

/* ---------- nav: flat while a section is settled, floating glass while travelling ---------- */
const navEl = $('.nav'), pinned = $$('[data-s]').filter(s => s.id !== 'top'), routeEl = $('#history'), aboutEl = $('#about');
const dockNav = () => {
  const full = pinned.some(s => { const r = s.getBoundingClientRect(); return r.top <= 2 && r.bottom >= innerHeight - 2; });
  // on the reading sections it only docks while no text sits under it
  const a = aboutEl.getBoundingClientRect().top, gap = parseFloat(getComputedStyle(routeEl.firstElementChild).paddingBottom);
  const clear = (routeEl.getBoundingClientRect().top <= 1 && $('h2', routeEl).getBoundingClientRect().top >= 70) || (a >= 70 && a <= gap);
  navEl.classList.toggle('dock', scrollY < 12 || full || clear);
};
// phones: the hamburger covers the screen with the links; choosing one, tapping an empty spot or Escape closes it
const menuBtn = $('#menu'), linksEl = $('#links');
const setMenu = on => { navEl.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; $('main').inert = on; };
menuBtn.onclick = () => setMenu(!navEl.classList.contains('open'));
$$('a', navEl).forEach(a => a.addEventListener('click', () => { if (navEl.classList.contains('open')) setMenu(false); }));
linksEl.addEventListener('click', e => { if (e.target === linksEl && navEl.classList.contains('open')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && navEl.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
matchMedia('(min-width:761px)').addEventListener('change', () => setMenu(false));
addEventListener('scroll', dockNav, { passive: true }); addEventListener('resize', dockNav); dockNav();

/* ---------- 3D ---------- */
let small = false, narrow = false; // narrow: the intro box has to fit between the title and the text
let R; try { R = new THREE.WebGLRenderer({ canvas: $('#gl'), antialias: true, alpha: true }); } catch (e) { $('#gl').remove(); }
if (!R) { reveal(); $$('.play').forEach(p => p.hidden = true); }
else Promise.all([document.fonts.load('800 38px FD'), document.fonts.load('600 38px FD'), document.fonts.load('600 21px FS'), document.fonts.load('400 21px FS')]).catch(() => {}).then(() => {
const T = THREE;
R.setPixelRatio(Math.min(devicePixelRatio, 1.8)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputEncoding = T.sRGBEncoding;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60);
scene.add(new T.HemisphereLight(0xffffff, 0xc9a884, .56));
const sun = new T.DirectionalLight(0xfff1dd, .74); sun.position.set(-4, 8, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); scene.add(sun);
const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .72, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; return k; };
const world = new T.Group(); scene.add(world);
const floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .17 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; world.add(floor);

/* tiny tween */
const tw = new Set();
const E = { out: t => 1 - (1 - t) ** 3, back: t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2, bounce: t => { const n = 7.56, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984; } };
const to = (o, p, ms = 600, ease = 'out', wait = 0, end) => { const f = {}, t0 = performance.now() + wait; let on = false; const k = now => { if (now < t0) return; if (!on) { on = true; for (const q in p) f[q] = o[q]; } const t = clamp((now - t0) / (calm ? 1 : ms)); for (const q in p) o[q] = lerp(f[q], p[q], E[ease](t)); if (t >= 1) { tw.delete(k); end && end(); } }; tw.add(k); };

/* cardboard, printed like a real parcel */
const kraft = (draw, w = 512, h = 512, base = '#c9955c') => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const t = window.LANG.paint(c, x => { x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w * 5; i++) { x.fillStyle = Math.random() < .5 ? 'rgba(90,50,15,.07)' : 'rgba(255,225,180,.1)'; x.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 16, 1); }
  draw && draw(x, w, h); }, () => new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
};
const INK = '#5b3413';
const arrows = (x, X, Y, s) => { x.strokeStyle = INK; x.lineWidth = s * .13; x.lineCap = x.lineJoin = 'round'; for (const d of [0, s * .8]) { x.beginPath(); x.moveTo(X + d, Y + s); x.lineTo(X + d, Y); x.moveTo(X + d - s * .28, Y + s * .3); x.lineTo(X + d, Y); x.lineTo(X + d + s * .28, Y + s * .3); x.stroke(); } x.beginPath(); x.moveTo(X - s * .35, Y + s * 1.2); x.lineTo(X + s * 1.15, Y + s * 1.2); x.stroke(); };
const front = kraft((x, w, h) => {
  x.fillStyle = '#efdcbc'; x.fillRect(w * .42, 0, w * .16, h * .2);
  x.fillStyle = '#fffaf1'; x.fillRect(44, 190, 290, 210); x.fillStyle = '#1b1511'; x.font = '600 21px FS,Arial'; x.fillText('From', 66, 230); x.font = '800 38px FD,Arial'; x.fillText('Paula', 66, 270); x.fillText('Mantilla', 66, 308);
  for (let i = 0, X = 66; X < 300; i++) { const b = 2 + (i * 7 % 5); x.fillRect(X, 336, b, 42); X += b + 3 + (i % 3); }
  arrows(x, 404, 250, 70); x.fillStyle = INK; x.font = '600 21px FS,Arial'; x.fillText('This way up', 374, 385);
});
const sideT = kraft((x, w, h) => { x.fillStyle = '#efdcbc'; x.fillRect(w * .42, 0, w * .16, h * .2); x.fillStyle = INK; x.font = '800 62px FD,Arial'; x.fillText('Handle', 60, 300); x.fillText('with', 60, 360); x.fillText('curiosity', 60, 420); });
const plain = kraft(), inner = kraft(null, 256, 256, '#a9773f');
const M = t => new T.MeshStandardMaterial({ map: t, roughness: .92 }), mIn = M(inner), mPl = M(plain);
const S = 2, th = .05;
const box = new T.Group(); world.add(box);
const wall = (t, ry, x, z) => { const m = mesh(new T.BoxGeometry(S, S, th), [mPl, mPl, mPl, mPl, M(t), mIn]); m.rotation.y = ry; m.position.set(x, S / 2, z); box.add(m); };
wall(front, 0, 0, S / 2); wall(plain, Math.PI, 0, -S / 2); wall(sideT, Math.PI / 2, S / 2, 0); wall(sideT, -Math.PI / 2, -S / 2, 0);
box.add(mesh(new T.BoxGeometry(S, th, S), mIn, 0, th / 2, 0));
const flaps = [];
const tapeT = kraft((x, w, h) => { x.fillStyle = '#efdcbc'; x.fillRect(0, h * .82, w, h * .18); });
const flap = (ry, lift, lead) => { const p = new T.Group(); p.rotation.y = ry; p.position.y = S + lift; const h = new T.Group(); h.position.z = S / 2; const f = mesh(new T.BoxGeometry(S, th * .8, S / 2 - .005), [mPl, mPl, lead ? M(tapeT) : mPl, mIn, mPl, mPl]); f.position.z = -S / 4; h.add(f); p.add(h); box.add(p); flaps.push([h, lead]); if (lead) { f.geometry = f.geometry.clone(); const uv = f.geometry.attributes.uv; for (let i = 8; i < 12; i++) uv.setY(i, uv.getY(i)); } };
flap(Math.PI / 2, 0, 0); flap(-Math.PI / 2, 0, 0); flap(0, .045, 1); flap(Math.PI, .045, 1);
const setOpen = (o, max) => flaps.forEach(([h, l]) => { h.rotation.x = l ? ss(0, .3, o) * max : ss(.19, .4, o) * (max - .1); });

/* ---------- scenes ---------- */
const sets = [], hot = []; // hot: clickable meshes per scene
const mk = i => { const g = new T.Group(); g.visible = false; world.add(g); sets[i] = g; hot[i] = []; return g; };
const tick = [];

{ // 0: the hero toys that hop out
  const g = mk(0), k = [];
  k.push(mesh(new T.BoxGeometry(.62, .16, .62), mat(0x4aa3d8)), mesh(new T.BoxGeometry(.56, .76, .04), mat(0xfffaf1)), mesh(new T.SphereGeometry(.34, 32, 24), mat(0x9b85ee)), mesh(new T.CylinderGeometry(.32, .32, .09, 40), mat(0xf6b52e, { metalness: .15, roughness: .4 })), mesh(new T.TorusGeometry(.32, .07, 16, 48), mat(0xe2552b)));
  k.forEach((m, i) => { m.scale.setScalar(.001); g.add(m); m.userData.a = i / 5 * Math.PI * 2; });
  g.userData = { k, out: 0 };
tick[0] = (t, q, o1) => { const w = Math.min(g.userData.out, o1), up = ss(.34, .68, w), o = ss(.6, 1, w), X = small ? [-1.5, -.8, .8, 1.5, 0] : [-3.3, -2.1, 2.1, 3.3, -2.7], Y = small ? [1.05, 1.5, 1.5, 1.05, 1.75] : [.55, .95, .95, .55, -.15]; k.forEach((m, i) => { m.visible = w > .3; m.position.set(lerp(Math.cos(i * 1.26) * .25, X[i], o), lerp(lerp(-.7, 1.7, up), Y[i], ss(.3, 1, o)) + Math.sin(t * 1.3 + i) * .1 * o, lerp(Math.sin(i * 1.26) * .25, .1, o)); m.rotation.set(.5 + t * .4 + i, t * .5 + i, .2); m.scale.setScalar(lerp(.42, small ? .55 : .95, o)); }); };
}

const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = window.LANG.paint(c, f, () => new T.CanvasTexture(c)); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
const flat = (t, o = {}) => new T.MeshStandardMaterial({ map: t, roughness: .8, ...o });
const G = { b: (x, y, z) => new T.BoxGeometry(x, y, z), c: (a, b, h, n = 32) => new T.CylinderGeometry(a, b, h, n), s: (r, n = 28) => new T.SphereGeometry(r, n, n * .75 | 0), k: (r, h, n = 20) => new T.ConeGeometry(r, h, n), t: (r, q, n = 48, a = 6.2832) => new T.TorusGeometry(r, q, 14, n, a) };
const face1 = (g, front, side) => new T.Mesh(g, [side, side, side, side, front, side]);
const cast2 = o => { o.traverse(m => { if (m.isMesh && m.material.visible !== false) m.castShadow = m.receiveShadow = true; }); return o; };
const fade = (cur2, m, n) => { for (let k = 0; k < n; k++) cur2[k] = lerp(cur2[k], k === m ? 1 : 0, .09); };

// two original little cars: a hardtop and an open classic
const mkCar = (paintC, open) => { const c = new T.Group(), P = mat(paintC, { roughness: .28 }), Gl = mat(0x23303c, { roughness: .15 }), Ch = mat(0xf2efe8, { roughness: .25 }), Bk = mat(0x1b1a1e), sh = pts => { const s = new T.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach(p => p.length > 2 ? s.quadraticCurveTo(...p) : s.lineTo(...p)); return s; }, ex = (s, d, m, b = .04) => { const o = mesh(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 16 }), m, 0, 0, -d / 2); return o; };
  c.add(ex(sh([[-.62, .14], [-.66, .3, -.52, .33], [-.1, .36], [.3, .345], [.62, .32, .64, .2], [.63, .12], [-.6, .12]]), .44, P));
  if (open) c.add(ex(sh([[-.3, .36], [.12, .36], [.12, .385], [-.3, .385]]), .32, mat(0xb9794a), .015), mesh(G.b(.07, .17, .13), mat(0xb9794a), -.24, .46, .11), mesh(G.b(.07, .17, .13), mat(0xb9794a), -.24, .46, -.11)); else c.add(ex(sh([[-.46, .35], [-.3, .54, -.12, .56], [.06, .57], [.16, .55, .3, .35]]), .33, Gl, .03), ex(sh([[-.27, .575], [-.12, .592], [.05, .592], [.05, .605], [-.12, .61], [-.27, .59]]), .3, P, .02));
  if (open) { const w = mesh(G.b(.02, .15, .4), new T.MeshStandardMaterial({ color: 0xcfeefa, transparent: true, opacity: .55 }), .17, .46); w.rotation.z = .45; c.add(w); const st = mesh(G.t(.055, .012, 24), Bk, .08, .46, .11); st.rotation.y = Math.PI / 2; c.add(st); }
  c.add(mesh(G.b(1.1, .02, .09), Ch, 0, open ? .0 : .0, 0)); c.children[c.children.length - 1].visible = false;
  for (const x of [-.38, .38]) for (const z of [-.25, .25]) { const w = new T.Group(); w.position.set(x, .14, z); const a = mesh(G.c(.14, .14, .1, 28), Bk), b = mesh(G.c(open ? .105 : .085, open ? .105 : .085, .108, 24), Ch); w.rotation.x = Math.PI / 2; w.add(a, b); c.add(w); }
  const lamp = new T.MeshStandardMaterial({ color: 0xfff3cf, emissive: 0xffd977, emissiveIntensity: .1 }), tail = mat(0xd3372b); for (const z of [-.16, .16]) c.add(mesh(G.b(.04, .05, .13), lamp, .655, .25, z), mesh(G.b(.03, .045, .13), tail, -.66, .25, z)); c.add(mesh(G.b(.035, .035, .5), Ch, .66, .15), mesh(G.b(.035, .035, .5), Ch, -.655, .15)); c.userData.lamp = lamp; return c; };

{ // 1: Irth, one board and four products
  const g = mk(1), N = 7, s = .5, tiles = [], spin = [], W4 = [1, 0, 0, 0], land = new T.Group(), util = new T.Group(), dig = new T.Group(), train = new T.Group(); g.add(util, dig, train);
  const PAL = [[0x3f9fd8, 0x74bfe8, 0xbfe0f0, 0x8cc97c, 0x63ae5b, 0xf0d6a0], [0x173b5c, 0x1d4a70, 0x235a86], [0xd9a566, 0xcf9857, 0xe2b57c, 0xc48b4a], [0xf4e6c8, 0xfaf0d8, 0xeedcb6]];
  const wrong = new Set([10, 26, 37]), path = [42, 43, 36, 29, 30, 31, 24, 17, 18, 11, 12, 13, 6], tg = G.b(s * .93, .16, s * .93);
  for (let i = 0; i < N * N; i++) {
    const c = i % N, r = i / N | 0, bad = wrong.has(i), t = mesh(tg, mat(0xffffff)), deco = new T.Group(); t.add(deco);
    const on = path.indexOf(i);
    t.userData = { i, c, r, x: (c - 3) * s, z: (r - 3) * s, h: (Math.sin(i * 12.99) * 43758.5) % 1, bad, fix: bad ? 0 : 1, lift: 0, dug: 0, w: 0, on, deco, cols: [new T.Color(PAL[0][(c * 3 + r * 5 + (c * r) % 4) % 6]), new T.Color(PAL[1][(c + r * 2) % 3]), new T.Color(PAL[2][(c * 2 + r * 3) % 4]), new T.Color(on >= 0 ? 0xf08a4b : PAL[3][(c + r) % 3])], red: new T.Color(0xe2552b) };
    if (!bad && i % 5 === 1) for (let k = 0; k < 3; k++) deco.add(mesh(G.k(.09, .28, 8), mat(0x3f8f56), -.12 + k * .12, .2, (k % 2) * .16 - .08));
    if ([5, 16, 30].includes(i)) { const p = mesh(G.c(.012, .02, .62, 8), mat(0xffffff), 0, .38), hub = new T.Group(); hub.position.set(0, .31, .03); for (let k = 0; k < 3; k++) { const a = new T.Group(); a.rotation.z = k * 2.094; a.add(mesh(G.b(.03, .3, .012), mat(0xffffff), 0, .15)); hub.add(a); } p.add(hub); deco.add(p); spin.push(hub); }
    g.add(t); tiles.push(t); hot[1].push(t);
  }
  // Utilisphere: a live network
  const glow = new T.MeshBasicMaterial({ color: 0x7fe3ff }), nodes = [[0, 0], [2, 1], [4, 0], [6, 2], [1, 3], [3, 3], [5, 4], [0, 6], [2, 5], [4, 6], [6, 6]].map(([c, r]) => { const m = mesh(G.s(.085), glow.clone(), (c - 3) * s, .2, (r - 3) * s); util.add(m); return m; });
  [[0, 1], [1, 2], [2, 3], [1, 5], [4, 5], [5, 6], [3, 6], [4, 8], [7, 8], [8, 9], [5, 9], [6, 10], [9, 10], [0, 4]].forEach(([a, b]) => { const A = nodes[a].position, B = nodes[b].position, m = new T.Mesh(G.c(.016, .016, A.distanceTo(B), 8), new T.MeshBasicMaterial({ color: 0x4bb7e6 })); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); util.add(m); });
  // DigTix: a small digger and what lies below
  const Yl = mat(0xf6b52e, { roughness: .5 }), Dk = mat(0x2a2420), cable = mesh(G.c(.055, .055, 3.5, 12), mat(0xe2552b), 0, -.02, 0); cable.rotation.z = Math.PI / 2; dig.add(cable);
  const digger = new T.Group(); digger.add(mesh(G.b(.5, .1, .14), Dk, 0, .05, .15), mesh(G.b(.5, .1, .14), Dk, 0, .05, -.15)); const top = new T.Group(); top.position.y = .12; top.add(mesh(G.b(.42, .16, .34), Yl, -.03, .08), mesh(G.b(.18, .2, .18), mat(0xbfe6f5), .02, .25, .08)); const arm = new T.Group(); arm.position.set(.16, .14, -.05); const a1 = mesh(G.b(.42, .06, .06), Yl, .2, 0), fore = new T.Group(); fore.position.set(.4, 0, 0); fore.add(mesh(G.b(.3, .05, .05), Yl, .14, 0), mesh(G.b(.13, .12, .16), Dk, .3, -.02)); arm.add(a1, fore); top.add(arm); digger.add(top); digger.position.set(-.5, .08, .95); digger.scale.setScalar(1.45); dig.add(digger);
  [[-1.4, -1], [1.3, .9], [.9, 1.4], [-1.4, 1.3]].forEach(([x, z]) => { dig.add(mesh(G.k(.09, .26, 16), mat(0xf26a2e), x, .21, z), mesh(G.b(.22, .03, .22), mat(0xf26a2e), x, .1, z)); });
  // Training: a path of steps
  const ball = mesh(G.s(.15), mat(0x3f9fd8, { roughness: .35 })), flag = new T.Group(); flag.add(mesh(G.c(.014, .014, .62, 8), mat(0xffffff), 0, .31), mesh(G.b(.26, .17, .015), mat(0x3f8f56), .14, .52)); train.add(ball, flag);
  let step = 0, left = 3; const walk = { p: 0, hop: 0 };
  const rise = u => u.on < 0 ? 0 : .06 + u.on * .055;
  const pulse = u0 => tiles.forEach(m => { const u = m.userData, d = Math.hypot(u.c - u0.c, u.r - u0.r); setTimeout(() => { u.lift = 1; to(u, { lift: 0 }, 650, 'out'); }, d * 85); });
  g.userData.hit = m => {
    while (m && !m.userData.cols) m = m.parent; if (!m) return; const u = m.userData, k = mode[1];
    if (k === 1) { pulse(u); return win('util', 1, 'Every module got the message.'); }
    if (k === 2) { if (u.dug) return to(u, { dug: 0 }, 500); to(u, { dug: 1 }, 600, 'bounce'); return u.r === 3 ? tell(1, 'That is the cable. Good thing you had a ticket.') : win('dig', 1, 'Nice, clear ground. Keep going.'); }
    if (k === 3) { if (step < path.length - 1) { step++; to(walk, { p: step }, 420); walk.hop = 1; to(walk, { hop: 0 }, 420); } return step === path.length - 1 ? win('train', 1, 'Course complete, without a wall of text.') : tell(1, `${path.length - 1 - step} steps to the flag.`); }
    if (u.bad) { u.bad = false; to(u, { fix: 1 }, 800, 'bounce'); left--; left ? tell(1, `${left} to go.`) : win('land', 1, 'Everything in its place.'); if (!left) drop($('[data-solve="1"]')); } else { u.lift = 1; to(u, { lift: 0 }, 700, 'bounce'); }
  };
  g.userData.solve = () => tiles.filter(m => m.userData.bad).forEach((m, i) => setTimeout(() => g.userData.hit(m), i * 260));
  g.userData.tilt = .32; const col = new T.Color(), v3 = new T.Vector3();
  tick[1] = (t, q) => {
    fade(W4, mode[1], 4); const mess = 1 - ss(-.05, .3, q), [L, U, D, R3] = W4; spin.forEach((h, i) => h.rotation.z = t * (1.4 + i * .3));
    tiles.forEach((m, i) => { const u = m.userData, b = (1 - u.fix) * L; u.w = lerp(u.w, m === over ? .13 : 0, .18);
      m.position.set(u.x + u.h * mess * 1.3, u.h * mess * 1.5 + b * (.34 + Math.sin(t * 3 + i) * .05) + u.lift * (U > .5 ? .22 : .5) + u.w - u.dug * D * .42 + rise(u) * R3 + Math.sin(t * 1.4 + u.x * 2 + u.z) * .015, u.z + u.h * mess); m.rotation.set(u.h * mess * 3, u.h * mess * 2 + b * .45, u.h * mess * 2.4);
      col.setRGB(0, 0, 0); W4.forEach((w, k) => { const c = k || u.fix > .99 ? u.cols[k] : col.clone().copy(u.red).lerp(u.cols[0], u.fix); col.r += c.r * w; col.g += c.g * w; col.b += c.b * w; }); m.material.color.copy(col); u.deco.scale.setScalar(Math.max(.001, L)); u.deco.visible = L > .02; });
    [util, dig, train].forEach((o, k) => { const w = W4[k + 1] * (1 - mess); o.visible = w > .02; o.scale.set(1, Math.max(.001, w), 1); });
    nodes.forEach((n, i) => n.scale.setScalar(1 + Math.sin(t * 3 + i * 1.7) * .22)); top.rotation.y = Math.sin(t * .7) * .7; arm.rotation.z = .55 + Math.sin(t * 1.3) * .18; fore.rotation.z = -1.45 + Math.sin(t * 1.3 + .8) * .3;
    const p = walk.p, a = tiles[path[Math.floor(p)]].userData, b = tiles[path[Math.min(path.length - 1, Math.floor(p) + 1)]].userData, f = p % 1; ball.position.set(lerp(a.x, b.x, f), lerp(rise(a), rise(b), f) + .24 + Math.sin(walk.hop * Math.PI) * .3, lerp(a.z, b.z, f)); const e = tiles[path[path.length - 1]].userData; flag.position.set(e.x, rise(e) + .08, e.z);
  };
}

{ // 2: Advarra, review and site selection
  const g = mk(2), n = 11, odd = 6, pages = [], docs = new T.Group(), map = new T.Group(), W2 = [1, 0]; g.add(docs, map);
  const page = (v, diff) => paint(360, 480, x => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 360, 480); x.fillStyle = '#1b1511'; x.font = '800 36px FD,Arial'; x.fillText('Protocol', 34, 68); x.font = '600 20px FS,Arial'; x.fillStyle = '#8a7c6c'; x.fillText('Version ' + v, 34, 100); [280, 250, 292, 170, 0, 286, 262, 290, 120, 0, 270, 292, 210].forEach((w, i) => { if (!w) return; const on = diff && i > 4 && i < 9; if (on) { x.fillStyle = '#ffd9c9'; x.fillRect(26, 128 + i * 25, 308, 25); } x.fillStyle = on ? '#e2552b' : '#d9cfc1'; x.fillRect(34, 135 + i * 25, w, 10); }); });
  const geo = G.b(1.02, 1.36, .025), edge = mat(0xe9dfd0);
  for (let i = 0; i < n; i++) { const m = cast2(face1(geo, flat(page(i + 1, i === odd)), edge)); m.userData = { i, out: 0, no: 0, w: 0 }; docs.add(m); pages.push(m); hot[2].push(m); }
  // Site ID: nine centers, three questions
  map.add(mesh(G.c(1.95, 1.95, .14, 72), mat(0xf6e3a6), 0, -.07), mesh(G.c(1.6, 1.6, .16, 64), mat(0xfbf0c9), 0, -.07));
  const FIT = [0b111, 0b011, 0b101, 0b001, 0b010, 0b100, 0b110, 0b011, 0b001], sites = FIT.map((bits, i) => { const s = new T.Group(), a = i * 2.4, r = i ? .55 + (i % 3) * .42 : 0; s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); const h = .42 + (i * 7 % 4) * .13, M1 = mat(0xffffff), M2 = mat(0x2e8f86), M3 = mat(0xe2552b); s.add(mesh(G.b(.36, h, .3), M1, 0, h / 2), mesh(G.b(.4, .05, .34), M2, 0, h + .02), mesh(G.b(.12, .035, .02), M3, 0, h * .72, .16), mesh(G.b(.035, .12, .02), M3, 0, h * .72, .16)); if (i % 2) s.add(mesh(G.b(.24, h * .6, .24), M1, .26, h * .3, .02)); const hit = new T.Mesh(G.b(.5, h + .2, .5), new T.MeshBasicMaterial({ visible: false })); hit.position.y = h / 2; s.add(hit); hot[2].push(hit); s.userData = { bits, up: 1, h, mats: [M1, M2, M3], base: [M1.color.clone(), M2.color.clone(), M3.color.clone()] }; map.add(s); return s; });
  const pin = new T.Group(); pin.add(mesh(G.s(.17), mat(0xe2552b), 0, .42), mesh(G.k(.09, .34, 18), mat(0xe2552b), 0, .17)); pin.children[1].rotation.x = Math.PI; pin.scale.setScalar(.001); map.add(pin);
  let ask = 0; const asks = $$('#asks button');
  asks.forEach((b, k) => b.onclick = () => { ask ^= 1 << k; b.setAttribute('aria-pressed', !!(ask & 1 << k)); let m = 0, one; sites.forEach(s => { const ok = (s.userData.bits & ask) === ask; if (ok) { m++; one = s; } to(s.userData, { up: ok ? 1 : 0 }, 600, 'out', Math.random() * 180); }); if (m === 1) { pin.position.set(one.position.x, one.userData.h + .08, one.position.z); to(pin.scale, { x: 1, y: 1, z: 1 }, 600, 'back', 350); setTimeout(() => win('site', 2, 'One center fits. That is where the study goes.'), calm ? 0 : 500); } else { to(pin.scale, { x: .001, y: .001, z: .001 }, 200); tell(2, m === 9 ? COPY[2][1][1] : `${m} centers match. Ask one more.`); } });
  g.userData.hit = m => { const u = m.userData; if (mode[2] === 1) { const b = asks.find(x => x.getAttribute('aria-pressed') === 'false'); return b && b.click(); } if (u.i === undefined) return; if (u.i === odd) { to(u, { out: 1 }, 900, 'back'); drop($('[data-solve="2"]')); win('doc', 2, 'Found it: version 7 has a new paragraph. Now try Site ID.'); } else { u.no = 1; to(u, { no: 0 }, 600); if (!done.has('doc')) tell(2, `Version ${u.i + 1} is unchanged. Keep looking.`); } };
  g.userData.solve = () => g.userData.hit(pages[odd]); g.userData.free = true; const grey = new T.Color(0xd8cdb0);
  tick[2] = (t, q) => {
    fade(W2, mode[2], 2); docs.visible = W2[0] > .02; map.visible = W2[1] > .02; docs.scale.setScalar(Math.max(.001, W2[0])); map.scale.setScalar(Math.max(.001, W2[1])); map.rotation.set(.2, q * 1.1 + Math.sin(t * .3) * .15, 0); map.position.y = .5;
    const f = ss(0, .35, q), sp = q * 5.4 + t * .08; pages.forEach((m, i) => { const u = m.userData, a = i / n * Math.PI * 2 * f + sp * f + (1 - f) * .3; u.w = lerp(u.w, m === over ? 1 : 0, .16); const r = 1.95 * f + u.w * .28; m.position.set(lerp(Math.sin(a) * r, 0, u.out), lerp(.75 + Math.sin(a + t * .6) * .07 + u.w * .1, .95, u.out), lerp(Math.cos(a) * r - (1 - f) * i * .05, 2.25, u.out)); m.rotation.set(0, lerp(((a + Math.PI) % (Math.PI * 2)) - Math.PI, 0, u.out), Math.sin(u.no * 18) * .12 * u.no); m.scale.setScalar(1 + u.out * .25); });
    sites.forEach(s => { const u = s.userData; s.scale.y = lerp(.16, 1, u.up); u.mats.forEach((m, k) => m.color.copy(grey).lerp(u.base[k], u.up)); }); pin.children.forEach(c => c.position.x = 0); pin.rotation.y = t; if (pin.scale.x > .9) pin.position.y += Math.cos(t * 3) * .0016;
  };
}

{ // 8: Silvr, an outfit to capture and a rack to hang it on
  const g = mk(8), Sk = mat(0xc98d6b), Coat = mat(0xf2ead9, { roughness: .85 }), Seam = mat(0xd9cdb5), Gold = mat(0xc79a4b, { roughness: .35 }), Jean = mat(0x2f4a7c), Bg = mat(0xb9652f, { roughness: .45 }), Boot = mat(0x8a4a24, { roughness: .4 }), Hat = mat(0xe2552b), St = mat(0xaeb4bf, { roughness: .28, metalness: .35 }), stand = new T.Group(); g.add(stand);
  stand.add(mesh(G.c(1.95, 1.95, .1, 72), mat(0xe4e7ec), 0, -.05), mesh(G.c(1.62, 1.62, .12, 72), mat(0xf6f7f9), 0, -.045));
  // each piece is built hanging from its own top, so it can sit on the person or on a hanger
  const coat = () => { const o = new T.Group(); o.add(mesh(G.c(.2, .33, .74, 28), Coat, 0, -.37), mesh(G.t(.13, .045, 24), Coat, 0, .0)); o.children[1].rotation.x = Math.PI / 2; for (const x of [-1, 1]) { const a = mesh(G.c(.075, .09, .62, 16), Coat, x * .29, -.33); a.rotation.z = x * .24; o.add(a); } for (let k = 0; k < 4; k++) { const q = mesh(G.t(.232 + k * .03, .008, 40), Seam, 0, -.15 - k * .16); q.rotation.x = Math.PI / 2; o.add(q, mesh(G.s(.02, 10), Gold, 0, -.12 - k * .16, .225 + k * .031)); } return o; };
  const jeans = () => { const o = new T.Group(); o.add(mesh(G.c(.21, .22, .16, 24), Jean, 0, -.08)); for (const x of [-.11, .11]) o.add(mesh(G.c(.105, .085, .66, 18), Jean, x, -.44)); return o; };
  const bag = () => { const o = new T.Group(), s = mesh(G.t(.17, .014, 40, Math.PI), Bg, 0, -.17); s.scale.y = 1.5; o.add(s, mesh(G.b(.3, .22, .1), Bg, 0, -.28), mesh(G.b(.3, .1, .115), Boot, 0, -.21), mesh(G.s(.022, 10), Gold, 0, -.25, .062)); return o; };
  const boots = () => { const o = new T.Group(); for (const x of [-.11, .11]) o.add(mesh(G.c(.085, .09, .24, 18), Boot, x, -.12), mesh(G.b(.15, .09, .26), Boot, x, -.22, .05)); return o; };
  const who = new T.Group(); who.position.set(-.82, 0, .3); g.add(who);
  const face = mesh(G.s(.185), Sk, 0, 2.06), hair = mesh(new T.SphereGeometry(.2, 32, 20, 0, 6.2832, 0, 1.75), mat(0x5b3320), 0, 2.075, -.02), bun = mesh(G.s(.095), mat(0x5b3320), 0, 2.1, -.21), beret = mesh(G.s(.2), Hat, .04, 2.23); hair.rotation.x = -.42; beret.scale.set(1.12, .38, 1.12); beret.rotation.z = -.2;
  who.add(face, hair, bun, beret, mesh(G.s(.02, 10), Hat, .06, 2.32), mesh(G.c(.07, .08, .14, 16), Sk, 0, 1.87)); for (const x of [-.07, .07]) who.add(mesh(G.s(.02, 10), mat(0x1b1511), x, 2.07, .175)); for (const x of [-1, 1]) who.add(mesh(G.s(.07, 16), Sk, x * .38, 1.12));
  const at = [['Coat', coat, [0, 1.8, 0], .95], ['Bag', bag, [.42, 1.42, .16], 1], ['Jeans', jeans, [0, 1.1, 0], .95], ['Boots', boots, [0, .3, 0], 1]], RX = [.42, .92, 1.36, 1.74];
  const rack = new T.Group(); rack.position.set(0, 0, -.12); g.add(rack); const bar = mesh(G.c(.026, .026, 1.72, 16), St, 1.08, 1.78); bar.rotation.z = Math.PI / 2; rack.add(bar); for (const x of [.22, 1.94]) { rack.add(mesh(G.c(.026, .026, 1.72, 16), St, x, .92), mesh(G.b(.06, .05, .7), St, x, .08)); for (const z of [-.3, .3]) rack.add(mesh(G.s(.045, 14), mat(0x2b2d33), x, .035, z)); }
  const pieces = at.map(([name, make, pos, sc], i) => {
    const on = cast2(make()); on.position.set(...pos); on.scale.setScalar(sc); who.add(on);
    const hook = new T.Group(); hook.position.set(RX[i], 1.76, -.12); g.add(hook); const w = i ? .15 : .22, hg = new T.Group(); hg.add(mesh(G.t(.045, .01, 20, 4.4), St, 0, .0), mesh(G.c(.009, .009, .1, 8), St, 0, -.08)); for (const x of [-1, 1]) { const a = mesh(G.c(.011, .011, w * 1.05, 8), St, x * w / 2, -.155); a.rotation.z = x * 1.2; hg.add(a); } hook.add(hg);
    const off = cast2(make()); off.position.y = [-.17, -.1, -.2, -.2][i]; const tag = face1(G.b(.17, .12, .012), new T.MeshBasicMaterial({ map: paint(170, 120, x => { x.fillStyle = '#17191d'; x.fillRect(0, 0, 170, 120); x.fillStyle = '#fff'; x.font = '800 58px FD,Arial'; x.textAlign = 'center'; x.fillText(['$230', '$95', '$80', '$140'][i], 85, 80); }) }), mat(0x17191d)); tag.position.set([.2, .14, .16, .16][i], [-.98, -.62, -1.02, -.6][i], .2); hook.add(off, tag); hook.visible = false; hook.userData = { t: 0, x: RX[i] };
    const fr = new T.Group(), L = new T.MeshBasicMaterial({ color: 0x2f8cf0, transparent: true, opacity: 0, depthTest: false }), W0 = [.46, .24, .32, .3][i], H0 = [.5, .3, .5, .24][i]; for (const x of [-1, 1]) for (const y of [-1, 1]) { const a = new T.Mesh(G.b(.13, .028, .01), L), b = new T.Mesh(G.b(.028, .13, .01), L); a.position.set(x * (W0 - .05), y * H0, 0); b.position.set(x * W0, y * (H0 - .05), 0); a.renderOrder = b.renderOrder = 9; fr.add(a, b); } fr.position.set(pos[0], pos[1] - [.34, .2, .42, .12][i], .5); who.add(fr);
    const pk = new T.Mesh(G.b([.86, .4, .56, .56][i], [.86, .5, .72, .36][i], .6), new T.MeshBasicMaterial({ visible: false })); pk.position.set(pos[0], pos[1] - [.36, .24, .44, .14][i], i === 1 ? .22 : 0); pk.userData.k = i; who.add(pk); hot[8].push(pk);
    return { name, on, hook, fr, L, u: { got: false, pop: 0 } }; });
  let n = 0;
  g.userData.hit = m => { const p = pieces[m.userData.k]; if (!p) return; p.fr.scale.setScalar(1.7); p.L.opacity = 1; to(p.fr.scale, { x: 1, y: 1, z: 1 }, 380); to(p.L, { opacity: 0 }, 300, 'out', 620); p.u.pop = 1; to(p.u, { pop: 0 }, 420); if (p.u.got) return; p.u.got = true; n++; const h = p.hook; h.visible = true; to(h.userData, { t: 1 }, 950, 'out', 430, () => n === 4 && done.has('silvr')); setTimeout(() => n < 4 ? tell(8, `${p.name}: found. ${4 - n} to go.`) : (drop($('[data-solve="8"]')), win('silvr', 8, 'Whole look found, and nobody had to follow a stranger.')), calm ? 0 : 900); };
  g.userData.solve = () => pieces.forEach((p, i) => !p.u.got && setTimeout(() => g.userData.hit({ userData: { k: i } }), i * 420)); g.userData.free = true;
  tick[8] = (t, q) => { g.children.forEach(c => { if (c !== stand) return; }); who.rotation.y = -.05 + Math.sin(t * .6) * .16; who.position.y = Math.abs(Math.sin(t * 1.5)) * .018; g.rotation.y += (q - .5) * .5; pieces.forEach((p, i) => { p.on.scale.setScalar(at[i][3] * (1 + Math.sin(p.u.pop * Math.PI) * .1 + (over && over.userData.k === i ? .04 : 0))); const h = p.hook, v = h.userData.t; h.position.set(lerp(who.position.x + at[i][2][0], RX[i], v), lerp(at[i][2][1], 1.76, v) + Math.sin(v * Math.PI) * .45, lerp(.5, -.12, v) + Math.sin(v * Math.PI) * .5); h.scale.setScalar(lerp(.72, 1.02, v)); h.rotation.set(0, lerp(0, .9, v) + Math.sin(t * .9 + i) * .05, Math.sin(v * Math.PI) * .3); }); };
}

{ // 4: Fyniq, a home that lights up
  const g = mk(4), W0 = 2.3, H0 = 1.7, D0 = .95, wallM = mat(0xf3e8ff), rooms = [], yard = new T.Group(), home = new T.Group(); g.add(yard); yard.add(home); home.position.x = -.55; yard.add(mesh(G.b(4.5, .1, 2.1), mat(0x5fb98a), 0, -.08, .22), mesh(G.b(1.5, .02, 1.5), mat(0xd9cfe6), 1.35, -.025, .4));
  home.add(mesh(G.b(W0 + .1, .06, D0), wallM, 0, 0), mesh(G.b(W0, .05, D0), wallM, 0, H0 / 2), mesh(G.b(W0, .05, D0), wallM, 0, H0), mesh(G.b(.05, H0, D0), wallM, -W0 / 2, H0 / 2), mesh(G.b(.05, H0, D0), wallM, W0 / 2, H0 / 2), mesh(G.b(.05, H0, D0 * .96), wallM, 0, H0 / 2));
  const sh = new T.Shape(); sh.moveTo(-W0 / 2 - .16, 0); sh.lineTo(W0 / 2 + .16, 0); sh.lineTo(0, .72); sh.closePath(); const roof = mesh(new T.ExtrudeGeometry(sh, { depth: D0 + .12, bevelEnabled: false }), mat(0xb14be0), 0, H0 + .02, -D0 / 2 - .06); home.add(roof, mesh(G.b(.2, .46, .2), mat(0x8c35b8), .62, H0 + .48));
  const LIST = [['Groceries', 0xffc873], ['Movie night', 0xff9f8a], ['Pets', 0x8fe3c0], ['Home', 0xffe08a]], w = W0 / 2, h = H0 / 2;
  LIST.forEach(([name, col], i) => { const x = (i % 2 ? 1 : -1) * w / 2, y = i < 2 ? h : 0, r = new T.Group(); r.position.set(x, y + .03, 0); home.add(r); const back = mesh(G.b(w - .05, h - .05, .04), mat(0x5b3a86, { emissive: col, emissiveIntensity: 0 }), 0, h / 2, -D0 / 2 + .02); r.add(back); const pk = new T.Mesh(G.b(w, h, D0), new T.MeshBasicMaterial({ visible: false })); pk.position.y = h / 2; r.add(pk); pk.userData.room = i; hot[4].push(pk); r.userData = { lit: 0, back, col: new T.Color(col), name }; rooms.push(r); });
  const [gro, mov, pet, hom] = rooms, add = (r, ...m) => m.forEach(x => r.add(x));
  add(gro, mesh(G.b(.3, .34, .2), mat(0xd9a566), -.18, .19, .05), mesh(G.k(.05, .22, 12), mat(0xf26a2e), -.25, .42, .05), mesh(G.s(.07), mat(0xe2552b), -.1, .4, .07), mesh(G.b(.22, .5, .24), mat(0xffffff), .32, .27, -.2));
  add(mov, mesh(G.b(.5, .3, .04), mat(0x1b1130), -.12, .36, -.3), mesh(G.b(.1, .1, .06), mat(0x1b1130), -.12, .14, -.3), mesh(G.c(.12, .08, .22, 20), mat(0xe2552b), .28, .13, .12), ...[0, 1, 2, 3, 4].map(k => mesh(G.s(.055, 12), mat(0xfff4d0), .28 + Math.cos(k * 1.3) * .06, .27, .12 + Math.sin(k * 1.3) * .06)));
  add(pet, mesh(G.c(.13, .16, .1, 24), mat(0x4aa3d8), .26, .06, .16), mesh(G.s(.15), mat(0xffffff), -.14, .15, 0), mesh(G.s(.11), mat(0xffffff), -.14, .35, .06), mesh(G.k(.045, .1, 4), mat(0xf0a050), -.2, .46, .06), mesh(G.k(.045, .1, 4), mat(0xf0a050), -.08, .46, .06));
  add(hom, mesh(G.b(.6, .16, .28), mat(0x3f9f8c), -.08, .12, -.08), mesh(G.b(.6, .26, .09), mat(0x3f9f8c), -.08, .26, -.2), mesh(G.c(.07, .055, .13, 16), mat(0xd9824a), .4, .08, .08), mesh(G.s(.13, 14), mat(0x4fae6a), .4, .26, .08));
  const glyph = paint(256, 256, x => { x.fillStyle = '#f8bd3a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#d99312'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 100, 0, 7); x.stroke(); x.translate(128, 128); x.rotate(Math.PI / 2); x.fillStyle = '#c67f06'; x.font = '800 130px FD,Arial'; x.textAlign = 'center'; x.fillText('F', 0, 46); }), cf = flat(glyph, { roughness: .35 }), ce = mat(0xe9a51f, { roughness: .35 });
  const who = [[-1.98, .6, 0x7ee0b5], [.72, .98, 0xff8f73]].map(([x, z, c]) => { const p = new T.Group(); p.add(mesh(G.c(.1, .24, .5, 28), mat(c, { roughness: .4 }), 0, .25), mesh(G.s(.17), mat(c, { roughness: .4 }), 0, .62)); p.position.set(x, -.03, z); yard.add(p); return p; });
  const car = mkCar(0xe2552b), carP = new T.Mesh(G.b(1.4, .75, .8), new T.MeshBasicMaterial({ visible: false })); car.position.set(1.42, -.01, .45); car.rotation.y = -.55; carP.position.y = .3; carP.userData.room = 4; car.add(carP); hot[4].push(carP); yard.add(car); Object.assign(car.userData, { lit: 0, name: 'Car' }); rooms.push(car);
  let turn = 0, c4 = 0;
  const log = i => { const r = rooms[i], u = r.userData, isCar = r === car; if (isCar) { u.hop = 1; to(u, { hop: 0 }, 500); } if (u.on) { u.lit = 1.35; to(u, { lit: 1 }, 500); return; } u.on = true; c4++; const p = who[turn++ % 2], m = mesh(G.c(.15, .15, .05, 32), [ce, cf, cf]), s = p.position.clone(), e = isCar ? new T.Vector3(1.02, .1, .98) : new T.Vector3(r.position.x + (i % 2 ? -.2 : .12) - .55, r.position.y + .12, .42), o2 = { t: 0 }; yard.add(m); p.userData.hop = 1; to(p.userData, { hop: 0 }, 500);
    const f = () => { m.position.lerpVectors(s, e, o2.t); m.position.y += .7 * (1 - o2.t) + Math.sin(o2.t * Math.PI) * .7; m.rotation.set(Math.PI / 2, o2.t * 9 * (1 - o2.t), 0); if (o2.t < 1) requestAnimationFrame(f); }; to(o2, { t: 1 }, 850, 'out', 0, () => { to(u, { lit: 1 }, 500, 'back'); c4 === 5 ? win('fyniq', 4, 'Even the car. All shared, nobody scolded.') : tell(4, isCar ? `Gas and the car payment, logged together. ${5 - c4} to go.` : `${u.name}, logged together. ${5 - c4} to go.`); }); f(); if (c4 === 5) drop($('#coin')); };
  $('#coin').onclick = () => { const i = rooms.findIndex(r => !r.userData.on); if (i >= 0) log(i); }; g.userData.hit = m => log(m.userData.room);
  tick[4] = (t, q) => { yard.rotation.y = -.1 + (q - .5) * .4; rooms.forEach(r => { const u = r.userData, hv = over && over.parent === r ? .18 : 0; if (r === car) { u.lamp.emissiveIntensity = lerp(u.lamp.emissiveIntensity, .1 + u.lit * 1.6 + hv * 3, .2); car.position.y = -.01 + Math.sin((u.hop || 0) * Math.PI) * .14; return; } u.back.material.emissiveIntensity = lerp(u.back.material.emissiveIntensity, u.lit * .85 + hv, .2); }); who.forEach((p, i) => { p.position.y = -.03 + Math.sin((p.userData.hop || 0) * Math.PI) * .3; }); };
}

{ // 5: Orbit, a sun with calendars around it
  const g = mk(5), Y = 1.02, sky = ok => paint(1024, 512, x => { const l = x.createLinearGradient(0, 0, 0, 512); (ok ? ['#a5fbf4', '#4f8cf5', '#c3b2ff'] : ['#ffe6a0', '#ff9a5c', '#e2552b']).forEach((c, i) => l.addColorStop([.12, .52, .92][i], c)); x.fillStyle = l; x.fillRect(0, 0, 1024, 512); x.globalAlpha = .2; x.fillStyle = '#fff'; for (let k = 0; k < 7; k++) { x.beginPath(); for (let i = 0; i <= 1024; i += 16) x.lineTo(i, 60 + k * 62 + Math.sin(i / 1024 * Math.PI * 4 + k * 1.3) * 16); for (let i = 1024; i >= 0; i -= 16) x.lineTo(i, 76 + k * 62 + Math.sin(i / 1024 * Math.PI * 4 + k * 1.3 + .5) * 20); x.fill(); } });
  const skin = m => new T.MeshStandardMaterial({ map: m, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .5, roughness: .5, transparent: true }), warm = new T.Mesh(G.s(.74, 64), skin(sky(false))), cool = new T.Mesh(G.s(.735, 64), skin(sky(true))), sun = new T.Group(); sun.position.y = Y; sun.rotation.z = -.16; sun.add(cool, warm); g.add(sun); hot[5].push(warm);
  const halo = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, opacity: .75, blending: T.AdditiveBlending, color: 0xff9a5c, map: paint(256, 256, x => { const l = x.createRadialGradient(128, 128, 30, 128, 128, 128); for (let k = 0; k <= 12; k++) l.addColorStop(k / 12, `rgba(255,255,255,${(.6 * (1 - k / 12) ** 3).toFixed(4)})`); x.fillStyle = l; x.fillRect(0, 0, 256, 256); }) })); halo.position.set(0, Y, -.8); halo.scale.setScalar(3.3); g.add(halo); const st5 = { calm: 0, buzz: 0, a: 0, t: 0 }, hA = new T.Color(0xff9a5c), hB = new T.Color(0x5f9bff);
  const tilt = new T.Group(); tilt.position.y = Y; tilt.rotation.set(.3, 0, -.16); g.add(tilt); const RR = [1.3, 1.86], rings = RR.map(r => { const m = new T.Mesh(G.t(r, .008, 160), new T.MeshBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: .6 })); m.rotation.x = Math.PI / 2; tilt.add(m); return m; });
  const card = (day, name, c) => face1(G.b(.52, .56, .1), new T.MeshBasicMaterial({ map: paint(260, 280, x => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 260, 280); x.fillStyle = c; x.fillRect(0, 0, 260, 76); x.fillStyle = '#fff'; x.font = '600 38px FS,Arial'; x.textAlign = 'center'; x.fillText(name, 130, 52); x.fillStyle = '#1b1511'; x.font = '800 76px FD,Arial'; x.fillText(day, 130, 196); x.fillStyle = '#d9d2c6'; for (let k = 0; k < 5; k++) x.fillRect(48 + k * 36, 228, 20, 20); }) }), mat(0xf1eadf));
  const RED = '#e2552b', cs = [['10:00', 'Work', RED, 0, .55], ['10:00', 'Vet', RED, 0, .98], ['18:00', 'Gym', '#2f9fc4', 1, 3.4], ['20:00', 'Dinner', '#7a5fe0', 1, 5.2]].map(([d, n, c, r, a], i) => { const m = card(d, n, c); m.userData = { r: RR[r], a, i }; tilt.add(m); hot[5].push(m); return m; });
  let fixed = false; g.userData.hit = m => { if (fixed || (m !== warm && m.userData.i > 1)) return; fixed = true; const v = cs[1]; to(v.userData, { r: RR[1], a: v.userData.a + 1.25 }, 1300); setTimeout(() => { v.material[4].map = card('11:30', 'Vet', '#2e9b74').material[4].map; cs[0].material[4].map = card('10:00', 'Work', '#7a5fe0').material[4].map; to(st5, { calm: 1 }, 1100); st5.buzz = 1; to(st5, { buzz: 0 }, 700); win('orbit', 5, 'Conflict solved. The vet moves to 11:30.'); drop($('[data-solve="5"]')); }, calm ? 0 : 750); };
  g.userData.solve = () => g.userData.hit(cs[1]); g.userData.free = true;
  tick[5] = (t, q) => { sun.rotation.y = t * .22 + q; if (fixed) st5.a += Math.min(.05, t - st5.t) * .16; st5.t = t; warm.material.opacity = 1 - st5.calm; warm.visible = st5.calm < .99; sun.scale.setScalar(1 + Math.sin(t * 1.6) * .015 + Math.sin(st5.buzz * Math.PI) * .14); halo.material.color.copy(hA).lerp(hB, st5.calm); halo.scale.setScalar(3.3 + Math.sin(t * 1.6) * .12); cs.forEach((m, i) => { const u = m.userData, bump = !fixed && i < 2 ? Math.sin(t * 7) * .045 * (i ? -1 : 1) : 0, a = u.a + st5.a + Math.sin(t * .35) * .2 + q * .9 + bump; m.position.set(Math.cos(a) * u.r, 0, Math.sin(a) * u.r); m.rotation.set(-.26, 0, .16 + (!fixed && i < 2 ? Math.sin(t * 9 + i) * .05 : 0)); m.scale.setScalar(lerp(m.scale.x, m === over ? 1.2 : 1, .2)); }); rings[0].material.color.set(fixed ? 0x9fb4ff : 0xff8a66); };
}

{ // 6: off-screen, the things that make the person
  const g = mk(6), it = [], put = (t, p, img, ...m) => { const o = new T.Group(), inn = new T.Group(); m.flat().forEach(x => inn.add(x)); o.add(inn); const hit = new T.Mesh(G.s(.62, 12), new T.MeshBasicMaterial({ visible: false })); o.add(hit); cast2(inn); o.userData = { t, p, img, inn, sel: 0, w: 0 }; hit.userData.o = o; hot[6].push(hit); g.add(o); it.push(o); };
  const rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  put('Fighting with Enzo over his breakfast', "Monday was steak. Tuesday, salmon. Today he expects pork. Enzo doesn't do repeats.", '/unpack/enzo-face.jpg', new T.Mesh(G.c(.36, .47, .28, 48), [flat(paint(1024, 128, x => { x.fillStyle = '#e2552b'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff4e2'; x.font = '800 78px FD,Arial'; x.textAlign = 'center'; for (const X of [128, 384, 640, 896]) x.fillText('Enzo', X, 92); })), mat(0xe2552b), mat(0xe2552b)]), mesh(G.c(.31, .31, .02), mat(0x5b3413), 0, .14), Array.from({ length: 16 }, () => mesh(G.s(.065, 10), mat(rnd() < .5 ? 0x9a5b2a : 0xb8743a), (rnd() - .5) * .42, .16 + rnd() * .07, (rnd() - .5) * .42)));
  { const tray = mesh(G.c(.46, .33, .3, 4), mat(0xffffff)); tray.rotation.y = Math.PI / 4; const band = mesh(G.c(.445, .39, .12, 4), mat(0xe2552b), 0, .02); band.rotation.y = Math.PI / 4; band.scale.setScalar(1.02); const fr = Array.from({ length: 20 }, () => { const m = mesh(G.b(.065, .44, .065), mat(rnd() < .5 ? 0xf6c23c : 0xf0b02a), (rnd() - .5) * .42, .24 + rnd() * .08, (rnd() - .5) * .36); m.rotation.set((rnd() - .5) * 1.1, rnd() * 3, (rnd() - .5) * 1.1); return m; }), sa = Array.from({ length: 7 }, () => { const m = mesh(G.c(.09, .09, .05, 18), mat(0xc4472f), (rnd() - .5) * .44, .38 + rnd() * .06, (rnd() - .5) * .36); m.rotation.set(rnd() * 1.4, 0, rnd() * 1.4); return m; }); put('Team salchipapa costeña and french fries', 'Fries, sausage, zero regrets. Happy to recommend a place.', null, tray, band, fr, sa); }
  { const bk = (c, y, r, w) => { const b = new T.Group(); b.add(mesh(G.b(w, .17, .62), mat(c)), mesh(G.b(w - .04, .13, .6), mat(0xfdf6e6), .035, 0, .02)); b.position.y = y; b.rotation.y = r; return b; }; put('One more chapter… always', 'Famous last words, usually around midnight.', null, bk(0x3f9fd8, -.18, .1, .86), bk(0xf6b52e, 0, -.18, .8), bk(0x7a5fe0, .18, .22, .74)); }
  { const st = paint(512, 96, x => { x.fillStyle = '#fffaf1'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#1b1511'; for (let i = -1; i < 9; i++) { x.beginPath(); x.moveTo(i * 120, 0); x.lineTo(i * 120 + 60, 0); x.lineTo(i * 120 + 10, 96); x.lineTo(i * 120 - 50, 96); x.fill(); } }), bd2 = paint(512, 360, x => { x.fillStyle = '#231c17'; x.fillRect(0, 0, 512, 360); x.fillStyle = '#fffaf1'; x.font = '600 34px FS,Arial'; x.fillText('Scene', 36, 70); x.fillText('Take', 280, 70); x.font = '800 92px FD,Arial'; x.fillText('8', 36, 170); x.fillText('12', 280, 170); x.font = '600 34px FS,Arial'; x.fillText('Critic: Paula', 36, 300); x.fillRect(36, 208, 440, 3); }), D = mat(0x231c17), arm = new T.Group(); arm.position.set(-.45, .3, 0); const top = face1(G.b(.9, .15, .07), flat(st), D); top.position.set(.45, .08, 0); arm.add(top); arm.rotation.z = .32; const b = face1(G.b(.9, .62, .07), flat(bd2), D); b.position.y = -.05; put('Certified couch film critic', 'Two stars for the ending. Five for the snacks.', null, b, arm); }
  { const Wt = mat(0xffffff), Or = mat(0xeaa15a), head = mesh(G.s(.27), Wt, 0, .32, .12), tail = new T.Group(), tc = new T.CatmullRomCurve3([[.1, -.36, -.2], [.42, -.4, -.2], [.6, -.18, -.16], [.52, .1, -.14], [.5, .32, -.14], [.64, .46, -.14]].map(p => new T.Vector3(...p))); tail.add(mesh(new T.TubeGeometry(tc, 50, .058, 14), Or), mesh(G.s(.058, 16), Or, .64, .46, -.14)); const bodyC = mesh(G.s(.36), Wt, 0, -.12); bodyC.scale.set(.95, 1.12, .9); const patch = mesh(new T.SphereGeometry(.2735, 40, 20, 0, 6.2832, 0, .62), Or, 0, .32, .12); patch.rotation.set(.42, 0, -.62); const ear = x => { const e = mesh(G.k(.1, .2, 4), x > 0 ? Or : Wt, x, .58, .1); e.rotation.z = -x * 1.2; return e; }; const eye = x => mesh(G.s(.035, 12), mat(0x1b1511), x, .34, .37); put('Proud servant of cats', 'Spock runs the house. I just work here.', '/unpack/spock-face.jpg', bodyC, head, patch, ear(-.15), ear(.15), eye(-.1), eye(.1), mesh(G.s(.03, 10), mat(0xf08a8a), 0, .27, .39), tail, mesh(G.s(.1), Wt, -.13, -.46, .24), mesh(G.s(.1), Wt, .13, -.46, .24)); }
  { const gl = new T.Mesh(G.c(.3, .3, .03, 48), new T.MeshPhysicalMaterial({ color: 0xcfeefa, transparent: true, opacity: .45, roughness: .05 })); gl.rotation.x = Math.PI / 2; gl.position.set(-.1, .14, 0); const ri = mesh(G.t(.31, .05), mat(0xf6b52e, { roughness: .35 }), -.1, .14), hd = mesh(G.c(.05, .065, .5, 20), mat(0x5b3413), .3, -.27); hd.rotation.z = .78; put('Nerding out on the tiniest details', 'Yes, I noticed that button was 1px off.', null, gl, ri, hd); }
  { const cass = face1(G.b(1, .64, .12), flat(paint(800, 512, x => { x.fillStyle = '#26203a'; x.fillRect(0, 0, 800, 512); x.fillStyle = '#fff4e2'; x.beginPath(); x.roundRect(50, 40, 700, 330, 24); x.fill(); ['#e2552b', '#f6b52e', '#3f9fd8'].forEach((c, i) => { x.fillStyle = c; x.fillRect(50, 300 + i * 20, 700, 20); }); x.fillStyle = '#1b1511'; x.font = '800 70px FD,Arial'; x.fillText('80s mix, side A', 86, 128); x.fillStyle = '#26203a'; x.beginPath(); x.roundRect(190, 160, 420, 116, 58); x.fill(); x.fillStyle = '#fff'; for (const X of [260, 540]) { x.beginPath(); x.arc(X, 218, 36, 0, 7); x.fill(); } })), mat(0x26203a)); put('Raised in the 2000s, vibing in the 80s', 'Best rewound with a pencil.', null, cass); }
  { const Cu = mat(0xffffff, { roughness: .3 }), hd = mesh(G.t(.17, .045), Cu, .42, 0), art = new T.Mesh(new T.CircleGeometry(.31, 48), flat(paint(256, 256, x => { x.fillStyle = '#b9763c'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fbeacb'; x.beginPath(); x.moveTo(128, 200); x.bezierCurveTo(20, 120, 70, 40, 128, 92); x.bezierCurveTo(186, 40, 236, 120, 128, 200); x.fill(); }))); art.rotation.x = -Math.PI / 2; art.position.y = .275; put('One Latte away from brilliance', 'The coffee or the dog. Both get me out of bed.', '/unpack/latte-face.jpg', mesh(G.c(.35, .27, .54, 48), Cu), hd, art, mesh(G.c(.52, .46, .04, 48), mat(0xe9d3b4), 0, -.3)); }
  { const c = mkCar(0x1f6b4f, true); c.scale.setScalar(.86); c.position.y = -.2; const card = face1(G.b(.62, .4, .02), flat(paint(500, 322, x => { const l = x.createLinearGradient(0, 0, 500, 322); l.addColorStop(0, '#f6b52e'); l.addColorStop(1, '#e2552b'); x.fillStyle = l; x.fillRect(0, 0, 500, 322); x.fillStyle = '#fff2c9'; x.beginPath(); x.roundRect(40, 92, 74, 56, 10); x.fill(); x.fillStyle = '#fff'; x.font = '800 54px FD,Arial'; x.fillText('Garage fund', 38, 66); x.font = '600 32px FS,Arial'; x.fillText('Balance: brave', 40, 214); x.fillText('Paula M.', 40, 280); })), mat(0xc9462b)); card.position.set(-.16, .4, -.06); card.rotation.set(-.1, .1, .22); put('Classic car enthusiast', 'Dream garage: a 911 Carrera GTS and a 1961 E-Type. Current garage: this box. My credit card is working on it.', null, c, card); }
  { const Bd = mat(0x6f63d9, { roughness: .4 }), Dk = mat(0x26203a), sh = new T.Shape(); sh.moveTo(-.3, .2); sh.quadraticCurveTo(0, .26, .3, .2); sh.quadraticCurveTo(.52, .16, .56, -.14); sh.quadraticCurveTo(.56, -.34, .4, -.3); sh.quadraticCurveTo(.26, -.12, .1, -.12); sh.lineTo(-.1, -.12); sh.quadraticCurveTo(-.26, -.12, -.4, -.3); sh.quadraticCurveTo(-.56, -.34, -.56, -.14); sh.quadraticCurveTo(-.52, .16, -.3, .2); const bd = mesh(new T.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelSize: .045, bevelThickness: .05, bevelSegments: 6, curveSegments: 18 }), Bd, 0, 0, -.05), stick = (x, y) => { const o = new T.Group(), a = mesh(G.c(.095, .095, .06, 28), Dk), b = mesh(G.c(.07, .055, .06, 28), mat(0xfff4e2), 0, .05); o.add(a, b); o.rotation.x = Math.PI / 2; o.position.set(x, y, .12); return o; }, btn = (x, y, c) => mesh(G.s(.045, 16), mat(c, { roughness: .3 }), x, y, .11); put('Console gamer', 'I judge the onboarding for five minutes. Then I play for six hours.', null, bd, stick(-.33, .06), stick(.12, -.01), btn(.3, .14, 0xf6b52e), btn(.39, .06, 0xe2552b), btn(.3, -.02, 0x7ee0b5), btn(.21, .06, 0x8ff0ee), mesh(G.b(.12, .025, .02), mat(0xfff4e2), -.04, .13, .11)); }
  { const brick = (n, d, c, x, y, z, ry = 0) => { const o = new T.Group(), m = mat(c, { roughness: .35 }); o.add(mesh(G.b(n * .17 - .008, .19, d * .17 - .008), m)); for (let i = 0; i < n; i++) for (let j = 0; j < d; j++) o.add(mesh(G.c(.05, .05, .045, 18), m, (i - (n - 1) / 2) * .17, .115, (j - (d - 1) / 2) * .17)); o.position.set(x, y, z); o.rotation.y = ry; return o; }; put('LEGO addict', 'Finally, a box that comes with instructions.', null, brick(4, 2, 0xe2552b, -.09, -.3, 0), brick(2, 2, 0x3f9fd8, .42, -.3, 0), brick(4, 2, 0xf6b52e, .1, -.105, 0), brick(2, 2, 0x4fae6a, -.25, .09, 0), brick(2, 2, 0x9b85ee, .26, .09, 0), brick(3, 2, 0xfffaf1, .02, .42, .02, .5)); }
  { const Wt = mat(0xfffdf8), Ir = mat(0x2b2a30, { roughness: .4 }), pan = new T.Group(), hat = new T.Group(); pan.add(mesh(G.c(.4, .33, .13, 48), Ir), mesh(G.c(.35, .35, .01, 48), mat(0x44424c), 0, .066)); const hd = mesh(G.b(.5, .055, .1), mat(0x8a5a34), .62, .03); pan.add(hd); const wh = mesh(G.s(.19), Wt, -.08, .085, .1); wh.scale.set(1.1, .2, .9); const yk = mesh(G.s(.075), mat(0xf6b52e, { roughness: .3 }), -.06, .12, .1); pan.add(wh, yk, mesh(G.s(.06), mat(0xe2552b), .18, .1, -.05), mesh(G.s(.06), mat(0xe2552b), .1, .1, -.18)); pan.position.set(-.08, -.26, .08); hat.add(mesh(G.c(.2, .19, .24, 40), Wt)); for (const [x, y, z, q] of [[0, .24, 0, .2], [-.16, .2, .05, .15], [.16, .2, .05, .15], [0, .2, .16, .15], [0, .2, -.15, .15]]) hat.add(mesh(G.s(q), Wt, x, y, z)); hat.position.set(-.1, .2, -.14); hat.rotation.z = .14; put('Chef in everything but the job title', "Yes, chef. No, not officially. Yes, you're staying for dinner.", null, pan, hat); }
  { const pl = paint(256, 256, x => { x.fillStyle = '#b98a58'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(92,52,24,.42)'; x.fillRect(i * 64, 0, 26, 256); x.fillRect(0, i * 64, 256, 26); x.fillStyle = 'rgba(255,240,210,.5)'; x.fillRect(i * 64 + 42, 0, 5, 256); x.fillRect(0, i * 64 + 42, 256, 5); } }), Pl = flat(pl), Br = mat(0x8a5a34), s2 = new T.Shape(); s2.moveTo(-.34, -.24); s2.lineTo(-.2, -.24); s2.lineTo(-.26, -.44); s2.lineTo(.02, -.24); s2.lineTo(.34, -.24); s2.quadraticCurveTo(.46, -.24, .46, -.12); s2.lineTo(.46, .14); s2.quadraticCurveTo(.46, .26, .34, .26); s2.lineTo(-.34, .26); s2.quadraticCurveTo(-.46, .26, -.46, .14); s2.lineTo(-.46, -.12); s2.quadraticCurveTo(-.46, -.24, -.34, -.24); const bub = mesh(new T.ExtrudeGeometry(s2, { depth: .16, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 5, curveSegments: 14 }), mat(0x3f9fd8, { roughness: .45 }), 0, -.08, -.08), tx = new T.Mesh(new T.PlaneGeometry(.8, .4), new T.MeshBasicMaterial({ transparent: true, map: paint(512, 256, x => { x.fillStyle = '#fff'; x.font = '800 150px FD,Arial'; x.textAlign = 'center'; x.fillText('Psst', 256, 178); }) })); tx.position.set(0, -.07, .115); const hat = new T.Group(), dome = new T.Mesh(new T.SphereGeometry(.3, 36, 18, 0, 6.2832, 0, 1.5708), Pl); dome.scale.y = .85; const brim = z => { const b = new T.Mesh(G.c(.2, .22, .03, 32), Br); b.scale.z = .8; b.position.set(0, .0, z); b.rotation.x = z > 0 ? .28 : -.28; return b; }, flapE = x => { const e = new T.Mesh(G.s(.13), Pl); e.scale.set(.32, 1.15, .95); e.position.set(x, .12, 0); return e; }; hat.add(dome, brim(.27), brim(-.27), flapE(-.28), flapE(.28), mesh(G.s(.04), Br, 0, .27, 0)); hat.position.set(.02, .25, 0); hat.rotation.z = -.1; put('Unlicensed detective', "I don't look for gossip. It finds me, and I ask excellent follow-up questions. Professionally, that's user research.", null, bub, tx, hat); }
  const snap = {}; [['/unpack/enzo-face.jpg', 'Enzo'], ['/unpack/latte-face.jpg', 'Latte'], ['/unpack/spock-face.jpg', 'Spock']].forEach(([src, cap]) => { const t = paint(960, 1160, x => { x.scale(2, 2); x.fillStyle = '#fffdf8'; x.fillRect(0, 0, 480, 580); x.fillStyle = '#1b1511'; x.font = '600 44px FD,Arial'; x.textAlign = 'center'; x.fillText(cap, 240, 536); }), im = new Image(); im.onload = () => { t.image.getContext('2d').drawImage(im, 30, 30, 420, 420); t.needsUpdate = true; }; im.src = src; const m = cast2(face1(G.b(1.02, 1.23, .025), flat(t), mat(0xf3ebdf))); m.visible = false; m.userData.s = 0; g.add(m); snap[src] = m; });
  let sel = null; const pick = o => { if (sel) to(sel.userData, { sel: 0 }, 500); sel = o === sel ? null : o; for (const k in snap) { const on = sel && sel.userData.img === k; if (on) snap[k].visible = true; to(snap[k].userData, { s: on ? 1 : 0 }, on ? 1100 : 350, 'out', on ? 120 : 0); } if (!sel) { $('#sayT').textContent = "Off-screen, I'm made of these"; $('#sayP').textContent = 'Tap anything that came out.'; return; } $('#sayN').textContent = 'Next'; const u = sel.userData; to(u, { sel: 1 }, 700, 'back'); $('#sayT').textContent = u.t; $('#sayP').textContent = u.p; };
  g.userData.miss = () => sel && pick(sel);
  g.userData.focus = () => { let k = 0; const L = []; it.forEach(o => { if (o.userData.sel > .01) { L.push(o); k = Math.max(k, o.userData.sel); } }); for (const q in snap) if (snap[q].visible) L.push(snap[q]); cv.classList.toggle('focus', !!sel && act === 6); return k > .01 ? { L, k: clamp(k) } : null; };
  let nx = 0; $('#sayN').onclick = () => { pick(it[nx++ % it.length]); }; g.userData.hit = m => { const o = m.userData.o; nx = it.indexOf(o) + 1; pick(o); };
  const SD = [[-.72, -.14], [-.98, .4], [-.46, .42], [-.5, 1.26], [0, .64], [.5, 1.26], [.46, .42], [.98, .46], [.72, -.12], [-.98, -.5], [-.76, .84], [.76, .86], [.98, -.44]], SA = [[-.72, .12], [-1, .72], [-.45, .72], [-.23, 1.3], [0, 1.52], [.23, 1.3], [.45, .72], [1, .72], [.72, .12], [-1, -.36], [-.72, 1.2], [.72, 1.2], [1, -.36]], SP = [[-1, .58], [-.5, .94], [-1, 1.2], [-.5, 1.6], [0, 1.28], [.5, 1.6], [1, 1.2], [.5, .94], [1, .58], [-.5, 2.2], [-1, 1.85], [1, 1.85], [.5, 2.2]];
  tick[6] = (t, q, e) => { const vis = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z * cam.aspect / world.scale.x, rx = clamp(vis / 2 - .62, 1.25, 4.05), roomy = rx > 1.95, sz = roomy ? .74 * clamp(rx / 3.3, .72, 1) : clamp(rx / 2.7, .46, .72);
    it.forEach((o, i) => { const u = o.userData, f = clamp((e - .3 - i * .022) / .42), up = ss(0, .5, f), s = ss(.42, 1, f), [sx, sy2] = (!roomy ? SP : small || rx < 3.5 ? SA : SD)[i]; u.w = lerp(u.w, over && over.userData.o === o ? 1 : 0, .16); o.visible = f > 0;
      const bx = sx * rx, by = sy2 + (small && roomy ? .22 : 0) + Math.sin(t * 1.1 + i * 1.4) * .06 * s, y = i === 4 ? lerp(-1, by, up) : lerp(lerp(-1, 1.5, up), by, ss(.35, 1, s));
      o.position.set(lerp(bx * s, u.img ? (small ? -.42 : -.68) : 0, u.sel), lerp(y, small ? .75 : .7, u.sel), lerp(.1 * s, 2.5, u.sel)); o.scale.setScalar(lerp(lerp(.4, sz, s) * (1 + u.w * .16) * (sel && sel !== o ? .86 : 1), small ? (u.img ? .78 : 1.05) : 1.25, u.sel)); u.inn.rotation.set(.32, Math.sin(t * .6 + i) * .35 - .3 + u.w * .5 + (sel === o ? Math.sin(t * .8) * .45 : 0), 0); });
    for (const k in snap) { const m = snap[k], v = m.userData.s, z = small ? .78 : 1.12, up = ss(0, .5, v), s = v < .45 ? 0 : (v - .45) / .55; m.visible = v > .02 && e > .5; m.position.set(lerp(0, small ? .42 : .68, s), lerp(lerp(-1, 1.6, up), small ? .85 : .82, s), lerp(0, 2.45, s)); m.rotation.set(-.04, -.1, lerp(.25, -.1, s) + Math.sin(t * 1.1) * .025); m.scale.setScalar(lerp(.5, z, s)); } };
}

{ mk(7); tick[7] = () => {}; }

$$('[data-solve]').forEach(b => b.onclick = () => { drop(b); sets[+b.dataset.solve].userData.solve(); });

/* confetti in cardboard and project colour */
const bits = new T.InstancedMesh(new T.BoxGeometry(.1, .1, .02), new T.MeshStandardMaterial({ roughness: .8 }), 70), bd = [], bo = new T.Object3D(); bits.frustumCulled = false; world.add(bits); bits.visible = false;
const HUE = [0x4aa3d8, 0xf6b52e, 0x9b85ee, 0xb14be0, 0x8ff0ee, 0, 0, 0x2f8cf0];
const isScene = i => (i > 0 && i < 6) || i === 8; // project scenes; 6 is off-screen, 7 is contact
burst = i => { if (calm) return; bits.visible = true; for (let k = 0; k < 70; k++) { const a = Math.random() * 6.28, v = 1.4 + Math.random() * 2.6; bd[k] = { p: new T.Vector3(0, 2.1, 0), v: new T.Vector3(Math.cos(a) * v, 3 + Math.random() * 3.4, Math.sin(a) * v * .7), r: Math.random() * 6 }; bits.setColorAt(k, new T.Color([0xc9955c, 0xe2552b, HUE[i], 0xfffaf1][k % 4])); } bits.instanceColor.needsUpdate = true; bits.userData.t = 0; };

/* ---------- scroll choreography ---------- */
const LOOK = [ // page, glow, text
  ['#f7f3ed', '#f3b98a', '#1b1511'], ['#f3f8fa', '#8ccbec', '#12232d'], ['#fbf7ea', '#f8cf62', '#221a08'], ['#f6f3fc', '#b9a5f6', '#1d1433'], ['#1c0d33', '#7b3fd0', '#ffffff'], ['#0b1022', '#3b62c9', '#ffffff'], ['#fbf4e8', '#f7c266', '#1b1511'], ['#f9f2ec', '#f08a62', '#1b1511'], ['#f5f5f7', '#b9c4d6', '#17191d']].map(r => r.map(c => new T.Color(c)));
const secs = []; $$('[data-s]').forEach(e => { secs[+e.dataset.s] = e; }); let geo // indexed by scene number, not by position
 = [], W, H;
// on narrow screens the intro box sizes itself to the gap between the title and the paragraph, in any language
let fit = { s: .82, y: -1.2 };
const fitHero = () => { const p = $('#top .pin').getBoundingClientRect().top, a = $('#top h1').getBoundingClientRect().bottom - p, b = $('#top .lo p').getBoundingClientRect().top - p, full = .242 * H, h = clamp(b - a - 56, .13 * H, Math.max(full, Math.min(.36 * H, .62 * W))), end = Math.min((a + b + h) / 2, b - 12); const v = 2 * Math.tan(cam.fov * Math.PI / 360); fit = small ? { s: .82 * h / full, y: -1.2 + (.818 * H - end) / H * v * 12.6 } : { s: h / (.36 * H), y: -1.78 + (.897 * H - end) / H * v * 10.8 }; };
new MutationObserver(() => narrow && fitHero()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
const measure = () => { W = innerWidth; H = innerHeight; small = W < 761; narrow = W < 1000 || W < 1.42 * H; R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); geo = secs.map(s => ({ t: s.getBoundingClientRect().top + scrollY, h: s.offsetHeight, r: s.classList.contains('r') })); if (narrow) fitHero(); };
addEventListener('resize', measure); new ResizeObserver(measure).observe(document.body);
let sy = scrollY, over = null, act = 0, mx = 0, my = 0, dragV = 0, dragR = 0, tapped = false; const cur = { x: 0, open: 0, col: LOOK[0].map(c => c.clone()), show: 0, max: 2.35 };
const ray = new T.Raycaster(), pt = new T.Vector2();
const cv = document.documentElement, hist = $('#history'); cv.classList.add('gl'); document.body.append($('#say'));
const bare = e => !e.target.closest('a,button,dialog,#say,#load,.solid,.nav');
addEventListener('mousedown', e => { if (bare(e) && !e.target.closest('p,h1,h2')) e.preventDefault(); });
const copy = secs.map(s => $('.c', s) || (s.id === 'top' ? $('.lo', s) : null));
const cast = (e, dx = 0, dy = 0) => { const r = R.domElement.getBoundingClientRect(); pt.set((e.clientX + dx - r.left) / r.width * 2 - 1, -((e.clientY + dy - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, cam); return ray; };
let down = null;
addEventListener('pointermove', e => { mx = e.clientX / W - .5; my = e.clientY / H - .5; if (down) { dragV = (e.clientX - down.l) * .006; down.l = e.clientX; } if (!bare(e)) { over = null; cv.style.cursor = ''; return; } const h = cast(e).intersectObjects(hot[act] || [], false)[0]; over = h ? h.object : null; const b = act === 0 ? ray.intersectObject(box, true)[0] : null; cv.style.cursor = over || b ? 'pointer' : ''; });
addEventListener('pointerdown', e => { if (bare(e)) down = { x: e.clientX, y: e.clientY, l: e.clientX }; }); addEventListener('pointerup', () => { down = null; }); addEventListener('pointercancel', () => { down = null; });
// Taps are read from pointer events: Safari on iPhone sends no click for plain sections, only for buttons and links.
// A finger is wider than a cursor, so a near miss looks around the touch point too.
let tap = null; const NEAR = [[0, 0], [0, -14], [14, 0], [-14, 0], [0, 14], [18, -18], [-18, -18], [18, 18], [-18, 18]];
const poke = e => {
  const spots = e.pointerType === 'mouse' ? NEAR.slice(0, 1) : NEAR;
  for (const [dx, dy] of spots) { const h = cast(e, dx, dy).intersectObjects(hot[act] || [], true)[0]; if (h && sets[act].userData.hit) return sets[act].userData.hit(h.object); }
  if (act === 6) return sets[6].userData.miss();
  if (act === 0 && cast(e).intersectObject(box, true)[0]) { tapped = !tapped; to(sets[0].userData, { out: tapped ? 1 : 0 }, 900, tapped ? 'back' : 'out'); box.userData.hop = 1; to(box.userData, { hop: 0 }, 700, 'bounce'); }
};
addEventListener('pointerdown', e => { tap = e.isPrimary && e.button === 0 && bare(e) ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; });
addEventListener('pointercancel', () => { tap = null; });
addEventListener('pointerup', e => { const d = tap; tap = null; if (d && bare(e) && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12 && performance.now() - d.t < 800) poke(e); if (e.pointerType !== 'mouse') over = null; });
box.userData.hop = 0;
/* focus: everything except the chosen thing is drawn soft, then the chosen thing sharp on top */
const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), qm = new T.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: T.NoBlending, uniforms: { t: { value: rt.texture }, px: { value: new T.Vector2() }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float k; void main(){ vec4 c = vec4(0.); for (int i = 0; i < 40; i++) { float f = float(i), r = sqrt((f + .5) / 40.), a = f * 2.39996; c += texture2D(t, u + px * r * k * vec2(cos(a), sin(a))); } c /= 40.; vec3 l = c.a > .001 ? clamp(c.rgb / c.a, 0., 1.) : vec3(0.); vec3 g = mix(l * 12.92, 1.055 * pow(l, vec3(.41667)) - .055, step(.0031308, l)); float a = c.a * (1. - .3 * k); gl_FragColor = vec4(g * a, a); }' }); qs.add(new T.Mesh(new T.PlaneGeometry(2, 2), qm)); scene.traverse(o => { if (o.isLight) o.layers.enable(1); });
const draw = f => { if (!f) return R.render(scene, cam); const w = Math.round(W * R.getPixelRatio() / 2), h = Math.round(H * R.getPixelRatio() / 2); if (rt.width !== w || rt.height !== h) rt.setSize(w, h); f.L.forEach(o => o.traverse(m => m.layers.set(1))); R.setRenderTarget(rt); R.clear(); R.render(scene, cam); R.setRenderTarget(null); qm.uniforms.px.value.set(5 / W, 5 / H); qm.uniforms.k.value = f.k; R.render(qs, qc); R.autoClear = false; R.clearDepth(); cam.layers.set(1); R.render(scene, cam); cam.layers.set(0); R.autoClear = true; f.L.forEach(o => o.traverse(m => m.layers.set(0))); };
let last = 0; const plainNear = () => { const s = geo[6]; return sy < s.t - H * .35 || sy > s.t + s.h - H * .8; };
const frame = now => {
  requestAnimationFrame(frame); if (document.hidden) return;
  const t = calm ? 0 : now / 1000, dt = Math.min(.05, (now - last) / 1000); last = now; tw.forEach(f => f(now));
  sy = calm ? scrollY : lerp(sy, scrollY, .14);
  // which parcel are we at, and how open is it
  let a = 0, best = -9, e = 0, q = 0; geo.forEach((s, i) => { const din = (sy - s.t) / H, dout = (s.t + s.h - H - sy) / H, near = Math.min(din, dout); if (near > best) { best = near; a = i; e = ss(-.42, .06, din) * ss(-.42, .06, dout); q = clamp((sy - s.t) / Math.max(1, s.h - H), -.2, 1.2); } });
  if (cur.show !== a && cur.open < .03) cur.show = a; const v = act = cur.show, s = geo[a], sv = geo[v], qv = clamp((sy - sv.t) / Math.max(1, sv.h - H), -.2, 1.2), mid0 = sy + H * .5, off = mid0 > hist.offsetTop - H * .1 && mid0 < geo[6].t;
  copy.forEach((c, i) => { if (!c) return; const g = geo[i], o = ss(-.45, -.12, (sy - g.t) / H) * (1 - ss(0, .13, (sy - g.t - g.h + H) / H)); c.style.opacity = i ? o : 1 - ss(0, .11, (sy - g.t - g.h + H) / H); c.style.visibility = +c.style.opacity < .02 ? 'hidden' : ''; }); $('#say').classList.toggle('on', v === 6 && a === 6 && cur.open > .25 && !plainNear());
  const mid = isScene(a), side = small || !mid ? 0 : (k => s.r ? lerp(-1.75, -2.25, k) : lerp(1.55, 2.02, k))(clamp((W / H - 1.25) / .35));
  const mSy = sy + H * .5, plainOn = mSy > hist.offsetTop && mSy < geo[6].t, navPlain = sy + 60 > hist.offsetTop && sy + 60 < geo[6].t; cur.x = lerp(cur.x, side, .07); LOOK[plainOn || navPlain ? 6 : a].forEach((c, i) => cur.col[i].lerp(c, .07));
  const css = document.documentElement.style; css.setProperty('--bg', '#' + cur.col[0].getHexString(T.LinearSRGBColorSpace)); css.setProperty('--glow', '#' + cur.col[1].getHexString(T.LinearSRGBColorSpace)); css.setProperty('--ink', '#' + cur.col[2].getHexString(T.LinearSRGBColorSpace)); css.setProperty('--gx', (50 + cur.x * 11.5) + '%'); css.setProperty('--gy', small && mid ? '27%' : '50%');
  document.body.style.color = 'var(--ink)';
  // box pose
  const heroOut = a === 0 ? ss(.1, 1, q) : 0, open = v !== a ? 0 : a === 0 ? (tapped ? e : 0) : a === 7 ? (sent ? 0 : (.16 + Math.sin(t * 2) * .03) * e) : e;
  cur.open += clamp((open - cur.open) * .16, -.034, .034) * Math.min(2.5, dt * 60); if (cur.hold !== undefined) cur.open = cur.hold; cur.max = lerp(cur.max, isScene(v) ? 2.9 : v === 6 ? (small ? 2.7 : 2.6) : 2.35, .2); setOpen(cur.open, cur.max); const shut = 1 - ss(0, .24, cur.open);
  dragR += dragV; dragV *= .93; if (!down) dragR *= mid ? .97 : .985;
  const big = !mid; const sc = lerp(big ? [.8, , , , , , .74, small ? .92 : 1][a] : .78, big ? [.74, , , , , , .74, 1][a] : .72, cur.open);
  world.scale.setScalar(lerp(world.scale.x, small ? (mid ? .62 : a === 6 ? .84 : a === 7 ? clamp(H / 1180, .54, .72) : a === 0 ? fit.s : .82) : a === 7 ? clamp((H - 330 - W * .035) / 730, .44, .66) : mid ? lerp(.84, 1, clamp((W / H - 1.25) / .35)) : narrow && a === 0 ? fit.s : 1, .1));
  world.position.set(cur.x, lerp(world.position.y, mid ? (small ? 1.05 + clamp(.512 * H - copy[a].offsetTop, 0, .075 * H) / H * 7.2 : -1.8) : a === 6 ? (small ? -.75 : -1.3) : a === 7 ? (small ? -.95 : -1.95) : narrow && a === 0 ? fit.y : -1.78, .1), 0);
  box.scale.setScalar(sc); const between = 1 - e; box.position.y = box.userData.hop * .7 + (mid ? shut * .5 : 0);
  box.rotation.y = -.5 + dragR + mx * .5 + Math.sin(t * .5) * .06 + (mid ? q * 1.2 + between * 2.4 * (q > .5 ? 1 : -1) : heroOut * 2.2); box.rotation.x = 0; box.rotation.z = mid ? shut * .1 : 0;
  // contents
  // contents go straight up through the open top while small, and only then spread out
  sets.forEach((g, i) => { const o = cur.open, on = i === v && o > .03; g.visible = on; if (!on) return; const pack = isScene(i), up = ss(.28, .62, o), wide = ss(.58, 1, o); if (pack) { g.scale.setScalar(lerp([0, .17, .25, .24, .21, .24, 1, 1, .24][i], [0, .94, 1, small ? .92 : 1, .86, .98, 1, 1, .95][i], wide)); g.position.y = lerp(.4, [0, 2.46, 2.08, 2.0, 1.98, 1.95, 0, 0, 1.92][i] + (1 - wide) * .4, up); g.rotation.y = (g.userData.free || i === 3 || i === 4 ? 0 : .72) + dragR + mx * .35; g.rotation.x = (g.userData.tilt || .06) + my * .12; } else { g.scale.setScalar(1); g.position.y = i === 0 ? 1.2 : i === 6 ? 1.5 : 0; } tick[i](t, qv, o); });
  if (bits.visible) { bits.userData.t += dt; bd.forEach((b, k) => { b.v.y -= 8.5 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.multiplyScalar(.4); b.v.y = Math.abs(b.v.y) * .5; } bo.position.copy(b.p); bo.rotation.set(b.r + b.p.y * 3, b.r * 2 + b.p.x, b.r); bo.scale.setScalar(1 - ss(2, 2.8, bits.userData.t)); bo.updateMatrix(); bits.setMatrixAt(k, bo.matrix); }); bits.instanceMatrix.needsUpdate = true; if (bits.userData.t > 2.9) bits.visible = false; }
  cam.position.set(mx * .5, small ? 3.1 : 2.5 - my * .5, small ? 12.6 : 10.6); cam.lookAt(0, small ? .9 : .35, 0);
  sun.position.x = lerp(sun.position.x, !small && mid && s.r ? 4 : -4, .08);
  draw(cur.open > .1 && v === 6 ? sets[6].userData.focus() : null);
};
measure(); requestAnimationFrame(n => { frame(n); setTimeout(reveal, 450, () => ({ art: front.image, land: () => { box.userData.hop = .32; to(box.userData, { hop: 0 }, 650, 'bounce'); }, at: [[-1, 2], [1, 2], [1, 0], [-1, 0]].map(([x, y]) => { const p = box.localToWorld(new T.Vector3(x, y, 1.025)).project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }) })); });
window.__play = { cur, sets, hot, done, cam };
});
}
