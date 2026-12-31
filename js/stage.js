// المشهد ثلاثي الأبعاد: السائل والزجاجة والفواكه
import * as T from 'three';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const canvas = document.getElementById('gl'), hero = document.getElementById('top'), info = document.getElementById('info');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };
let seed = 7; const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (a - b) * seed / 2147483647 };
const C = h => new T.Color(h);

let R;
try { R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }) }
catch { noStage() }
if (R) start().catch(noStage);

async function start() {
  await Promise.race([Promise.all([document.fonts.load('80px Rakkas', 'لورد درنك Lord'), document.fonts.load('700 40px Alexandria', 'لورد درنك Lord')]), new Promise(r => setTimeout(r, 3500))]).catch(() => {});
  const phone = innerWidth < 720;
  let dpr = Math.min(devicePixelRatio, phone ? 1.75 : 2);
  const H = 5;                       // نصف ارتفاع المشهد بالوحدات
  let D = lang === 'en' ? -1 : 1, W = 8, level = 0, bx = 0, bs = 1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
  cam.position.z = H / Math.tan(Math.PI / 12);

  /* ---- إضاءة استوديو ---- */
  {
    const e = new T.Scene(); e.background = C('#6f6c6b');
    const card = (x, y, z, w, h, i, c = '#fff') => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: C(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m) };
    card(-7, 3, 4, 2.6, 11, 11); card(-8.5, 2, 0, .8, 9, 5); card(8, 1, 2, 1.5, 10, 8, '#fff0dc'); card(-4.4, 0, 7, .9, 12, .03); card(5.6, 0, 6, 1.4, 12, .03); card(0, 9, 1, 9, 5, 2.4); card(0, -8, 0, 14, 14, .25); card(3, 2, 10, 3, 3, 1.4);
    scene.environment = new T.PMREMGenerator(R).fromScene(e, .02).texture;
    scene.environmentIntensity = .72;
  }
  const sun = new T.DirectionalLight('#fff3e2', 1.7); sun.position.set(-5, 7, 8); scene.add(sun);

  R.transmissionResolutionScale = phone ? .5 : .75;

  /* ---- أدوات بناء الأشكال ---- */
  const std = o => new T.MeshPhysicalMaterial({ roughness: .45, ...o });
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t };
  const nz = (x, y, z) => Math.sin(x * 1.7 + y * 2.3) * Math.sin(y * 1.9 - z * 2.1) * Math.sin(z * 1.6 + x * 1.3);
  // كرة نغيّر شكلها ولونها نقطة نقطة
  function blob(shape, color, half = false, d = 56) {
    const g = new T.SphereGeometry(1, d, d, 0, Math.PI * 2, 0, half ? Math.PI / 2 : Math.PI), p = g.attributes.position, col = new Float32Array(p.count * 3), v = new T.Vector3(), c = new T.Color();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone(); shape(v, n); p.setXYZ(i, v.x, v.y, v.z); color(c, n); c.toArray(col, i * 3) }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }
  const disc = (r, map, mat = {}) => { const m = new T.Mesh(new T.CircleGeometry(r, 56), std({ map, side: 2, ...mat })); return m };
  const group = (...m) => { const g = new T.Group(); g.add(...m); return g };

  /* رمّان */
  const pomSkin = std({ vertexColors: true, roughness: .34, clearcoat: .5, clearcoatRoughness: .3 });
  const pomShape = v => { const a = Math.atan2(v.z, v.x), r = 1 + .035 * Math.cos(a * 6) * (1 - v.y * v.y); v.x *= r; v.z *= r; v.y *= .92; if (v.y > .75) v.y += (v.y - .75) * .7 };
  const pomCol = (c, n) => c.set('#b3122c').lerp(C('#e2693f'), clamp(.35 + nz(n.x * 2, n.y * 2, n.z * 2) * .9 - n.y * .25, 0, .8));
  const pomG = blob(pomShape, pomCol), pomH = blob(v => { v.y *= -.95 }, pomCol, true);
  { const ix = pomH.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; pomH.computeVertexNormals() }
  const petal = new T.ConeGeometry(.13, .42, 4); petal.scale(1, 1, .45); petal.translate(0, .18, 0);
  const arilG = blob(v => { const t = (v.y + 1) / 2; v.x *= .72 * (1.05 - t * .45); v.z *= .72 * (1.05 - t * .45) }, (c, n) => c.set('#ff3a55').lerp(C('#8a0018'), clamp(.5 - n.y * .6, 0, 1)), false, 18);
  const arilM = std({ vertexColors: true, roughness: .08, clearcoat: 1, emissive: '#7a0015', emissiveIntensity: .45 });
  const pom = () => { const g = group(new T.Mesh(pomG, pomSkin)); for (let i = 0; i < 6; i++) { const m = new T.Mesh(petal, pomSkin.clone()); m.material.vertexColors = false; m.material.color.set('#b8402c'); const a = i / 6 * 6.283; m.position.set(Math.cos(a) * .17, .98, Math.sin(a) * .17); m.rotation.set(Math.sin(a) * .55, -a, -Math.cos(a) * .55, 'XYZ'); g.add(m) } return g };
  const pomFace = tex(512, 512, (x, w) => { x.fillStyle = '#f7d9a8'; x.fillRect(0, 0, w, w); x.translate(256, 256); for (let i = 0; i < 6; i++) { x.rotate(6.283 / 6); x.fillStyle = '#c21a36'; x.beginPath(); x.ellipse(0, -142, 92, 88, 0, 0, 7); x.fill() } });
  const pomHalf = () => {
    const f = disc(.99, pomFace); f.rotation.x = -Math.PI / 2;
    const n = 6 * 13, I = new T.InstancedMesh(arilG, arilM, n), o = new T.Object3D(); let k = 0;
    for (let s = 0; s < 6; s++) for (let j = 0; j < 13; j++) { const a = s / 6 * 6.283 + Math.PI / 6, q = Math.sqrt(j / 13) * .29, b = j * 2.4; o.position.set(Math.cos(a) * .55 + Math.cos(b) * q, .05, Math.sin(a) * .55 + Math.sin(b) * q); o.scale.setScalar(.115); o.rotation.set(rnd(3), rnd(3), rnd(3)); o.updateMatrix(); I.setMatrixAt(k++, o.matrix) }
    return group(new T.Mesh(pomH, pomSkin), f, I);
  };
  const aril = () => new T.Mesh(arilG, arilM);

  /* ليمون أسود */
  const limeG = blob((v, n) => { const u = nz(n.x * 2 + 3, n.y * 2, n.z * 2) * 1.6, r = 1 + nz(n.x * 3 + u, n.y * 3.4 - u, n.z * 2.7 + u) * .06 + nz(n.x * 9 + u * 4, n.y * 8 - u * 3, n.z * 10) * .008; v.multiplyScalar(r); v.y *= 1.06; if (n.y > .9) v.y += (n.y - .9) * 1.5 }, (c, n) => c.set('#6d4522').lerp(C('#23140b'), clamp(.45 + nz(n.x * 4 + n.y * 2, n.y * 3.3, n.z * 4.6 - n.x) * .8, 0, 1)), false, 90);
  const lime = () => new T.Mesh(limeG, std({ vertexColors: true, roughness: .62, clearcoat: .15 }));
  const citrus = (rind, pith, pulp, seg) => tex(512, 512, (x, w) => {
    x.fillStyle = rind; x.fillRect(0, 0, w, w); x.translate(256, 256); x.fillStyle = pith; x.beginPath(); x.arc(0, 0, 234, 0, 7); x.fill();
    for (let i = 0; i < 9; i++) { x.save(); x.rotate(i / 9 * 6.283); x.beginPath(); x.moveTo(0, -22); x.quadraticCurveTo(-66, -120, -66, -186); x.quadraticCurveTo(0, -232, 66, -186); x.quadraticCurveTo(66, -120, 0, -22); x.fillStyle = pulp; x.fill(); x.clip(); x.strokeStyle = seg; x.lineWidth = 3; for (let j = 0; j < 26; j++) { const a = rnd(.36, -.36), r = rnd(180, 50); x.beginPath(); x.moveTo(Math.sin(a) * r, -Math.cos(a) * r); x.lineTo(Math.sin(a) * (r + 34), -Math.cos(a) * (r + 34)); x.stroke() } x.restore() }
  });
  const slice = (map, rind) => () => { const s = new T.Mesh(new T.CylinderGeometry(1, 1, .16, 56, 1, true), std({ color: rind, roughness: .4 })), a = disc(1, map, { roughness: .22, clearcoat: .6 }), b = a.clone(); a.material.envMapIntensity = .45; a.rotation.x = -Math.PI / 2; a.position.y = .08; b.rotation.x = Math.PI / 2; b.position.y = -.08; return group(s, a, b) };
  const drySlice = slice(citrus('#5b3312', '#d9a660', '#a85a16', '#e5a24e'), '#5b3312'), lemon = slice(citrus('#f2c200', '#fff6cf', '#ffdc3d', '#fff3a6'), '#f2c200');

  /* مشمش */
  const crease = (v, n) => { const a = Math.atan2(n.z, n.x), k = Math.exp(-a * a * 26) * .11 * Math.sqrt(1 - n.y * n.y); v.multiplyScalar(1 - k); if (n.y > .8) v.y -= (n.y - .8) * .7 };
  const apCol = (c, n) => c.set('#ff9a2b').lerp(C('#e0401c'), clamp(n.x * .5 + n.y * .35 + nz(n.x * 3, n.y * 3, n.z * 3) * .5, 0, .85));
  const apM = std({ vertexColors: true, roughness: .55, sheen: 1, sheenColor: C('#ffd9a0'), sheenRoughness: .5 });
  const apG = blob(crease, apCol), apH = blob(v => { v.y *= -.95 }, apCol, true);
  { const ix = apH.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; apH.computeVertexNormals() }
  const apFace = tex(256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 20, 128, 128, 128); g.addColorStop(0, '#d9691a'); g.addColorStop(.45, '#ff9f2e'); g.addColorStop(.9, '#ffb84a'); g.addColorStop(1, '#ef7a22'); x.fillStyle = g; x.fillRect(0, 0, w, w) });
  const pitG = blob((v, n) => { v.multiplyScalar(1 + nz(n.x * 8, n.y * 8, n.z * 8) * .06); v.x *= .34; v.y *= .26; v.z *= .44 }, (c, n) => c.set('#7a3d17').lerp(C('#4a200a'), clamp(nz(n.x * 7, n.y * 7, n.z * 7) + .4, 0, 1)));
  const apricot = () => new T.Mesh(apG, apM);
  const apHalf = pit => () => { const f = disc(.99, apFace, { roughness: .25, clearcoat: .5 }); f.rotation.x = -Math.PI / 2; const g = group(new T.Mesh(apH, apM), f); if (pit) { const p = new T.Mesh(pitG, std({ vertexColors: true, roughness: .6 })); p.position.y = .06; g.add(p) } return g };

  /* نعناع وثلج */
  const leafG = (() => {
    const n = 40, m = 14, g = new T.PlaneGeometry(1, 1, m, n), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const s = p.getX(i) * 2, t = p.getY(i) + .5, saw = 1 + .07 * (((t * 13) % 1) - .5) * Math.abs(s), w = .5 * Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), .8) * saw; p.setXYZ(i, s * w, (t - .5) * 2, Math.abs(s) * .2 * w * 2 - Math.pow(t - .4, 2) * .7 + Math.sin(t * 34 - Math.abs(s) * 5) * .018 * Math.abs(s)); u.setXY(i, s / 2 + .5, t) }
    g.computeVertexNormals(); return g })();
  const leafT = tex(256, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1f8a34'); g.addColorStop(.5, '#58c04a'); g.addColorStop(1, '#1f8a34'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#a9e58a'; x.lineWidth = 6; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, h); x.stroke(); x.lineWidth = 2.5; for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(128, h - i * 50); x.quadraticCurveTo(128 + s * 70, h - i * 50 - 24, 128 + s * 128, h - i * 50 - 76); x.stroke() } });
  const leafM = std({ map: leafT, side: 2, roughness: .42, clearcoat: .35 });
  const leaf = () => new T.Mesh(leafG, leafM);
  const sprig = () => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const l = leaf(), h = group(l), k = 1 - (i >> 1) * .22; l.position.y = .85; h.scale.setScalar(k * .8); h.rotation.set(-.25, 0, (i % 2 ? 1 : -1) * (1.25 - (i >> 1) * .5)); h.position.set(0, (i >> 1) * .32 - .3, (i >> 1) * .12); g.add(h) } return g };
  const iceG = blob((v, n) => { const m = Math.pow(Math.pow(Math.abs(n.x), 7) + Math.pow(Math.abs(n.y), 7) + Math.pow(Math.abs(n.z), 7), -1 / 7); v.multiplyScalar(m * (1 + nz(n.x * 3, n.y * 3, n.z * 3) * .05) * .8) }, c => c.set('#fff'), false, 40);
  const ice = () => group(new T.Mesh(iceG, std({ color: '#d8fff6', transparent: true, opacity: .34, roughness: .12, depthWrite: false })), new T.Mesh(iceG, std({ color: '#000', roughness: .1, blending: T.AdditiveBlending, transparent: true, depthWrite: false, envMapIntensity: 2.2, clearcoat: 1 })));

  // [الدالة، الحجم، المكان الأفقي -1..1، العمق تحت السطح (0 = يطفو)، z]
  const SETS = [
    [[pomHalf, .92, .12, 0, .8], [pom, .95, .78, -.1, -.6], [pom, .62, -.9, 0, .2], [pomHalf, .6, .5, 2.3, -.4], [pom, .5, -.12, 2.6, -.8], ...[.3, .42, .6, .95, -.72, -.2, .02, -.95, .68, .22].map((x, i) => [aril, .17 + (i % 3) * .035, x, i % 2 ? 0 : 1 + i * .3, .9])],
    [[lime, .72, .14, 0, .8], [drySlice, .85, .82, 0, .2], [lime, .55, .55, .1, -.5], [drySlice, .7, -.88, .1, .3], [lime, .5, -.8, 2.2, 0], [drySlice, .62, .42, 2.3, .3], [lime, .42, .94, 1.7, .5], [lime, .38, -.1, 2.7, .2], [drySlice, .45, .3, 0, 1]],
    [[apHalf(1), .85, .12, 0, .8], [apricot, .82, .8, 0, -.4], [apricot, .6, .5, .1, .5], [apHalf(0), .62, -.9, 0, .4], [apricot, .55, -.78, 2.3, 0], [apHalf(1), .55, .4, 2.4, .3], [apricot, .45, .95, 2, .5], [apHalf(0), .5, -.1, 2.8, .2], [apricot, .36, .3, 0, 1]],
    [[sprig, .85, .14, 0, .8], [ice, .72, .8, .1, 0], [lemon, .78, .52, 0, .3], [ice, .6, -.9, .1, .3], [lemon, .6, -.8, 2.2, 0], [ice, .5, .36, 2.1, .2], [leaf, .55, .93, 0, .8], [leaf, .5, .66, 2.4, .5], [sprig, .5, -.12, 2.7, .2], [ice, .45, .27, 0, 1], [leaf, .42, -.68, 0, 1]],
  ];
  const bodies = SETS.map(set => { const g = new T.Group(); g.visible = false; scene.add(g);
    const list = set.map(([fn, s, x, d, z], i) => { const m = fn(); m.rotation.set(rnd(1, -.2), rnd(6), rnd(.7, -.7)); g.add(m); return { m, s, fx: x, d, z, x: 0, y: 0, vx: 0, vy: 0, w: rnd(.5, -.5), rx: m.rotation.x, rz: m.rotation.z, ph: rnd(6), wet: true } }); return { g, list } });

  /* ---- الزجاجة ---- */
  const curve = (pts, n = 90) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal').getPoints(n).map(p => new T.Vector2(Math.max(0, p.x), p.y));
  const outer = [[0, 0], [.8, .01], [1.02, .12], [1.1, .4], [1.1, 1.2], [1.1, 2.15], [1.03, 2.6], [.72, 3.1], [.47, 3.5], [.39, 4], [.39, 4.6], [.47, 4.66], [.47, 4.86], [.4, 4.9]];
  const bottleG = new T.LatheGeometry(curve(outer), 72), liquidG = new T.LatheGeometry(curve(outer.slice(0, 9).map(([r, y]) => [r * .925, y * .93 + .24]).concat([[.35, 3.75], [.33, 3.71], [0, 3.7]])), 64);
  const capG = (() => { const g = new T.CylinderGeometry(.5, .56, .3, 84, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > .45 && p.getY(i) < .14) { const k = 1 + .06 * Math.cos(Math.atan2(z, x) * 21); p.setX(i, x * k); p.setZ(i, z * k) } } g.computeVertexNormals(); return g })();
  // مكان الحبر الذهبي: يُرسم مرة لونًا ومرة خريطة معدن
  const gold = (x, w, h, c) => {
    x.strokeStyle = x.fillStyle = c; x.fillRect(0, 22, w, 9); x.fillRect(0, h - 20, w, 7);
    x.lineWidth = 8; x.beginPath(); x.arc(w / 2, 300, 268, 0, 7); x.stroke();
    for (const k of [.26, .74]) { x.save(); x.translate(w * k, 210); x.beginPath(); x.moveTo(-62, 40); x.lineTo(-76, -34); x.lineTo(-34, 2); x.lineTo(0, -58); x.lineTo(34, 2); x.lineTo(76, -34); x.lineTo(62, 40); x.closePath(); x.fill(); x.fillRect(-62, 52, 124, 12); for (const [a, b] of [[-76, -46], [0, -72], [76, -46]]) { x.beginPath(); x.arc(a, b, 11, 0, 7); x.fill() } x.restore() }
  };
  const label = f => tex(1536, 640, (x, w, h) => {
    x.fillStyle = '#fff4e2'; x.fillRect(0, 0, w, h);
    x.fillStyle = f.bg; x.beginPath(); x.arc(w / 2, 300, 262, 0, 7); x.fill();
    const wave = (y, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y + Math.sin(i / w * 6.283 * 4) * 26); x.lineTo(w, h); x.fill() };
    gold(x, w, h, '#d6a03c'); wave(450, '#d6a03c'); wave(462, f.liq); x.fillStyle = '#d6a03c'; x.fillRect(0, h - 20, w, 7);
    x.direction = lang === 'en' ? 'ltr' : 'rtl'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = f.word;
    x.font = lang === 'en' ? '178px Rakkas, serif' : '232px Rakkas, serif'; ui().label.forEach((l, i) => x.fillText(l, w / 2, 218 + i * 178));
    x.font = '700 26px Alexandria, sans-serif'; for (const k of [.26, .74]) { x.fillText(ui().net, w * k, 330); x.fillText(ui().ml, w * k, 372) }
    x.font = '500 22px Alexandria, sans-serif'; loc(f).parts.split(/[،,] ?/).forEach((l, i) => x.fillText(l, w * .07, 120 + i * 40));
    x.fillStyle = '#1a1210'; for (let i = 0, a = w * .9; i < 34; i++) { const q = 2 + (i * 7 % 5); x.fillRect(a, 120, q, 150); a += q + 2 + (i * 3 % 4) }
    x.fillStyle = f.on; x.font = '700 64px Alexandria, sans-serif'; x.fillText(loc(f).name, w / 2, 572);
    x.globalAlpha = .05; for (let i = 0; i < 2600; i++) { x.fillStyle = i % 2 ? '#000' : '#fff'; x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 12, 1) } });
  const foil = tex(1536, 640, (x, w, h) => { x.fillStyle = '#00a000'; x.fillRect(0, 0, w, h); gold(x, w, h, '#0040ff'); for (const [y, c] of [[450, '#0040ff'], [462, '#00a000']]) { x.fillStyle = c; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 8) x.lineTo(i, y + Math.sin(i / w * 6.283 * 4) * 26); x.lineTo(w, h); x.fill() } x.fillStyle = '#0040ff'; x.fillRect(0, h - 20, w, 7) }); foil.colorSpace = T.NoColorSpace;
  const labG = new T.CylinderGeometry(1.13, 1.13, 1.72, 90, 1, true, Math.PI * .02, Math.PI * 1.96); labG.rotateY(Math.PI);
  const capM = std({ metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 });
  const liqM = std({ roughness: .1, ior: 1.34, transmission: .6, thickness: 1.2, attenuationDistance: 2, specularIntensity: .35, envMapIntensity: .55 }), labM = std({ roughness: 1, metalness: 1, roughnessMap: foil, metalnessMap: foil, bumpMap: foil, bumpScale: -.6 });
  // ندى على الزجاج
  const dew = (() => {
    const w = 1024, hh = 1024, H0 = new Float32Array(w * hh);
    for (let k = 0; k < 2600; k++) { const x = rnd(w), y = rnd(hh), q = 2 + rnd() ** 5 * 15, st = 1 + rnd(.5); for (let j = -q * st | 0; j <= q * st; j++) for (let i = -q | 0; i <= q; i++) { const d = (i * i + j * j / st / st) / q / q; if (d < 1) { const n = ((y + j + hh) % hh | 0) * w + ((x + i + w) % w | 0); H0[n] = Math.max(H0[n], Math.sqrt(1 - d) * q * .55) } } }
    const px = new Uint8Array(w * hh * 4);
    for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const g = (a, b) => H0[((b + hh) % hh) * w + (a + w) % w], dx = g(x - 1, y) - g(x + 1, y), dy = g(x, y - 1) - g(x, y + 1), l = Math.hypot(dx, dy, 2), n = (y * w + x) * 4; px[n] = 127 + dx / l * 127; px[n + 1] = 127 + dy / l * 127; px[n + 2] = 127 + 254 / l; px[n + 3] = 255 }
    const t = new T.DataTexture(px, w, hh); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 1.4); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t })();
  const shell = new T.Mesh(bottleG, std({ color: '#000', roughness: .04, transparent: true, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, depthWrite: false, envMapIntensity: 1.7, clearcoat: .8, clearcoatRoughness: .02, normalMap: dew, normalScale: new T.Vector2(.8, .8) }));
  const rim = new T.Mesh(bottleG, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: C('#fff') } }, vertexShader: 'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 c;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.6);gl_FragColor=vec4(c,.05+f*.55);}' }));
  const cap = new T.Mesh(capG, capM); cap.position.y = 4.88;
  const lab = new T.Mesh(labG, labM); lab.position.y = 1.32;
  const liquid = new T.Mesh(liquidG, liqM);
  liquid.renderOrder = 1; lab.renderOrder = 1; rim.renderOrder = 2; shell.renderOrder = 3;
  // سماكة الرقبة، حافة السائل، حبّات الندى، وفقاعات داخل الزجاجة
  const throat = new T.Mesh(new T.LatheGeometry(curve([[.8, 2.75], [.6, 3.08], [.38, 3.5], [.3, 4], [.3, 4.7]], 40), 48), shell.material.clone()); throat.material.normalMap = null; throat.material.envMapIntensity = .8; throat.renderOrder = 2;
  const ring = new T.Mesh(new T.TorusGeometry(.345, .018, 10, 48), std({ transparent: true, opacity: .8, roughness: .1 })); ring.rotation.x = Math.PI / 2; ring.position.y = 3.745;
  const prof = curve(outer, 400), rad = y => { let b = prof[0]; for (const q of prof) if (Math.abs(q.y - y) < Math.abs(b.y - y)) b = q; return b.x };
  const BN = 330, beads = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), std({ transparent: true, opacity: .42, roughness: .02, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false }), BN); beads.renderOrder = 4;
  { const o = new T.Object3D(); for (let i = 0; i < BN; i++) { const onLab = i > 290, y = onLab ? rnd(2.1, .5) : rnd() < .2 ? rnd(.42, .1) : rnd(4.5, 2.24), a = rnd(6.283), q = .012 + rnd() ** 4 * .036, R0 = (onLab ? 1.132 : rad(y)) + .002; o.position.set(Math.sin(a) * R0, y, Math.cos(a) * R0); o.rotation.set(0, a, 0); o.scale.set(q, q * rnd(1.7, 1), q * .55); o.updateMatrix(); beads.setMatrixAt(i, o.matrix) } }
  const fizz = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), std({ transparent: true, opacity: .55, roughness: .05, emissive: '#fff', emissiveIntensity: .12 }), 60), fz = Array.from({ length: 60 }, () => ({ a: rnd(6.283), y: rnd(3.6, .3), v: rnd(.5, .2), s: rnd(.02, .008) })); fizz.renderOrder = 1; fizz.frustumCulled = false;
  const inner = group(liquid, ring, fizz, lab, cap, throat, rim, shell, beads); inner.position.y = -2.45;
  const bottle = group(inner); scene.add(bottle);
  let labels = FLAVORS.map(label);
  const dress = i => { const f = FLAVORS[i]; labM.map = labels[i]; labM.needsUpdate = true; liqM.color.set(f.liq); liqM.color.lerp(C('#fff'), .06); liqM.attenuationColor.set(f.liq); liqM.emissive.set(f.liq); liqM.emissiveIntensity = .38; ring.material.color.set(f.liq).lerp(C('#fff'), .5); beads.material.color.set(f.liq).lerp(C('#fff'), .72); fizz.material.color.set(f.liq).lerp(C('#fff'), .6); capM.color.set(f.word).lerp(C(f.liq), .5); rim.material.uniforms.c.value.set(f.liq).lerp(C('#fff'), .55) };

  // صور الزجاجات للأقسام الداخلية، ملتقطة من النموذج نفسه
  let fruits;
  const FO = new T.Object3D(), sim0 = (dt = 0) => { fz.forEach((b, i) => { b.y += b.v * dt; if (b.y > 3.66) b.y = .3; const q = b.y > 2.2 ? Math.min(.86, rad(b.y) * .915) : .9; FO.position.set(Math.sin(b.a) * q, b.y, Math.cos(b.a) * q); FO.scale.setScalar(b.s); FO.updateMatrix(); fizz.setMatrixAt(i, FO.matrix) }); fizz.instanceMatrix.needsUpdate = true };
  function snap() {
    const c2 = new T.PerspectiveCamera(20, .5, .1, 60); c2.position.set(0, .15, 16.2); c2.lookAt(0, .05, 0);
    R.setPixelRatio(1); R.setSize(520, 1040, false); const tr = liqM.transmission; liqM.transmission = 0; R.setClearColor(0, 0); bottle.position.set(0, 0, 0); bottle.scale.setScalar(1); bottle.rotation.set(0, -.08, 0);
    const hid = scene.children.filter(o => o !== bottle && o.visible && !o.isLight); hid.forEach(o => o.visible = false);
    sim0(); const out = FLAVORS.map((_, i) => { dress(i); liqM.emissiveIntensity = .22; R.render(scene, c2); return canvas.toDataURL('image/png') });
    if (!fruits) {
      bottle.visible = false; const si = sun.intensity, ei = scene.environmentIntensity; sun.intensity = 1.1; scene.environmentIntensity = .5; R.setSize(460, 460, false); const c3 = new T.PerspectiveCamera(24, 1, .1, 40); c3.position.set(0, 2.6, 6.6); c3.lookAt(0, 0, 0);
      fruits = [[pom, pomHalf], [lime, drySlice], [apricot, apHalf(1)], [sprig, lemon]].map(l => l.map((fn, k) => { const m = fn(); m.rotation.set(fn === sprig ? .2 : k ? .5 : .15, -.5, k ? -.12 : .1); m.scale.setScalar(1.06); if (fn === sprig) m.position.y = -.25; scene.add(m); R.render(scene, c3); scene.remove(m); return canvas.toDataURL('image/png') }));
      bottle.visible = true; sun.intensity = si; scene.environmentIntensity = ei;
    }
    liqM.transmission = tr; hid.forEach(o => o.visible = true); shop.shots(out, fruits);
  }
  snap();

  /* ---- الماء: نوابض على 200 نقطة ---- */
  const N = 200, h = new Float32Array(N), v = new Float32Array(N), HT = new Float32Array(N * 4), ht = new T.DataTexture(HT, N, 1, T.RGBAFormat, T.FloatType);
  const ix = x => clamp((x / W * .5 + .5) * (N - 1), 0, N - 1);
  const surf = x => { const i = ix(x), a = i | 0; return mix(HT[a * 4], HT[Math.min(N - 1, a + 1) * 4], i - a) };
  const poke = (x, f, r = .5) => { f *= Math.min(1, .35 + W / 12); const c = ix(x), k = r / W * .5 * N; for (let i = Math.max(0, c - k * 3 | 0); i < Math.min(N, c + k * 3); i++) v[i] += f * Math.exp(-(((i - c) / k) ** 2)) };

  /* ---- قطرات ---- */
  const DN = phone ? 170 : 300, drops = Array.from({ length: DN }, () => ({ on: 0 })), dm = new T.InstancedMesh(new T.SphereGeometry(1, 16, 12), std({ roughness: .03, clearcoat: 1, transparent: true, opacity: .86, envMapIntensity: 1.5 }), DN); let dk = 0;
  dm.frustumCulled = false; scene.add(dm);
  const spray = (x, y, n, pow, spread = 1, dx = 0) => { if (calm) return; for (let i = 0; i < n; i++) { const d = drops[dk = (dk + 1) % DN], a = (Math.random() - .5) * spread * 2; Object.assign(d, { on: 1, x: x + a * .9, y: y + Math.random() * .2, z: Math.random() * 2 - .4, vx: a * pow * .55 + dx, vy: pow * (.35 + Math.random() * .75), s: .025 + Math.random() ** 3 * .15 }) } };

  // تاج الرذاذ: غشاء سائل يرتفع ويتمزق
  const CU = 180, CV = 18, crG = new T.PlaneGeometry(1, 1, CU, CV), crown = new T.Mesh(crG, std({ side: 2, roughness: .04, clearcoat: 1, transparent: true, opacity: .8, envMapIntensity: 1.5 })); crown.visible = false; crown.frustumCulled = false; scene.add(crown);
  let cAge = 9, cPow = 1, cSeed = 0;
  const burst = p => { if (!calm) { cAge = 0; cPow = p; cSeed = Math.random() * 9 } };
  function crownStep(dt) {
    cAge += dt / .95; crown.visible = cAge < 1; if (cAge >= 1) return;
    const P = crG.attributes.position, up = Math.sin(Math.PI * Math.min(1, cAge * 1.02)) ** .8 * cPow, open = .95 + Math.sqrt(cAge) * 1.15;
    for (let j = 0, n = 0; j <= CV; j++) for (let i = 0; i <= CU; i++, n++) {
      const a = i / CU * 6.2832, q = j / CV, fin = .66 + .13 * Math.sin(a * 3 + cSeed) + .09 * Math.sin(a * 7 - cSeed * 2) + .2 * q * q * Math.sin(a * 13 + cSeed * 3 + Math.sin(a * 4) * .8), rr = open + q * q * (.5 + cAge * .9) * (.8 + .2 * fin);
      P.setXYZ(n, Math.cos(a) * rr, q * up * 1.9 * fin - .25 - (cAge > .6 ? (cAge - .6) * q : 0), Math.sin(a) * rr * .6);
    }
    P.needsUpdate = true; crG.computeVertexNormals(); crown.material.opacity = .62 * (1 - ss(.65, 1, cAge)); crown.position.set(bx, surf(bx) + .1, .1); crown.scale.setScalar(bs * .95);
  }

  /* ---- الخلفية والاسم ---- */
  const word = document.createElement('canvas'), wt = new T.CanvasTexture(word); wt.colorSpace = T.SRGBColorSpace; wt.generateMipmaps = false; wt.minFilter = T.LinearFilter;
  const U = { ht: { value: ht }, wt: { value: wt }, half: { value: new T.Vector2() }, t: { value: 0 }, bg: { value: C('#fff') }, disc: { value: C('#fff') }, dp: { value: new T.Vector3() }, A: { value: C('#fff') }, Ad: { value: C('#fff') }, B: { value: C('#fff') }, Bd: { value: C('#fff') }, sc: { value: null }, bt: { value: new T.Vector3() }, st: { value: new T.Vector4(0, 1, -99, -99) }, px: { value: .01 } };
  const VS = 'varying vec2 p,uv0;uniform vec2 half_;void main(){uv0=uv;p=position.xy*half_;gl_Position=vec4(position.xy,Z,1.);}'.replaceAll('half_', 'half1');
  const HEAD = `precision highp float;varying vec2 p,uv0;uniform vec2 half1;uniform sampler2D ht,wt,sc;uniform float t,px;uniform vec3 bg,disc,dp,A,Ad,B,Bd,bt;uniform vec4 st;
  vec4 hh(float x){float i=clamp((x/half1.x*.5+.5)*${N - 1}.,0.,${N - 1}.);float a=floor(i);return mix(texelFetch(ht,ivec2(int(a),0),0),texelFetch(ht,ivec2(int(min(a+1.,${N - 1}.)),0),0),i-a);}
  float hash(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
  float noise(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hash(vec2(i,1.)),hash(vec2(i+1.,1.)),f);}
  float web(vec2 q){vec2 g=floor(q),f=q-g;float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=vec2(i,j);float h1=hash(g+n);vec2 o=n+.5+.4*sin(t*(.5+h1)+vec2(h1*6.3,h1*39.))-f;float d=dot(o,o);if(d<a){b=a;a=d;}else if(d<b)b=d;}float e=smoothstep(.34,0.,sqrt(b)-sqrt(a));return e*e*e;}`;
  U.half1 = U.half;
  const quad = new T.PlaneGeometry(2, 2), pass = (fs, z) => new T.ShaderMaterial({ uniforms: U, vertexShader: VS.replace('Z', z), fragmentShader: HEAD + fs, depthTest: false, depthWrite: false });
  const back = new T.Mesh(quad, pass(`void main(){
    vec3 c=bg*(1.05-.16*length(p/half1*vec2(.6,.9)-vec2(-.2,.3)));
    float r=length(p-dp.xy);c=mix(c,disc,smoothstep(px,-px,r-dp.z));
    vec4 w=texture2D(wt,uv0);c=mix(c,w.rgb/max(w.a,.001),w.a);
    vec4 k=hh(p.x);float d=k.y-p.y;
    float v=clamp(d/max(k.y-k.x,.08),0.,1.4),z=1./(.35+v);
    float rp=sin(p.x*3.1*z+v*11.-t*2.1)*.5+sin(p.x*6.7*z-v*17.+t*2.7)*.3+sin(p.x*13.*z+v*29.-t*3.9)*.2;
    vec3 top=mix(A*1.25+.03,A*.7,smoothstep(.1,1.,v));
    top=mix(top,A*.7+bg*.42+.06,clamp((.62-.42*v)*(.75+.5*rp),0.,.8));
    top+=pow(max(rp,0.),5.)*.75*(1.-.4*v)*(.5+.5*noise(p.x*2.+t*.4));
    float el=length(vec2((p.x-bt.x)/bt.y,(p.y-mix(k.x,k.y,.42))/(bt.y*.2)));
    top+=bt.z*(smoothstep(.13,0.,abs(el-1.06))*.4+smoothstep(.1,0.,abs(el-1.42-.05*sin(t*2.)))*.16);
    c=mix(c,top,smoothstep(0.,px*1.5,d)*.93);c+=smoothstep(.028,0.,abs(d-.014))*.22*(.4+noise(p.x*3.-t));
    float e=k.w-p.y;c=mix(c,B*1.25+.05,smoothstep(0.,px*1.5,e));
    gl_FragColor=vec4(c,1.);}`, '.999'));
  back.frustumCulled = false; back.renderOrder = -10; scene.add(back);

  const fscene = new T.Scene(), fcam = new T.Camera();
  const front = new T.Mesh(quad, pass(`
    float cellb(vec2 q){vec2 g=floor(q),f=fract(q)-.5;float h1=hash(g);vec2 o=(vec2(h1,hash(g+2.))-.5)*.4;float R=.2+.24*fract(h1*13.),d=length(f-o);return step(.25,h1)*(smoothstep(R,R-.07,d)*.3+smoothstep(.07,0.,abs(d-R+.03))*.7+smoothstep(.1,0.,length(f-o-vec2(-.1,.12))));}
    float bub(vec2 q,float s,float sp){q.y-=t*sp;vec2 g=floor(q/s),f=fract(q/s)-.5;float r=hash(g);vec2 o=vec2(hash(g+3.)-.5,hash(g+7.)-.5)*.6;float rad=.05+.13*fract(r*17.);float d=length(f-o);return step(.72,r)*(smoothstep(rad,rad-.05,d)*.25+smoothstep(.045,0.,abs(d-rad))*.7+smoothstep(.05,0.,length(f-o-vec2(-.35,.35)*rad)));}
    vec3 wet(vec3 s,vec3 col,vec3 deep,float d,float y,float cover,float sl){
      float k=1.-exp(-y*.5);
      vec3 body=mix(col*1.1,deep,smoothstep(0.,1.,k*k*1.05));
      vec3 pass_=exp(-(1.08-min(col*1.15,1.))*(.42+y*.5));
      float w1=web(vec2(p.x*.95+y*.25,y*1.5-t*.12)),w2=web(vec2(p.x*1.7-y*.3+4.,y*2.4+t*.1));
      float ca=(w1*.75+w2*.45)*exp(-y*.55)*smoothstep(.05,.5,d);
      vec3 c=mix(s*pass_*(1.25+ca*1.2),body,cover+(1.-cover)*k*.62);
      float ray=noise(p.x*1.1+y*.42+t*.22)*noise(p.x*2.6+y*.6-t*.3);c+=col*ray*exp(-y*.36)*.8+(col*.8+.05)*ca*.13;
      float b=bub(p,.62,.42)+bub(p+9.,.34,.62)*.7+bub(p*1.+5.,.17,.8)*.35;c+=(col*.7+.14)*b*smoothstep(.15,.9,d)*.55;
      float fm=smoothstep(.42,.72,noise(p.x*1.6-t*.12)+.25*noise(p.x*7.));
      vec2 fq=vec2(p.x,-d*1.15);float foam=max(cellb(fq/.13),cellb(fq/.075+7.)*.8)*smoothstep(.24,.03,d)*fm;
      c=mix(c,col*.45+vec3(.55),foam*.72);
      float gl=pow(clamp(.5+.5*sin(p.x*2.3+sl*7.+t*.8)*noise(p.x*1.3-t*.5)*1.6,0.,1.),3.);
      c*=1.-.34*smoothstep(.16,.03,abs(d-.17));
      c+=(col*.7+.3)*smoothstep(.06,.0,abs(d-.045))*(.22+gl*1.3);c+=smoothstep(.022,0.,abs(d-.05))*gl*.8;
      return c;}
    void main(){
      vec4 k=hh(p.x),k2=hh(p.x+.06),k0=hh(p.x-.06);
      float la=length(vec2(1.,(k2.x-k0.x)/.12)),lb=length(vec2(1.,(k2.z-k0.z)/.12));
      float d=(k.x-p.y)/la,e=(k.z-p.y)/lb;
      float m=max(d,e);vec2 o=vec2(sin(p.y*3.1+t*1.3)+.6*sin(p.y*7.+p.x*2.-t*1.9),cos(p.x*2.7+t))*.0034*smoothstep(0.,.8,m);float sl=(k2.x-k0.x)/.12;o.x-=sl*.012*step(0.,m)*exp(-max(m,0.)*.8);o.y+=.006*smoothstep(0.,.1,m);
      vec3 s=texture2D(sc,uv0+o).rgb,c=s;
      // عمود السائل المنسكب: st = المركز، نصف العرض، أعلاه، أسفله
      if(p.y<st.z&&p.y>st.w){
        float ta=sqrt(clamp((st.z-p.y)/1.5,0.,1.))*sqrt(clamp((p.y-st.w)/.9,0.,1.));
        float hw=st.y*ta*(1.+.12*sin(p.y*1.1+t*8.)+.07*sin(p.y*2.9+t*15.)+1.1*exp(-max(p.y-k.x,0.)*2.2));
        float x=(p.x-st.x-.13*sin(p.y*.8+t*6.))/max(hw,.001);
        if(abs(x)<1.){
          float z=sqrt(1.-x*x),r1=noise(x*6.+3.+.4*sin(p.y+t*7.))*noise(p.y*.9+t*10.+x*2.5),r2=noise(x*15.)*noise(p.y*2.2+t*16.);
          vec3 q=texture2D(sc,uv0+vec2(-x*(1.-z)*.05+(r1-.25)*.02,(r2-.25)*.02)).rgb;
          vec3 e2=mix(q*exp(-(1.08-min(A*1.15,1.))*(.5+z*1.3))*1.25,mix(A*1.12,Ad,.62*(1.-z)),.84);
          e2+=(A*.95+.05)*r1*.5+(A*.5+.4)*pow(r2,2.)*.6;
          e2+=(A*.4+.6)*smoothstep(.1,0.,abs(x+.5+.08*sin(p.y*2.+t*9.)))*.42*(.3+r1);
          c=mix(c,e2,smoothstep(1.,1.-px*2./max(hw,.05),abs(x)));
          s=c;
        }
      }
      c=mix(c,wet(s,A,Ad,d,max(d,0.),.16,sl),smoothstep(0.,px*1.5,d));
      c=mix(c,wet(c,B,Bd,e,.5+(5.-p.y)*.16,.72,(k2.z-k0.z)/.12),smoothstep(0.,px*1.5,e));
      c=c/(1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.9);
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
      gl_FragColor=vec4(c+(hash(p*91.)-.5)/255.,1.);}`, '0.'));
  front.frustumCulled = false; fscene.add(front);
  let rt;

  /* ---- الحالة ---- */
  let cur = 0, next = -1, flood = 0, want = -1, lvl = 0, drain = 9, by = 0, bvy = 0, spin = 0, dive = 0, bwet = true, time = 0, mx = 0, my = 0, tx = 0, ty = 0;
  function paintWord() {
    const c = FLAVORS[cur], f = loc(c), w = hero.clientWidth, hh = hero.clientHeight, q = Math.min(dpr, 2), x = word.getContext('2d');
    if (word.width !== (w * q | 0) || word.height !== (hh * q | 0)) { word.width = w * q; word.height = hh * q; wt.dispose() } else x.clearRect(0, 0, word.width, word.height);
    x.setTransform(q, 0, 0, q, 0, 0); x.direction = D > 0 ? 'rtl' : 'ltr'; x.fillStyle = c.word; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
    const m = w < 720 || w < hh, area = m ? { l: w * .05, r: w * .95, t: 70, b: hh * .40 } : { l: w * (D > 0 ? .40 : .035), r: w * (D > 0 ? .965 : .60), t: hh * .11, b: hh * (f.lines.length > 1 ? .56 : .62) };
    const n = m ? 1 : f.lines.length, rows = m ? [f.name] : f.lines;
    x.font = '100px Rakkas, serif';
    const ms = rows.map(r => x.measureText(r)), wide = Math.max(...ms.map(k => k.actualBoundingBoxLeft + k.actualBoundingBoxRight)), up = Math.max(...ms.map(k => k.actualBoundingBoxAscent)), dn = Math.max(...ms.map(k => k.actualBoundingBoxDescent));
    const lead = 82, tall = up + dn + (n - 1) * lead, s = Math.min((area.r - area.l) / wide, (area.b - area.t) / tall);
    x.font = `${100 * s}px Rakkas, serif`;
    let y = area.t + (area.b - area.t - tall * s) * (m ? .3 : .6) + up * s;
    rows.forEach((r, i) => { const k = x.measureText(r), l = k.actualBoundingBoxLeft, rr = k.actualBoundingBoxRight; x.fillText(r, (n > 1 ? (!i === D > 0 ? area.r - rr : area.l + l) : (area.l + area.r) / 2 + (l - rr) / 2), y); y += lead * s });
    wt.needsUpdate = true;
  }
  function theme() { const f = FLAVORS[cur]; U.bg.value.set(f.bg); U.disc.value.set(f.disc); U.A.value.set(f.liq); U.Ad.value.set(f.deep); dm.material.color.set(f.liq); dm.material.emissive.set(f.liq); dm.material.emissiveIntensity = .3; crown.material.color.set(f.liq); crown.material.emissive.set(f.liq); crown.material.emissiveIntensity = .4; dress(cur); bodies.forEach((b, i) => b.g.visible = i === cur); paintWord(); shop.show(cur) }
  function place(fall) { bodies[cur].list.forEach((b, i) => { b.x = b.fx * D * W * .97; b.vx = 0; b.vy = 0; if (fall && b.d < .5) { b.y = 6.5 + i * .7; b.wet = false } else { b.y = level - b.d - (fall ? 3 : 0); b.wet = true } }) }
  // وضع السكون: السائل والزجاجة والفواكه في أماكنها بلا حركة دخول
  function rest() { place(false); drain = 9; by = level + (W < 5 ? .2 : 1.1); bvy = 0; spin = 0; dive = 0; bwet = false; endIntro() }
  // المقدمة: ينسكب السائل من الأعلى ويستقر، ثم تسقط الزجاجة والفواكه عليه
  let it = -1, drop = 0;
  function endIntro() { it = -1; drop = 0; U.st.value.set(0, 1, -99, -99); hero.classList.remove('intro') }
  function intro() { hero.classList.add('intro'); it = 0; drop = 1; by = 9; bvy = 0; spin = .75; bodies[cur].list.forEach((b, i) => { b.y = 6.6 + i * .8; b.vy = 0; b.wet = false }) }
  function pour(dt) {
    it += dt; const m = W < 5, cx = m ? 0 : bx, head = 6 - 26 * it * it, tail = it > 1.75 ? 7.5 - 30 * (it - 1.75) ** 2 : 9;
    if (tail < level - .5) U.st.value.set(0, 1, -99, -99); else U.st.value.set(cx, m ? .72 : 1.35, tail, Math.max(-7, head));
    if (it > .7 && tail > level + 1) {
      poke(cx, (Math.random() - .58) * 2.6, m ? .5 : 1); if (Math.random() < .5) spray(cx, surf(cx), 2, 5.2, m ? .9 : 1.6);
    }
    if (it > 1.5) hero.classList.remove('intro');
    if (it > 4) endIntro();
  }
  function resize() {
    const w = hero.clientWidth, hh = hero.clientHeight, m = w < 720 || w < hh; W = H * w / hh;
    R.setPixelRatio(dpr); R.setSize(w, hh, false); cam.aspect = w / hh; cam.updateProjectionMatrix();
    level = m ? -.35 : -.75; bx = m ? 0 : -D * W * .47; bs = m ? .82 : 1.12;
    U.half.value.set(W, H); U.px.value = 2 * H / (hh * dpr);
    U.dp.value.set(bx, m ? .2 : .55, m ? 2.35 : 3.35);
    rt?.dispose(); rt = new T.WebGLRenderTarget(w * dpr | 0, hh * dpr | 0, { type: T.HalfFloatType, samples: 4 }); U.sc.value = rt.texture;
    for (const s of bodies) for (const b of s.list) { b.m.scale.setScalar(b.s * (m ? .62 : 1)); b.x = b.fx * D * W * .97; b.m.visible = !(m && Math.abs(b.fx) < .16) }
    paintWord();
  }
  window.relang = () => {
    D = lang === 'en' ? -1 : 1; labels.forEach(t => t.dispose()); labels = FLAVORS.map(label); snap(); dress(cur); resize(); shop.tab(next >= 0 ? next : cur);
    if (next < 0) { rest(); sim(.01) } draw();
  };
  window.goFlavor = i => {
    if (it >= 0 && it < 2.9) { setTimeout(() => goFlavor(i), 300); return }
    if (i === cur && next < 0) return; shop.tab(i);
    if (next >= 0) { want = i; return }
    if (calm) { cur = i; theme(); place(false); return }
    next = i; flood = 0; info.classList.add('out'); U.B.value.set(FLAVORS[i].liq); U.Bd.value.set(FLAVORS[i].deep); dive = 1; bvy = 3.2;
  };
  window.jumpFlavor = i => { if (i === cur && next < 0) return; next = -1; want = -1; dive = 0; info.classList.remove('out'); cur = i; theme(); rest(); sim(.01); draw() };
  window.splashNow = () => { bvy -= 7; burst(.6); poke(bx, -5, .8); spray(bx, surf(bx), 26, 6) };
  function swap() {
    cur = next; next = -1; theme(); lvl = 7.5 - level; drain = 0; place(true);
    for (let i = 0; i < N; i++) { h[i] = 0; v[i] = (i / N - .5) * 9 }
    dive = 0; by = -9; bvy = 0; spin = 1; bwet = true; info.classList.remove('out');
    if (want >= 0 && want !== cur) { const w = want; setTimeout(() => goFlavor(w), 700) } want = -1;
  }

  function sim(dt) {
    time += dt; mx += (tx - mx) * dt * 5; my += (ty - my) * dt * 5;
    if (it >= 0) pour(dt);
    if (next >= 0) { flood += dt / .95; if (flood >= 1) swap() }
    drain += dt; const L = it >= 0 ? mix(-6.4, level, ss(.5, 2.05, it)) : level + (drain < 1.25 ? (7.5 - level) * (1 - ss(.05, 1.25, drain)) : 0);
    // موجات
    for (let i = 0; i < N; i++) { const l = h[Math.max(0, i - 1)], r = h[Math.min(N - 1, i + 1)]; v[i] += ((l + r - 2 * h[i]) * 1500 - h[i] * 9 - v[i] * 1.5) * dt }
    for (let i = 0; i < N; i++) h[i] = clamp(h[i] + v[i] * dt, -2.4, 2.4);
    const amp = (calm ? .3 : 1) * Math.min(1, W / 5), fx = mix(W + 2.5, -W - 3.5, flood * flood * .35 + flood * .65);
    for (let i = 0; i < N; i++) {
      const x = (i / (N - 1) * 2 - 1) * W, a = L + h[i] + amp * (.13 * Math.sin(x * .75 + time * 1.1) + .06 * Math.sin(x * 1.9 - time * 1.7) + .025 * Math.sin(x * 4.3 + time * 2.6));
      HT[i * 4] = a; HT[i * 4 + 1] = L + h[i] * .45 + .5 + amp * (.12 * Math.sin(x * .6 - time * .9 + 2) + .05 * Math.sin(x * 2.2 + time * 1.4));
      let b = -20; if (next >= 0) { const s = ss(fx - .9, fx + 1.5, D * x); b = mix(-7.5, 6.6, s) + s * (.35 * Math.sin(x * 1.6 + time * 9) + .16 * Math.sin(x * 4.4 - time * 13)) }
      HT[i * 4 + 2] = b; HT[i * 4 + 3] = b + .25;
    }
    if (next >= 0) { dm.material.color.set(FLAVORS[next].liq); dm.material.emissive.set(FLAVORS[next].liq); if (Math.abs(fx) < W + 1) { spray(D * (fx + .4), mix(-1, 4.6, Math.random()), 3, 4, .5, -7 * D); poke(D * (fx - 1.2), 1.6, .7) } }
    // الزجاجة
    const sy = L + .1 * Math.sin(time * 1.1) + (surf(bx) - L) * .15 + (W < 5 ? .2 : 1.1);
    if (drop) {
      if (it < 2.05) { by = 9; bvy = 0; spin = .75 } else bvy = Math.max(-12.5, bvy - 24 * dt);
      if (by - 2.3 * bs < surf(bx) && drop === 1) { drop = 2; burst(1.25); spray(bx, surf(bx), phone ? 60 : 110, 9.5, 1.6); poke(bx, -11, 1.1) }
      if (by < sy) drop = 0;
    } else if (dive) bvy -= 34 * dt; else { const g = drain < .55 ? 0 : 1; bvy += ((sy - by) * 17 * g - bvy * (by > sy + 1 ? .8 : 2.1)) * dt; if (g) bvy = clamp(bvy, -14, 15) }
    by += bvy * dt; if (by < -10) { by = -10; bvy = 0 }
    const tip = by + 1.4 * bs < surf(bx); if (bwet && !tip && !dive) { burst(clamp(Math.abs(bvy) / 8, .5, 1.25)); spray(bx, surf(bx), phone ? 46 : 80, clamp(Math.abs(bvy), 4, 9.5), 1.5); poke(bx, clamp(bvy, 0, 11), 1) } if (!bwet && tip && dive) { burst(.8); spray(bx, surf(bx), 40, 7.5, 1.2); poke(bx, -9, 1) } bwet = tip;
    if (Math.abs(bvy) > 1.5 && !dive) poke(bx, bvy * dt * -1.2 * Math.min(1, W / 6), 1.1);
    spin = Math.max(0, spin - dt / 2.1); const sp = 1 - (1 - spin) ** 3; const slope = (surf(bx + .8) - surf(bx - .8)) / 1.6;
    bottle.position.set(bx, by, .1); bottle.scale.setScalar(bs);
    bottle.rotation.set(-my * .16 + .06, mx * .55 - .15 + (1 - (1 - spin) ** 2.6) * 7 * (spin > 0) + Math.sin(time * .5) * .12, .13 + slope * .5 + Math.sin(time * .9) * .03 + (dive ? clamp(-bvy * .012, 0, .3) : 0));
    sim0(dt); crownStep(dt);
    // الفواكه
    for (const b of bodies[cur].list) {
      if (it >= 0 && it < 1.7) { b.m.position.set(b.x, 20, b.z); continue }
      const s = surf(b.x), goal = s - b.d + b.s * .12, r = b.s * (W < 4 ? .62 : 1);
      if (b.y > goal + r * .7) { b.vy -= 17 * dt; } else { b.vy += (clamp((goal - b.y) * 26, -30, 34) - b.vy * 4.2) * dt }
      const w = b.y < s; if (w !== b.wet) { b.wet = w; const f = Math.abs(b.vy); if (f > 3) { spray(b.x, s, 6 + r * 14 | 0, f * .6, r); poke(b.x, w ? -f * r * .9 : f * r * .4, r) } }
      if (next >= 0 && surf(b.x) > -9) { const i = ix(b.x) | 0; if (HT[i * 4 + 2] > b.y) b.vx -= 40 * D * dt }
      b.vx += ((b.fx * D * W * .97 - b.x) * (next >= 0 ? 0 : 1.2) - b.vx * 1.1) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      b.m.position.set(b.x, b.y, b.z);
      const sl = surf(b.x + .4) - surf(b.x - .4); b.m.rotation.y += b.w * dt * .5; b.m.rotation.z = b.rz + sl * .7 + Math.sin(time * .8 + b.ph) * .14; b.m.rotation.x = b.rx + .35 + Math.sin(time * .65 + b.ph * 2) * .14 + (b.wet ? 0 : (b.y - s) * .5);
    }
    U.bt.value.set(bx, 1.12 * bs, by - 2.4 * bs < surf(bx) && by + 1.6 * bs > surf(bx) && !dive ? 1 : 0);
    // القطرات
    drops.forEach((d, i) => { if (d.on) { d.vy -= 15 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.vy < 0 && d.y < surf(d.x) - .1 || d.y < -6) { d.on = 0; if (d.s > .06) poke(d.x, -d.s * 5, .2) } } O.position.set(d.x || 0, d.on ? d.y : -50, d.z || 0); const k = d.on ? 1 + Math.min(1, Math.hypot(d.vx, d.vy) * .06) : 1; O.scale.set(d.s / k ** .5 || .01, d.s * k || .01, d.s / k ** .5 || .01); O.rotation.z = d.on ? Math.atan2(-d.vx, d.vy) : 0; O.updateMatrix(); dm.setMatrixAt(i, O.matrix) });
    dm.instanceMatrix.needsUpdate = true; ht.needsUpdate = true; U.t.value = time;
  }
  const O = new T.Object3D();

  /* ---- تفاعل ---- */
  const at = e => { const r = canvas.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * 2 - 1), 1 - (e.clientY - r.top) / r.height * 2] };
  let px = 0, py = 0, sx = 0, s0 = 0;
  hero.addEventListener('pointermove', e => { const [x, y] = at(e); tx = x; ty = y; const f = Math.hypot(x - px, y - py); if (!calm && Math.abs(y * H - surf(x * W)) < 1) poke(x * W, clamp((y - py) * 34 + f * 9, -5, 5) * .5, .4); px = x; py = y });
  canvas.addEventListener('pointerdown', e => { sx = e.clientX; s0 = e.timeStamp });
  canvas.addEventListener('pointerup', e => { const d = e.clientX - sx, n = FLAVORS.length, c = next >= 0 ? next : cur; if (Math.abs(d) > 45) return goFlavor((c + (d * D > 0 ? 1 : n - 1)) % n); const [x, y] = at(e); if (Math.abs(x * W - bx) < 1.4 * bs && y * H < by + 3 * bs) return goFlavor((c + 1) % n); if (!calm) { poke(x * W, -7, .6); spray(x * W, surf(x * W), 22, 6.5) } });
  addEventListener('keydown', e => { const k = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (k && scrollY < innerHeight * .6) goFlavor(((next >= 0 ? next : cur) + k * D + FLAVORS.length) % FLAVORS.length) });

  /* ---- تشغيل ---- */
  const draw = () => { R.setRenderTarget(rt); R.render(scene, cam); R.setRenderTarget(null); R.render(fscene, fcam) };
  resize(); new ResizeObserver(() => { resize(); if (!live) draw() }).observe(hero);
  theme(); rest();
  let live = true, prev = performance.now(), slow = 0;
  const step = dt => { const n = Math.ceil(dt / .009); for (let i = 0; i < n; i++) sim(dt / n) };
  new IntersectionObserver(([e]) => { live = e.isIntersecting }).observe(hero);
  window.stage = { step, draw, stop() { live = false; R.setAnimationLoop(null) } };
  step(.02); draw(); if (!calm) { intro(); step(.01); draw() } canvas.classList.add('on');
  R.setAnimationLoop(now => {
    const raw = now - prev; prev = now; if (!live || document.hidden) return;
    step(clamp(raw / 1000, .001, .034)); draw();
    slow = raw > 26 && raw < 250 ? slow + 1 : Math.max(0, slow - 1); if (slow > 70 && dpr > 1) { dpr = Math.max(1, dpr - .4); slow = 0; resize() }
  });
}
