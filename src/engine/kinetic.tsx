/* Moving text ("tulisan bergerak") for face-to-camera TikToks: every spoken phrase is set as 1-3 stacked lines on the chest,
   words fly in exactly when they are said, numbers / key words big and gold. Never over the face (y 1180-1480), centred on x = 540. */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {sec, Word} from './timeline';
import {CENTER_X, FONT, FONT2, GOLD, GOLD_SOLID} from './theme';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
type KLine = {words: Word[]; hot: boolean; size: number};
type Phrase = {from: number; to: number; lines: KLine[]};
const bare = (t: string) => t.replace(/[.,?!]+$/, '');
const ROOM = 800;                    // keeps clear of TikTok's right-hand buttons
const wide = (t: string) => t.length * 0.69;

/** words -> phrases (sentence end, pause, comma or ~26 characters) -> lines (numbers / `hot` words get their own big line) */
export const makePhrases = (words: Word[], hot: RegExp, total: number): Phrase[] => {
  const set = new Set(words.filter((w, i) => /\d/.test(w.text) || hot.test(bare(w.text))
    || (i > 0 && /\d$/.test(words[i - 1].text) && !/^RM/i.test(words[i - 1].text) && /^(tahun|bulan|buah|orang|juta)$/i.test(bare(w.text)))));   // "30 tahun" stays one gold unit
  const isHot = (w: Word) => set.has(w);
  const group = (r: Word[]) => {
    const out: {w: Word[]; hot: boolean}[] = [];
    r.forEach((w) => {
      const h = isHot(w), g = out[out.length - 1];
      if (g && g.hot === h && (h || g.w.map((x) => x.text).join(' ').length + w.text.length < 18)) g.w.push(w);
      else out.push({w: [w], hot: h});
    });
    return out;
  };
  const runs: Word[][] = [];
  let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nx = words[i + 1];
    const len = cur.map((x) => x.text).join(' ').length;
    const then = nx ? group([...cur, nx]) : [];
    const stop = !nx || /[.?!]$/.test(w.text) || nx.section !== w.section || nx.start - w.end > 0.45 || (/,$/.test(w.text) && (len > 9 || isHot(w)))
      || (len + nx.text.length > 27 && !(isHot(w) && isHot(nx))) || then.length > 3 || then.filter((x) => x.hot).length > 1;
    if (stop) { runs.push(cur); cur = []; }
  });
  // a single short left-over word joins the phrase before it
  for (let i = runs.length - 1; i > 0; i--) {
    const r = runs[i], p = runs[i - 1];
    if (r.length === 1 && r[0].text.length < 9 && !/[.?!]$/.test(p[p.length - 1].text) && r[0].section === p[0].section && r[0].start - p[p.length - 1].end < 0.4) { p.push(...r); runs.splice(i, 1); }
  }
  return runs.map((r, i) => {
    const lines = group(r).map((g) => {
      const t = g.w.map((x) => bare(x.text)).join(' ');
      return {words: g.w, hot: g.hot, size: Math.min(g.hot ? 128 : 66, Math.floor(ROOM / wide(t)))};
    });
    const h = lines.reduce((a, l) => a + l.size * 1.08, 0), k = Math.min(1, 300 / h);
    lines.forEach((l) => { l.size = Math.floor(l.size * k); });
    const end = r[r.length - 1].end, nx = runs[i + 1]?.[0].start ?? total / 30;
    return {from: r[0].start - 0.06, to: Math.min(end + 0.55, nx - 0.06), lines};
  });
};

const enter = (style: number, k: number, j: number): React.CSSProperties => {
  const r = 1 - k;
  if (style === 1) return {transform: `scale(${1 + 0.9 * r})`, filter: r > 0.02 ? `blur(${r * 12}px)` : undefined};         // slam
  if (style === 2) return {transform: `translateX(${(j % 2 ? 1 : -1) * 160 * r}px)`};                                       // from the sides
  if (style === 3) return {transform: `translateY(${-70 * r}px) rotate(${(j % 2 ? 1 : -1) * 9 * r}deg)`};                    // drop
  return {transform: `translateY(${64 * r}px) scale(${0.8 + 0.2 * k})`};                                                     // rise
};

