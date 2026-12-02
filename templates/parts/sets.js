// ===== sets.js：よく使う場所（セット） =====
// 前提：templates/3d/scene.js の前半（M, mesh, box, rbox, canvasTex, TEX, withRepeat, hash, h1, V, scene）、
//       stage_lib.js（grp, txt, rrP）、props.js（neonM）。どの関数も group を返すので、場面ごとに .visible で出し入れする。
// オフィス（窓と日差しのある部屋、机の島、同僚の席）は templates/3d/scene.js の buildWorld をそのまま使う。
// 光：セットは光を持たない（作業場だけ例外）。作品側で HemisphereLight と DirectionalLight を場所に合わせて動かす。
//
//   buildWorkshop(x)                  明るい作業場（木の床、水色の壁、ファイルの棚）          出どころ works/context, designsys
//   buildCyberSpace(x, o)             サイバー空間（格子の床、ネオンのビル、床の光の輪、浮かぶ粒） 出どころ works/designsys, context
//   buildIsland(x, z, o)              暗い空間に浮かぶ円い台（縁が光る）                       出どころ works/backend
//   makeRoad(curve, n) / litRoad()    データが通るときだけ光る道                                出どころ works/backend
//   buildBooth(x, z, o)               ガラス張りのブース（中にAIくんを置く）                     出どころ works/hooks
//   makeRail(cx, cz, ra, rb, names)   ブースを囲むレールと「駅」（イベントの名札）               出どころ works/hooks
//   buildBookshelf(x, z)              色とりどりの本棚                                         出どころ works/designsys
//   signPlate(s, w, h, bg, fg, size)  名札（光らない板。3D の中の短い文字に）

function signPlate(s, w, h, bg, fg, size, p = scene) { return mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(Math.round(w * 400), Math.round(h * 400), (g, W2, H2) => { rrP(g, 4, 4, W2 - 8, H2 - 8, H2 * 0.3, bg); txt(g, s, W2 / 2, H2 / 2 + 4, size, fg, 900, 'center'); }) }), p, 0, 0, 0, false); }

// ---------- 作業場 ----------
function buildWorkshop(x = 40) {
  const G = grp(scene, x, 0, 0), wood = M({ color: '#ffffff', roughness: 0.45, clearcoat: 0.3 }, TEX.oak);
  const fl = mesh(new THREE.PlaneGeometry(60, 26), M({ color: '#ffffff', roughness: 0.6 }, withRepeat(TEX.oak, 12, 6)), G, 6, 0, 0, false); fl.rotation.x = -Math.PI / 2;
  box(60, 10, 0.2, M({ color: '#b9cfd6', roughness: 0.9 }, withRepeat(TEX.plaster, 24, 3)), 6, 5, -3.2, G); box(60, 0.16, 0.04, M({ color: '#f5f7f8', roughness: 0.5 }), 6, 0.08, -3.08, G);
  for (let k = 0; k < 4; k++) { const sx = -2.5 + k * 5.0 - 0.1; box(1.8, 0.06, 0.34, wood, sx, 2.35, -2.9, G); for (let i = 0; i < 9; i++) { if (hash(i, k, 4) < 0.2) continue; const hh = 0.34 + hash(i, k, 2) * 0.14; rbox(0.13, hh, 0.26, 0.01, M({ color: ['#c96a5a', '#4f7cc0', '#6a8c6a', '#d8c39a', '#7a68c8'][(i + k) % 5], roughness: 0.75 }), sx - 0.72 + i * 0.18, 2.38 + hh / 2, -2.9, G); } }
  G.userData.lights = [new THREE.HemisphereLight('#ffffff', '#b3a48f', 0.75)]; return G; // 光は作品側で dl を足す（context では DirectionalLight 2.3）
}

