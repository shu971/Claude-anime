// ================= cyber_kit.js：ネオンのサイバー空間で使う部品 =================
// 2026-12 の Pomerado の回（works/pomerado/build/part_stage.js）から切り出した。ユーザーが特に気に入った表現：
//   ・差し込み口（API／コネクタ／MCP の機器）にプラグが刺さる寄りの画   → ckSocket / ckPlug / ckCable
//   ・金属の平歯車（かみ合う歯車、二段歯車）                           → ckGear
//   ・夜のビル群（窓の明かり、段々の形、アンテナ、ネオンのリング）       → ckTower
//   ・暗いグリッドの床、ネオンの縁取り、ガラスの箱                     → ckGridFloor / ckEdges / ckNeonBox
// 名前は ck で始める（props.js の NEON / neonM などとぶつけないため）。動きは各回の animate(t) で t だけから決める。

// ---------- ネオンとガラス ----------
const ckNeon = (c, k = 1.8, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, ...o });
function ckEdges(geo, c, k, parent, x = 0, y = 0, z = 0) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false })); l.position.set(x, y, z); parent.add(l); return l; }
const ckGlass = (c = '#0a1630', o = 0.92) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.5, roughness: 0.3, transparent: true, opacity: o });
// 暗いガラスの箱＋ネオンの縁。戻り値の userData.e が縁（色を変えると光り方が変わる）
function ckNeonBox(w, h, d, fill, col, k, parent, x, y, z) { const g = new THREE.BoxGeometry(w, h, d); const m = mesh(g, ckGlass(fill), parent, x, y, z); m.userData.e = ckEdges(g, col, k, m); return m; }
// 暗い床にグリッド（サイバー：'#1d2f7a'、プラグの寄り：'#3a3f4a'）
function ckGridFloor(parent, x, z, size = 40, c = '#1d2f7a') { const gt = canvasTex(512, 512, (q, w, h) => { q.fillStyle = '#03050c'; q.fillRect(0, 0, w, h); q.strokeStyle = c; q.globalAlpha = 0.8; q.lineWidth = 3; for (let i = 0; i <= 4; i++) { q.beginPath(); q.moveTo(i * 128, 0); q.lineTo(i * 128, h); q.moveTo(0, i * 128); q.lineTo(w, i * 128); q.stroke(); } }); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(size / 2.5, size / 2.5); const f = mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.4, metalness: 0.3 }), parent, x, 0.003, z, false); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; return f; }

// ---------- 金属の平歯車 ----------
// 鋼の質感は環境光と横からの色付きの点光源で出る（例：水色 '#37d5ff' 強さ 26、ピンク '#ff4fd8' 強さ 18 を歯車の手前 1.5 ほどに置く）
const ckSteel = () => new THREE.MeshPhysicalMaterial({ color: '#c9ced6', metalness: 1.0, roughness: 0.26, clearcoat: 0.3, clearcoatRoughness: 0.2 });
function ckSpurGeo(R, teeth, width, bore) {
  const m = (2 * R) / teeth, rt = R + m, rr = R - 1.25 * m, sh = new THREE.Shape(), step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) { const a = i * step; [[rr, a - step * 0.5], [rr, a - step * 0.27], [rt, a - step * 0.12], [rt, a + step * 0.12], [rr, a + step * 0.27]].forEach(([r, an], k) => { const x = Math.cos(an) * r, y = Math.sin(an) * r; i === 0 && k === 0 ? sh.moveTo(x, y) : sh.lineTo(x, y); }); }
  sh.closePath(); const h = new THREE.Path(); h.absarc(0, 0, bore, 0, Math.PI * 2, true); sh.holes.push(h);
  const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -width / 2); return g;
}
// 歯車1枚（ハブ・へこんだ円盤・軸つき）。軸は z 方向。回すのは戻り値の rotation.z。
// かみ合わせ：中心距離 = R1 + R2 + 0.03 前後、回転は逆向きで角度比 = 歯数の逆比（小さい方は位相を π/歯数 ずらす）
function ckGear(R, teeth, width, parent, o = {}) {
  const g = grp(parent); const bore = o.bore ?? R * 0.22; mesh(ckSpurGeo(R, teeth, width, bore), ckSteel(), g).castShadow = true;
  const web = mesh(new THREE.CylinderGeometry(R * 0.72, R * 0.72, width * 0.5, 64, 1, true), new THREE.MeshPhysicalMaterial({ color: '#9aa0a8', metalness: 1, roughness: 0.35, side: THREE.DoubleSide }), g); web.rotation.x = Math.PI / 2;
  const hub = mesh(new THREE.CylinderGeometry(R * 0.38, R * 0.38, width + (o.hub ?? 0.12), 48), ckSteel(), g); hub.rotation.x = Math.PI / 2;
  const s = mesh(new THREE.CylinderGeometry(bore * 0.98, bore * 0.98, o.shaft ?? width + 0.3, 32), ckSteel(), g); s.rotation.x = Math.PI / 2;
  return g;
}

