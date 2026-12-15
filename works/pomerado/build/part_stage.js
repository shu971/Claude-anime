// ================= APIもMCPもないサイトとAIをつなぐ（Pomerado、縦型 1080×1920） =================
// ネオンのサイバー床。冒頭：API/MCP のカードに✕ → 差し込み口（API/コネクタ/MCP）にプラグが刺さる → 古いサイトは差し込み口が閉じて✕
// 後半：ポメラドさんが紙にスクリプトを書き、金属の歯車の機械に装填。AIくんは短い伝票（ツールの実行）を送るだけで、機械がサイトと読み書きする。
// 上の約1/4（y<480）は空ける。字幕は SUB_Y。時刻は 1.1倍ナレーションの秒（動画では OFF 秒遅れ）。動きはすべて t だけで決まる。
const OFF = 0.35, XC = 120, SUB_Y = 1560;
const INK = '#1d2433', GREEN = '#16a35a', RED = '#e5484d', ORANGE = '#d97757', BLUE = '#2f6fe0', MINT = '#3cf0b0', CY = '#37d5ff', VIO = '#a68cff';
const T_ = { connect: 4.28, kantan: 8.64, tokoroga: 9.8, platform: 11.68, kokai: 13.32, muzu: 16.0, sokode: 18.56, pome: 20.98, tool: 23.92, tsukai: 26.32, url: 27.62, mazu: 30.72, cloud: 33.46, html: 35.82, owaru: 38.74, auto: 41.42, req: 43.96, data: 46.1, saigo: 47.86, mcp: 49.36, suruto: 52.16, kaki: 54.46, shiji: 55.7, browserop: 57.92, gamen: 60.22, pomenara: 62.37, onaji: 65.98, hayai: 67.99, token: 68.96, sarani: 71.3, naoshite: 74.11, tadashi: 77.78, mcpkara: 79.48, ura: 81.32, onajiku: 84.24, kiyaku: 85.9, futsu: 88.84, mushiro: 89.94, bot: 93.08, nanode: 95.74, fuka: 98.96, ban: 101.58, koushiki: 104.0, jibun: 106.04, sentaku: 107.44, end: 109.7 };
const HERO = [[T_.nanode, T_.koushiki]];
const PLACE = (t) => (inR(t, T_.connect, T_.tokoroga) || inR(t, T_.kokai, T_.sokode) ? 'plug' : 'work');
async function loadModels() {}
const NEONC = (c, k = 1.8, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, ...o });
function edges(geo, c, k, parent, x = 0, y = 0, z = 0) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false })); l.position.set(x, y, z); parent.add(l); return l; }
const glass = (c = '#0a1630', o = 0.92) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.3, transparent: true, opacity: o });
function nbox(w, h, d, fill, col, k, parent, x, y, z) { const g = new THREE.BoxGeometry(w, h, d); const m = mesh(g, glass(fill), parent, x, y, z); const e = edges(g, col, k, m); m.userData.e = e; return m; }
const steel = () => new THREE.MeshPhysicalMaterial({ color: '#c9ced6', metalness: 1.0, roughness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.2 });
function spurGeo(R, teeth, width, bore) {
  const m = (2 * R) / teeth, rt = R + m, rr = R - 1.25 * m, sh = new THREE.Shape(), step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) { const a = i * step; [[rr, a - step * 0.5], [rr, a - step * 0.27], [rt, a - step * 0.12], [rt, a + step * 0.12], [rr, a + step * 0.27]].forEach(([r, an], k) => { const x = Math.cos(an) * r, y = Math.sin(an) * r; i === 0 && k === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y); }); }
  sh.closePath(); const h = new THREE.Path(); h.absarc(0, 0, bore, 0, Math.PI * 2, true); sh.holes.push(h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -width / 2); return g;
}
function makeGear(R, teeth, width, parent, o = {}) {
  const g = grp(parent); const bore = o.bore ?? R * 0.22; mesh(spurGeo(R, teeth, width, bore), steel(), g).castShadow = true;
  const web = mesh(new THREE.CylinderGeometry(R * 0.72, R * 0.72, width * 0.5, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: '#9aa0a8', metalness: 1, roughness: 0.35, side: THREE.DoubleSide }), g); web.rotation.x = Math.PI / 2;
  const hub = mesh(new THREE.CylinderGeometry(R * 0.38, R * 0.38, width + (o.hub ?? 0.12), 48), steel(), g); hub.rotation.x = Math.PI / 2;
  const s = mesh(new THREE.CylinderGeometry(bore * 0.98, bore * 0.98, o.shaft ?? width + 0.3, 32), steel(), g); s.rotation.x = Math.PI / 2;
  return g;
}
function gridFloor(parent, x, z, size = 40, c = '#1d2f7a') { const gt = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#03050c'; q.fillRect(0, 0, w, h); q.strokeStyle = c; q.globalAlpha = 0.8; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 128, 0); q.lineTo(i * 128, h); q.moveTo(0, i * 128); q.lineTo(w, i * 128); q.stroke(); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(size / 2.5, size / 2.5); const f = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.4, metalness: 0.3 }), parent, x, 0.003, z, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; }
function windowTex(w, h, cols, rows, seed, lit, dimK = 0.62) { return canvasTex(w, h, (q) => { q.fillStyle = lit ? '#000000' : '#5a6270'; q.fillRect(0, 0, w, h); const cw = w / cols, rh = h / rows; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const on = hash(r, k, seed) > dimK; q.fillStyle = lit ? (on ? '#ffe2a0' : '#000000') : (hash(r, k, seed + 3) > 0.5 ? '#26324a' : '#1c2638'); q.fillRect(k * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.64, rh * 0.6); } }); }
function tower(parent, x, z, h, w, s, o = {}) { const t = grp(parent, x, 0, z); const tiers = o.tiers ?? [[1, 0.62], [0.82, 0.25], [0.62, 0.13]]; let y = 0; const segs = []; tiers.forEach(([f, hp], i) => { const hh = h * hp, ww = w * f; const m = new THREE.MeshStandardMaterial({ map: windowTex(256, 512, 10, Math.max(3, Math.round(hh * 9)), s * 10 + i, false), emissiveMap: windowTex(256, 512, 10, Math.max(3, Math.round(hh * 9)), s * 10 + i, true, o.dim ?? 0.62), emissive: new THREE.Color(o.glow ?? '#ffd98a'), emissiveIntensity: o.ei ?? 1.4, roughness: 0.35, metalness: 0.4 }); const b = mesh(new THREE.BoxGeometry(ww, hh, ww), [m, m, new THREE.MeshStandardMaterial({ color: '#3a4150', roughness: 0.6 }), m, m, m], t, 0, y + hh / 2, 0); b.castShadow = true; segs.push(b); y += hh; });
  if (o.antenna !== false) box(0.04, 0.5, 0.04, NEONC('#ff3b5a', 2), 0, y + 0.25, 0, t, false); if (o.ring !== false) { const r = mesh(new THREE.TorusGeometry(w * 0.71, 0.012, 6, 40), NEONC(o.ringC ?? CY, 2.4), t, 0, h * 0.62, 0, false); r.rotation.x = Math.PI / 2; } t.userData = { segs, h }; return t; }