// ---------- サイバー空間 ----------
// o: { grid: '#2b6cff', rings: true, towers: 60, dust: true }
function buildCyberSpace(x = 120, o = {}) {
  const G = grp(scene, x, 0, 0); const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#04060f'; g.fillRect(0, 0, w, h); g.strokeStyle = o.grid ?? '#2b6cff'; g.globalAlpha = 0.75; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(26, 26);
  const sf = mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshBasicMaterial({ map: gt, toneMapped: false }), G, 0, 0, -20, false); sf.rotation.x = -Math.PI / 2; sf.receiveShadow = false;
  for (let i = 0; i < (o.towers ?? 60); i++) { const s = i % 2 ? 1 : -1, d = 5 + h1(i) * 9, z = 2 - h1(i + 60) * 42, h = 2 + h1(i + 120) * 11, w = 1.0 + h1(i + 200) * 1.6; box(w, h, w, M({ color: '#080d1e', roughness: 0.4, metalness: 0.5 }), s * d, h / 2, z, G, false); const nm = new THREE.MeshBasicMaterial({ color: new THREE.Color(['#37d5ff', '#8d6bff', '#4f7dff'][i % 3]).multiplyScalar(1.5), toneMapped: false }); box(w, 0.07, w, nm, s * d, h + 0.04, z, G, false); box(0.05, h, 0.05, nm, s * (d - w / 2), h / 2, z + w / 2, G, false); }
  G.userData.rings = []; if (o.rings !== false) for (let i = 0; i < 4; i++) { const r = mesh(new THREE.TorusGeometry(2.2 + i * 0.9, 0.03, 8, 90), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 2 ? '#8d6bff' : '#37d5ff').multiplyScalar(2), toneMapped: false, transparent: true, opacity: 0.8 - i * 0.16 }), G, 0, 0.04, -3, false); r.rotation.x = Math.PI / 2; G.userData.rings.push(r); }
  if (o.dust !== false) { const N = 380, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = (h1(i) - 0.5) * 34; pos[i * 3 + 1] = 0.3 + h1(i + 400) * 18; pos[i * 3 + 2] = 4 - h1(i + 900) * 40; } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.userData.dust = new THREE.Points(sg, new THREE.PointsMaterial({ size: 0.07, color: '#9fd0ff', transparent: true, opacity: 0.8 })); G.add(G.userData.dust); }
  return G; // 毎フレーム：G.userData.dust.position.y = -((t * 0.25) % 2); など
}

// ---------- 浮かぶ台 ----------
// o: { r: 6.2, top: '#1a2540', rim: '#37d5ff', warm: false }  warm: true で木の床（手元の島）
function buildIsland(x, z, o = {}) {
  const G = grp(scene, x, 0, z), r = o.r ?? 6.2;
  if (o.warm) { mesh(new THREE.CylinderGeometry(r, r - 0.15, 0.3, 80), M({ color: '#ffffff', roughness: 0.7 }, withRepeat(TEX.floor, 2, 2)), G, 0, -0.15, 0); mesh(new THREE.CylinderGeometry(r - 0.15, r * 0.55, 0.8, 64), M({ color: '#6b4f3a', roughness: 0.9 }), G, 0, -0.7, 0); }
  else { mesh(new THREE.CylinderGeometry(r, r - 0.2, 0.36, 96), M({ color: o.top ?? '#1a2540', roughness: 0.35, metalness: 0.3, clearcoat: 0.4 }), G, 0, -0.18, 0); mesh(new THREE.CylinderGeometry(r - 0.2, r * 0.52, 1.6, 64), M({ color: '#0c1224', roughness: 0.6 }), G, 0, -1.1, 0); }
  G.userData.rimM = neonM(o.rim ?? (o.warm ? '#ffb066' : '#37d5ff'), 1.6); const rm = mesh(new THREE.TorusGeometry(r - 0.05, 0.04, 8, 140), G.userData.rimM, G, 0, 0.0, 0, false); rm.rotation.x = Math.PI / 2; return G;
}
// 暗い谷の床（台の下にうっすら見える格子）
function buildValleyFloor(x, z, y = -5) { const gt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#02030a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d3f8f'; g.globalAlpha = 0.7; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(26, 26); const f = mesh(new THREE.PlaneGeometry(110, 110), new THREE.MeshBasicMaterial({ map: gt, toneMapped: false }), scene, x, y, z, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = false; return f; }

// ---------- 光る道 ----------
// curve：THREE.CatmullRomCurve3（ワールド座標）。返り値の各要素 { b, m, u } を litRoad で毎フレーム光らせる
function makeRoad(curve, n = 44) { const arr = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = curve.getPoint(u), q = curve.getPoint(Math.min(1, u + 0.01)); const m = new THREE.MeshBasicMaterial({ color: '#1a2a4a', toneMapped: false }); const b = box(0.62, 0.05, 0.13, m, p.x, p.y - 0.02, p.z, scene, false); b.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); arr.push({ b, m, u }); } return arr; }
// pulses：[[開始秒, 終了秒, u0, u1], ...]（光の玉が u0 → u1 へ走る）。all：道全体を光らせる量 0..1
function litRoad(arr, t, pulses, all = 0, col = '#37d5ff') { arr.forEach((r) => { let k = 0; pulses.forEach(([a, b, u0, u1]) => { if (t > a - 0.2 && t < b + 0.35) { const u = lerp(u0, u1, seg(t, a, b)), d = (u1 > u0 ? u - r.u : r.u - u); if (d > -0.03) k = Math.max(k, clamp(1 - d * 1.5) * (1 - seg(t, b, b + 0.35))); } }); k = Math.max(k, all); r.m.color.set('#18264a').lerp(new THREE.Color(col).multiplyScalar(1.0), k); }); }