export const Kinetic: React.FC<{words: Word[]; hot: RegExp; total: number}> = ({words, hot, total}) => {
  const g = useCurrentFrame();
  const phrases = React.useMemo(() => makePhrases(words, hot, total), [words, hot, total]);
  const i = phrases.findIndex((p) => g >= sec(p.from) && g < sec(p.to));
  if (i < 0) return null;
  const p = phrases[i], out = interpolate(g, [sec(p.to) - 3, sec(p.to)], [0, 1], clamp);
  const drift = interpolate(g, [sec(p.from), sec(p.to)], [1, 1.035], clamp);
  let n = 0;
  return (
    <div style={{position: 'absolute', left: CENTER_X - 450, width: 900, top: 1180, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      opacity: 1 - out, transform: `scale(${drift * (1 + 0.06 * out)})`}}>
      {p.lines.map((l, li) => (
        <div key={li} style={{display: 'flex', justifyContent: 'center', gap: l.size * 0.26, height: l.size * 1.08, alignItems: 'center'}}>
          {l.words.map((w, wi) => {
            const j = n++;
            const at = sec(w.start - 0.05);
            const k = interpolate(g, [at, at + (l.hot ? 8 : 6)], [0, 1], {...clamp, easing: l.hot ? Easing.out(Easing.back(1.7)) : Easing.out(Easing.cubic)});
            const st = l.hot ? 1 : [0, 2, 3, 0][i % 4];
            return (
              <span key={wi} style={{display: 'inline-block', opacity: Math.min(1, k * 1.8), ...enter(st, k, j)}}>
                <span style={{display: 'inline-block', fontFamily: FONT, fontWeight: 900, fontSize: l.size, lineHeight: 1.05, letterSpacing: -1, whiteSpace: 'nowrap', color: 'white', textTransform: 'uppercase',
                  ...(l.hot ? {backgroundImage: GOLD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 4px 0 rgba(70,42,0,0.95)) drop-shadow(0 8px 16px rgba(0,0,0,0.85))'}
                    : {textShadow: '0 3px 0 rgba(0,0,0,0.75), 0 0 16px rgba(0,0,0,0.9), 0 8px 26px rgba(0,0,0,0.9)'})}}>{bare(w.text) + (/[?]$/.test(w.text) ? '?' : '')}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** dark fade behind the moving text (chest and below), face untouched */
export const KineticShade: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6,7,12,0) 57%, rgba(6,7,12,0.30) 66%, rgba(6,7,12,0.32) 78%, rgba(6,7,12,0.45) 100%)'}} />
);

/** small name pill in the top band, only while no card is there */
export const NamePill: React.FC<{busy: [number, number][]; total: number; name: string; role: string}> = ({busy, total, name, role}) => {
  const g = useCurrentFrame();
  const free: [number, number][] = [];
  let t = 0;
  for (const [a, b] of [...busy].sort((p, q) => p[0] - q[0])) { if (a - t > 1.2) free.push([t, a]); t = Math.max(t, b); }
  if (total / 30 - t > 1.2) free.push([t, total / 30 + 1]);
  const f = free.find(([a, b]) => g >= sec(a) && g < sec(b));
  if (!f) return null;
  const k = Math.min(interpolate(g, [sec(f[0]), sec(f[0]) + 7], [0, 1], clamp), interpolate(g, [sec(f[1]) - 6, sec(f[1]) - 1], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 262, display: 'flex', justifyContent: 'center', opacity: k}}>
      <div style={{background: 'rgba(12,14,22,0.78)', border: '2px solid rgba(245,200,76,0.55)', borderRadius: 18, padding: '10px 26px 12px', textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 34, color: 'white', lineHeight: 1.15}}>{name}</div>
        <div style={{fontFamily: FONT2, fontWeight: 700, fontSize: 24, color: GOLD_SOLID, lineHeight: 1.2}}>{role}</div>
      </div>
    </div>
  );
};