// ---------- places ----------
const PLX = XC + 20; const DEV = [['API', '#7a3f9e', -0.55, -2.0], ['コネクタ', '#2f8f7f', 0.6, -0.55], ['MCP', '#d9772f', -0.2, 0.95]];
const PA = V(XC - 1.15, 0, 2.3), PM = V(XC + 0.25, 0, 0.1), PO = V(XC + 1.0, 0, -2.7), PDESK = V(XC + 1.25, 0, 1.55), PSH = V(XC - 0.85, 0, -1.25);
let hl, dl, bot, pome, PL = { devs: [] }, WK = {}, gears = [], belt1, belt2, boxes = [], sheets = [], scriptT, winT, cloudWin, magG, toolCube, ticket, binders = [], tos, tosT, miniBot, coinsA = [], coinsB = [], splitMon, splitMonT, wrench, tags = {}, oldT;
function buildLocations() {
  const g = grp(scene, PLX, 0, 0); PL.g = g; gridFloor(g, 0, 0, 24, '#3a3f4a');
  DEV.forEach(([lab, base, x, z], i) => {
    const d = grp(g, x, 0, z);
    rbox(1.25, 0.26, 1.25, 0.12, new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.08 }), 0, 0.13, 0, d);
    rbox(1.12, 0.1, 1.12, 0.08, new THREE.MeshPhysicalMaterial({ color: '#e9ebee', roughness: 0.3, clearcoat: 1.0, clearcoatRoughness: 0.08 }), 0, 0.29, 0, d);
    const ic = mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 256, (q) => { const cols = ['#ff7aa0', '#5fd0ff', '#ffd25a', '#7ce0a6']; if (i === 0) { q.lineWidth = 22; q.lineCap = 'round'; [[cols[1], 196], [cols[0], 150], [cols[2], 176]].forEach(([c, x2], k) => { q.strokeStyle = c; q.beginPath(); q.moveTo(60, 90 + k * 38); q.lineTo(x2, 90 + k * 38); q.stroke(); }); } else if (i === 1) cols.forEach((c, k) => { q.fillStyle = c; q.beginPath(); q.arc(90 + (k % 2) * 76, 90 + Math.floor(k / 2) * 76, 30, 0, 7); q.fill(); }); else { q.fillStyle = cols[3]; q.beginPath(); q.roundRect(56, 56, 144, 144, 34); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(128, 128, 34, 0, 7); q.fill(); } }) }), d, -0.2, 0.345, 0.22, false); ic.rotation.x = -Math.PI / 2;
    const port = grp(d, 0.15, 0.34, -0.22); rbox(0.66, 0.16, 0.34, 0.06, new THREE.MeshPhysicalMaterial({ color: '#16181d', roughness: 0.3, clearcoat: 1.0 }), 0, 0.08, 0, port);
    const rim = mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 48), NEONC(MINT, 2.2), port, 0, 0.165, 0, false); rim.rotation.x = Math.PI / 2; rim.scale.set(1.75, 0.62, 1);
    mesh(new THREE.BoxGeometry(0.36, 0.01, 0.04), new THREE.MeshBasicMaterial({ color: '#e8eef5' }), port, 0, 0.168, 0, false);
    PL.devs.push({ d, port, rim, lab, x, z });
  });
  const plug = grp(scene); rbox(0.5, 0.22, 0.26, 0.08, new THREE.MeshPhysicalMaterial({ color: '#20232a', roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05 }), 0, 0.26, 0, plug);
  rbox(0.4, 0.14, 0.2, 0.05, new THREE.MeshPhysicalMaterial({ color: '#d8f4ff', roughness: 0.05, transmission: 0.9, thickness: 0.2, transparent: true, opacity: 0.55, clearcoat: 1 }), 0, 0.09, 0, plug);
  mesh(new THREE.BoxGeometry(0.3, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.9, roughness: 0.2 }), plug, 0, 0.02, 0); PL.plug = plug;
  PL.cableM = NEONC(MINT, 1.6); PL.cable = mesh(new THREE.BufferGeometry(), PL.cableM, scene, 0, 0, 0, false);
  PL.key = new THREE.SpotLight('#ffffff', 16, 14, 0.7, 0.6); PL.key.position.set(PLX + 1.5, 6, 4); PL.key.target.position.set(PLX, 0, 0); PL.key.castShadow = true; scene.add(PL.key, PL.key.target);
  // ---- workshop on the cyber floor, a night city behind ----
  const w = grp(scene, XC, 0, 0); WK.g = w; gridFloor(w, 0, -2, 50);
  { const N = 400, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = -30 + ((i * 7919) % 600) / 10; pos[i * 3 + 1] = 6 + ((i * 104729) % 200) / 10; pos[i * 3 + 2] = -40 + ((i * 1299709) % 260) / 10; } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); w.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.08, color: '#8fa6ff' }))); }
  [[-4.2, -8.5, 5.2, 1.0], [-2.6, -9.8, 6.4, 0.9], [-1.0, -8.2, 4.4, 1.0], [2.4, -9.5, 6.8, 0.95], [3.9, -8.0, 4.8, 1.0], [5.6, -10.0, 7.2, 0.9], [-5.8, -10.5, 6.0, 0.9], [0.6, -11.0, 7.6, 0.9]].forEach(([x, z, h, ww], i) => tower(w, x, z, h, ww, i + 1));
  oldT = tower(w, PO.x - XC, PO.z, 3.6, 1.15, 31, { tiers: [[1, 0.24], [1, 0.24], [0.94, 0.2], [0.9, 0.18], [0.8, 0.14]], dim: 0.9, ei: 0.7, glow: '#c9b0ff', ring: false, antenna: false });
  tags.old = signPlate('古いサイト', 1.0, 0.24, '#2a2240', '#e6dcff', 60, w); tags.old.position.set(PO.x - XC, 4.0, PO.z + 0.6);
  const M0 = grp(w, PM.x - XC, 0, PM.z); WK.machine = M0; nbox(1.5, 1.15, 0.9, '#071c18', MINT, 2.2, M0, 0, 0.62, 0); nbox(1.6, 0.1, 1.0, '#0a2420', MINT, 1.6, M0, 0, 0.05, 0);
  const gA = makeGear(0.36, 24, 0.12, M0); gA.position.set(-0.3, 0.68, 0.5); const gB = makeGear(0.2, 14, 0.12, M0); gB.position.set(-0.3 + 0.36 + 0.2 + 0.035, 0.75, 0.5); const gC = makeGear(0.17, 12, 0.12, M0); gC.position.set(-0.3 + 0.06, 0.68 - 0.36 - 0.17 + 0.02, 0.5);
  gears = [{ g: gA, n: 24, s: 1 }, { g: gB, n: 14, s: -1, ph: Math.PI / 14 }, { g: gC, n: 12, s: -1, ph: Math.PI / 12 }];
  WK.hopper = mesh(new THREE.CylinderGeometry(0.3, 0.09, 0.34, 32, 1, true), steel(), M0, -0.45, 1.38, 0.0); WK.hopper.material.side = THREE.DoubleSide;
  WK.lamp = mesh(new THREE.SphereGeometry(0.07, 16, 12), NEONC('#3cf07a', 2.0), M0, 0.55, 1.3, 0.3, false);
  const beltT = canvasTex(128, 32, (q) => { q.fillStyle = '#0b1a24'; q.fillRect(0, 0, 128, 32); q.fillStyle = '#1c5a66'; q.fillRect(0, 0, 14, 32); }); beltT.wrapS = beltT.wrapT = THREE.RepeatWrapping;
  const beltTo = (a, b) => { const d = b.clone().sub(a), L = d.length(); const gg = grp(scene, (a.x + b.x) / 2, 0.08, (a.z + b.z) / 2); gg.rotation.y = Math.atan2(d.x, d.z) + Math.PI / 2; const t = beltT.clone(); t.repeat.set(L * 3, 1); t.needsUpdate = true; const m = mesh(new THREE.PlaneGeometry(L, 0.3), new THREE.MeshBasicMaterial({ map: t }), gg, 0, 0.02, 0, false); m.rotation.x = -Math.PI / 2; const rails = [-0.16, 0.16].map((z) => box(L, 0.04, 0.03, NEONC(MINT, 2.2), 0, 0.03, z, gg, false)); gg.userData = { a, b, t, rails }; return gg; };
  belt1 = beltTo(V(PM.x + 0.45, 0, PM.z - 0.5), V(PO.x - 0.25, 0, PO.z + 0.65)); belt2 = beltTo(V(PA.x + 0.35, 0, PA.z - 0.45), V(PM.x - 0.55, 0, PM.z + 0.5));
  for (let i = 0; i < 6; i++) { const b = nbox(0.16, 0.12, 0.16, '#2a2208', '#f4c34a', 2.6, scene, 0, 0, 0); b.visible = false; boxes.push(b); }
  const dk = grp(w, PDESK.x - XC, 0, PDESK.z); WK.desk = dk; nbox(0.95, 0.05, 0.55, '#0c1d2a', MINT, 1.6, dk, 0, 0.55, 0); [-0.42, 0.42].forEach((x) => box(0.04, 0.55, 0.5, glass('#0c1d2a'), x, 0.27, 0, dk));
  scriptT = dynTex(360, 480); for (let i = 0; i < 2; i++) { const m = mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshBasicMaterial({ map: scriptT.t, toneMapped: false, side: THREE.DoubleSide }), scene, 0, 0, 0, false); m.visible = false; sheets.push(m); }
  const sh = grp(w, PSH.x - XC, 0, PSH.z); WK.shelf = sh; nbox(1.1, 1.3, 0.35, '#08121e', CY, 1.4, sh, 0, 0.65, 0); [0.45, 0.9].forEach((y) => box(1.0, 0.03, 0.3, NEONC(CY, 0.8), 0, y, 0.02, sh, false));
  for (let i = 0; i < 9; i++) binders.push(rbox(0.1, 0.32, 0.26, 0.01, M({ color: ['#3cc48f', '#4f7cc0', '#e0b54a', '#c96a5a'][i % 4], roughness: 0.5 }), -0.4 + (i % 5) * 0.17, (i < 5 ? 0.63 : 1.08), 0.02, sh));
  winT = dynTex(640, 420); cloudWin = mesh(new THREE.PlaneGeometry(1.4, 0.92), new THREE.MeshBasicMaterial({ map: winT.t, toneMapped: false, side: THREE.DoubleSide }), scene, PO.x - 0.6, 1.7, PO.z + 1.4, false); cloudWin.rotation.y = -0.2; cloudWin.visible = false;
  magG = grp(scene); { mesh(new THREE.TorusGeometry(0.17, 0.028, 12, 40), NEONC(MINT, 2.2), magG); mesh(new THREE.CircleGeometry(0.16, 32), new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.25 }), magG, 0, 0, 0, false); const hd = mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.26, 12), NEONC(MINT, 1.6), magG, 0.17, -0.17, 0); hd.rotation.z = Math.PI / 4; } magG.visible = false;
  toolCube = grp(scene); nbox(0.2, 0.2, 0.2, '#1a1340', '#ff9a3c', 3.0, toolCube, 0, 0, 0); toolCube.visible = false;
  ticket = mesh(new THREE.PlaneGeometry(0.42, 0.2), new THREE.MeshBasicMaterial({ toneMapped: false, transparent: true, side: THREE.DoubleSide, map: canvasTex(420, 200, (q) => { rrP(q, 4, 4, 412, 192, 18, '#fff7e0', '#ff9a3c', 8); txt(q, '売上を取ってきて', 210, 104, 44, INK, 900, 'center'); }) }), scene, 0, 0, 0, false); ticket.visible = false;
  miniBot = grp(scene); { const m = NEONC('#ff5a6a', 2.2); mesh(new THREE.BoxGeometry(0.14, 0.12, 0.1), m, miniBot, 0, 0.16, 0); mesh(new THREE.BoxGeometry(0.1, 0.1, 0.06), m, miniBot, 0, 0.06, 0); } miniBot.visible = false;
  tosT = dynTex(400, 300); tos = mesh(new THREE.PlaneGeometry(0.9, 0.68), new THREE.MeshBasicMaterial({ map: tosT.t, toneMapped: false, side: THREE.DoubleSide }), scene, PO.x - 0.9, 0.75, PO.z + 1.2, false); tos.rotation.y = 0.15; tos.visible = false;
  splitMonT = dynTex(480, 320); splitMon = mesh(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshBasicMaterial({ map: splitMonT.t, toneMapped: false, side: THREE.DoubleSide }), scene, PA.x + 0.85, 0.95, PA.z + 0.1, false); splitMon.rotation.y = -0.9; splitMon.visible = false;
  const coinM = [M({ color: '#fbe08a', metalness: 0.3, roughness: 0.4 }), M({ color: '#d9a640', metalness: 0.3, roughness: 0.4 })];
  for (let i = 0; i < 10; i++) { coinsA.push(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 24), coinM[i % 2], scene)); coinsB.push(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 24), coinM[i % 2], scene)); }
  wrench = grp(scene); { const m = NEONC('#f4c34a', 2.0); box(0.05, 0.36, 0.04, m, 0, 0, 0, wrench, false); const r = mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 20, Math.PI * 1.5), m, wrench, 0, 0.2, 0, false); r.rotation.z = -Math.PI * 0.25; } wrench.visible = false;
  tags.pome = signPlate('Pomerado', 0.9, 0.22, '#0b2a22', '#7fffd4', 70); tags.tool = signPlate('MCPツール', 0.8, 0.2, '#2a1a08', '#ffd27a', 56);
  WK.lights = [new THREE.PointLight('#37d5ff', 26, 6), new THREE.PointLight('#ff4fd8', 18, 6)]; WK.lights[0].position.set(PM.x - 1.3, 1.6, PM.z + 1.6); WK.lights[1].position.set(PM.x + 1.3, 1.4, PM.z + 1.4); scene.add(...WK.lights);
  hl = new THREE.HemisphereLight('#c9dcff', '#2a2440', 1.0); scene.add(hl); dl = new THREE.DirectionalLight('#fff0dc', 2.2); scene.add(dl, dl.target); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); Object.assign(dl.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); dl.shadow.bias = -0.0004; dl.shadow.normalBias = 0.02;
}
function buildCast() { buildBotFaces(); bot = makeBot('#d97757'); pome = makeBot('#3cc48f'); rbox(0.3, 0.05, 0.26, 0.02, M({ color: '#2c3340' }), 0, 0.17, 0.02, pome.head); }
// ---------- screens ----------
const SCRIPTL = ['open("/sales")', 'click("一覧")', 'rows = read(".table")', 'return rows'];
function drawScript(g, t) { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 360, 480); g.fillStyle = '#e8e2d0'; for (let i = 0; i < 9; i++) g.fillRect(20, 70 + i * 44, 320, 2); txt(g, 'script', 24, 36, 30, '#3cc48f', 900); const n = clamp((t - 39.2) / 0.55, 0, 4); SCRIPTL.forEach((s, i) => { if (i < Math.floor(n)) txt(g, s, 24, 92 + i * 88, 28, INK, 800); else if (i === Math.floor(n)) txt(g, typed(s, n - i, 0, 1), 24, 92 + i * 88, 28, INK, 800); }); }
function drawWin(g, t) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 640, 420); g.fillStyle = '#e8edf5'; g.fillRect(0, 0, 640, 50); rrP(g, 70, 10, 500, 30, 15, '#fff'); txt(g, 'https://old-shop.example/sales', 320, 26, 20, '#555', 600, 'center');
  g.fillStyle = '#d6dbe6'; g.fillRect(30, 70, 580, 50); for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#eef1f6' : '#f7f8fb'; g.fillRect(30, 140 + i * 50, 580, 46); g.fillStyle = '#c4c8cf'; g.fillRect(50, 158 + i * 50, 200, 10); g.fillRect(400, 158 + i * 50, 120, 10); }
  const x = seg(t, T_.html, T_.html + 0.6); if (x > 0) { g.globalAlpha = x; g.fillStyle = 'rgba(10,20,40,.85)'; g.fillRect(0, 50, 640, 370); ['<table class="sales">', '  <tr><td>4/1</td><td>12,000</td>', '  <tr><td>4/2</td><td>9,800</td>', '</table>', 'GET /api/v1/sales?page=1  200'].forEach((s, i) => txt(g, s, 30, 90 + i * 64, 26, i === 4 ? '#ffd27a' : '#7fffd4', 700)); g.globalAlpha = 1; } }
