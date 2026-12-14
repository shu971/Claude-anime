// ===== 部品の見本（templates/parts の全部品を並べる） =====
// node render.mjs stills hq 0 1.9 2 3 で4枚（1.1〜1.9 秒はマスコットが GSAP で出てくる途中）：0 = キャラ、1 = 小物、2 = サイバー空間と浮かぶ台、3 = ブースとレール
const X1 = 40, X2 = 120, X3 = 200, X4 = 280, OFF = 0;
const INK = '#1d2433', GREEN = '#16a35a', RED = '#e5484d';
const T_ = { end: 4 }, HERO = [], SUBS = [[0, ['部品の見本']]];
let you, bots = [], bro, srv, app, db, fs, lap, phone, booth, rail, road, island, cyber, shelf, hl, dl;
const FACES = ['normal', 'happy', 'wow', 'dizzy', 'blank', 'strain', 'sleep', 'flat'];
function buildCast() {
  buildBotFaces(); bots = FACES.map(() => makeBot('#d97757'));
  you = makePerson({ hair: '#2b2420', style: 'short', iris: '#4a3a2a', casual: true, top: '#6f8fb8', pants: '#3b4252', ph: 0 }); flatFaces(you);
  bro = makeBrowser('#3f7fe0'); srv = makeServer(); app = tintServer(makeServer()); db = makeDB(); fs = makeFS();
  lap = makeLap(); phone = makePhone();
}
function buildLocations() {
  scene.children.forEach((o) => { if (o.isMesh || o.isGroup || o.isPoints) o.visible = false; }); // 雛形のオフィスは使わない
  buildWorkshop(X1); shelf = buildBookshelf(X1 + 12, -2.2);
  cyber = buildCyberSpace(X2);
  island = buildIsland(X3, -6, {}); buildIsland(X3, 2, { r: 2.6, warm: true }); buildValleyFloor(X3, -4);
  road = makeRoad(new THREE.CatmullRomCurve3([V(X3 + 0.6, 0, -0.4), V(X3 + 0.4, -0.2, -2.0), V(X3, 0, -2.5 + -1.0)]), 30);
  booth = buildBooth(X4, -0.2); rail = makeRail(X4, -0.2, 4.3, 3.0, [['指示を受け取る', Math.PI + 0.62], ['ツールの前', Math.PI - 0.62], ['ツールの後', 0.62], ['応答終了', -0.62]]);
  hl = new THREE.HemisphereLight('#ffffff', '#8a8a96', 0.8); scene.add(hl); dl = new THREE.DirectionalLight('#fff0dc', 2.2); scene.add(dl, dl.target); dl.castShadow = true; dl.shadow.mapSize.set(2048, 2048); Object.assign(dl.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 });
}
const CAMS = [[X1, 2.0, 7.6, X1 + 1.6, 1.1, 0], [X1, 1.6, 5.0, X1 + 9.6, 1.0, 0], [X3, 6.0, 9.0, X3, 0.4, -3.5], [X4, 7.0, 12.4, X4 + 0.4, 0.7, -0.6]];
function renderAt(tv) {
  const t = tv, k = Math.min(3, Math.floor(t + 0.001));
  // characters: AI-kun with every face, the chibi with a flat face
  FACES.forEach((f, i) => poseBot(bots[i], t, { x: X1 - 1.4 + i * 0.62, y: 0, z: 0.6, s: 1.3, face: f, raise: f === 'happy' ? 1 : 0, wide: f === 'dizzy' ? 1 : 0, type: f === 'normal' ? 1 : 0 }));
  resetPose(you, t); place(you, X1 + 4.0, 0.4, -0.3); you.face = 'flat'; you.faceMat.map = you.faces.flat;
  // GSAP（templates/parts/motion.js）：マスコットが 1.1 秒から 0.1 秒おきに下から弾んで出てくる
  const M = tlAt('mascots', (tl, S) => [0, 1, 2, 3, 4].forEach((i) => popIn(tl, S, 'm' + i, 1.1 + i * 0.1)), t);
  [[bro, 5.0], [srv, 5.9], [app, 7.0], [db, 8.2], [fs, 9.5]].forEach(([R, x], i) => { const p = M['m' + i]; mascotPose(R, t, { face: 'happy' }); R.root.position.set(X1 + x, p.y, 0); R.root.scale.set(p.s * p.w, p.s * p.h, p.s * p.w); const F = R.kind === 'db' ? DFACES : R.kind === 'fs' ? FFACES : R.kind === 'server' ? SFACES : BFACES; R.faceMat.map = F.happy; });
  // props: half-open laptop on the palm, phone
  setLap(lap, t, { deg: 37 }); holdLap1(you, 1, lap, 0.42, 1.0, 0.24); phone.position.set(X1 + 10.6, 1.0, 0.4);
  litRoad(road, t, [[1.5, 2.5, 0, 1]]); cyber.userData.dust.position.y = -((t * 0.25) % 2);
  booth.scale.y = 1; rail.stations.forEach((s, i) => s.userData.ringM.color.set('#4fd8ff').multiplyScalar(i === 3 ? 3 : 0.7));
  const c = CAMS[k]; camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); camera.fov = 44; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  sun.intensity = 0; sun.castShadow = false; skyL.intensity = 0; hemi.intensity = 0; ceilFill.intensity = 0; shafts.forEach((s) => (s.visible = false));
  dl.position.set(c[3] + 4, 9, c[5] + 7); dl.target.position.set(c[3], 0.5, c[5]); dl.target.updateMatrixWorld(); hl.intensity = k >= 2 ? 0.45 : 0.8; scene.background.set(k >= 2 ? '#04060f' : '#b9cfd6');
  bokeh.uniforms.aperture.value = 0.0001; bokeh.uniforms.focus.value = 8; gradePass.uniforms.uT.value = t;
  composer.render(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(glCanvas, 0, 0, W, H);
  T2(['キャラ（AIくんの表情・真顔・マスコット）', '小物と本棚', 'サイバー空間と浮かぶ台・光る道', 'ブースとレール'][k], 540, 60, 44, WHITE);
}
