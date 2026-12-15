// ---------- motion: GSAP をコマの時刻 t だけで動かす ----------
// import はファイルのどこに書いても先頭扱い（ES モジュール）なので、組み立て後の scene.js でもそのまま使える。
// 使い方：一時停止したタイムラインを1回だけ作り、毎コマ seek(t) して値を読む。タイマーや再生は使わない。
//   const S = tlAt('intro', (tl, S) => { popIn(tl, S, 'bot', 0.4); camPush(tl, S, 'cam', 0.4, { from: 6, to: 5.2 }); }, t);
//   R.root.scale.set(S.bot.s * S.bot.w, S.bot.s * S.bot.h, S.bot.s * S.bot.w); R.root.position.y = S.bot.y;
// 書き方の見本：works/library/build/part_stage.js の lineupTL（キャラが下から弾んで出てくる冒頭）。
import { gsap } from 'gsap';

const _TL = new Map();
// key ごとにタイムラインを1つ作って使い回す。build(tl, S) の中で S に値を置き、tl で動かす。返すのは seek 後の S。
function tlAt(key, build, t) {
  let e = _TL.get(key);
  if (!e) { const S = {}; const tl = gsap.timeline({ paused: true }); build(tl, S); e = { S, tl }; _TL.set(key, e); }
  e.tl.seek(Math.max(0, t), false);
  return e.S;
}

// 下から出てきて、着地でつぶれ、少し弾んで止まる。S[k] = { s: 大きさ, y: 高さのずれ, w: 横, h: 縦 }
// 大きさは s、つぶれは w・h（体積がほぼ変わらないよう逆向き）。弾みは控えめ（CLAUDE.md「着地はほんの少し弾む程度」）。
function popIn(tl, S, k, at, { rise = 0.35, squash = 0.12 } = {}) {
  const o = (S[k] = { s: 0, y: -rise, w: 1, h: 1 });
  tl.to(o, { s: 1, duration: 0.32, ease: 'back.out(1.8)' }, at)
    .to(o, { y: 0, duration: 0.26, ease: 'power3.out' }, at)
    .to(o, { w: 1 + squash, h: 1 - squash, duration: 0.08, ease: 'power2.out' }, at + 0.22)
    .to(o, { w: 1, h: 1, duration: 0.5, ease: 'elastic.out(1, 0.4)' }, at + 0.3);
  return tl;
}

// 動く前に少しため（逆に引く）、それから動く。S[k] = 0→1 の進み具合（ためで少しマイナスになる）
function anticipate(tl, S, k, at, { pull = 0.12, dur = 0.45 } = {}) {
  S[k] = S[k] ?? 0;
  tl.to(S, { [k]: -pull, duration: 0.16, ease: 'power2.out' }, at).to(S, { [k]: 1, duration: dur, ease: 'back.out(1.4)' }, at + 0.16);
  return tl;
}

// カメラの寄り（一度に1つの動きだけ）。S[k] が from → to に変わる。距離でも fov でもよい。
function camPush(tl, S, k, at, { from, to, dur = 0.6, ease = 'expo.out' }) {
  S[k] = S[k] ?? from;
  tl.fromTo(S, { [k]: from }, { [k]: to, duration: dur, ease, immediateRender: false }, at);
  return tl;
}