function drawManual(g, t) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 480, 320); g.fillStyle = '#e8edf5'; g.fillRect(0, 0, 480, 40); for (let i = 0; i < 4; i++) { g.fillStyle = '#c4c8cf'; g.fillRect(30, 70 + i * 50, 300 - i * 40, 14); } const c = (t * 0.9) % 1; g.fillStyle = '#2f6fe0'; g.beginPath(); g.arc(80 + c * 300, 90 + (Math.floor(t * 0.9) % 4) * 50, 12, 0, 7); g.fill(); }
function drawTos(g, t) { g.fillStyle = '#fffdf4'; g.fillRect(0, 0, 400, 300); txt(g, '利用規約', 200, 40, 40, INK, 900, 'center'); for (let i = 0; i < 3; i++) { g.fillStyle = '#c9ccd3'; g.fillRect(30, 90 + i * 34, 330 - i * 40, 10); } const k = fin(t, T_.kiyaku + 0.3, 0.3); if (k > 0) { g.globalAlpha = k; g.fillStyle = 'rgba(229,72,77,.2)'; g.fillRect(16, 196, 368, 70); g.globalAlpha = 1; } txt(g, '自動アクセス禁止', 200, 232, 36, k > 0 ? RED : '#888', 900, 'center'); }

// ---------- helpers ----------
function fly(m, t, a, d, from, to, arc, o = {}) { const k = seg(t, a, a + d); if (t < a || t > (o.until ?? a + d)) return false; const q = eIO(k); m.visible = true; m.position.copy(from).lerp(to, q); m.position.y += Math.sin(Math.PI * k) * arc; m.rotation.set(lerp(o.rx0 ?? 0, o.rx1 ?? 0, q), o.ry ?? 0, (o.spin ?? 0) * q); m.scale.setScalar(lerp(o.s0 ?? 1, o.s1 ?? 1, q)); return true; }
const beltPos = (b, u, rev) => { const { a, b: e } = b.userData; return (rev ? e.clone().lerp(a, u) : a.clone().lerp(e, u)).setY(0.18); };
const RUN = (t) => (inR(t, 53.2, T_.browserop) || inR(t, 62.4, T_.sarani) || inR(t, 75.6, 77.8) || inR(t, T_.ura, T_.nanode) || t > T_.koushiki ? 1 : 0);
const BROKEN = (t) => inR(t, 72.4, 75.4);
const handOf = (R) => { R.root.updateMatrixWorld(true); return R.arms[1].g.localToWorld(V(0, -0.13, 0)); };

