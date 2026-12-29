import { STYLES, GROUPS, REGIONS, MY_CUTS, MY_SAVES } from './data.js';
import { run, BASE, slowest, units, marginPct, soldShare, byId } from './engine.js';
import { draw } from './garments.js';

const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pct = (v, d = 1) => (v * 100).toFixed(d) + '%';
const low = s => s[0].toLowerCase() + s.slice(1);
const KEY = 'the-edit-v1';
const N = STYLES.length, choice = new Array(N).fill(null); // 'keep' | 'cut' | null
const hist = []; let now = 0, rail = null, sayT = 0;
try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s) && s.length === N) s.forEach((v, i) => choice[i] = v === 'keep' || v === 'cut' ? v : null); } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(choice)); } catch {} };
const cuts = () => new Set(STYLES.filter((_, i) => choice[i] === 'cut').map(s => s.id));
const done = () => choice.every(Boolean);

// live figures
const shown = { n: N, s: 1, m: BASE.margin, p: BASE.perStyle }; let anim = 0;
function meters(hit) {
  const r = run(cuts()), to = { n: r.n, s: r.rev / BASE.rev, m: r.margin, p: r.perStyle }, from = { ...shown }, t0 = performance.now();
  const paint = () => { $('mN').textContent = Math.round(shown.n); $('mS').textContent = pct(shown.s); $('mM').textContent = pct(shown.m); $('mP').textContent = '€' + Math.round(shown.p / 1000) + 'k'; };
  if (hit) for (const id of ['mN', 'mS', 'mP']) { $(id).classList.add('hit'); setTimeout(() => $(id).classList.remove('hit'), 260); }
  cancelAnimationFrame(anim);
  if (calm || !hit) { Object.assign(shown, to); paint(); return r; }
  const step = t => { const k = Math.min(1, Math.max(0, (t - t0) / 600)), e = 1 - (1 - k) ** 3; for (const a in to) shown[a] = from[a] + (to[a] - from[a]) * e; paint(); if (k < 1) anim = requestAnimationFrame(step); };
  anim = requestAnimationFrame(step); return r;
}

// the strip of 40 styles
$('strip').innerHTML = STYLES.map((s, i) => `<button type="button" data-i="${i}" style="--c:${s.c}" aria-label="${s.n}"></button>`).join('');
$('strip').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
function strip() { [...$('strip').children].forEach((b, i) => { b.className = (i === now ? 'now ' : '') + (choice[i] === 'cut' ? 'out' : choice[i] === 'keep' ? 'in' : ''); }); }

function note(s) {
  const c = cuts();
  if (s.holds) return s.holds.length > 1 ? `Completes an outfit with <b>${s.holds.length} jackets</b>. Without it, each of them loses ${pct(s.loss, 0)} of its sales.` : `The other half of the pinstripe suit. Without it, <b>the jacket loses ${pct(s.loss, 0)}</b> of its sales.`;
  if (s.twin) { const t = byId[s.twin]; return c.has(s.twin) ? `Its closest style, the ${low(t.n)}, is already cut. <b>Nobody can switch.</b>` : `Closest style: ${low(t.n)}. <b>${pct(s.sw, 0)}</b> of customers would buy that instead.`; }
  const caught = STYLES.filter(x => x.twin === s.id && c.has(x.id));
  if (caught.length) return `You sent customers here from the ${caught.map(x => low(x.n)).join(' and the ')}. <b>Cut it and they leave too.</b>`;
  return 'There is no close style in the range. Cut it and its customers are gone.';
}
function tag() {
  const s = STYLES[now], u = units(s), inG = STYLES.filter(x => x.g === s.g);
  $('tGrp').textContent = `${GROUPS[s.g]}, ${inG.indexOf(s) + 1} of ${inG.length}`; $('tName').textContent = s.n; $('tPrice').textContent = '€' + s.price;
  $('tMar').textContent = pct(marginPct(s), 0); $('tMarB').style.setProperty('--v', marginPct(s));
  $('tSold').textContent = pct(soldShare(s), 0); $('tUnits').textContent = `${u.toLocaleString('en-GB')} of ${s.made.toLocaleString('en-GB')} sold. Where:`; fit(); $('tSoldB').style.setProperty('--v', soldShare(s));
  $('tReg').innerHTML = s.sold.map((v, i) => `<div style="--v:${v / u};--k:${['#5a1020', '#b4475b', '#6f97d6'][i]}"><b>${pct(v / u, 0)}</b>${REGIONS[i]}</div>`).join('');
  $('tNote').innerHTML = note(s);
  $('bUndo').disabled = !hist.length;
  if (!calm) { const t = $('tag'); t.classList.remove('swing'); void t.offsetWidth; t.classList.add('swing'); }
}
const fit = () => { const h = $('tName'); h.style.fontSize = ''; if (innerWidth <= 820) return; const w = h.clientWidth; h.style.whiteSpace = 'nowrap'; const k = w / (h.scrollWidth + 3); if (k < 1) h.style.fontSize = Math.max(20, Math.floor(parseFloat(getComputedStyle(h).fontSize) * k * 10) / 10) + 'px'; h.style.whiteSpace = ''; };
function go(i) { now = i; tag(); strip(); if (rail) { if (choice[i] === 'cut') { rail.focus(-1); } else rail.focus(i); } else if ($('flat')) draw($('flat'), STYLES[i], 1.5); }
function say(t, ms = 3600) { const el = $('say'); el.textContent = t; el.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => el.classList.remove('on'), ms); }
function next() { for (let k = 1; k <= N; k++) { const j = (now + k) % N; if (!choice[j]) return go(j); } go(now); finished(); }
function finished() { rail?.focus(-1); say('That is your range. Scroll down to compare it with mine.', 6000); results(); setTimeout(() => $('result').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 1500); }

