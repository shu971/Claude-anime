// ===== props.js：キャラ以外の小物と、追加のマスコット =====
// 前提：templates/3d/scene.js の前半と、雛形の mascotFace / mascotPose / makeServer（同じ scene.js の中にある）、
//       stage_lib.js（grp, dynTex, rrP, txt）、ai_kun.js（makeBot。ノートPCの中のAIくんに使う）。
// 中身：
//   NEON / neonM              光る線の色（ブルームで光る）
//   makeDB()                  データベースさん（光る円盤3段＋顔。引き出しの名札つき）    出どころ works/database
//   makeFS(photoTex)          ファイルストレージさん（緑の棚＋顔。マスに写真）            出どころ works/backend
//   tintServer(R, body, limb) Webサーバーさんの色違い（アプリケーションサーバーさんなど） 出どころ works/backend
//   makeLap() / setLap()      ノートPC。ふたの角度を変えられる（半開きのギャグ）。中に小さなAIくん  出どころ works/remote
//   holdLap1()                ノートPCを片手のひらに水平に乗せる（ウェイター持ち）
//   makePhone()               スマホ（画面は dynTex）
//   flatFaces(P)              チビキャラに真顔 'flat' と真顔のまばたき 'flatB' を足す        出どころ works/remote
//   heartGeo()                立体のハート
//   photoTex(i) / paintPhoto  汎用の写真（風景）と動画（再生マーク）の絵
const NEON = { orange: '#ff8a3d', purple: '#b07cff', cyan: '#3fe6ff', red: '#ff3b55', yellow: '#ffd24a', green: '#4dff9a', blue: '#4f7dff' };
const neonM = (c, k = 2.2, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false, ...o });

// ---------- データベースさん ----------
const DFACES = {};
function diskTag(text) {
  return canvasTex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(6,24,36,0.9)'; g.beginPath(); g.roundRect(70, 14, w - 140, h - 28, 30); g.fill(); g.strokeStyle = '#7ff3ff'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#ffffff'; g.font = `900 62px ${GOTH}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 3); });
}
function makeDB() {
  for (const k of ['normal', 'happy', 'ask', 'wow', 'blink']) DFACES[k] = mascotFace(k, '#d8fbff', '#12384f');
  DFACES.dizzy = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#06141f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff6b7f'; g.lineWidth = 12; g.lineCap = 'round'; for (const x of [176, 336]) { g.beginPath(); for (let a = 0; a < 12; a += 0.2) { const r = a * 3.2; g.lineTo(x + Math.cos(a) * r, 170 + Math.sin(a) * r); } g.stroke(); } g.beginPath(); g.moveTo(206, 285); for (let i = 0; i < 6; i++) g.lineTo(216 + i * 16, 275 + (i % 2) * 18); g.stroke(); });
  const R = { kind: 'db', face: 'normal', disks: [], tabs: [] };
  const Gp = (p, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  R.root = Gp(scene, 0, 0, 0); R.body = Gp(R.root, 0, 0.1, 0);
  const shell = M({ color: '#0d2233', roughness: 0.25, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 });
  R.rim = neonM(NEON.cyan, 1.9);
  const rimRing = (p, y, r = 0.6) => { const m = mesh(new THREE.TorusGeometry(r, 0.016, 8, 72), R.rim, p, 0, y, 0, false); m.rotation.x = Math.PI / 2; };
  ['投稿', 'いいね', 'コメント'].forEach((lab, i) => {
    const d = Gp(R.body, 0, 0.16 + i * 0.3, 0);
    mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.26, 64), shell, d, 0, 0, 0); rimRing(d, 0.13); rimRing(d, -0.13);
    const tagM = new THREE.MeshBasicMaterial({ map: diskTag(lab), transparent: true, toneMapped: false, opacity: 0 });
    mesh(new THREE.CylinderGeometry(0.612, 0.612, 0.17, 32, 1, true, -0.62, 1.24), tagM, d, 0, 0, 0, false);
    const tabM = neonM(NEON.yellow, 2.4), tabs = Gp(d, 0, 0, 0);
    [-1.15, 1.15].forEach((a) => { const tb = box(0.14, 0.12, 0.05, tabM, Math.sin(a) * 0.63, 0.0, Math.cos(a) * 0.63, tabs, false); tb.rotation.y = a; });
    tabs.scale.setScalar(0.001);
    R.disks.push({ g: d, y0: d.position.y, tagM, tabs, lab }); R.tabs.push(tabs);
  });
  R.head = Gp(R.body, 0, 1.2, 0);
  mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.46, 64), shell, R.head, 0, 0, 0); rimRing(R.head, 0.23); rimRing(R.head, -0.23);
  mesh(new THREE.CylinderGeometry(0.42, 0.6, 0.06, 64), shell, R.head, 0, 0.26, 0);
  R.faceMat = new THREE.MeshBasicMaterial({ map: DFACES.normal, toneMapped: false });
  mesh(new THREE.CylinderGeometry(0.613, 0.613, 0.42, 32, 1, true, -0.85, 1.7), R.faceMat, R.head, 0, 0, 0, false);
  const limb = M({ color: '#1b3a52', roughness: 0.4, metalness: 0.4 }), hand = M({ color: '#dff6ff', roughness: 0.4 });
  R.arms = [-1, 1].map((s) => { const a = Gp(R.body, s * 0.62, 0.62, 0); mesh(new THREE.CapsuleGeometry(0.05, 0.2, 6, 10), limb, a, 0, -0.13, 0); mesh(new THREE.SphereGeometry(0.075, 14, 10), hand, a, 0, -0.27, 0); a.rotation.z = s * 0.3; return { g: a, s }; });
  R.legs = [-1, 1].map((s) => { const l = Gp(R.root, s * 0.26, 0.1, 0); rbox(0.2, 0.1, 0.28, 0.04, limb, 0, -0.05, 0.03, l); return { g: l, s }; });
  return R;
}
function dbFaceApply(R) { R.faceMat.map = DFACES[R.face] || DFACES.normal; }