// ---------- 夜のビル ----------
function ckWindowTex(w, h, cols, rows, seed, lit, dimK = 0.62) { return canvasTex(w, h, (q) => { q.fillStyle = lit ? '#000000' : '#5a6270'; q.fillRect(0, 0, w, h); const cw = w / cols, rh = h / rows; for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const on = hash(r, k, seed) > dimK; q.fillStyle = lit ? (on ? '#ffe2a0' : '#000000') : (hash(r, k, seed + 3) > 0.5 ? '#26324a' : '#1c2638'); q.fillRect(k * cw + cw * 0.18, r * rh + rh * 0.2, cw * 0.64, rh * 0.6); } }); }
// 段々のビル1棟。o.tiers=[[幅の比, 高さの比],...]、o.dim（大きいほど明かりが少ない。古いビルは 0.9）、o.ei（明かりの強さ）、o.glow（明かりの色）、o.ring / o.antenna（false で消す）
// 戻り値 userData.segs は段ごとのメッシュ（組み替えや色変えに使う：segs[i].material[0].emissive など）
function ckTower(parent, x, z, h, w, seed, o = {}) {
  const t = grp(parent, x, 0, z); const tiers = o.tiers ?? [[1, 0.62], [0.82, 0.25], [0.62, 0.13]]; let y = 0; const segs = [];
  tiers.forEach(([f, hp], i) => { const hh = h * hp, ww = w * f, rows = Math.max(3, Math.round(hh * 9)); const m = new THREE.MeshStandardMaterial({ map: ckWindowTex(256, 512, 10, rows, seed * 10 + i, false), emissiveMap: ckWindowTex(256, 512, 10, rows, seed * 10 + i, true, o.dim ?? 0.62), emissive: new THREE.Color(o.glow ?? '#ffd98a'), emissiveIntensity: o.ei ?? 1.4, roughness: 0.35, metalness: 0.4 }); const b = mesh(new THREE.BoxGeometry(ww, hh, ww), [m, m, new THREE.MeshStandardMaterial({ color: '#3a4150', roughness: 0.6 }), m, m, m], t, 0, y + hh / 2, 0); b.castShadow = true; segs.push(b); y += hh; });
  if (o.antenna !== false) box(0.04, 0.5, 0.04, ckNeon('#ff3b5a', 2), 0, y + 0.25, 0, t, false);
  if (o.ring !== false) { const r = mesh(new THREE.TorusGeometry(w * 0.71, 0.012, 6, 40), ckNeon(o.ringC ?? '#37d5ff', 2.4), t, 0, h * 0.62, 0, false); r.rotation.x = Math.PI / 2; }
  t.userData = { segs, h }; return t;
}