function decide(what) {
  if (done() && choice[now] === what) return;
  const s = STYLES[now], was = choice[now], before = run(cuts());
  hist.push([now, was]); choice[now] = what; save();
  if (what === 'cut' && was !== 'cut') {
    if (rail) { slash(); rail.cut(now); }
    const after = run(cuts()), d = (before.rev - after.rev) / BASE.rev;
    say(s.holds ? `Careful. ${s.holds.length > 1 ? 'Six jackets just lost a partner' : 'The pinstripe jacket just lost its other half'}: ${pct(d)} of all sales gone.` : s.twin && !cuts().has(s.twin) ? `Good trade. ${pct(s.sw, 0)} of its customers switch, so you lose only ${pct(d)} of all sales.` : `Its customers leave with it: ${pct(d)} of all sales gone.`);
  } else if (what === 'keep') { if (was === 'cut') rail?.back(now); }
  meters(true); results(); next();
}
function slash() {
  if (calm) return; const [x, y] = rail.neck(now), el = $('slash'); el.style.left = x + 'px'; el.style.top = y + 'px';
  el.animate([{ transform: 'rotate(-13deg) translateX(-42%) scaleX(.05)', opacity: 1 }, { transform: 'rotate(-13deg) scaleX(1)', opacity: 1, offset: .45 }, { transform: 'rotate(-13deg) translateX(46%) scaleX(.02)', opacity: 0 }], { duration: 360, easing: 'cubic-bezier(.3,.7,.2,1)' });
}
$('bCut').onclick = () => decide('cut'); $('bKeep').onclick = () => decide('keep');
$('bUndo').onclick = () => { const h = hist.pop(); if (!h) return; const [i, v] = h; if (choice[i] === 'cut' && v !== 'cut') rail?.back(i); if (choice[i] !== 'cut' && v === 'cut') rail?.cut(i, true); choice[i] = v; save(); meters(true); results(); go(i); };
$('bRest').onclick = () => { let k = 0; STYLES.forEach((s, i) => { if (choice[i]) return; hist.push([i, null]); choice[i] = MY_CUTS[s.id] ? 'cut' : 'keep'; if (choice[i] === 'cut' && rail) setTimeout(() => rail.cut(i), 90 * k++); }); save(); meters(true); strip(); tag(); finished(); };
$('bReset').onclick = () => { choice.forEach((v, i) => { if (v === 'cut') rail?.back(i); choice[i] = null; }); hist.length = 0; save(); meters(true); results(); go(0); say('All 40 are back on the thread.', 2200); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || Math.abs($('cut').getBoundingClientRect().top) > innerHeight * .4) return;
  const k = e.key.toLowerCase(); if (k === 'x' || k === 'arrowleft') decide('cut'); else if (k === 'k' || k === 'arrowright') decide('keep'); else if (k === 'z') $('bUndo').click(); else return; e.preventDefault();
});