// ---------- ファイルストレージさん ----------
const FFACES = {};
function paintPhoto(g, x, y, w, h, i = 0) { const P0 = [['#7fc4f0', '#f6d98a', '#4f8f5a'], ['#f0a27f', '#fff0b8', '#b5533f'], ['#9a8fe0', '#ffd0e0', '#4a4f8f'], ['#8fd0b8', '#fff7d0', '#2f7f6a'], ['#f3c14f', '#fff', '#d9763a'], ['#7f9ff0', '#ffe9a8', '#35508f']][i % 6]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = P0[0]; g.fillRect(x, y, w, h); g.fillStyle = P0[1]; g.beginPath(); g.arc(x + w * 0.75, y + h * 0.28, h * 0.13, 0, 7); g.fill(); g.fillStyle = P0[2]; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.32, y + h * 0.4); g.lineTo(x + w * 0.58, y + h * 0.8); g.lineTo(x + w * 0.76, y + h * 0.55); g.lineTo(x + w, y + h); g.fill(); g.restore(); }
const photoTex = (i) => canvasTex(256, 256, (g) => { paintPhoto(g, 0, 0, 256, 256, i); if (i % 3 === 1) { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(128, 128, 52, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(110, 98); g.lineTo(110, 158); g.lineTo(162, 128); g.fill(); } });
function makeFS() {
  const R = { kind: 'fs', face: 'normal', cells: [] }; R.root = grp(scene); R.body = grp(R.root, 0, 0.16, 0); const shell = M({ color: '#2f7d5a', roughness: 0.4, metalness: 0.25, clearcoat: 0.5 }), dk = M({ color: '#12352a', roughness: 0.6 });
  rbox(1.0, 1.3, 0.6, 0.06, shell, 0, 0.66, 0, R.body); rbox(0.66, 0.36, 0.04, 0.04, M({ color: '#0b1f18', roughness: 0.3 }), 0, 1.08, 0.29, R.body); for (const k of ['normal', 'happy', 'ask', 'wow', 'blink']) FFACES[k] = mascotFace(k, '#a6ffd0', '#0b1f18'); R.faceMat = new THREE.MeshBasicMaterial({ map: FFACES.normal, toneMapped: false }); mesh(new THREE.PlaneGeometry(0.56, 0.33), R.faceMat, R.body, 0, 1.08, 0.312, false);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -0.29 + c * 0.29, y = 0.62 - r * 0.32; rbox(0.26, 0.28, 0.03, 0.02, dk, x, y, 0.295, R.body); const m = new THREE.MeshBasicMaterial({ map: photoTex(r * 3 + c), toneMapped: false }); m.color.setScalar(0.85); R.cells.push(mesh(new THREE.PlaneGeometry(0.21, 0.21), m, R.body, x, y, 0.316, false)); }
  const limb = M({ color: '#3b946c', roughness: 0.4 }); R.arms = [-1, 1].map((s) => { const a = grp(R.body, s * 0.53, 0.72, 0); mesh(new THREE.CapsuleGeometry(0.05, 0.22, 6, 10), limb, a, 0, -0.14, 0); mesh(new THREE.SphereGeometry(0.075, 14, 10), M({ color: '#e6fff2', roughness: 0.4 }), a, 0, -0.29, 0); return { g: a, s }; }); R.legs = [-1, 1].map((s) => { const l = grp(R.root, s * 0.26, 0.16, 0); rbox(0.2, 0.1, 0.28, 0.04, limb, 0, -0.1, 0.03, l); return { g: l, s }; }); return R;
}
// 顔を貼るとき：mascotPose(R, t, {...}) のあとに R.faceMat.map = (R.kind === 'db' ? DFACES : R.kind === 'fs' ? FFACES : R.kind === 'server' ? SFACES : BFACES)[R.face]
// ---------- サーバーさんの色違い ----------
function tintServer(R, body = '#b5603a', limb = '#d98a5a') { R.root.traverse((o) => { if (!o.isMesh || !o.material.color) return; const h = o.material.color.getHexString(); if (h === new THREE.Color('#2a3350').getHexString()) { o.material = o.material.clone(); o.material.color.set(body); } if (h === new THREE.Color('#3a4566').getHexString()) { o.material = o.material.clone(); o.material.color.set(limb); } }); return R; }