// ---------- 差し込み口の機器とプラグ ----------
// 機器：色付きの土台＋白い天板＋汎用アイコン（0=線3本、1=丸4つ、2=角丸）＋上に黒い差し込み口（ネオンの縁）。実在のロゴは描かない。
// 差し込み口のせり上がり：port.position.y = 0.34 - 0.22 * (1 - up); port.scale.y = max(0.02, up)
function ckSocket(parent, x, z, base = '#d9772f', icon = 2, rimC = '#3cf0b0') {
  const d = grp(parent, x, 0, z);
  rbox(1.25, 0.26, 1.25, 0.12, new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.25, clearcoat: 1.0, clearcoatRoughness: 0.08 }), 0, 0.13, 0, d);
  rbox(1.12, 0.1, 1.12, 0.08, new THREE.MeshPhysicalMaterial({ color: '#e9ebee', roughness: 0.3, clearcoat: 1.0, clearcoatRoughness: 0.08 }), 0, 0.29, 0, d);
  const ic = mesh(new THREE.PlaneGeometry(0.56, 0.56), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(256, 256, (q) => { const cols = ['#ff7aa0', '#5fd0ff', '#ffd25a', '#7ce0a6']; if (icon === 0) { q.lineWidth = 22; q.lineCap = 'round'; [[cols[1], 196], [cols[0], 150], [cols[2], 176]].forEach(([c, x2], k) => { q.strokeStyle = c; q.beginPath(); q.moveTo(60, 90 + k * 38); q.lineTo(x2, 90 + k * 38); q.stroke(); }); } else if (icon === 1) cols.forEach((c, k) => { q.fillStyle = c; q.beginPath(); q.arc(90 + (k % 2) * 76, 90 + Math.floor(k / 2) * 76, 30, 0, 7); q.fill(); }); else { q.fillStyle = cols[3]; q.beginPath(); q.roundRect(56, 56, 144, 144, 34); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.arc(128, 128, 34, 0, 7); q.fill(); } }) }), d, -0.2, 0.345, 0.22, false); ic.rotation.x = -Math.PI / 2;
  const port = grp(d, 0.15, 0.34, -0.22); rbox(0.66, 0.16, 0.34, 0.06, new THREE.MeshPhysicalMaterial({ color: '#16181d', roughness: 0.3, clearcoat: 1.0 }), 0, 0.08, 0, port);
  const rim = mesh(new THREE.TorusGeometry(0.17, 0.014, 8, 48), ckNeon(rimC, 2.2), port, 0, 0.165, 0, false); rim.rotation.x = Math.PI / 2; rim.scale.set(1.75, 0.62, 1);
  mesh(new THREE.BoxGeometry(0.36, 0.01, 0.04), new THREE.MeshBasicMaterial({ color: '#e8eef5' }), port, 0, 0.168, 0, false);
  return { d, port, rim, x, z };
}
// プラグ（黒いつやのある本体＋半透明のガラス＋金属の先端）。先端が刺さる位置 = 機器の (x+0.15, 0.5, z-0.22)
function ckPlug() {
  const plug = grp(scene); rbox(0.5, 0.22, 0.26, 0.08, new THREE.MeshPhysicalMaterial({ color: '#20232a', roughness: 0.15, clearcoat: 1.0, clearcoatRoughness: 0.05 }), 0, 0.26, 0, plug);
  rbox(0.4, 0.14, 0.2, 0.05, new THREE.MeshPhysicalMaterial({ color: '#d8f4ff', roughness: 0.05, transmission: 0.9, thickness: 0.2, transparent: true, opacity: 0.55, clearcoat: 1 }), 0, 0.09, 0, plug);
  mesh(new THREE.BoxGeometry(0.3, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.9, roughness: 0.2 }), plug, 0, 0.02, 0);
  return plug;
}
// 光るケーブル：毎フレーム点の列から作り直す（点は t だけで決める）。刺さったら色を強め、Math.sin(t*6) で脈打たせる。
function ckCable(cable, pts, r = 0.045) { if (cable.geometry) cable.geometry.dispose(); cable.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, r, 10, false); cable.visible = true; return cable; }