// ---------- animation ----------
function plugAnim(t) {
  const on = PLACE(t) === 'plug'; PL.g.visible = on; PL.key.visible = on; PL.plug.visible = false; PL.cable.visible = false; if (!on) return;
  const closing = t >= T_.kokai;
  PL.devs.forEach((D, i) => { const up = closing ? 1 - eIO(seg(t, 13.7 + i * 0.15, 14.3 + i * 0.15)) : eOut(seg(t, 4.5 + i * 0.4, 5.0 + i * 0.4)); D.port.position.y = 0.34 - 0.22 * (1 - up); D.port.scale.set(1, Math.max(0.02, up), 1); const lit = inR(t, 7.4, T_.tokoroga); D.rim.material.color.set(MINT).multiplyScalar(i === 2 && lit ? 2.6 + Math.sin(t * 8) * 0.4 : closing ? 0.6 : 1.6); });
  const sad = t >= T_.muzu; poseBot(bot, t, { x: PLX + 0.85, y: 0, z: 2.0, s: 1.45, ry: -0.55, face: sad ? 'blank' : t > T_.kantan - 0.2 && !closing ? 'happy' : closing ? 'wow' : 'normal', offer: sad ? 0.3 : 1, nod: sad ? 0.3 : 0, sway: sad ? -0.1 : 0, hop: inR(t, 8.7, 9.3) ? Math.sin(Math.PI * seg(t, 8.7, 9.3)) * 0.08 : 0 });
  const D = PL.devs[2]; const k = eIO(seg(t, 5.9, 7.4)), out = closing ? eIO(seg(t, 13.45, 13.95)) : 0, droop = closing ? seg(t, 14.0, 15.0) : 0;
  const tip = V(PLX + D.x + 0.15, 0.5 + lerp(1.3, 0, k) + out * 0.9 - droop * 1.35, D.z - 0.22 + droop * 0.45); PL.plug.visible = t > 5.6; PL.plug.position.copy(tip); PL.plug.position.y = Math.max(0.05, PL.plug.position.y); PL.plug.rotation.set(droop * 1.3, 0, 0);
  if (t > 5.6) { const h = handOf(bot), c = new THREE.CatmullRomCurve3([PL.plug.position.clone().add(V(0, 0.38 * (1 - droop), droop * 0.3)), PL.plug.position.clone().add(V(0.05, 1.0 * (1 - droop) + 0.15, 0.2)), h.clone().add(V(0.1, 0.7 * (1 - droop * 0.6), -0.1)), h]); PL.cable.geometry.dispose(); PL.cable.geometry = new THREE.TubeGeometry(c, 64, 0.045, 10, false); PL.cable.visible = true; PL.cableM.color.set(closing ? '#5a6a74' : MINT).multiplyScalar(closing ? 1.0 : t > 7.45 ? 2.4 + 0.6 * Math.sin(t * 6) : 1.4); }
}
function animate(t) {
  const pl = PLACE(t), wk = pl === 'work'; WK.g.visible = wk; WK.lights.forEach((l) => (l.visible = wk)); [belt1, belt2].forEach((b) => (b.visible = wk && t >= T_.sokode));
  [toolCube, ticket, magG, cloudWin, wrench, miniBot, tos, splitMon, tags.old, tags.pome, tags.tool, ...boxes, ...sheets, ...coinsA, ...coinsB].forEach((m) => (m.visible = false)); pome.root.visible = false;
  plugAnim(t); if (!wk) return;
  const shop = t >= T_.sokode; WK.machine.visible = WK.desk.visible = WK.shelf.visible = shop; if (shop) WK.machine.scale.setScalar(Math.max(0.001, Math.min(1, popS(t, T_.sokode + 0.1, 0.5))));
  oldT.userData.segs.forEach((b, i) => { const sh = t > T_.sarani ? eIO(seg(t, 71.6 + i * 0.08, 72.3 + i * 0.08)) : 0; b.position.x = Math.sin(sh * Math.PI) * 0.35 * (i % 2 ? 1 : -1); b.rotation.y = sh * (i % 2 ? 0.3 : -0.2); b.material[0].emissiveIntensity = inR(t, T_.tokoroga, T_.kokai) ? 0.4 + 0.4 * Math.abs(Math.sin(t * 7 + i)) : 0.7; b.material[0].emissive.set(inR(t, T_.mcpkara, T_.nanode) ? '#ff6a7a' : '#c9b0ff'); });
  tags.old.visible = inR(t, T_.tokoroga, T_.kokai); if (tags.old.visible) tags.old.scale.setScalar(Math.max(0.001, popS(t, T_.tokoroga + 0.3)));
  if (t < T_.connect) poseBot(bot, t, { x: PA.x, y: 0, z: PA.z, s: 1.45, ry: 0.45, face: 'wow', tilt: 0.2 });
  else poseBot(bot, t, { x: PA.x, y: 0, z: PA.z, s: shop ? 1.45 : 0, ry: 0.45, face: inR(t, T_.gamen, T_.pomenara) ? 'dizzy' : inR(t, T_.shiji, T_.browserop) || t > T_.jibun ? 'happy' : 'normal', offer: winA(t, T_.url, T_.mazu) + winA(t, T_.suruto, 53.6), raise: winA(t, T_.jibun, T_.end) * 0.7, look: inR(t, T_.browserop, T_.pomenara) ? 0.7 : 0 });
  const pk = popS(t, T_.sokode + 0.2, 0.45), pw = inR(t, T_.owaru, T_.saigo) ? 'desk' : inR(t, 72.0, 76.0) ? 'belt' : 'machine';
  const pp = pw === 'desk' ? V(PDESK.x - 0.05, 0, PDESK.z - 0.55) : pw === 'belt' ? V(PM.x + 0.95, 0, PM.z - 0.85) : V(PM.x - 1.0, 0, PM.z + 0.75);
  if (shop) poseBot(pome, t, { x: pp.x, y: 0, z: pp.z, s: 1.35 * pk, ry: pw === 'desk' ? 0.15 : pw === 'belt' ? -0.4 : 0.35, face: inR(t, T_.mazu, T_.owaru) || BROKEN(t) ? 'wow' : 'happy', type: pw === 'desk' && t > 39.0 ? 1 : 0, hold: inR(t, T_.cloud, T_.owaru) ? 1 : 0, raise: winA(t, T_.sokode + 0.6, T_.pome) });
  const run = RUN(t), spd = inR(t, T_.onaji, T_.sarani) || inR(t, T_.mushiro, T_.nanode) ? 3 : 1, ang = run ? t * 1.6 * spd : 0;
  gears.forEach((G) => { G.g.rotation.z = (G.ph ?? 0) + G.s * ang * (24 / G.n) * 0.25; }); WK.lamp.material.color.set(BROKEN(t) ? (Math.sin(t * 12) > 0 ? '#ff3b3b' : '#4a1010') : run ? '#3cf07a' : '#2a5a40').multiplyScalar(2);
  [belt1, belt2].forEach((b, i) => { b.userData.t.offset.x = -(run ? t * 1.2 * spd : 0); b.userData.rails.forEach((r) => r.material.color.set(i === 0 && BROKEN(t) ? '#ff3b3b' : MINT).multiplyScalar(2.2)); });
  boxes.forEach((b, i) => { if (!run || BROKEN(t)) return; const ph = ((t * 0.55 * spd) + i / 6) % 1, u = (ph % 0.5) / 0.5; b.visible = true; b.position.copy(ph < 0.5 ? beltPos(belt1, u, true) : beltPos(belt2, u, true)); b.rotation.y = 0.3; });
  if (inR(t, T_.owaru, T_.mcp)) { drawScript(scriptT.g, t); scriptT.t.needsUpdate = true; const a = sheets[0], home = V(PDESK.x - 0.15, 0.585, PDESK.z + 0.02); if (t < 46.9) { a.visible = true; a.position.copy(home); a.rotation.set(-Math.PI / 2 + 0.25, 0, 0.1); a.scale.setScalar(1.6); } else fly(a, t, 46.9, 0.9, home, V(PM.x - 0.45, 1.65, PM.z), 0.7, { rx0: -1.3, rx1: -1.5, s0: 1.6, s1: 0.6, until: 47.8 });
    if (inR(t, T_.req, 46.9)) { const b2 = sheets[1]; b2.visible = true; b2.position.set(PDESK.x + 0.2, 0.585, PDESK.z + 0.05); b2.rotation.set(-Math.PI / 2 + 0.25, 0, -0.15); b2.scale.setScalar(1.6 * Math.min(1, popS(t, T_.req))); } }
  binders.forEach((b, i) => { b.visible = i < 7 || (i === 7 && t > T_.mcp) || (i === 8 && t > 76); });
  cloudWin.visible = inR(t, T_.cloud, T_.owaru + 0.3); if (cloudWin.visible) { drawWin(winT.g, t); winT.t.needsUpdate = true; cloudWin.scale.setScalar(Math.max(0.001, popS(t, T_.cloud, 0.4) * (1 - seg(t, T_.owaru, T_.owaru + 0.3)))); }
  magG.visible = inR(t, T_.html - 0.4, T_.owaru); if (magG.visible) { const q = (t - T_.html) * 0.6; magG.position.set(cloudWin.position.x + Math.sin(q * 2) * 0.35, 1.7 + Math.cos(q * 1.6) * 0.18, cloudWin.position.z + 0.25); magG.rotation.y = -0.2; magG.scale.setScalar(1.4); }
  toolCube.visible = t > T_.mcp; if (toolCube.visible) { const k = seg(t, T_.mcp, T_.mcp + 1.2), from = V(PM.x - 0.4, 1.4, PM.z + 0.3); bot.root.updateMatrixWorld(true); const at = bot.body.localToWorld(V(0.13, 0.16, 0.12)); toolCube.position.copy(from).lerp(at, eIO(k)); toolCube.position.y += Math.sin(Math.PI * k) * 0.6; toolCube.rotation.y = t * 0.8; }
  [[52.9, 53.9], [62.6, 63.4], [64.6, 65.4], [66.6, 67.4], [68.6, 69.4], [75.6, 76.4], [85.0, 85.8]].forEach(([a, b2]) => { if (inR(t, a, b2)) { bot.root.updateMatrixWorld(true); fly(ticket, t, a, b2 - a, bot.body.localToWorld(V(0.13, 0.3, 0.2)), V(PM.x - 0.45, 1.6, PM.z), 0.6, { s0: 0.8, s1: 0.5 }); ticket.lookAt(camera.position); } });
  wrench.visible = inR(t, 73.0, 75.6); if (wrench.visible) { pome.root.updateMatrixWorld(true); wrench.position.copy(pome.body.localToWorld(V(0.2, 0.22, 0.2))); wrench.rotation.set(0, 0, Math.sin(t * 10) * 0.6); }
  tos.visible = inR(t, T_.kiyaku - 0.2, T_.nanode); if (tos.visible) { drawTos(tosT.g, t); tosT.t.needsUpdate = true; tos.scale.setScalar(Math.max(0.001, popS(t, T_.kiyaku - 0.2))); }
  miniBot.visible = inR(t, T_.ura + 0.4, T_.nanode); if (miniBot.visible) { const q = (t * (t > T_.mushiro ? 4 : 1.5)) % 1; miniBot.position.set(PM.x - 0.5 + q * 1.0, 0.95, PM.z + 0.47); }
  WK.machine.children[0].material.opacity = inR(t, T_.ura, T_.nanode) ? 0.45 : 0.92;
  const sp = inR(t, T_.browserop, T_.sarani); splitMon.visible = sp; if (sp) { drawManual(splitMonT.g, t); splitMonT.t.needsUpdate = true; }
  const nA = sp ? lerp(10, 2, seg(t, 59.0, 70.5)) : 0, nB = sp ? lerp(10, 9, seg(t, 62.5, 70.5)) : 0;
  coinsA.forEach((c, i) => { const q = clamp(nA - i); c.visible = sp && q > 0.02; c.position.set(PA.x - 0.55, 0.02 + i * 0.037 + (1 - q) * 0.6, PA.z + 0.45); c.scale.setScalar(Math.min(1, q * 3) + 0.001); });
  coinsB.forEach((c, i) => { const q = clamp(nB - i); c.visible = sp && q > 0.02; c.position.set(PM.x + 0.95, 0.02 + i * 0.037 + (1 - q) * 0.6, PM.z + 0.75); c.scale.setScalar(Math.min(1, q * 3) + 0.001); });
  const tag = (s, a, b, x, y, z) => { const k = inR(t, a, b) ? popS(t, a) * (1 - seg(t, b - 0.2, b)) : 0; s.visible = k > 0.01; s.scale.setScalar(Math.max(0.001, k)); s.position.set(x, y, z); };
  tag(tags.pome, T_.sokode + 0.4, T_.tsukai, pp.x, 1.55, pp.z); tag(tags.tool, T_.mcp + 1.2, T_.suruto, PA.x + 0.1, 1.6, PA.z);
}