// results
const MINE = run(new Set(Object.keys(MY_CUTS))), SLOW = run(slowest(12)), M = v => '€' + (v / 1e6).toFixed(2) + 'm';
function results() {
  const c = cuts(), you = run(c), rows = [];
  if (c.size) rows.push([done() ? 'Your edit' : 'Your edit so far', you, '#5584d8']);
  rows.push(['My edit', MINE, '#8a1b31'], ['The 12 slowest styles', SLOW, '#8f8478']);
  const max = Math.max(...rows.map(r => BASE.rev - r[1].rev), 1);
  $('bars').innerHTML = rows.map(([l, r, k]) => `<div class="bar" role="row"><span role="cell">${l}<small>${r.n} styles left</small></span><div role="cell"><u style="--v:${(BASE.rev - r.rev) / max};--k:${k}"></u><b style="--v:${(BASE.rev - r.rev) / max}">${M(BASE.rev - r.rev)} lost</b></div></div>`).join('');
  const f = [[`${N} to ${MINE.n}`, 'styles left on the thread in my edit'], [pct(MINE.rev / BASE.rev), 'of sales kept with 12 fewer styles'], ['+' + pct(MINE.perStyle / BASE.perStyle - 1, 0), 'more sales from each style that stays']];
  $('figs').innerHTML = f.map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  if (c.size && done()) {
    const more = you.rev - MINE.rev, same = you.n === MINE.n;
    $('rTitle').textContent = Math.abs(more) < 1 ? 'You ended with my range.' : more > 0 && you.n <= MINE.n ? 'You beat my edit.' : `You kept ${pct(you.rev / BASE.rev)} of sales with ${you.n} styles.`;
    $('rText').textContent = same || Math.abs(you.n - MINE.n) < 1 ? 'Here is how it compares with mine, and with simply cutting the 12 slowest sellers.' : `I cut 12 styles and you cut ${N - you.n}, so look at the euros and the number of styles together.`;
  } else { $('rTitle').textContent = 'The 12 slowest styles are not the right 12 to cut.'; $('rText').textContent = 'Both edits below take 12 styles out. Cutting by sales rank alone loses more, because some slow pieces hold the others together.'; }
}
const HOOK = '<svg viewBox="0 0 34 46" aria-hidden="true"><path d="M17 44V30c8-3 11-8 10-14A10 10 0 0 0 7 15"/></svg>';
const pic = id => `<canvas data-id="${id}" width="512" height="704" role="img" aria-label="${byId[id].n}"></canvas>`;
$('cards').innerHTML = Object.entries(MY_CUTS).map(([id, why]) => `<article class="card"><span class="gar">${HOOK}${pic(id)}</span><h3>${byId[id].n}</h3><p>${why}</p></article>`).join('');
$('trio').innerHTML = Object.entries(MY_SAVES).map(([id, why]) => `<article class="save">${pic(id)}<h3>${byId[id].n}</h3><p>${why}</p></article>`).join('');
$('swap').innerHTML = [['The computer cuts these', 'I kept both.', ['S7', 'T7'], '#f4f1ec', '#1c060b'], ['The computer keeps these', 'I cut both.', ['J5', 'C7'], '#8a1b31', '#f4f1ec']].map(([t, u, ids, k, c]) => `<div style="--k:${k};--t:${c}"><p>${t}</p><small>${u}</small><span>${ids.map(pic).join('')}</span></div>`).join('');
const paint = cv => { // the garment plus its shadow in one picture, so nothing has to be filtered while it moves
  const t = document.createElement('canvas'); draw(t, byId[cv.dataset.id], 1.25); cv.width = t.width; cv.height = t.height;
  const x = cv.getContext('2d'); x.shadowColor = 'rgba(20,0,6,.5)'; x.shadowBlur = 34; x.shadowOffsetY = 20; x.drawImage(t, 0, 0);
};
const paintIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { paintIO.unobserve(e.target); paint(e.target); } }), { rootMargin: '900px 1200px' });

// the 12 cuts: on a big screen, scrolling down moves the row sideways. Garments swing, and drop as they leave.
// The row is moved with a transform and never scrolls by itself, so nothing can push it out of place.
const cards = $('cards'), gar = [...cards.querySelectorAll('.gar')]; let pinned = false, railX = 0, long = 0, sway = 0, swayV = 0, lastL = 0, swayOn = false;
const at = () => pinned ? railX : cards.scrollLeft;
function pin() {
  pinned = innerWidth > 820 && innerHeight > 560 && !calm; root.classList.toggle('pinned', pinned);
  const first = gar[0].parentElement, last = gar[gar.length - 1].parentElement; long = last.offsetLeft + last.offsetWidth + first.offsetLeft - cards.clientWidth;
  if (pinned) { cards.scrollLeft = 0; $('mycuts').style.setProperty('--long', innerHeight + long * 1.05 + 'px'); } else { railX = 0; cards.style.transform = ''; gar.forEach(g => { g.style.transform = ''; g.parentElement.style.removeProperty('--f'); }); }
}
function hang() {
  const x = at(), d = x - lastL; lastL = x; swayV += -d * .04 - sway * .055; swayV *= .93; sway += swayV * .32; sway = Math.max(-9, Math.min(9, sway));
  gar.forEach((g, i) => {
    const c = g.parentElement, w = c.offsetWidth, mid = c.offsetLeft - x + w / 2, k = pinned ? Math.max(0, Math.min(1, (w * .4 - mid) / (w * .75))) : 0, f = k * k;
    if (mid > -w * 1.6 && mid < innerWidth + w) g.style.transform = `translate(${(-f * 34).toFixed(2)}%,${(f * 190).toFixed(2)}%) rotate(${(sway * (1 + (i % 3) * .16) + f * 24).toFixed(2)}deg)`;
    c.style.setProperty('--f', (1 - Math.min(1, k * 2.4)).toFixed(2));
  });
  if (Math.abs(sway) > .02 || Math.abs(swayV) > .02 || d) requestAnimationFrame(hang); else swayOn = false;
}
const swing = () => { if (!swayOn && !calm) { swayOn = true; requestAnimationFrame(hang); } };
cards.addEventListener('scroll', swing, { passive: true });
const slide = d => { const c = cards.querySelectorAll('.card'), step = c[1].offsetLeft - c[0].offsetLeft, by = d * step * (innerWidth > 1100 ? 2 : 1); if (pinned) scrollBy({ top: by * 1.05, behavior: 'smooth' }); else cards.scrollBy({ left: by, behavior: calm ? 'auto' : 'smooth' }); };
$('prev').onclick = () => slide(-1); $('next').onclick = () => slide(1);
cards.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { slide(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { slide(-1); e.preventDefault(); } });
$('mycuts').addEventListener('wheel', e => { if (pinned && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy({ top: e.deltaX, behavior: 'instant' }); } }, { passive: false }); // a sideways swipe on a trackpad moves the row too

