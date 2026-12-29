// Every garment on the site is drawn here, in code. No photos.
// draw(canvas, style, scale) paints one garment on a transparent 512 x 704 field.
export const W = 512, H = 704;
const P = d => new Path2D(d);
const mirror = d => { // mirror an absolute M/L/C/Q path around x = 256
  let i = 0;
  return d.replace(/-?\d+(\.\d+)?/g, v => (i++ % 2 === 0 ? String(512 - v) : v));
};
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const lum = h => { const [r, g, b] = hex(h); return (r * .3 + g * .59 + b * .11) / 255; };
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };

const SH = {
  tailored: (hem, cuff) => ({
    body: `M214 72 C190 86 150 98 116 112 C124 150 134 196 136 240 C140 300 146 350 144 392 C140 460 130 530 126 ${hem - 14} C160 ${hem + 2} 214 ${hem + 6} 256 ${hem + 4} L256 72 Z`,
    sleeve: `M120 110 C96 120 82 146 76 186 C62 290 52 400 46 ${cuff - 6} C62 ${cuff + 8} 88 ${cuff + 10} 106 ${cuff + 4} C116 440 130 340 142 250 C142 200 134 150 120 110 Z`,
  }),
  shirt: {
    body: 'M212 74 C186 84 150 94 118 108 C126 150 134 200 136 244 C140 340 138 450 134 566 C140 596 164 612 196 616 C222 618 240 606 256 604 L256 74 Z',
    sleeve: 'M122 106 C98 116 82 142 76 184 C62 290 52 396 46 520 L50 556 C66 562 88 562 102 556 L106 520 C116 430 130 340 142 252 C142 200 134 146 122 106 Z',
  },
  knit: {
    body: 'M206 78 C182 90 150 100 122 116 C128 160 136 210 138 256 C140 350 136 450 134 556 L136 596 C176 604 216 606 256 606 L256 78 Z',
    sleeve: 'M126 114 C100 126 84 152 76 194 C62 292 50 392 44 506 L50 552 C66 558 88 558 100 552 L108 506 C118 430 134 344 144 262 C144 208 138 156 126 114 Z',
  },
  polo: {
    body: 'M208 76 C184 88 150 98 122 112 C128 156 136 206 138 254 C140 350 138 460 136 584 C176 594 216 596 256 596 L256 76 Z',
    sleeve: 'M126 110 C98 122 76 158 56 214 C48 240 40 268 34 296 C60 312 92 322 118 324 C128 296 138 272 142 250 C142 204 138 152 126 110 Z',
  },
  trousers: {
    legL: 'M168 84 C158 200 148 340 146 460 C146 540 148 610 150 664 C178 672 214 672 240 666 C244 560 250 400 256 250 L256 84 Z',
  },
  gilet: { body: 'M210 78 C186 92 158 102 134 118 C148 158 150 206 142 254 C136 350 134 460 134 590 C176 602 216 604 256 604 L256 78 Z' },
  bomber: {
    body: 'M208 80 C184 92 150 102 120 118 C128 160 136 210 136 256 C132 340 124 440 126 520 L144 566 C180 574 218 576 256 576 L256 80 Z',
    sleeve: 'M124 116 C96 128 76 158 68 202 C52 300 42 400 42 490 L56 540 C70 546 88 546 98 540 L112 492 C124 420 136 340 144 262 C144 210 136 158 124 116 Z',
  },
};
function pieces(art) {
  const over = d => d.replace(/256 (\d+) L256 (\d+) Z$/, '258 $1 L258 $2 Z'); // halves overlap, so no gap in the middle
  const full = d => { d = over(d); const r = [P(d), P(mirror(d))]; const o = d.replace(/ L258 \d+ Z$/, ''); r[0].edge = P(o); r[1].edge = P(mirror(o)); return r; };
  if (art === 'trousers' || art === 'pleat') { const [a, b] = full(SH.trousers.legL); return { a: [a], b: [b] }; }
  let s;
  if (art === 'blazer' || art === 'db') s = SH.tailored(600, 548);
  else if (art === 'coat' || art === 'dbcoat' || art === 'trench') s = SH.tailored(684, 520);
  else if (art === 'shirt' || art === 'band') s = SH.shirt;
  else if (art === 'crew' || art === 'vneck' || art === 'roll') s = SH.knit;
  else if (art === 'polo' || art === 'zip' || art === 'tipped') s = SH.polo;
  else if (art === 'gilet') s = SH.gilet;
  else s = SH.bomber;
  const out = { a: s.sleeve ? full(s.sleeve) : [], b: full(s.body) };
  if (art === 'roll') out.b.push(P('M204 84 C200 60 200 40 206 26 C236 18 276 18 306 26 C312 40 312 60 308 84 C290 98 222 98 204 84 Z'));
  return out;
}