// ---------- cameras ----------
const lin = (A, B, t, a, b, e = eIO) => mixS(A, B, e(seg(t, a, b)));
const camA = (px, py, pz, ax, ay, az, fov = 40, ap = 0.0002) => { const a = V(ax, ay, az); return { p: V(px, py, pz), a, fov, f: () => a, ap }; };
const PDv = () => PL.devs[2];
const plugWide = (k) => camA(PLX + 0.2, lerp(5.4, 5.1, k), lerp(6.0, 5.6, k), PLX + 0.1, 0.0, -0.5, 40, 0.0003);
const plugClose = (k) => { const D = PDv(); const ax = PLX + D.x + 0.15; return camA(ax - 0.3, lerp(2.9, 2.7, k), D.z + lerp(2.9, 2.6, k), ax, 0.85, D.z - 0.25, 40, 0.0014); };
const plugMid = () => { const D = PDv(); return camA(PLX + D.x + 0.45, 2.9, D.z + 4.0, PLX + D.x + 0.4, 0.8, D.z + 0.3, 40, 0.0006); };
const WIDE = (k = 0) => camA(XC + 0.05, lerp(5.0, 4.8, k), lerp(8.6, 8.1, k), XC + 0.05, 1.05, -0.9, 40, 0.0001);
const onOld = (k) => camA(PO.x - 0.4, 2.6, PO.z + lerp(6.8, 6.3, k), PO.x - 0.2, 2.0, PO.z, 40, 0.0002);
const onWin = (k) => camA(PO.x - 0.6, 2.0, PO.z + lerp(5.6, 5.2, k), PO.x - 0.6, 1.45, PO.z + 1.4, 40, 0.0002);
const onDesk = (k) => camA(PDESK.x + 0.1, 1.95, PDESK.z + lerp(1.8, 1.6, k), PDESK.x - 0.05, 0.7, PDESK.z - 0.15, 40, 0.0006);
const onM = (k) => camA(PM.x + 0.05, 2.1, PM.z + lerp(4.2, 3.8, k), PM.x - 0.05, 0.95, PM.z, 40, 0.0003);
const SPLIT_A = () => camA(PA.x + 0.25, 1.3, PA.z + 3.0, PA.x + 0.25, 0.9, PA.z, 40, 0.0004), SPLIT_B = () => camA(PM.x, 1.1, PM.z + 3.3, PM.x, 0.75, PM.z, 40, 0.0003);
function shot(t) {
  if (t < T_.connect) return WIDE(0);
  if (t < 5.4) return plugWide(seg(t, T_.connect, 5.4));
  if (t < 7.9) return lin(plugWide(1), plugClose(0), t, 5.4, 6.6);
  if (t < T_.tokoroga) return lin(plugClose(0), plugMid(), t, 7.9, 8.7);
  if (t < T_.kokai) return lin(onOld(0), onOld(1), t, T_.tokoroga, T_.kokai, (x) => x);
  if (t < T_.muzu) return plugWide(0.5);
  if (t < T_.sokode) return plugMid();
  if (t < T_.cloud) return lin(WIDE(0.2), WIDE(0.8), t, T_.sokode, T_.cloud, (x) => x);
  if (t < T_.owaru) return lin(onWin(0), onWin(1), t, T_.cloud, T_.owaru, (x) => x);
  if (t < T_.saigo) return lin(onDesk(0), onDesk(1), t, T_.owaru, T_.saigo, (x) => x);
  if (t < T_.browserop) return lin(WIDE(0.4), WIDE(0.9), t, T_.saigo, T_.browserop, (x) => x);
  if (t < T_.sarani) return SPLIT_A();
  if (t < T_.tadashi) return lin(onM(0), onM(1), t, T_.sarani, T_.tadashi, (x) => x);
  if (t < T_.kiyaku) return lin(onM(0.2), onM(0.8), t, T_.tadashi, T_.kiyaku, (x) => x);
  if (t < T_.mushiro) return lin(onWin(0.2), onWin(0.8), t, T_.kiyaku, T_.mushiro, (x) => x);
  if (t < T_.nanode) return onM(0.5);
  return lin(WIDE(0.2), WIDE(1), t, T_.nanode, T_.end, (x) => x);
}
function applyCam(s, t) { camera.position.copy(s.p); camera.position.x += Math.sin(t * 0.9) * 0.004; camera.position.y += Math.sin(t * 1.3 + 1) * 0.003; camera.lookAt(s.a); camera.fov = s.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); bokeh.uniforms.aperture.value = s.ap; return camera.position.distanceTo(s.f()); }