// ---------- ガラスのブース ----------
// 立ち上がる動き：G.scale.y = k（0..1）
function buildBooth(x, z, o = {}) {
  const w = o.w ?? 3.2, d = o.d ?? 2.6, h = o.h ?? 2.1, G = grp(scene, x, 0, z);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#cfefff', transparent: true, opacity: 0.16, roughness: 0.05, clearcoat: 1, depthWrite: false }), frame = new THREE.MeshBasicMaterial({ color: new THREE.Color('#37d5ff').multiplyScalar(1.4), toneMapped: false });
  [[0, -d / 2, w, 0], [0, d / 2, w, 0], [-w / 2, 0, d, 1], [w / 2, 0, d, 1]].forEach(([px, pz, ww, r]) => { const m = mesh(new THREE.PlaneGeometry(ww, h), glass, G, px, h / 2, pz, false); m.rotation.y = r ? Math.PI / 2 : 0; m.renderOrder = 3; });
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => box(0.05, h, 0.05, frame, px, h / 2, pz, G, false)); [[0, -d / 2, w + 0.05, 0.05], [0, d / 2, w + 0.05, 0.05], [-w / 2, 0, 0.05, d + 0.05], [w / 2, 0, 0.05, d + 0.05]].forEach(([px, pz, ww, dd]) => box(ww, 0.05, dd, frame, px, h, pz, G, false));
  return G;
}
// ---------- レールと駅 ----------
// names：[['指示を受け取る', 角度], ...]。返り値 { G, railP(a, y), stations }。stations[i].userData.ringM の色で光らせる
function makeRail(cx, cz, ra = 4.3, rb = 3.0, names = []) {
  const G = grp(scene), metal = M({ color: '#3a3f47', metalness: 0.6, roughness: 0.4 }); const railP = (a, y = 0.16) => V(cx + ra * Math.cos(a), y, cz + rb * Math.sin(a));
  const pts = []; for (let i = 0; i <= 120; i++) pts.push(railP(i / 120 * Math.PI * 2, 0.12)); const lineM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#4fd8ff').multiplyScalar(0.7), toneMapped: false });
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.05, 10, true), lineM, G, 0, 0, 0, false); mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(p.x, 0.04, p.z)), true), 240, 0.16, 8, true), M({ color: '#3a414d', metalness: 0.5, roughness: 0.4 }), G);
  const stations = names.map(([s, a]) => { const g = grp(G); g.position.copy(railP(a, 0)); const ringM = new THREE.MeshBasicMaterial({ color: '#4fd8ff', toneMapped: false }); const r = mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 48), ringM, g, 0, 0.14, 0, false); r.rotation.x = Math.PI / 2; box(0.08, 1.5, 0.08, metal, 0, 0.75, 0, g); const lab = signPlate(s, s.length > 5 ? 1.7 : 1.35, 0.4, '#24364f', '#fff', 110, g); lab.position.set(0, 1.7, 0.02); g.userData = { ringM, lab, a }; return g; });
  return { G, railP, stations, lineM };
}

// ---------- 本棚 ----------
function buildBookshelf(x, z) {
  const G = grp(scene, x, 0, z), wood = M({ color: '#ffffff', roughness: 0.45, clearcoat: 0.3 }, TEX.oak), dark = M({ color: '#ffffff', roughness: 0.45, clearcoat: 0.3 }, TEX.walnut);
  box(6.4, 4.1, 0.08, dark, 0, 2.05, -0.3, G); [0.05, 1.05, 2.05, 3.05, 4.05].forEach((y) => box(6.4, 0.07, 0.62, wood, 0, y, 0, G)); [-3.2, 3.2].forEach((px) => box(0.1, 4.1, 0.62, wood, px, 2.05, 0, G));
  const pal = ['#c96a5a', '#4f7cc0', '#6a8c6a', '#d8a94a', '#7a68c8', '#3f8f9a', '#d98aa0']; for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) { const h = 0.66 + hash(i, r, 2) * 0.2, g = grp(G, -2.95 + i * 0.365, 0.09 + r, 0.04); rbox(0.29, h, 0.46, 0.02, M({ color: pal[(i * 3 + r * 2 + Math.floor(hash(i, r, 9) * 3)) % 7], roughness: 0.6 }), 0, h / 2, 0, g); box(0.18, 0.05, 0.01, M({ color: '#fff3d8', roughness: 0.6 }), 0, h * 0.72, 0.235, g); }
  return G;
}