const tiles = {};
function tile(name, light) {
  const k = name + light; if (tiles[k]) return tiles[k];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const hi = light ? 'rgba(0,0,0,' : 'rgba(255,255,255,', lo = light ? 'rgba(255,255,255,' : 'rgba(0,0,0,';
  const size = (w, h) => { c.width = w; c.height = h; };
  const dots = (n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = (i % 2 ? hi : lo) + (Math.random() * a).toFixed(3) + ')'; x.fillRect(Math.random() * c.width, Math.random() * c.height, 1.3, 1.3); } };
  if (name === 'twill') { size(8, 8); x.strokeStyle = hi + '.10)'; x.lineWidth = 1.4; for (let i = -8; i < 16; i += 4) { x.beginPath(); x.moveTo(i, 8); x.lineTo(i + 8, 0); x.stroke(); } }
  else if (name === 'pin') { size(22, 44); x.fillStyle = 'rgba(236,238,245,.52)'; for (let y = 0; y < 44; y += 3) x.fillRect(10, y, 1.5, 2); x.strokeStyle = hi + '.06)'; for (let i = -44; i < 66; i += 4) { x.beginPath(); x.moveTo(i, 44); x.lineTo(i + 44, 0); x.stroke(); } }
  else if (name === 'check') {
    size(56, 56); x.fillStyle = 'rgba(20,20,26,.20)'; for (let i = 0; i < 28; i += 4) { x.fillRect(i, 0, 2, 56); x.fillRect(0, i, 56, 2); }
    x.fillStyle = 'rgba(245,245,250,.16)'; for (let i = 30; i < 56; i += 6) { x.fillRect(i, 0, 2, 56); x.fillRect(0, i, 56, 2); }
    x.fillStyle = 'rgba(150,190,255,.34)'; x.fillRect(42, 0, 1.5, 56); x.fillRect(0, 42, 56, 1.5);
  }
  else if (name === 'herring') { size(24, 12); x.strokeStyle = hi + '.20)'; x.lineWidth = 1.5; for (let i = -12; i < 24; i += 4) { x.beginPath(); x.moveTo(0, i); x.lineTo(12, i + 12); x.moveTo(12, i + 12); x.lineTo(24, i); x.stroke(); } }
  else if (name === 'stripe') { size(12, 12); x.fillStyle = 'rgba(70,112,176,.62)'; x.fillRect(4, 0, 3, 12); }
  else if (name === 'oxford') { size(4, 4); x.fillStyle = 'rgba(255,255,255,.26)'; x.fillRect(0, 0, 2, 2); x.fillRect(2, 2, 2, 2); }
  else if (name === 'knit') { size(9, 8); x.strokeStyle = lo + (light ? '.55)' : '.34)'); x.lineWidth = 1.7; x.beginPath(); x.moveTo(.5, 1); x.lineTo(4.5, 6); x.lineTo(8.5, 1); x.stroke(); x.strokeStyle = hi + (light ? '.10)' : '.11)'); x.beginPath(); x.moveTo(.5, 4); x.lineTo(4.5, 9); x.lineTo(8.5, 4); x.stroke(); }
  else if (name === 'pique') { size(6, 6); x.fillStyle = lo + '.17)'; x.fillRect(0, 0, 2.4, 2.4); x.fillRect(3, 3, 2.4, 2.4); x.fillStyle = hi + '.06)'; x.fillRect(3, 0, 2, 2); }
  else if (name === 'suede') { size(128, 128); dots(5200, .13); }
  else { size(96, 96); dots(1500, .035); }
  return (tiles[k] = c);
}

