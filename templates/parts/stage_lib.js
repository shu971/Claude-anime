// ===== stage_lib.js：よく使う小さな関数（時間の補間、2D の文字・カード、字幕、中央の文字） =====
// 前提：templates/3d/scene.js の前半（V, clamp, lerp, seg, eOut, eIO, ctx, W, H, GOTH, Y, WHITE, scene, camera など）。
// 作品側で用意するもの：INK, GREEN, RED（色）、T_.end、HERO（中央の文字の時間帯）、SUBS（字幕）、X1（orb を使う場合）。
// DK / hideMyMonitor / sitAt / lapScreenW は雛形のオフィス（DESKS, MY, laptop）を使う回だけで使う。
// 出どころ：works/cli → works/context で整理したもの。
const eSoft = (x) => { const k = 1.15, u = x - 1; return 1 + (k + 1) * u * u * u + k * u * u; };
const fin = (t, a, d = 0.28) => eOut(seg(t, a, a + d));
const popS = (t, a, d = 0.32) => (t <= a ? 0 : eSoft(seg(t, a, a + d)));
const winA = (t, a, b, d = 0.22) => fin(t, a, d) * (1 - seg(t, b - d, b));
const grp = (p = scene, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
function dynTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; }
function rrP(g, x, y, w, h, r, fill, stroke, lw = 3) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } }
function txt(g, s, x, y, size, color = INK, w = 800, align = 'left') { g.font = `${w} ${size}px ${GOTH}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); }
const typed = (s, t, a, b) => s.slice(0, Math.floor(clamp((t - a) / (b - a)) * s.length));
const DK = () => DESKS[MY]; let mineHidden = false;
function hideMyMonitor() { if (mineHidden) return; mineHidden = true; [MY, 3, 4].forEach((k) => DESKS[k].g.children.forEach((c) => { const p = c.position; if (c.isMesh && p.y > DESK_Y - 0.01 && p.z < -0.2 && Math.abs(p.x) < 0.4) c.visible = false; if (k === MY && c.isMesh && Math.abs(p.z - 0.06) < 0.01 && Math.abs(p.x) < 0.05) c.visible = false; })); [MY, 3, 4].forEach((k) => (monitors[k].mesh.visible = false)); if (window.PHONE) window.PHONE.visible = false; }
function typingP(P, t) { P.arms.forEach((A) => { A.sh.rotation.set(-0.95, 0, -A.s * 0.12); A.el.rotation.set(-0.55 + Math.sin(t * 16 + A.s * 2) * 0.1, 0, 0); }); }
function sitAt(P, i) { const d = DESKS[i]; const back = d.ry === 0 ? 1 : -1; sit(P, d.x, d.z + 0.6 * back, d.ry === 0 ? Math.PI : 0); }
const lapScreenW = () => { laptop.updateMatrixWorld(true); return laptop.userData.lid.localToWorld(V(0, 0.125, 0.02)); };
const orb = (az, el, d, x, y, z, fov = 40) => { const a = V(X1 + x, y, z); return { p: a.clone().add(V(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d)), a, fov, f: () => a, ap: 0.0002 }; };
const mixS = (A, B, k) => ({ p: A.p.clone().lerp(B.p, k), a: A.a.clone().lerp(B.a, k), fov: lerp(A.fov, B.fov, k), f: k > 0.5 ? B.f : A.f, ap: lerp(A.ap, B.ap, k) });
const project = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function T2(s, x, y, size, col = WHITE, o = {}) { ctx.save(); ctx.font = `${o.w ?? 900} ${size}px ${GOTH}`; ctx.textAlign = o.a ?? 'center'; ctx.textBaseline = 'middle'; if (o.sh !== false) { ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = size * 0.22; } ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.restore(); }
function card2(x, y, w, h, stroke, fill = '#ffffff', r = 26, lw = 3) { ctx.save(); ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.fill(); ctx.shadowColor = 'transparent'; if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } ctx.restore(); }
function AL(a, fn) { if (a <= 0.003) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); }
function SC(x, y, s, fn) { if (s <= 0.001) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); fn(); ctx.restore(); }
function mark(ok, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = ok ? GREEN : RED; ctx.beginPath(); ctx.arc(0, 0, 40, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 11; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); if (ok) { ctx.moveTo(-18, 0); ctx.lineTo(-5, 14); ctx.lineTo(20, -14); } else { ctx.moveTo(-15, -15); ctx.lineTo(15, 15); ctx.moveTo(15, -15); ctx.lineTo(-15, 15); } ctx.stroke(); ctx.restore(); }
function dim(a, k = 0.5) { AL(a * k, () => { ctx.fillStyle = 'rgb(6,9,16)'; ctx.fillRect(0, 0, W, H); }); }
function hero(t, a, b, fn) { if (t < a || t >= b) return; const k = fin(t, a, 0.25) * (b >= T_.end ? 1 : 1 - seg(t, b - 0.2, b)); dim(k, 0.88); AL(k, fn); }
function pop(t, a, x, y, fn) { if (t >= a) SC(x, y, popS(t, a), fn); }
function cursor(x, y, press) { ctx.save(); ctx.translate(x, y); ctx.scale(press ? 1.35 : 1.6, press ? 1.35 : 1.6); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5; ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 26); ctx.lineTo(7, 19); ctx.lineTo(12, 30); ctx.lineTo(17, 28); ctx.lineTo(12, 17); ctx.lineTo(21, 17); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
const inHero = (t) => HERO.some(([a, b]) => t >= a && t < b);
const subAt = (t) => { if (inHero(t) || t < SUBS[0][0] - 0.03) return null; let s = SUBS[0][1]; for (const [a, l] of SUBS) if (t >= a - 0.03) s = l; return s; };
function subtitle(lines) { if (!lines) return; const size = 46, lh = 62, n = lines.length, y0 = 978 - (n - 1) * lh / 2; ctx.save(); ctx.font = `800 ${size}px ${GOTH}`; const parsed = lines.map((l) => l.split('*').map((s, i) => [s, i % 2 === 1])), widths = parsed.map((pp) => pp.reduce((a, [s]) => a + ctx.measureText(s).width, 0)), mw = Math.max(...widths); ctx.beginPath(); ctx.roundRect(540 - mw / 2 - 30, y0 - 42, mw + 60, n * lh + 22, 16); ctx.fillStyle = 'rgba(8,12,22,.86)'; ctx.fill(); ctx.textBaseline = 'middle'; parsed.forEach((pp, k) => { let x = 540 - widths[k] / 2; pp.forEach(([s, em]) => { ctx.fillStyle = em ? Y : WHITE; ctx.fillText(s, x, y0 + k * lh); x += ctx.measureText(s).width; }); }); ctx.restore(); }
