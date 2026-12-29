// The whole range hangs on one tailor's thread. A needle sews it through the letters of the title,
// the garments travel along it, and every style pulls the thread down by what it sells.
// Garments are inflated from their own silhouette, hang on springs, and fall when they are cut.
import * as THREE from 'three';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { draw, W, H } from './garments.js';

const TALL = 1.72, WIDE = TALL * W / H, DROP = .045; // garment size, and how far it hangs under the rail
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mixN = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

function distance(st, mode) { // distance of every point to the edge of the silhouette, on a coarse grid
  const c = document.createElement('canvas'); draw(c, st, .125, mode);
  const w = c.width, h = c.height, a = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Float32Array(w * h);
  for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3] > 110 ? 1e3 : 0;
  const at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) d[y * w + x] = Math.min(at(x, y), at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4);
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (d[y * w + x]) d[y * w + x] = Math.min(at(x, y), at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4);
  return { w, h, d };
}
const shells = {};
function shell(st, fine) {
  const key = st.art; if (shells[key]) return shells[key];
  const A = distance(st, 'a'), B = distance(st, 'b'), { w, h } = B, legs = st.art === 'trousers' || st.art === 'pleat';
  let z = new Float32Array(w * h);
  for (let i = 0; i < z.length; i++) z[i] = Math.max(.15 * Math.sqrt(Math.min(B.d[i] / (legs ? 6 : 17), 1)) * (legs ? .62 : 1), .085 * Math.sqrt(Math.min(A.d[i] / 5, 1)));
  for (let k = 0; k < 2; k++) { const n = z.slice(); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; n[i] = (z[i] * 4 + z[i - 1] + z[i + 1] + z[i - w] + z[i + w]) / 8; } z = n; }
  const make = back => {
    const g = new THREE.PlaneGeometry(WIDE, TALL, fine ? 52 : 30, fine ? 70 : 42), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const gx = uv.getX(i) * (w - 1), gy = (1 - uv.getY(i)) * (h - 1), x0 = Math.floor(gx), y0 = Math.floor(gy), x1 = Math.min(x0 + 1, w - 1), y1 = Math.min(y0 + 1, h - 1), fx = gx - x0, fy = gy - y0;
      const v = mixN(mixN(z[y0 * w + x0], z[y0 * w + x1], fx), mixN(z[y1 * w + x0], z[y1 * w + x1], fx), fy);
      p.setZ(i, back ? -v * .75 : v); p.setY(i, p.getY(i) - TALL / 2 - DROP);
    }
    if (back) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    g.computeVertexNormals(); return g;
  };
  return (shells[key] = { front: make(false), back: make(true) });
}