export function draw(cv, st, k = 1, mode = 'color') {
  cv.width = W * k; cv.height = H * k;
  const x = cv.getContext('2d', { willReadFrequently: mode !== 'color' });
  x.scale(k, k);
  const pc = pieces(st.art);
  if (mode === 'a' || mode === 'b') { x.fillStyle = '#000'; pc[mode].forEach(p => x.fill(p)); return; }

  const bump = mode === 'bump', light = lum(st.c) > .55;
  const base = bump ? '#808080' : st.c;
  const dk = a => `rgba(${light ? '52,46,58' : '4,3,8'},${a})`, lt = a => `rgba(255,252,246,${a})`;
  const seam = bump ? 'rgba(0,0,0,.75)' : dk(light ? .34 : .62), glint = bump ? 'rgba(255,255,255,.5)' : lt(light ? .5 : .13);
  const line = (d, c = seam, w = 1.5, dash) => { x.save(); x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; if (dash) x.setLineDash(dash); x.stroke(typeof d === 'string' ? P(d) : d); x.restore(); };
  const soft = (d, c, w, blur) => { x.save(); x.shadowColor = c; x.shadowBlur = blur * k; x.shadowOffsetX = 4000 * k; x.translate(-4000, 0); x.strokeStyle = '#000'; x.lineWidth = w; x.lineCap = 'round'; x.stroke(P(d)); x.restore(); };
  const both = (f, d, ...r) => { f(d, ...r); f(mirror(d), ...r); };
  const cloth = (path, tone = 0) => {
    x.save(); x.clip(path);
    x.fillStyle = tone && !bump ? mix(st.c, tone > 0 ? '#ffffff' : '#000000', Math.abs(tone)) : base; x.fillRect(-20, -20, 560, 760);
    const pt = x.createPattern(tile(st.p, light), 'repeat'); x.fillStyle = pt; if (!(bump && st.p === 'pin')) x.fillRect(-20, -20, 560, 760);
    x.restore();
  };
  const inside = (path, f) => { x.save(); x.clip(path); f(); x.restore(); };
  const button = (bx, by, r = 5.2) => {
    x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 4 * k; x.shadowOffsetY = 2 * k;
    const g = x.createRadialGradient(bx - 2, by - 2, .5, bx, by, r); const b = light && st.p !== 'suede' ? ['#ffffff', '#cfcbd0'] : ['#7a7480', '#17141b'];
    g.addColorStop(0, bump ? '#fff' : b[0]); g.addColorStop(1, bump ? '#ccc' : b[1]); x.fillStyle = g; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill(); x.restore();
    x.fillStyle = light ? 'rgba(80,70,90,.8)' : 'rgba(0,0,0,.8)'; for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { x.beginPath(); x.arc(bx + a, by + b, .75, 0, 7); x.fill(); }
  };
  const rib = (path, dir = 'v', gap = 6) => inside(P(path), () => { x.fillStyle = dk(light ? .07 : .2); x.fill(P(path)); for (let i = 0; i < 704; i += gap) line(dir === 'v' ? `M${i} 0 L${i} 704` : `M0 ${i} L512 ${i}`, dk(light ? .22 : .5), 1.5); });
  const lining = (d, tone = '#5d1626') => {
    const p = P(d); x.save(); x.fillStyle = bump ? '#404040' : tone; x.fill(p); x.clip(p);
    const g = x.createLinearGradient(0, 60, 0, 330); g.addColorStop(0, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = g; x.fill(p);
    soft('M150 74 C200 104 312 104 362 74', 'rgba(0,0,0,.75)', 16, 22);
    x.restore();
    if (!bump && !(A === 'trousers' || A === 'pleat')) { x.fillStyle = '#efeae4'; x.fillRect(233, 92, 46, 19); x.fillStyle = '#3a0c18'; x.font = '700 9px Antonio, Impact, sans-serif'; x.textAlign = 'center'; x.fillText('THE EDIT', 256, 105); }
  };

  // sleeves first, then the body on top
  pc.a.forEach((p, i) => {
    cloth(p, st.art === 'trousers' || st.art === 'pleat' ? 0 : -.07);
    inside(p, () => {
      if (st.art === 'trousers' || st.art === 'pleat') return;
      const m = i ? mirror : d => d;
      soft(m('M142 240 C132 340 118 440 108 560'), dk(.62), 16, 20);
      soft(m('M78 180 C64 300 54 420 50 540'), dk(.34), 7, 14);
      soft(m('M100 150 C92 250 82 370 74 520'), lt(light ? .55 : .11), 13, 20);
      soft(m('M84 330 C96 340 108 344 124 340'), dk(.36), 4, 8); soft(m('M78 356 C92 366 108 370 122 364'), dk(.28), 4, 8);
    });
    line(p, seam, 1.3);
  });
  pc.b.forEach(p => cloth(p));
  const bodyAll = new Path2D(); pc.b.forEach(p => bodyAll.addPath(p));
  const A = st.art, t = A === 'trousers' || A === 'pleat';
  if (t) pc.a.forEach(p => bodyAll.addPath(p));

  inside(bodyAll, () => {
    if (t) {
      both(soft, 'M166 100 C156 240 146 400 148 660', dk(.5), 12, 18);
      both(soft, 'M256 240 C250 400 244 540 240 664', dk(.75), 16, 18);
      both(soft, 'M206 130 C204 300 200 480 198 664', lt(light ? .6 : .2), 5, 7);
      both(line, 'M206 126 C204 300 200 480 198 666', glint, 1.4); both(line, 'M208.500 128 C206.500 300 202.500 480 200.500 666', dk(.3), 1);
      both(soft, 'M160 250 C184 262 214 262 246 244', dk(.24), 5, 10); both(soft, 'M152 560 C176 572 212 572 240 560', dk(.22), 5, 10);
    } else {
      const low = A.includes('coat') || A === 'trench' ? 680 : 600;
      both(soft, `M140 244 C146 350 142 470 130 ${low}`, dk(.55), 18, 26);
      both(soft, `M172 150 C178 300 172 450 164 ${low}`, lt(light ? .5 : .11), 20, 30);
      both(soft, `M212 330 C208 420 200 520 194 ${low}`, dk(.26), 9, 16);
      both(soft, 'M140 238 C158 262 182 276 208 282', dk(.30), 6, 12);
      both(soft, 'M118 112 C150 108 184 100 214 86', lt(light ? .7 : .17), 7, 10);
    }
  });

  // details per garment type
  if (t) {
    const band = P('M168 84 L344 84 L346 112 L166 112 Z'); cloth(band, .05);
    line('M166 112 L346 112'); line('M168 84 L344 84', glint, 2);
    lining('M170 84 C200 74 312 74 342 84 C312 90 200 90 170 84 Z');
    line('M256 112 L256 236'); line('M268 114 C270 170 268 214 256 236', seam, 1.3, [4, 3]);
    for (const bx of [186, 226, 286, 326]) { x.fillStyle = bump ? '#aaa' : mix(st.c, '#000000', .25); x.fillRect(bx - 4, 80, 8, 36); line(`M${bx - 4} 80 L${bx - 4} 116`, glint, 1); }
    both(line, 'M176 114 C172 146 166 166 158 182', seam, 1.8); both(line, 'M179 114 C175 148 169 168 161 185', glint, 1);
    if (A === 'pleat') { both(soft, 'M206 114 C205 170 204 230 203 320', dk(.8), 5, 5); both(soft, 'M224 114 C221 160 219 200 217 270', dk(.7), 4, 5); }
    both(line, 'M149 650 C178 658 214 658 240 652', dk(.3), 1.2);
    button(256, 98, 5);
  }
  if (['blazer', 'db', 'coat', 'dbcoat', 'trench'].includes(A)) {
    const dbl = A === 'db' || A === 'dbcoat' || A === 'trench', long = A === 'coat' || A === 'dbcoat' || A === 'trench';
    const hem = long ? 684 : 600, by = long ? 300 : 340, ov = dbl ? 40 : 6;
    lining(dbl ? `M206 74 C230 64 282 64 306 74 L${250} ${by - 34} Z` : `M206 74 C230 64 282 64 306 74 L262 ${by} L250 ${by} Z`, long ? '#3b4766' : '#5d1626');
    // right front under, left front over
    const front = `M${256 - ov} ${by} C${258 - ov} ${by + 90} ${258 - ov} ${hem - 90} ${A === 'blazer' ? 236 : 257 - ov} ${hem - (A === 'blazer' ? 10 : 0)}`;
    inside(bodyAll, () => { soft(front, dk(.85), 7, 9); });
    line(front, seam, 1.8); line(front.replace(/^M(\d+)/, (_, a) => 'M' + (+a + 2)), glint, 1);
    // lapels
    const peak = dbl;
    const pk = (ex, ey) => `M208 72 C196 92 186 120 180 150 L150 150 L146 176 C166 236 ${ex - 34} ${ey - 40} ${ex} ${ey} C${Math.min(ex + 2, 250)} 250 226 160 214 76 Z`;
    const lap = peak ? pk(246, by - 28) : `M208 72 C196 92 186 118 180 144 L188 152 L160 166 C174 226 214 ${by - 50} 253 ${by} C244 250 226 160 214 76 Z`;
    // on a double-breasted front the far lapel wraps across the middle
    const lapR = peak ? `M304 72 C316 92 326 120 332 150 L362 150 L366 176 C340 250 280 ${by - 22} ${256 - ov} ${by} C252 ${by - 60} 284 170 298 76 Z` : mirror(lap);
    for (const d of peak ? [lap, lapR] : [lapR, lap]) {
      const p = P(d);
      x.save(); x.shadowColor = bump ? '#000' : 'rgba(0,0,0,.62)'; x.shadowBlur = 12 * k; x.shadowOffsetY = 3 * k; x.fillStyle = base; x.fill(p); x.restore();
      cloth(p, .045); line(p, seam, 1.5);
    }
    both(line, peak ? 'M180 150 C190 142 202 132 212 118' : 'M188 152 C196 142 204 132 212 118', seam, 1.6);
    const roll = `M212 90 C226 170 240 250 ${254 - ov * .8} ${by - 6}`; if (!peak) both(soft, roll, lt(light ? .5 : .16), 3, 5);
    // back collar
    const col = P('M206 74 C226 58 286 58 306 74 C296 84 290 88 284 90 C270 80 242 80 228 90 C222 88 214 84 206 74 Z'); cloth(col, .03); line(col, seam, 1.4);
    // buttons
    if (dbl) for (const yy of long ? [by + 6, by + 70, by + 134] : [by + 4, by + 62]) { button(256 - 34, yy, 6); button(256 + 34, yy, 6); }
    else for (const yy of long ? [by + 8, by + 78, by + 148] : [by + 8, by + 72]) button(262, yy, 6);
    // pockets
    const py = long ? 470 : 446;
    if (A !== 'trench') both(d => { const p = P(d); x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 6 * k; x.shadowOffsetY = 2 * k; x.fillStyle = base; x.fill(p); x.restore(); cloth(p, .03); line(p, seam, 1.4); }, `M152 ${py} L218 ${py + 4} L217 ${py + 24} L150 ${py + 20} Z`);
    else both(line, `M158 ${py - 20} L186 ${py + 46}`, seam, 3);
    if (!long) { line('M300 238 L340 230 L342 240 L302 249 Z'); if (A === 'blazer' && st.id !== 'J8') { x.fillStyle = bump ? '#999' : '#e9e6e6'; x.fill(P('M302 238 L308 222 L320 231 L330 219 L339 230 Z')); } }
    both(line, `M176 300 C178 360 176 410 172 ${py - 4}`, dk(.32), 1.2);
    both(line, long ? 'M48 484 L104 492' : 'M46 520 L104 526', dk(.35), 1.2);
    if (!long) for (const yy of [500, 512, 524]) { button(96, yy, 2.8); button(416, yy, 2.8); }
    if (A === 'trench') { const b = P('M140 372 C200 384 312 384 372 372 L374 400 C312 412 200 412 138 400 Z'); x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 8 * k; x.shadowOffsetY = 4 * k; x.fillStyle = base; x.fill(b); x.restore(); cloth(b, .05); line(b); line('M240 376 L272 376 L272 412 L240 412 Z', bump ? '#fff' : '#9a97a0', 4); both(line, 'M120 114 L150 104 L156 118 L126 130 Z'); }
  }
  if (A === 'shirt' || A === 'band') {
    lining('M210 78 C232 68 280 68 302 78 C292 96 276 108 256 112 C236 108 220 96 210 78 Z', mix(st.c, '#000000', .28));
    const pl = P('M247 108 L267 108 L267 605 L247 605 Z'); cloth(pl, .02); line('M247 110 L247 604', dk(light ? .28 : .6)); line('M267 110 L267 604', dk(light ? .2 : .5)); line('M250 112 L250 603', dk(.16), .9, [3, 3]); line('M264 112 L264 603', dk(.16), .9, [3, 3]);
    for (let y = 134; y < 590; y += 62) button(257, y, 4);
    both(line, 'M120 118 C150 128 186 128 214 116', dk(light ? .24 : .5), 1.2);
    if (A === 'shirt') { const c = 'M210 72 C216 92 234 108 254 114 L228 160 C210 142 196 118 194 88 Z'; for (const d of [mirror(c), c]) { const p = P(d); x.save(); x.shadowColor = 'rgba(0,0,0,.42)'; x.shadowBlur = 9 * k; x.shadowOffsetY = 3 * k; x.fillStyle = base; x.fill(p); x.restore(); cloth(p, .02); line(p, dk(light ? .3 : .6)); } line('M214 150 L252 110', dk(.1), .8, [3, 3]); }
    else { const c = P('M206 76 C214 98 236 114 256 116 C276 114 298 98 306 76 C304 70 300 66 296 64 C288 84 272 98 256 100 C240 98 224 84 216 64 C212 66 208 70 206 76 Z'); cloth(c, .06); line(c); }
    both(line, 'M47 520 C64 526 88 526 106 520', dk(light ? .3 : .6)); both((d) => { const p = P(d); inside(p, () => soft(d, dk(.2), 2, 5)); }, 'M47 520 L106 520 L102 556 L50 556 Z');
    button(92, 540, 3); button(420, 540, 3);
    if (st.id !== 'S1' && A === 'shirt') line('M296 214 L340 210 L342 254 L320 264 L298 258 Z', dk(light ? .26 : .5));
  }
  if (['crew', 'vneck', 'roll'].includes(A)) {
    if (A === 'crew') { lining('M206 80 C230 70 282 70 306 80 C296 112 278 126 256 128 C234 126 216 112 206 80 Z', mix(st.c, '#000000', .4)); rib('M200 80 C208 122 232 144 256 146 C280 144 304 122 312 80 L302 78 C294 108 276 124 256 126 C236 124 218 108 210 78 Z', 'v', 5); line('M200 82 C208 122 232 144 256 146 C280 144 304 122 312 82'); }
    if (A === 'vneck') { lining('M206 80 C230 70 282 70 306 80 L256 214 Z', mix(st.c, '#000000', .4)); rib('M198 80 L256 236 L314 80 L304 78 L256 210 L208 78 Z', 'v', 5); both(line, 'M198 82 L256 236'); }
    if (A === 'roll') { const c = P('M204 84 C200 60 200 40 206 26 C236 18 276 18 306 26 C312 40 312 60 308 84 C290 98 222 98 204 84 Z'); cloth(c, .03); rib('M204 84 C200 60 200 40 206 26 C236 18 276 18 306 26 C312 40 312 60 308 84 C290 98 222 98 204 84 Z', 'v', 6); inside(c, () => { soft('M200 56 C230 66 282 66 312 56', dk(.75), 5, 8); soft('M200 88 C230 104 282 104 312 88', dk(.7), 6, 8); }); line(c); }
    rib('M133 562 L379 562 L377 600 C300 610 212 610 135 600 Z'); line('M133 562 C200 570 312 570 379 562', seam, 1.4);
    both(d => rib(d, 'v', 5), 'M44 506 L108 506 L101 554 L50 554 Z'); both(line, 'M44 506 L108 506', seam, 1.3);
    both(line, 'M126 114 C136 160 144 210 144 260', seam, 1.6);
  }
  if (['polo', 'zip', 'tipped'].includes(A)) {
    lining('M210 80 C232 70 280 70 302 80 C292 100 276 112 256 116 C236 112 220 100 210 80 Z', mix(st.c, '#000000', .35));
    const pk = P('M244 112 L268 112 L268 232 L244 232 Z'); cloth(pk, .05); line(pk, dk(light ? .3 : .6));
    if (A === 'zip') { line('M256 112 L256 228', bump ? '#fff' : '#b9bcc6', 3); line('M256 112 L256 228', '#333', 1, [2, 2]); x.fillStyle = '#d6d8de'; x.fillRect(253, 150, 6, 14); }
    else for (const y of [138, 172, 206]) button(256, y, 4);
    const c = 'M210 74 C216 94 234 110 253 116 L224 158 C206 138 194 116 192 88 Z';
    for (const d of [mirror(c), c]) { const p = P(d); x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 9 * k; x.shadowOffsetY = 3 * k; x.fillStyle = base; x.fill(p); x.restore(); cloth(p, .05); if (A === 'tipped') inside(p, () => { line(d, bump ? '#fff' : '#20222c', 11); line(d, base, 5); }); line(p, dk(light ? .3 : .6)); }
    both(line, 'M36 284 C62 300 94 310 121 311', dk(light ? .3 : .6), 1.4); if (A === 'tipped') both(line, 'M37 291 C62 306 94 316 120 317', bump ? '#fff' : '#20222c', 4);
    both(line, 'M126 110 C138 160 144 208 142 254', dk(light ? .28 : .6), 1.5); line('M136 574 C200 584 312 584 376 574', dk(.28), 1.1);
  }
  if (A === 'gilet') {
    inside(bodyAll, () => { for (let y = 130; y < 600; y += 44) { soft(`M120 ${y} C200 ${y + 10} 312 ${y + 10} 392 ${y}`, dk(.9), 5, 7); soft(`M120 ${y + 18} C200 ${y + 28} 312 ${y + 28} 392 ${y + 18}`, lt(.22), 9, 12); line(`M120 ${y} C200 ${y + 10} 312 ${y + 10} 392 ${y}`, seam, 1.4); } });
    const c = P('M204 82 C200 62 204 46 212 38 C238 30 274 30 300 38 C308 46 312 62 308 82 C290 100 222 100 204 82 Z'); cloth(c, .05); inside(c, () => soft('M200 64 C230 72 282 72 312 64', dk(.6), 4, 6)); line(c);
    line('M256 40 L256 604', bump ? '#fff' : '#aab0c0', 4); line('M256 40 L256 604', '#15171f', 1.4, [3, 3]); x.fillStyle = '#d8dbe4'; x.fillRect(252, 100, 8, 18);
    both(line, 'M134 118 C148 158 150 206 142 254', bump ? '#fff' : mix(st.c, '#ffffff', .2), 5);
  }
  if (A === 'bomber') {
    lining('M208 82 C232 72 280 72 304 82 C294 104 276 116 256 118 C236 116 218 104 208 82 Z', '#3a2418');
    rib('M198 82 C206 118 232 138 256 140 C280 138 306 118 314 82 L303 80 C294 104 276 118 256 120 C236 118 218 104 209 80 Z', 'v', 5); line('M198 84 C206 118 232 138 256 140 C280 138 306 118 314 84');
    rib('M126 522 L386 522 L368 568 C300 580 212 580 144 568 Z'); line('M126 522 C200 530 312 530 386 522');
    both(d => rib(d, 'v', 5), 'M42 490 L112 492 L98 540 L56 540 Z');
    line('M256 138 L256 574', bump ? '#fff' : '#d9c7a8', 4); line('M256 138 L256 574', '#4a3522', 1.4, [3, 3]); x.fillStyle = '#e8dcc4'; x.fillRect(252, 180, 8, 20);
    both(line, 'M166 400 L196 470', seam, 4); both(line, 'M124 116 C136 160 144 210 144 260', seam, 1.6);
  }
  pc.b.forEach(p => line(p.edge || p, seam, 1.3));
}
