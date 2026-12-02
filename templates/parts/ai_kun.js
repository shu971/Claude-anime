// ===== ai_kun.js：AIくん（標準のオレンジのロボット） =====
// 前提：templates/3d/scene.js の前半（M, mesh, rbox, canvasTex, lerp, scene）と stage_lib.js の grp。
// 使い方：
//   buildBotFaces();                 // 最初に1回（表情のテクスチャを作る）
//   const bot = makeBot('#d97757');  // 何体でも作れる。第2引数で親（ノートPCの中など）を指定できる
//   poseBot(bot, t, { x, y, z, s: 1.6, ry: 0, face: 'happy', type: 1 });   // 毎フレーム呼ぶ
// 表情 face：normal / happy / blink / wow / dizzy / blank / strain / sleep / flat（真顔）
// 動き：type（タイピング 0..1）、offer（片手を差し出す。arm で左右 0/1）、hold（両手で持つ）、raise（両手を上げる）、
//       wave（右手を振る）、wide（両手を広げてあたふた）、lean（前かがみ）、hop（跳ねる高さ）、look / nod / tilt（首）
// band：腕章（R.band.visible = true で表示。設定を読み込んだ印などに使った）
// 出どころ：works/cli（基本）→ context（dizzy / blank / wow）→ remote / hooks（strain / sleep / flat、親の指定）
const BOTF = {};
function botFace(kind, c = '#ffb27a') {
  return canvasTex(256, 160, (g, w, h) => {
    g.fillStyle = '#2a1d17'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = c; g.lineWidth = 14; g.lineCap = 'round';
    if (kind === 'happy') [80, 176].forEach((x) => { g.beginPath(); g.arc(x, 92, 24, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
    else if (kind === 'blink' || kind === 'blank' || kind === 'sleep') [80, 176].forEach((x) => { g.beginPath(); g.moveTo(x - 20, 82); g.lineTo(x + 20, 82); g.stroke(); });
    else if (kind === 'dizzy') { g.lineWidth = 9; [80, 176].forEach((x) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * 0.24, r = 3 + i * 0.48; g.lineTo(x + Math.cos(a) * r, 78 + Math.sin(a) * r); } g.stroke(); }); g.lineWidth = 14; }
    else if (kind === 'strain') [[80, 1], [176, -1]].forEach(([x, s]) => { g.beginPath(); g.moveTo(x - 18 * s, 62); g.lineTo(x + 16 * s, 82); g.lineTo(x - 18 * s, 102); g.stroke(); });
    else { const r = kind === 'wow' ? 26 : 20; [80, 176].forEach((x) => { g.beginPath(); g.ellipse(x, 80, r * 0.8, r * (kind === 'wow' ? 1.2 : 1.35), 0, 0, 7); g.fill(); }); }
    // mouth
    if (kind === 'wow') { g.beginPath(); g.arc(128, 124, 10, 0, 7); g.stroke(); }
    else if (kind === 'dizzy' || kind === 'blank' || kind === 'strain') { g.lineWidth = 9; g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(100 + i * 2.8, 128 + Math.sin(i * 0.9) * 5); g.stroke(); }
    else if (kind === 'flat') { g.lineWidth = 10; g.beginPath(); g.moveTo(106, 126); g.lineTo(150, 126); g.stroke(); }
    else { g.beginPath(); g.arc(128, 112, 14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  });
}
function buildBotFaces() { for (const k of ['normal', 'happy', 'blink', 'wow', 'dizzy', 'blank', 'strain', 'sleep', 'flat']) BOTF[k] = botFace(k); }
function makeBot(color = '#d97757', parent = scene) {
  const R = {}; const orange = M({ color, roughness: 0.45, clearcoat: 0.5 }), cream = M({ color: '#f3ece2', roughness: 0.4, clearcoat: 0.6 }), dark = M({ color: '#2a1d17', roughness: 0.3 });
  R.root = grp(parent); R.body = grp(R.root);
  [-1, 1].forEach((s) => { const l = grp(R.root, s * 0.065, 0.12, 0); mesh(new THREE.CapsuleGeometry(0.035, 0.05, 6, 10), orange, l, 0, -0.05, 0); rbox(0.085, 0.045, 0.11, 0.02, cream, 0, -0.1, 0.015, l); });
  rbox(0.25, 0.2, 0.19, 0.07, orange, 0, 0.21, 0, R.body); rbox(0.12, 0.08, 0.02, 0.02, cream, 0, 0.22, 0.096, R.body);
  R.head = grp(R.body, 0, 0.44, 0); rbox(0.36, 0.27, 0.27, 0.1, cream, 0, 0, 0, R.head); rbox(0.29, 0.18, 0.02, 0.06, dark, 0, -0.005, 0.13, R.head);
  R.faceMat = new THREE.MeshBasicMaterial({ map: BOTF.normal, toneMapped: false }); mesh(new THREE.PlaneGeometry(0.26, 0.16), R.faceMat, R.head, 0, -0.005, 0.142, false);
  mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), cream, R.head, 0, 0.17, 0); mesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6 }), R.head, 0, 0.22, 0);
  R.arms = [-1, 1].map((s) => { const a = grp(R.body, s * 0.15, 0.28, 0); mesh(new THREE.CapsuleGeometry(0.03, 0.08, 6, 10), orange, a, 0, -0.06, 0); mesh(new THREE.SphereGeometry(0.04, 14, 10), cream, a, 0, -0.13, 0); if (s > 0) { R.band = mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.05, 18), M({ color: '#2f6fe0', roughness: 0.5 }), a, 0, -0.05, 0); R.band.visible = false; } return { g: a, s }; });
  return R; // 身長は約 0.68（s = 1 のとき）
}
function poseBot(R, t, o = {}) {
  const s = o.s ?? 1; R.root.visible = s > 0.005; if (!R.root.visible) return;
  R.root.position.set(o.x ?? 0, o.y ?? 0, o.z ?? 0); R.root.rotation.set(0, o.ry ?? 0, 0); R.root.scale.setScalar(s);
  const blink = ((t + 0.7) % 3.1) < 0.1; R.body.position.y = o.hop ?? 0; R.body.rotation.set(o.lean ?? 0, 0, Math.sin(t * 2) * 0.02 + (o.sway ?? 0)); R.head.rotation.set(o.nod ?? 0, o.look ?? 0, o.tilt ?? 0);
  R.arms.forEach((A, i) => {
    let rx = 0.05, rz = A.s * 0.25;
    if (o.type) { rx = lerp(rx, -1.15 + Math.sin(t * 17 + i * 2.1) * 0.16, o.type); rz = lerp(rz, -A.s * 0.12, o.type); }
    if (o.offer && i === (o.arm ?? 1)) { rx = lerp(rx, -1.4, o.offer); rz = lerp(rz, 0.2, o.offer); }
    if (o.hold) { rx = lerp(rx, -1.35, o.hold); rz = lerp(rz, A.s * 0.35, o.hold); }
    if (o.raise) { rx = lerp(rx, -2.75, o.raise); rz = lerp(rz, A.s * 0.15, o.raise); }
    if (o.wave && i === 1) { rx = lerp(rx, -2.6, o.wave); rz = lerp(rz, 0.5 + Math.sin(t * 10) * 0.35, o.wave); }
    if (o.wide) { rx = lerp(rx, -0.3, o.wide); rz = lerp(rz, A.s * 1.5 + Math.sin(t * 13 + i * 2) * 0.12, o.wide); }
    A.g.rotation.set(rx, 0, rz);
  });
  const f = o.face ?? 'normal'; R.faceMat.map = BOTF[blink && f === 'normal' ? 'blink' : f] || BOTF.normal;
}
const botHead = (R) => { R.root.updateMatrixWorld(true); return R.head.localToWorld(V(0, 0, 0.15)); }; // 吹き出しの位置合わせに