export async function createScene(canvas, styles, opt = {}) {
  const phone = () => innerWidth < 820, coarse = matchMedia('(pointer: coarse)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.06;
  let ratio = Math.min(devicePixelRatio || 1, phone() ? 1.75 : 2);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 60);
  scene.fog = new THREE.Fog('#3a0a16', 9, 21);
  const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(gl), .04).texture;
  const key = new THREE.DirectionalLight('#fff1e2', 2.15); key.position.set(3, 4.5, 6.5); scene.add(key);
  const rim = new THREE.DirectionalLight('#a9cbff', 3.2); rim.position.set(-5, 3, -3.5); scene.add(rim);
  const warm = new THREE.DirectionalLight('#ff6a7e', .7); warm.position.set(4, -4, 2); scene.add(warm);
  const N = styles.length, order = opt.order || styles.map((_, i) => i);

  // ---- the title, standing in the room so the thread can pass in front of it and behind it
  const word = new THREE.Group(); scene.add(word); let wordFor = '';
  function makeWord(lines, w) {
    const k = lines.join('|') + w.toFixed(2); if (k === wordFor) return; wordFor = k;
    word.children.slice().forEach(m => { word.remove(m); m.geometry.dispose(); });
    const c = document.createElement('canvas'), x = c.getContext('2d'), fs = lines.length > 1 ? 620 : 700, font = `700 ${fs}px Antonio, Impact, sans-serif`;
    x.font = font; if ('letterSpacing' in x) x.letterSpacing = '-20px'; const tw = Math.max(...lines.map(l => x.measureText(l).width)), lh = fs * .93, cap = fs * .868;
    c.width = Math.ceil(tw + 20); c.height = Math.ceil(cap + lh * (lines.length - 1) + 24);
    x.font = font; if ('letterSpacing' in x) x.letterSpacing = '-20px'; x.fillStyle = '#fff'; x.textAlign = 'center'; lines.forEach((l, i) => x.fillText(l, c.width / 2 - 6, cap + 10 + lh * i));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const h = w * c.height / c.width, g = new THREE.PlaneGeometry(w, h);
    const depth = phone() ? 5 : 9;
    for (let i = depth; i >= 0; i--) { const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, color: i ? new THREE.Color('#b9958f').lerp(new THREE.Color('#6d2334'), i / depth) : new THREE.Color('#f4f1ec'), fog: false, toneMapped: false }); m.alphaToCoverage = true; const p = new THREE.Mesh(g, m); p.position.z = -i * .017; word.add(p); }
    word.userData.h = h;
  }

  // ---- the path of the thread: from the left edge, round to the front, behind the letters, and out on the right
  const PATH = { x0: 0, wave: 4.4, depth: 1.7, half: 4.1, y: .7, back: 0 }; let table = [], LEN = 1, apex = 0;
  const raw = (x, o) => { const a = (x - PATH.x0) / PATH.wave * Math.PI * 2; o.x = x; o.z = PATH.depth * Math.cos(a); return o; };
  function measure() {
    table = []; let L = 0, px = 0, pz = 0; const n = 360, o = {}; apex = 0;
    for (let i = 0; i <= n; i++) { const x = PATH.x0 - PATH.half + PATH.half * 2 * i / n; raw(x, o); if (i) L += Math.hypot(o.x - px, o.z - pz); px = o.x; pz = o.z; table.push([L, x]); if (i === n / 2) apex = L; }
    LEN = L;
  }
  const xAt = s => { if (s <= 0) return table[0][1] + s; if (s >= LEN) return table[table.length - 1][1] + s - LEN; let a = 0, b = table.length - 1; while (b - a > 1) { const m = (a + b) >> 1; table[m][0] < s ? a = m : b = m; } const [l0, x0] = table[a], [l1, x1] = table[b]; return x0 + (x1 - x0) * (s - l0) / (l1 - l0 || 1); };
  const open = s => s + .34 * Math.tanh((s - apex) / .62); // the piece at the front gets a little more room
  const heavy = styles.map(s => s.sold.reduce((a, b) => a + b, 0) * s.price), top = Math.max(...heavy), weight = heavy.map(v => v / top);
  const onRail = []; // [s, pull] of every hanging garment, refreshed each frame
  const sag = s => { let y = 0; for (const [q, w] of onRail) { const d = Math.abs(s - q); if (d < 1.2) y += w * Math.exp(-d * d * 9); } return y * .27; };
  let flat = 0; // 0 in the opening scene, 1 while cutting: the thread straightens and steps back
  const place = (s, v, dip = sag(s)) => { const x = xAt(s); raw(x, v); v.z = v.z * (1 - flat * .72) - flat * PATH.back; v.y = PATH.y - dip + Math.sin(s * 1.7) * .03 + flat * PATH.lift; return v; };

  const RINGS = 260, SIDES = 7, tg = new THREE.BufferGeometry(), tp = new Float32Array(RINGS * SIDES * 3), tn = new Float32Array(RINGS * SIDES * 3), ti = [];
  for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < SIDES; j++) { const a = i * SIDES + j, b = i * SIDES + (j + 1) % SIDES, c = a + SIDES, d = b + SIDES; ti.push(a, b, c, b, d, c); }
  tg.setIndex(ti); tg.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tg.setAttribute('normal', new THREE.BufferAttribute(tn, 3));
  const thread = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ color: '#a9cbff', roughness: .55, emissive: '#5f8fe0', emissiveIntensity: .42, fog: false, side: THREE.DoubleSide })); thread.frustumCulled = false; scene.add(thread);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), U = new THREE.Vector3(), X = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function drawThread(end) {
    const r = phone() ? .017 : .0135, s0 = -.6, e = Math.max(end, s0 + .01); place(s0, A);
    for (let i = 0; i < RINGS; i++) {
      const s = s0 + (e - s0) * i / (RINGS - 1); place(s + .02, B); place(s, A); T.subVectors(B, A).normalize(); U.crossVectors(T, UP).normalize(); X.crossVectors(U, T);
      for (let j = 0; j < SIDES; j++) { const q = j / SIDES * 6.2832, c = Math.cos(q), d = Math.sin(q), k = (i * SIDES + j) * 3; for (const [m, ax] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const nn = U[ax] * c + X[ax] * d; tn[k + m] = nn; tp[k + m] = A[ax] + nn * r; } }
    }
    tg.attributes.position.needsUpdate = tg.attributes.normal.needsUpdate = true;
  }
  const needle = new THREE.Group(), steel = new THREE.MeshStandardMaterial({ color: '#eef2fb', metalness: 1, roughness: .16, envMapIntensity: 1.8 });
  { const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.004, .03, 1.15, 14), steel), eye = new THREE.Mesh(new THREE.TorusGeometry(.045, .015, 10, 26), steel); shaft.position.y = .62; eye.scale.y = 1.9; needle.add(shaft, eye); scene.add(needle); needle.visible = !calm; }

  // ---- hanger hook, shared by all
  const pts = []; for (let i = 0; i <= 22; i++) { const t = -1.15 + i / 22 * 4.1; pts.push(new THREE.Vector3(Math.cos(t) * .05, Math.sin(t) * .05 - .03, 0)); }
  pts.reverse(); const curve = new THREE.CatmullRomCurve3([...pts, new THREE.Vector3(.012, -.1, 0), new THREE.Vector3(0, -.135, 0), new THREE.Vector3(0, -.25, 0)]);
  const hookGeo = new THREE.TubeGeometry(curve, 60, .0085, 8), hookMat = new THREE.MeshStandardMaterial({ color: '#d5dbe8', metalness: 1, roughness: .24, envMapIntensity: 1.4 });
  const clipGeo = new THREE.BoxGeometry(.5, .028, .03), woodMat = new THREE.MeshStandardMaterial({ color: '#c9a878', roughness: .55 });

  const items = styles.map((st, i) => ({ st, i, w: weight[i], g: new THREE.Group(), state: 'rack', slot: order.indexOf(i), s: 0, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, vy: 0, roll: 0, vr: 0, pitch: 0, vp: 0, size: calm ? 1 : 0, vs: 0, bend: { value: new THREE.Vector2() }, ready: false, on: false }));
  const patch = (m, it) => { m.onBeforeCompile = s => { s.uniforms.uBend = it.bend; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uBend;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat hang = max(0., -position.y - .2); transformed.x += uBend.x * hang * hang; transformed.z += uBend.y * hang * hang;'); }; m.customProgramCacheKey = () => 'bend'; };
  const texture = (st, k, bump) => { const c = document.createElement('canvas'); draw(c, st, k, bump ? 'bump' : 'color'); const t = new THREE.CanvasTexture(c); if (!bump) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); return t; };
  const bumps = {};
  const build = it => {
    const st = it.st, geo = shell(st, !phone()), bk = st.art + st.p;
    bumps[bk] ||= texture(st, phone() ? .5 : 1, true);
    const rough = { suede: .98, knit: .95, plain: .7 }[st.p] ?? .84;
    const mat = new THREE.MeshPhysicalMaterial({ map: texture(st, phone() ? .6 : .9), bumpMap: bumps[bk], bumpScale: 1.5, roughness: rough, metalness: 0, sheen: phone() ? 0 : .12, sheenRoughness: .6, sheenColor: new THREE.Color('#b9c6e8'), envMapIntensity: .34, alphaTest: .4 });
    mat.alphaToCoverage = true; patch(mat, it);
    const back = new THREE.MeshStandardMaterial({ map: mat.map, color: '#8a8790', roughness: .95, alphaTest: .4, envMapIntensity: .3 }); back.alphaToCoverage = true; patch(back, it);
    const f = new THREE.Mesh(geo.front, mat), r = new THREE.Mesh(geo.back, back), hook = new THREE.Mesh(hookGeo, hookMat);
    f.userData.i = r.userData.i = it.i; f.frustumCulled = r.frustumCulled = false;
    it.g.add(f, r, hook); it.mat = mat; it.back = back; it.front = f;
    if (st.art === 'trousers' || st.art === 'pleat') { const bar = new THREE.Mesh(clipGeo, woodMat); bar.position.y = -.236; it.g.add(bar); }
    it.g.scale.setScalar(.001); it.ready = true; scene.add(it.g);
  };

  // hi-res cloth for the garment in the spotlight
  let hi = null;
  const sharpen = it => {
    if (hi && hi.it === it) return;
    if (hi) { hi.it.mat.map = hi.old; hi.it.back.map = hi.old; hi.t.dispose(); hi = null; }
    if (!it || !it.ready) return;
    const t = texture(it.st, phone() ? 1.2 : 2); hi = { it, old: it.mat.map, t }; it.mat.map = t; it.back.map = t;
  };

  // ---- pointer: move to brush the garments, drag to pull the thread
  const ptr = { x: 0, y: 0, in: false, moved: -1e9, vx: 0, down: false }; let travel = 0, speed = 0;
  addEventListener('pointermove', e => { const dx = e.clientX - ptr.x; if (ptr.down) speed += dx * (phone() ? .05 : .022); if (e.pointerType !== 'touch') { ptr.vx = clamp(ptr.vx + clamp(dx, -60, 60) * .0006, -.07, .07); ptr.in = true; ptr.moved = performance.now(); } ptr.x = e.clientX; ptr.y = e.clientY; wake(); }, { passive: true });
  canvas.addEventListener('pointerdown', e => { ptr.down = blend < .5; ptr.x = e.clientX; ptr.y = e.clientY; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => ptr.down = false);
  document.addEventListener('pointerleave', () => ptr.in = false);

  let blend = 0, focusI = -1, vw = 1, vh = 1, visible = true, running = false, last = 0, slow = 0, frames = 0, still = calm, energy = 1, sewn = calm ? 1e3 : -.6, clock = 0;
  const HERO = { p: new THREE.Vector3(), l: new THREE.Vector3() }, EDIT = { p: new THREE.Vector3(), l: new THREE.Vector3() }, FOCUS = new THREE.Vector3(); let wordY = 0, DEEP = 4.45;
  function size() {
    vw = canvas.clientWidth || innerWidth; vh = canvas.clientHeight || innerHeight; gl.setPixelRatio(ratio); gl.setSize(vw, vh, false); cam.aspect = vw / vh;
    const tall = cam.aspect < .9; cam.fov = tall ? 38 : 28; const d = tall ? 9.2 : 9.4, H0 = 2 * d * Math.tan(cam.fov * Math.PI / 360), W0 = H0 * cam.aspect;
    HERO.p.set(0, 0, d); HERO.l.set(0, 0, 0);
    if (tall) {
      const w = Math.min(W0 * .8, H0 * .315); makeWord(['THE', 'EDIT'], w); wordY = H0 * .5 - H0 * .088 - word.userData.h / 2;
      Object.assign(PATH, { x0: .1, wave: 3.5, depth: 1.35, half: 3.3, y: .66, back: 2.4, lift: 1.07 }); EDIT.p.set(0, .1, d); EDIT.l.set(0, 0, 0); FOCUS.set(0, .46, -6.1);
    } else {
      const w = Math.min(W0 * .885, H0 * 1.62); makeWord(['THE EDIT'], w); wordY = H0 * .5 - H0 * .105 - word.userData.h / 2; const k = Math.max(.8, w / 6.4);
      Object.assign(PATH, { x0: -.062 * w, wave: 4.5 * k, depth: 1.72, half: 4.35 * k, y: .72, back: 2.6, lift: .44 }); EDIT.p.set(0, .1, d); EDIT.l.set(0, 0, 0); FOCUS.set(-.27 * clamp(cam.aspect / 1.6, .72, 1.25), .1, -DEEP);
    }
    measure(); cam.updateProjectionMatrix(); wake();
  }

  const v = new THREE.Vector3(), tgt = new THREE.Vector3(), side = new THREE.Vector3();
  const spring = (x, vel, to, K, C, h) => { vel += ((to - x) * K - vel * C) * h; return [x + vel * h, vel]; };
  const turn = f => { const q = f / .17; return .84 * q * Math.exp(1 - Math.abs(q)); }; // garments face the middle of the room, and the front one faces you

  function frame(now) {
    if (!running) return;
    const rawT = now - last, dt = clamp(rawT / 1000, .001, .05); last = now; clock += dt;
    if (rawT < 250 && ++frames > 40) { slow = slow * .95 + rawT * .05; if (slow > 30 && ratio > 1) { ratio = Math.max(1, ratio - .5); frames = 0; size(); } else if (slow > 48 && !still) { still = true; opt.onSlow?.(); } }
    const e = ease(clamp(blend, 0, 1)); flat = e;
    cam.position.lerpVectors(HERO.p, EDIT.p, e); v.lerpVectors(HERO.l, EDIT.l, e);
    if (!coarse && !calm && ptr.in) { cam.position.x += (ptr.x / vw - .5) * .9 * (1 - e * .75); cam.position.y += (ptr.y / vh - .5) * -.34 * (1 - e * .75); }
    cam.lookAt(v); cam.updateMatrixWorld();
    scene.fog.near = mixN(8.2, 8.6, e); scene.fog.far = mixN(19, 16.5, e);
    const rise = calm ? 1 : 1 - Math.pow(1 - clamp(clock / 1.2, 0, 1), 4);
    word.position.y = wordY - (1 - rise) * 1.4 + e * 4.6; word.visible = e < .97; word.children.forEach(m => m.material.opacity = 1);
    ptr.vx *= Math.exp(-dt * 6);

    // the needle runs ahead and pulls the thread through the letters
    if (sewn < LEN + 2.4) { sewn += dt * mixN(5.2, 11, clamp(sewn / LEN, 0, 1)); energy = 1; place(Math.min(sewn, LEN + 2.3), A); place(sewn + .05, B); needle.position.copy(A); needle.quaternion.setFromUnitVectors(UP, T.subVectors(B, A).normalize()); } else needle.visible = false;
    speed *= Math.exp(-dt * 3.2); speed = clamp(speed, -7, 7);
    if (!calm) travel += dt * ((still ? 0 : .13 * (1 - e * .75)) + speed);

    const rack = items.filter(t => t.state === 'rack').sort((a, b) => a.slot - b.slot), n = rack.length, gap = LEN / Math.max(n, 1); onRail.length = 0;
    rack.forEach((it, k) => { let s = ((apex + (k - .02) * gap + travel) % LEN + LEN) % LEN; const jump = Math.abs(s - it.s) > LEN / 2; it.wrap = jump; it.s = jump || !it.on ? s : it.s + (s - it.s) * Math.min(1, dt * 7 + (speed || !calm ? .2 : 1)); it.q = open(it.s); if (it.ready && it.i !== focusI && it.size > .3 || calm) onRail.push([it.q, it.w * Math.min(1, it.size)]); });

    const idle = now - ptr.moved > 3500 || coarse, touch = (ptr.in && !idle) || ptr.down ? 1 - e : 0, reach = Math.max(vw, vh) * .085; energy = Math.max(sewn < LEN + 2.4 ? 1 : 0, Math.abs(speed));

    for (const it of items) {
      if (!it.ready || it.state === 'gone') continue;
      let yawT = 0, K = 90, C = 15;
      if (it.state === 'fall') {
        it.vel.y -= 13 * dt; it.pos.addScaledVector(it.vel, dt); it.roll += it.vr * dt; it.pitch += it.vp * dt; it.yaw += it.vy * dt;
        it.bend.value.x += (Math.sin(clock * 12 + it.i) * .18 - it.bend.value.x) * dt * 6; it.bend.value.y += (-.25 - it.bend.value.y) * dt * 4; energy = 1;
        if (it.pos.y < cam.position.y - 6.5) { it.state = 'gone'; it.g.visible = false; }
      } else {
        const born = sewn > it.q + .25; if (born && !it.on) { it.on = true; place(it.q, it.pos); it.vr = 2.2; it.vp = -1.4; }
        [it.size, it.vs] = calm ? [1, 0] : spring(it.size, it.vs, born ? 1 : 0, 120, 13, dt / 1); it.size = clamp(it.size, .001, 1.2);
        const lit = it.i === focusI && blend > .35;
        if (lit) {
          tgt.copy(FOCUS); tgt.y += TALL / 2 + DROP; cam.localToWorld(tgt); K = 46; C = 12.5;
          yawT = Math.atan2(cam.position.x - tgt.x, cam.position.z - tgt.z) + (coarse || !ptr.in ? (calm || still ? -.16 : Math.sin(clock * .7) * .28) : (ptr.x / vw - .42) * .9);
        } else {
          place(it.q, tgt); place(it.q + .03, side); const f = Math.atan2(side.z - tgt.z, side.x - tgt.x);
          yawT = mixN(turn(f), clamp(turn(f), -.2, .2) + .62, e) - tgt.x * .05;
          if (touch > .01) {
            v.copy(it.pos); v.y -= .8; v.project(cam); const sx = (v.x + 1) / 2 * vw, sy = (1 - v.y) / 2 * vh, near = Math.exp(-(((sx - ptr.x) ** 2) + ((sy - ptr.y) * .5) ** 2) / reach ** 2) * touch * clamp((it.pos.z + 1.2) / 1.6, 0, 1);
            tgt.z += near * .3; tgt.y -= near * .05; yawT *= 1 - near * .7; it.vr += ptr.vx * near * 70 * dt;
          }
        }
        if (it.wrap && !lit) { it.pos.copy(tgt); it.vel.set(0, 0, 0); it.yaw = yawT; }
        const steps = 3, h = dt / steps, drag = lit ? 0 : -(speed + .13) * .03;
        for (let q = 0; q < steps; q++) {
          for (const ax of ['x', 'y', 'z']) [it.pos[ax], it.vel[ax]] = spring(it.pos[ax], it.vel[ax], tgt[ax], K, C, h);
          [it.yaw, it.vy] = spring(it.yaw, it.vy, yawT, 48, 10, h);
          [it.roll, it.vr] = spring(it.roll, it.vr, drag, 26, 3.4, h); [it.pitch, it.vp] = spring(it.pitch, it.vp, 0, 26, 4.2, h);
        }
        if (calm) { it.pos.copy(tgt); it.vel.set(0, 0, 0); it.yaw = yawT; it.roll = it.pitch = 0; }
        const bx = clamp(-it.vel.x * .05 + (lit ? -ptr.vx * .8 : 0) - it.vy * .035 + it.vr * .02, -.24, .24), bz = clamp(-it.vel.z * .045 - it.vel.y * .01, -.2, .2);
        it.bend.value.x += (bx - it.bend.value.x) * Math.min(1, dt * 9); it.bend.value.y += (bz - it.bend.value.y) * Math.min(1, dt * 9);
        energy = Math.max(energy, it.vel.lengthSq() * 40, Math.abs(it.vy) * 2, Math.abs(it.vr) * 2, Math.abs(it.vs) * 4); it.g.scale.setScalar(it.size);
      }
      it.g.position.copy(it.pos); it.g.rotation.set(it.pitch, it.yaw, it.roll);
    }
    drawThread(Math.min(sewn, LEN + .6)); gl.render(scene, cam);
    const lively = !calm && !still;
    if (!visible || (!lively && energy < .01)) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function wake() { if (!running && visible) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  const reslot = () => { let k = 0; for (const i of order) if (items[i].state === 'rack') items[i].slot = k++; wake(); };
  const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  const api = {
    set blend(t) { if (Math.abs(t - blend) > 1e-4) { blend = t; wake(); } }, get blend() { return blend; },
    set visible(b) { visible = b; if (b) wake(); }, get still() { return still; },
    focus(i) { focusI = i; if (i >= 0) { const it = items[i]; it.vr += (Math.random() - .5) * .8; it.vy += 1.4; setTimeout(() => { if (focusI === i) { sharpen(it); wake(); } }, 260); } wake(); },
    cut(i, quiet) { const it = items[i]; if (it.state !== 'rack') return; if (quiet || calm || !it.on) { it.state = 'gone'; it.g.visible = false; } else { it.state = 'fall'; it.vel.set((Math.random() - .5) * .5, .9, .5); it.vr = (Math.random() < .5 ? -1 : 1) * (1.1 + Math.random()); it.vp = .9 + Math.random() * .7; it.vy = (Math.random() - .5) * 2.4; } reslot(); },
    back(i) { const it = items[i]; if (it.state === 'rack') return; it.state = 'rack'; it.on = false; it.size = calm ? 1 : .001; it.g.visible = true; it.roll = it.pitch = it.vr = it.vp = 0; it.vel.set(0, 0, 0); reslot(); },
    neck(i) { const it = items[i]; v.copy(it.pos); v.y -= .12; v.project(cam); return [(v.x + 1) / 2 * vw, (1 - v.y) / 2 * vh]; },
    pick(x, y) { nd.set(x / vw * 2 - 1, 1 - y / vh * 2); ray.setFromCamera(nd, cam); const h = ray.intersectObjects(items.filter(t => t.ready && t.state === 'rack').map(t => t.front))[0]; return h ? h.object.userData.i : -1; },
    dbg: { items, cam, PATH, FOCUS, size, scene, measure },
  };
  size(); new ResizeObserver(size).observe(canvas); wake(); opt.onStart?.(api);
  // the pieces nearest the front are built first
  const first = [...items].sort((a, b) => Math.min(a.slot, N - a.slot) - Math.min(b.slot, N - b.slot));
  for (let k = 0; k < N; k++) { const it = first[k]; build(it); if (it.state !== 'rack') it.g.visible = false; if (k % (phone() ? 1 : 2)) { wake(); await new Promise(r => setTimeout(r, 0)); } }
  return api;
}