// ================= 2D overlay =================
const SUBS = [
  [0.00, ['*APIやMCPがない*とき、']], [1.94, ['AIをどうやって', '*外部サービスとつなぐ*？']], [4.28, ['APIやコネクタ、MCPがあれば、']], [6.26, ['AIに外部サービスのデータを', '取ってこさせるのは']], [8.64, ['比較的*カンタン*です']], [9.80, ['ところが、少し古いサービスや、']], [11.68, ['プラットフォームの方針によっては、']], [13.32, ['*APIもMCPも公開していない*', 'ものがあります']], [16.00, ['こうなると、一気に', '*連携が難しく*なります']],
  [18.56, ['そこで*Pomerado*という', 'ツールを使ってみます']], [20.98, ['Pomeradoは、', 'APIやMCPのないサイトに、']], [23.92, ['*MCPのツールを作ってくれる*', 'サービスです']], [26.32, ['使い方はシンプルで、']], [27.62, ['サイトの*URL*と、', '*やりたいこと*を文章で伝えるだけ']], [30.72, ['まずPomeradoに', '搭載されている*AIエージェント*が、']], [33.46, ['*クラウド上のブラウザ*で', '実際にサイトを開き、']], [35.82, ['*HTML*や裏で飛んでいる*通信*を', '調べます']],
  [38.74, ['調べ終わると、次は', 'その操作を*コード*にします']], [41.42, ['ブラウザを*自動で動かして*', '読み書きをするコードや、']], [43.96, ['裏で飛んでいる', '*リクエストを直接送って*']], [46.10, ['データを取ってくるコードなどです']], [47.86, ['最後に、このコードの処理を']], [49.36, ['*MCPのツール*として', '僕たちのAIに渡します']], [52.16, ['すると、僕たちのAIが', 'データを見たい、']], [54.46, ['書き込みたいと思ったら、']], [55.70, ['*ツールの実行を指示するだけ*で', 'よくなります']],
  [57.92, ['AIにブラウザ操作をさせる方法だと、']], [60.22, ['毎回AIが*画面を見て判断*します']], [62.37, ['Pomeradoなら、AIが考えるのは', '*最初にコードを書くときだけ*']], [65.98, ['あとは毎回*同じコードが走る*ので、']], [67.99, ['*速くて安定*し、']], [68.96, ['こちらのAIの', '*トークン消費も抑えられます*']], [71.30, ['さらに、サイトの作りが変わって', 'コードが動かなくなったら、']], [74.11, ['PomeradoのAIが*コードを直して*', '結果を返してくれる仕組みもあります']],
  [77.78, ['ただし、*注意点*があります']], [79.48, ['MCPから連携しているとはいえ、']], [81.32, ['裏で走っているのは', '*スクリプトによる自動アクセス*です']], [84.24, ['AIの画面操作と同じく、']], [85.90, ['利用規約で*自動アクセスや*', '*スクレイピングを禁止*している']], [88.84, ['サイトは普通にあります']], [89.94, ['むしろ、決まったコードが', '*人間離れした速さ*で動くぶん、']], [93.08, ['画面操作より、', '*ボットそのもの*に近いとも言えます']],
  [95.74, ['なので使うときは、', '必ず*サイトの規約を確認*すること']], [98.96, ['そして、サイトに', '*負荷をかけない量*にとどめること']], [101.58, ['*アカウント停止*には', 'くれぐれも注意してください']], [104.00, ['公式の連携メニューが足りないとき、']], [106.04, ['*自分で連携処理を作れる*']], [107.44, ['そんな選択肢として、', '覚えておくと便利です']],
];
function bigCardX(x, y, s, col, k) { SC(x, y, k, () => { card2(x, y, 360, 260, col, '#0b1630', 32, 7); txt(ctx, s, x, y + 6, 120, '#ffffff', 900, 'center'); }); }
function overlay(t) {
  if (t < T_.connect + 0.3) { const a = 1 - seg(t, T_.connect - 0.1, T_.connect + 0.25); dim(a, 0.55); AL(a, () => { bigCardX(325, 880, 'API', CY, popS(t, 0.25)); bigCardX(755, 880, 'MCP', VIO, popS(t, 0.75)); if (t > 1.35) mark(false, 325 + 150, 880 - 110, popS(t, 1.35) * 1.4); if (t > 1.65) mark(false, 755 + 150, 880 - 110, popS(t, 1.65) * 1.4); if (t > 2.3) pop(t, 2.3, 540, 1180, () => T2('どうする？', 540, 1180, 110, Y)); }); }
  if (PLACE(t) === 'plug' && t < T_.tokoroga) PL.devs.forEach((D, i) => { const a = fin(t, 4.6 + i * 0.4, 0.3) * (t > 5.4 && i !== 2 ? 1 - seg(t, 5.4, 5.8) : 1); if (a <= 0) return; const p = project(V(PLX + D.x + 0.45, 0.5, D.z - 0.22)); AL(a, () => { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + 110, p[1] - 80); ctx.stroke(); txt(ctx, D.lab, p[0] + 118, p[1] - 88, D.lab.length > 3 ? 46 : 58, MINT, 900); }); });
  if (PLACE(t) === 'plug' && t >= T_.kokai) PL.devs.forEach((D, i) => { const a = 14.4 + i * 0.2; if (t > a) { const p = project(V(PLX + D.x + 0.15, 0.6, D.z - 0.22)); mark(false, p[0], p[1] - 30, popS(t, a) * 1.1); } });
  if (inR(t, T_.url, T_.mazu)) { const a = winA(t, T_.url, T_.mazu, 0.3); AL(a, () => { SC(540, 600, popS(t, T_.url), () => { card2(540, 600, 700, 90, CY, '#0d1730', 45, 3); txt(ctx, 'https://old-shop.example', 540, 602, 40, '#e8f4ff', 800, 'center'); }); SC(540, 730, popS(t, 28.7), () => { card2(540, 730, 700, 104, Y, '#1a1606', 20, 4); txt(ctx, '毎週の売上一覧を取ってきて', 540, 732, 42, '#ffe08a', 900, 'center'); }); }); }
  if (inR(t, T_.auto, T_.saigo)) { const a = winA(t, T_.auto, T_.saigo, 0.25); AL(a, () => { SC(540, 590, popS(t, T_.auto + 0.1), () => { card2(540, 590, 700, 130, MINT, '#071c18', 18, 4); txt(ctx, 'ブラウザ自動操作', 540, 560, 38, '#7fffd4', 900, 'center'); txt(ctx, 'open → click → read', 540, 616, 32, '#e8fff8', 700, 'center'); }); if (t > T_.req) SC(540, 750, popS(t, T_.req + 0.1), () => { card2(540, 750, 700, 130, Y, '#1a1606', 18, 4); txt(ctx, 'リクエスト直送', 540, 720, 38, '#ffe08a', 900, 'center'); txt(ctx, 'GET /api/v1/sales', 540, 776, 32, '#fff4d0', 700, 'center'); }); }); }
  if (inR(t, T_.browserop, T_.sarani)) { ctx.fillStyle = '#0b1630'; ctx.fillRect(0, 1007, W, 6); [['画面操作：毎回AIが考える', ORANGE, 540], ['Pomerado：同じコードが走る', MINT, 1070]].forEach(([s, c, y]) => { card2(540, y, 620, 70, c, '#0b1630', 16, 3); txt(ctx, s, 540, y + 2, 34, '#fff', 900, 'center'); }); }
  if (inR(t, T_.tadashi, T_.nanode)) AL(fin(t, T_.tadashi, 0.4) * (1 - seg(t, T_.nanode - 0.3, T_.nanode)), () => { ctx.fillStyle = 'rgba(120,10,30,.18)'; ctx.fillRect(0, 0, W, H); });
  if (inR(t, T_.mushiro, T_.nanode)) { const a = winA(t, T_.mushiro, T_.nanode, 0.3); AL(a, () => { const q = ((t - T_.mushiro) * 0.25) % 1; card2(540, 620, 900, 220, null, 'rgba(8,10,20,.75)', 20); txt(ctx, '人', 150, 560, 40, '#fff', 900); cursor(240 + q * 300, 545, false); txt(ctx, 'ボット', 150, 680, 40, '#ff8a9a', 900); for (let i = 0; i < 7; i++) { const u = ((t * 3 + i / 7) % 1); ctx.fillStyle = '#ff5a6a'; ctx.fillRect(300 + u * 600, 660 + (i % 3) * 14, 70, 6); } }); }
  if (t >= T_.nanode && t < T_.koushiki) { const a = winA(t, T_.nanode, T_.koushiki, 0.3); dim(a, 0.7); AL(a, () => SC(540, 900, popS(t, T_.nanode), () => { card2(540, 900, 880, 520, '#ff6a7a', '#140a10', 28, 5); [['サイトの規約を確認', 96.4], ['負荷をかけない量に', T_.fuka + 0.4], ['アカウント停止に注意', T_.ban + 0.4]].forEach(([s, a2], i) => { const y = 750 + i * 150; rrP(ctx, 170, y - 38, 76, 76, 16, null, '#ffffff', 5); if (t > a2) mark(true, 208, y, popS(t, a2) * 0.9); txt(ctx, s, 290, y, 52, '#ffffff', 900); }); })); }
}