// ---------- ノートPC（ふたの角度で遊べる） ----------
const LAP_W = 0.6, LAP_D = 0.4;
function makeLap() {
  const g = grp(scene), m = M({ color: '#c9cdd4', roughness: 0.35, metalness: 0.55 }), L = { g };
  rbox(LAP_W, 0.028, LAP_D, 0.01, m, 0, 0.014, 0, g); box(LAP_W * 0.84, 0.004, LAP_D * 0.46, M({ color: '#2a2e36', roughness: 0.6 }), 0, 0.03, -0.05, g, false);
  L.glowM = new THREE.MeshBasicMaterial({ color: '#ff9a52', transparent: true, opacity: 0.5, toneMapped: false }); L.glow = mesh(new THREE.PlaneGeometry(LAP_W * 0.92, LAP_D * 0.9), L.glowM, g, 0, 0.034, 0, false); L.glow.rotation.x = -Math.PI / 2;
  L.lid = grp(g, 0, 0.03, -LAP_D / 2 + 0.005); rbox(LAP_W, LAP_D, 0.018, 0.008, m, 0, LAP_D / 2, -0.009, L.lid);
  L.scr = dynTex(720, 470); L.scrM = new THREE.MeshBasicMaterial({ map: L.scr.t, toneMapped: false }); mesh(new THREE.PlaneGeometry(LAP_W * 0.93, LAP_D * 0.9), L.scrM, L.lid, 0, LAP_D / 2, 0.002, false);
  { const g2 = L.scr.g, gr = g2.createLinearGradient(0, 470, 0, 0); gr.addColorStop(0, '#ffb070'); gr.addColorStop(1, '#a8501c'); g2.fillStyle = gr; g2.fillRect(0, 0, 720, 470); L.scr.t.needsUpdate = true; }
  const mark = mesh(new THREE.CircleGeometry(0.035, 24), new THREE.MeshBasicMaterial({ color: '#f3f4f6' }), L.lid, 0, LAP_D / 2, -0.0195, false); mark.rotation.y = Math.PI;
  L.bot = makeBot('#d97757', g); L.light = new THREE.PointLight('#ff9a52', 0.6, 0.9, 1.5); L.light.position.set(0, 0.07, 0.05); g.add(L.light); return L;
}
// deg：ふたの開き（0 = 閉じる、37 = 半開き、108 = ふつう）。on：画面とすき間の光。mini: false で中のAIくんを消す
function setLap(L, t, o = {}) {
  const deg = o.deg ?? 37, on = o.on ?? 1; L.g.visible = true; L.lid.rotation.x = Math.PI / 2 - deg * Math.PI / 180; L.glowM.opacity = on * 0.6; L.scrM.color.setScalar(on > 0.05 ? 0.85 * on : 0.02); L.light.intensity = on * clamp((deg - 6) / 25) * 0.7;
  const k = o.mini === false ? 0 : clamp((deg - 8) / 22); poseBot(L.bot, t, { x: 0, y: 0.034, z: 0.1, s: 0.235 * k, type: on > 0.5 ? 1 : 0, face: o.face ?? 'normal', nod: 0.05, look: Math.sin(t * 2.2) * 0.25 });
}
// チビキャラ P の片手（idx 0/1）のひらに、ノートPCを水平に乗せる。x, y, z は人物の中の位置
function holdLap1(P, idx, L, x, y, z) { P.root.updateMatrixWorld(true); const c = P.root.localToWorld(V(x, y, z)); L.g.position.copy(c).add(V(0, 0.045, 0)); L.g.rotation.set(0, 0, 0); const side = V(P.arms[idx].s, 0, 0); solveArm(P, P.arms[idx], c, V(0, -1, 0).addScaledVector(side, 0.8).normalize(), 1); P.arms[idx].hd.rotation.set(0, 0, 0); }