// headings rise and bars grow when they come into view
if (!calm) {
  document.querySelectorAll('.up').forEach(h => h.classList.add('pre')); $('bars').classList.add('wait'); $('places').classList.add('wait');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre', 'wait'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.up,#bars,#places').forEach(h => io.observe(h));
}

// scroll drives the camera from the rail to the fitting, and the header takes the tone of what is under it
let lastY = scrollY; const bar = document.querySelector('.top'), tones = [...document.querySelectorAll('[data-tone]')];
function scroll() {
  const vh = innerHeight, y = scrollY, b = Math.min(1, Math.max(0, y / vh));
  root.style.setProperty('--b', b.toFixed(3));
  const cut = $('cut').getBoundingClientRect(), end = cut.bottom, m = $('mycuts').getBoundingClientRect();
  const under = tones.find(s => s.getBoundingClientRect().bottom > 40) || tones[0], held = pinned && m.top <= 0 && m.bottom >= vh - 2;
  const tone = held ? 'clear' : under.id === 'cut' && cut.top < -12 ? 'solid' : under.dataset.tone;
  bar.classList.toggle('light', tone === 'light'); bar.classList.toggle('solid', tone === 'solid');
  if (Math.abs(y - lastY) > 3) { bar.classList.toggle('away', cut.top < -12 && y > lastY && !held); lastY = y; }
  if (pinned && m.top < vh && m.bottom > 0) { railX = Math.min(1, Math.max(0, -m.top / (m.height - vh))) * long; cards.style.transform = `translate3d(${-railX.toFixed(1)}px,0,0)`; swing(); }
  if (rail) { rail.blend = b; rail.visible = end > 0; }
}
addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', () => { pin(); scroll(); fit(); });

now = Math.max(0, choice.findIndex(v => !v)); meters(); tag(); strip(); results(); pin(); scroll();
const RACK = 'J4 S3 C7 J1 K4 K6 J7 S5 C2 T4 P5 J2 S6 K1 C3 P2 J8 T5 S4 C5 T1 K2 S2 C4 T6 P1 S7 T2 P4 P3 T3 K3 C6 J3 K5 C1 T7 J5 S1 J6'.split(' '); // the order on the thread, mixed so the colours sit well together
(async () => {
  try { await document.fonts.load('700 9px Antonio'); await document.fonts.ready; } catch {}
  pin(); scroll();
  document.querySelectorAll('canvas[data-id]').forEach(c => paintIO.observe(c));
  try {
    const { createScene } = await import('./scene.js');
    const ready = r => { rail = r; choice.forEach((v, i) => { if (v === 'cut') r.cut(i, true); }); scroll(); r.focus(choice[now] === 'cut' ? -1 : now); };
    const r = await createScene($('rail'), STYLES, { order: RACK.map(id => STYLES.findIndex(s => s.id === id)), onStart: ready, onSlow: () => root.classList.add('still') });
    window.__rail = r;
  } catch (err) {
    console.warn('3D is not available here, showing the still picture instead.', err);
    root.classList.add('flat'); $('rail').remove(); const f = document.createElement('canvas'); f.id = 'flat'; f.setAttribute('aria-hidden', 'true'); $('cut').prepend(f); go(now);
  }
})();
$('rail')?.addEventListener('click', e => { if (!rail || rail.blend < .5) return; const i = rail.pick(e.clientX, e.clientY); if (i >= 0 && i !== now) go(i); });