// ---------- sound cues ----------
const CUES = []; const cue = (t, id, vol = 1) => CUES.push({ t: +(t + OFF).toFixed(3), id, vol: +(vol * 0.64).toFixed(3) });
[[0.3, 'pop', 0.45], [0.8, 'pop', 0.45], [1.4, 'reject', 0.4], [1.7, 'reject', 0.35], [2.35, 'bleep', 0.4], [4.35, 'swB', 0.35], [4.6, 'pop', 0.3], [5.0, 'pop', 0.3], [5.4, 'pop', 0.3], [7.35, 'click', 0.5], [7.5, 'connect', 0.35], [8.7, 'confirm', 0.35], [9.85, 'swC', 0.35], [13.4, 'swD', 0.3], [13.5, 'click', 0.35], [14.4, 'reject', 0.35], [14.6, 'reject', 0.3], [14.8, 'reject', 0.3], [16.1, 'down', 0.35],
  [18.6, 'swA', 0.35], [18.8, 'appear', 0.45], [20.2, 'sparkle', 0.35], [27.7, 'pop', 0.4], [28.8, 'pop', 0.4], [33.5, 'swC', 0.35], [35.9, 'select', 0.35], [38.8, 'swB', 0.3], [39.2, 'type', 0.35], [41.5, 'pop', 0.35], [44.1, 'pop', 0.35], [46.9, 'swA', 0.35],
  [49.5, 'data', 0.35], [53.0, 'bleep', 0.4], [53.3, 'click', 0.35], [53.9, 'data', 0.35], [58.0, 'swB', 0.35], [60.3, 'buzz', 0.25], [62.6, 'data', 0.3], [64.6, 'data', 0.3], [66.6, 'data', 0.3], [68.6, 'data', 0.3], [71.4, 'swD', 0.35], [72.5, 'reject', 0.35], [73.1, 'click', 0.3], [75.4, 'confirm', 0.4],
  [77.9, 'buzz', 0.35], [81.6, 'swC', 0.3], [86.2, 'reject', 0.35], [90.0, 'swA', 0.3], [95.8, 'swB', 0.35], [96.4, 'pop', 0.45], [99.4, 'pop', 0.45], [102.0, 'pop', 0.45], [104.1, 'swA', 0.35], [106.1, 'sparkle', 0.4]].forEach(([a, id, v]) => cue(a, id, v));