// ---------- スマホ ----------
function makePhone() { const g = grp(scene); rbox(0.13, 0.26, 0.016, 0.012, M({ color: '#1b1d22', roughness: 0.3, metalness: 0.4 }), 0, 0, 0, g); g.userData.scr = dynTex(260, 520); mesh(new THREE.PlaneGeometry(0.118, 0.24), new THREE.MeshBasicMaterial({ map: g.userData.scr.t, toneMapped: false }), g, 0, 0, 0.009, false); return g; } // holdFront(P, phone, { sheet: true, ... }) で持たせる

// ---------- チビキャラの真顔 ----------
function flatFaces(P) { for (const [nm, src] of [['flat', 'normal'], ['flatB', 'closed']]) { const c = document.createElement('canvas'); c.width = 512; c.height = 400; const g = c.getContext('2d'); g.drawImage(P.faces[src].image, 0, 0); g.clearRect(205, 296, 102, 60); g.strokeStyle = '#3a2420'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(234, 324); g.lineTo(278, 324); g.stroke(); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; P.faces[nm] = tx; } }

// ---------- ハート ----------
function heartShape(s = 1) { const p = []; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; p.push(new THREE.Vector2(0.0625 * s * 16 * Math.pow(Math.sin(a), 3), 0.0625 * s * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)))); } return new THREE.Shape(p); }
const heartGeo = (s = 0.17, d = 0.12) => new THREE.ExtrudeGeometry(heartShape(s), { depth: d, bevelEnabled: true, bevelSize: 0.03 * s * 4, bevelThickness: 0.02, bevelSegments: 3 });