// ---------- render one frame ----------
function renderAt(tv) {
  const t = Math.min(tv - OFF, T_.end - 0.001); animate(t);
  sun.intensity = 0; sun.castShadow = false; skyL.intensity = 0; hemi.intensity = 0; ceilFill.intensity = 0; shafts.forEach((sh) => (sh.visible = false));
  const pl = PLACE(t); hl.intensity = pl === 'plug' ? 0.5 : 1.0; dl.intensity = pl === 'plug' ? 1.0 : 2.2; const ax = pl === 'plug' ? PLX : XC; dl.position.set(ax + 5, 10, 7); dl.target.position.set(ax, 0, -0.5); dl.target.updateMatrixWorld();
  scene.environmentIntensity = 0.3; scene.background.set('#04060f'); gradePass.uniforms.uT.value = t; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (inR(t, T_.browserop, T_.sarani)) {
    [[SPLIT_A(), 480], [SPLIT_B(), 1010]].forEach(([s, y]) => { const fd = applyCam(s, t); bokeh.uniforms.focus.value = fd; composer.render(); const gh = glCanvas.height, gw = glCanvas.width, bh = 530 / H * gh; ctx.drawImage(glCanvas, 0, (gh - bh) / 2, gw, bh, 0, y, W, 530); });
    ctx.fillStyle = '#04060f'; ctx.fillRect(0, 0, W, 480); ctx.fillRect(0, 1540, W, H - 1540);
  } else { const fd = applyCam(shot(t), t); bokeh.uniforms.focus.value = fd; composer.render(); ctx.drawImage(glCanvas, 0, 0, W, H); }
  overlay(t); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; subtitle(subAt(t));
}
