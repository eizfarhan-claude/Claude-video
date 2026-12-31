/* Landscape (YouTube 1920×1080) engine. Look = owner's reference (Sir Ujang "4 Jalan…"): clean talking head without burnt-in
   captions, speaker slides left while the right side darkens for gold/white text, cream "calculation" pages with a portrait PiP,
   framed video with cards underneath, hand-drawn graph. One video element whose box/crop animates between the layouts. */
import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/nunito-sans/600.css';
import '@fontsource/nunito-sans/700.css';
import '@fontsource/nunito-sans/800.css';
import '@fontsource/nunito-sans/900.css';
import '@fontsource/patrick-hand/400.css';
import {Clip, sec, Timeline} from './timeline';
import type {EditProps, Sfx} from './Edit';

export const WFONT = "'Nunito Sans', sans-serif";
export const HAND = "'Patrick Hand', cursive";
export const C = {gold: '#F4C04E', white: '#FFFFFF', navy: '#17264A', bronze: '#A56F12', soft: '#4A5168'};
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.inOut(Easing.cubic);

export type Mode = 'full' | 'side' | 'cards' | 'pip';
/** t values inside scenes are OUTPUT seconds */
export type Scene = {from: number; to: number; mode: Mode; render: React.FC};
export type WideDef = {
  id: string; tl: Timeline; scenes: Scene[]; sfx: Sfx[];
  music: {file: string; startAt: number; gain: number};
  face: {x: number; y: number};      // eye centre in the 1920×1080 source
  floor?: number;                    // source y pinned to the bottom of full/side shots (keeps desk + laptop in frame)
  subs?: boolean;                    // burnt-in subtitles, only while no scene/animation is on screen
  name?: {from: number; to: number; name: string; role: string};
  focus?: {to: number};              // intro: blurred room + sharp cut-out (public/<id>/fg)
};

type Cam = {bx: number; by: number; bw: number; bh: number; r: number; s: number; ax: number; ay: number};
const CAMS: Record<Mode, Cam> = {
  full: {bx: 0, by: 0, bw: 1920, bh: 1080, r: 0, s: 1.16, ax: 0.47, ay: 0.385},
  side: {bx: 0, by: 0, bw: 1920, bh: 1080, r: 0, s: 1.24, ax: 0.3, ay: 0.385},
  cards: {bx: 32, by: 30, bw: 1856, bh: 780, r: 26, s: 1.14, ax: 0.47, ay: 0.4},
  pip: {bx: 1430, by: 245, bw: 410, bh: 590, r: 26, s: 0.88, ax: 0.5, ay: 0.36},
};
const TR = 14; // layout transition, frames
const mix = (a: Cam, b: Cam, k: number) => Object.fromEntries(Object.keys(a).map((q) => [q, a[q as keyof Cam] + (b[q as keyof Cam] - a[q as keyof Cam]) * k])) as Cam;

/** layout at output frame g: how far each non-full scene is "in" (back-to-back scenes glide directly) */
const useCam = (def: WideDef, g: number, fullZoom: number) => {
  const full = {...CAMS.full, s: CAMS.full.s * fullZoom};
  let cam = full, dark = 0, page = 0;
  for (let i = 0; i < def.scenes.length; i++) {
    const s = def.scenes[i], a = sec(s.from), b = sec(s.to);
    if (g < a || g >= b + TR) continue;
    const next = def.scenes[i + 1];
    const linked = next && sec(next.from) - b < 2;
    if (linked && g >= b) continue;
    const prev = def.scenes[i - 1];
    const fromPrev = prev && a - sec(prev.to) < 2;
    const kin = a === 0 ? 1 : interpolate(g, [a, a + TR], [0, 1], {...clamp, easing: ease});
    const kout = interpolate(g, [b, b + TR], [1, 0], {...clamp, easing: ease});
    const start = fromPrev ? CAMS[prev.mode] : full;
    cam = mix(g >= b ? full : start, CAMS[s.mode], g >= b ? kout : kin);
    const d = (m: Mode) => (m === 'side' ? 1 : 0), p = (m: Mode) => (m === 'cards' || m === 'pip' ? 1 : 0);
    const pm: Mode = fromPrev ? prev.mode : 'full';
    dark = g >= b ? d(s.mode) * kout : d(pm) + (d(s.mode) - d(pm)) * kin;
    page = g >= b ? p(s.mode) * kout : p(pm) + (p(s.mode) - p(pm)) * kin;
    break;
  }
  return {cam, dark, page};
};

const Cream: React.FC = () => {
  const f = useCurrentFrame();
  const x = Math.sin(f / 90) * 60;
  return (
    <AbsoluteFill style={{background: `radial-gradient(900px 700px at ${120 + x}px 120px, #F8D898 0%, rgba(248,216,152,0) 100%), radial-gradient(900px 600px at ${1900 - x}px 40px, #D3DEF0 0%, rgba(211,222,240,0) 100%), radial-gradient(1100px 520px at ${1500 + x}px 1080px, #F7DFAE 0%, rgba(247,223,174,0) 100%), #FAF5E8`}} />
  );
};

const Speaker: React.FC<{def: WideDef; clip: Clip; idx: number}> = ({def, clip, idx}) => {
  const f = useCurrentFrame();
  const g = clip.outFrom + f;
  const zoomIn = idx % 2 === 1 ? 1.1 : 1;               // alternate size hides jump cuts
  const drift = interpolate(f, [0, 240], [0, 0.018], clamp);
  const {cam, dark} = useCam(def, g, zoomIn + drift);
  const {bx, by, bw, bh, r, s, ax, ay} = cam;
  const left = Math.max(bw - 1920 * s, Math.min(0, ax * bw - def.face.x * s));
  const eye = Math.max(bh - 1080 * s, Math.min(0, ay * bh - def.face.y * s));
  const pin = def.floor ? interpolate(bh, [780, 1080], [0, 1], clamp) : 0;
  const top = eye + (bh - (def.floor ?? 1080) * s - eye) * pin;
  const fe = def.focus ? sec(def.focus.to) : -1;
  const fk = g < fe ? interpolate(g, [0, 6, fe - 12, fe], [0.6, 1, 1, 0], {...clamp, easing: ease}) : 0;
  const pos: React.CSSProperties = {position: 'absolute', left, top, width: 1920 * s, height: 1080 * s, maxWidth: 'none'};
  const boxed = r > 1;
  // pre-blurred 480×270 copy (scripts/prep-wide.sh): backdrop-filter mirrors a ghost head at the edges, so it is not used
  const Blur = ({o}: {o: number}) => <OffthreadVideo src={staticFile(`${def.id}/source/video_blur.mp4`)} startFrom={clip.srcFrom} muted style={{...pos, opacity: o}} />;
  return (
    <div style={{position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: r, overflow: 'hidden', boxShadow: boxed ? '0 0 0 3px rgba(222,184,104,0.85), 0 22px 50px rgba(120,85,20,0.28)' : undefined}}>
      <OffthreadVideo src={staticFile(`${def.id}/source/video.mp4`)} startFrom={clip.srcFrom} muted style={pos} />
      {fk > 0.001 && (
        <>
          {Blur({o: fk})}<AbsoluteFill style={{background: '#000', opacity: 0.32 * fk}} />
          <Img src={staticFile(`${def.id}/fg/${clip.srcFrom + f}.webp`)} style={{...pos, filter: `drop-shadow(0 16px 34px rgba(0,0,0,${0.5 * fk}))`, transform: `scale(${1 + 0.03 * fk})`, transformOrigin: `${(def.face.x / 1920) * 100}% 60%`}} />
        </>
      )}
      {dark > 0.001 && (
        <>
          <AbsoluteFill style={{maskImage: 'linear-gradient(90deg, transparent 52%, #000 66%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 52%, #000 66%)'}}>{Blur({o: dark})}</AbsoluteFill>
          <AbsoluteFill style={{opacity: dark, background: 'linear-gradient(90deg, rgba(14,14,20,0.1) 0%, rgba(14,14,20,0.12) 36%, rgba(14,14,20,0.74) 62%, rgba(14,14,20,0.86) 100%)'}} />
        </>
      )}
    </div>
  );
};

const Page: React.FC<{def: WideDef}> = ({def}) => {
  const {page} = useCam(def, useCurrentFrame(), 1);
  return page > 0 ? <Cream /> : null;
};

/* ---------- text blocks: every `t` is an output second ---------- */
export const useAbs = () => useCurrentFrame() + React.useContext(Offset);
const Offset = React.createContext(0);
export const appear = (g: number, t: number) => interpolate(g, [sec(t), sec(t) + 9], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

export type Span = {text: string; c?: string};
export type Line = {t: number; text?: string; spans?: Span[]; size?: number; c?: string; w?: number; gap?: number};
/** right-hand text next to the speaker */
export const SideText: React.FC<{lines: Line[]}> = ({lines}) => {
  const g = useAbs();
  return (
    <div style={{position: 'absolute', left: 1075, width: 800, top: 0, height: 1010, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: WFONT}}>
      {lines.map((l, i) => {
        const k = appear(g, l.t);
        return (
          <div key={i} style={{marginTop: l.gap ?? (i ? 10 : 0), fontSize: l.size ?? 72, fontWeight: l.w ?? 800, lineHeight: 1.14, letterSpacing: -0.5, whiteSpace: 'nowrap', color: l.c ?? C.white, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, textShadow: '0 4px 16px rgba(0,0,0,0.5)'}}>
            {l.spans ? l.spans.map((s, j) => <span key={j} style={{color: s.c ?? C.white}}>{s.text}</span>) : l.text}
          </div>
        );
      })}
    </div>
  );
};

export type Part = {t: number; text: string; sub?: string; below?: boolean; c?: string; size?: number};
export type Row = {label?: string; parts: Part[]; h: number};
/** cream calculation page: rows grow in, block stays vertically centred */
export const Calc: React.FC<{rows: Row[]}> = ({rows}) => {
  const g = useAbs();
  return (
    <div style={{position: 'absolute', left: 120, width: 1260, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: WFONT}}>
      {rows.map((r, i) => {
        const k = appear(g, Math.min(...r.parts.map((p) => p.t)));
        return (
          <div key={i} style={{height: r.h * k, opacity: k}}>
            {r.label && <div style={{fontSize: 38, fontWeight: 700, color: C.soft, marginBottom: 4}}>{r.label}</div>}
            <div style={{display: 'flex', alignItems: 'baseline', gap: 34, whiteSpace: 'nowrap'}}>
              {r.parts.map((p, j) => {
                const q = appear(g, p.t);
                return (
                  <div key={j} style={{opacity: q, transform: `translateY(${(1 - q) * 20}px)`}}>
                    <span style={{fontSize: p.size ?? 92, fontWeight: 900, letterSpacing: -1.5, color: p.c ?? C.navy, lineHeight: 1.1}}>{p.text}</span>
                    {p.sub && <span style={{fontSize: 36, fontWeight: 700, color: C.soft, marginLeft: p.below ? 4 : 14, display: p.below ? 'block' : 'inline'}}>{p.sub}</span>}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const ICONS: Record<string, React.ReactNode> = {
  case: <><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M8 8V5h8v3M3 13h18" /></>,
  home: <path d="M3 11l9-8 9 8M5.5 9.5V21h13V9.5M10 21v-6h4v6" />,
  save: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></>,
  gold: <path d="M7.5 5h9l1.5 6H6zM3.5 13h7l1.5 6H2zM13.500 13h7l1.500 6H12z" />,
  users: <><circle cx="9" cy="8" r="3.500" /><path d="M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 010 6.500M18 14.500c2.200.7 3.500 2.500 3.500 5.500" /></>,
};
export const Icon: React.FC<{n: string; size?: number; c?: string}> = ({n, size = 60, c = C.bronze}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">{ICONS[n]}</svg>
);

export type Card = {t: number; icon: string; k: string; v: string; hot?: boolean};
/** cards under the framed video */
export const BottomCards: React.FC<{cards: Card[]}> = ({cards}) => {
  const g = useAbs();
  const gap = 24, w = (1856 - gap * (cards.length - 1)) / cards.length;
  return (
    <>
      {cards.map((c, i) => {
        const k = appear(g, c.t);
        return (
          <div key={i} style={{position: 'absolute', left: 32 + i * (w + gap), top: 848 + (1 - k) * 26, width: w, height: 186, opacity: k, boxSizing: 'border-box', background: '#fff', borderRadius: 22, border: c.hot ? '4px solid #E2B24A' : '4px solid transparent', boxShadow: '0 12px 30px rgba(120,85,20,0.16)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 30px', fontFamily: WFONT}}>
            <Icon n={c.icon} size={74} />
            <div>
              <div style={{fontSize: 27, fontWeight: 800, letterSpacing: 2, color: C.bronze}}>{c.k}</div>
              <div style={{fontSize: 43, fontWeight: 900, color: C.navy, lineHeight: 1.15, whiteSpace: 'nowrap'}}>{c.v}</div>
            </div>
          </div>
        );
      })}
    </>
  );
};

/** hand-drawn growth graph on the cream page. marks = seconds for each stroke */
export const HandGraph: React.FC<{t0: number; flat: number; fd?: number; rise: number; note1: {t: number; text: string}; note2: {t: number; text: string}; x1: string; x2: string}> = ({t0, flat, fd = 1.6, rise, note1, note2, x1, x2}) => {
  const g = useAbs();
  const draw = (t: number, d: number) => interpolate(g, [sec(t), sec(t + d)], [1, 0], {...clamp, easing: ease});
  const P: React.FC<{d: string; k: number; c?: string; w?: number}> = ({d, k, c = '#2B2620', w = 7}) =>
    k < 1 ? <path d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={k} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null;
  const T: React.FC<{x: number; y: number; t: number; c?: string; size?: number; children: string}> = ({x, y, t, c = '#2B2620', size = 52, children}) =>
    <text x={x} y={y} opacity={appear(g, t)} fontFamily={HAND} fontSize={size} fill={c} textAnchor="middle">{children}</text>;
  return (
    <svg viewBox="0 0 1920 1080" style={{position: 'absolute', inset: 0}}>
      <P k={draw(t0, 0.5)} d="M152 880 C150 640 154 400 150 180 M128 214 L150 176 L174 212" />
      <P k={draw(t0 + 0.2, 0.5)} d="M150 880 C520 876 900 884 1330 879 M1294 856 L1334 879 L1296 904" />
      <P k={draw(t0 + 0.5, 0.2)} d="M540 862 L541 900" />
      <P k={draw(rise, 0.3)} d="M1200 862 L1201 900" />
      <T x={540} y={962} t={t0 + 0.5}>{x1}</T>
      <T x={1200} y={962} t={rise}>{x2}</T>
      <P k={draw(flat, fd)} c="#C98A1B" w={13} d="M158 862 C300 856 420 850 540 834" />
      <P k={draw(rise, 1.5)} c="#C98A1B" w={13} d="M540 834 C800 800 1010 680 1200 262" />
      <T x={360} y={770} t={note1.t} size={56}>{note1.text}</T>
      <T x={850} y={470} t={note2.t} size={60} c="#A56F12">{note2.text}</T>
    </svg>
  );
};

const SceneBox: React.FC<{s: Scene}> = ({s}) => {
  const f = useCurrentFrame();
  const d = sec(s.to) - sec(s.from);
  const o = interpolate(f, [d - 8, d], [1, 0], clamp);
  const R = s.render;
  return <Offset.Provider value={sec(s.from)}><AbsoluteFill style={{opacity: o}}><R /></AbsoluteFill></Offset.Provider>;
};

/** subtitles for the stretches without a scene: sentence -> balanced phrases of at most ~42 characters (no orphan words) */
export const subCues = (words: {text: string; start: number; end: number}[], scenes: {from: number; to: number}[], end: number) => {
  type W = (typeof words)[number];
  const runs: W[][] = [];
  let prev: W | null = null;
  for (const w of words) {
    if (!prev || w.start - prev.end > 0.6 || /[.?!]$/.test(prev.text)) runs.push([]);
    runs[runs.length - 1].push(w); prev = w;
  }
  const len = (r: W[]) => r.map((x) => x.text).join(' ').length;
  const split = (r: W[]): W[][] => {
    if (len(r) <= 42 || r.length < 2) return [r];
    let best = 1, score = 1e9;                       // break near the middle, preferably after a comma / before a connector
    for (let k = 1; k < r.length; k++) {
      const v = Math.abs(len(r.slice(0, k)) - len(r) / 2) - (/,$/.test(r[k - 1].text) ? 14 : 0) - (/^(dan|yang|untuk|tapi|supaya|kalau|sebab|dengan|dalam|atau)$/i.test(r[k].text) ? 6 : 0);
      if (v < score) { score = v; best = k; }
    }
    return [...split(r.slice(0, best)), ...split(r.slice(best))];
  };
  // whole phrases only: a phrase is shown when at least half of it is spoken outside the scenes, clipped to the free time
  const all = runs.flatMap(split).map((r) => ({a: r[0].start, b: r[r.length - 1].end, w: r.map((x) => x.text)}));
  return all.map((c, i) => {
    const e = Math.min(c.b + 0.3, all[i + 1]?.a ?? end);
    let free: [number, number][] = [[c.a, Math.max(e, Math.min(c.a + 0.6, all[i + 1]?.a ?? end))]];
    for (const s of scenes) free = free.flatMap(([x, y]) => ([[x, Math.min(y, s.from - 0.05)], [Math.max(x, s.to + 0.25), y]] as [number, number][]).filter(([p, q]) => q > p));
    const [a, b] = free.sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [0, 0];
    return {a, b, w: c.w, ok: b - a >= 0.45 * (c.b - c.a) && b - a > 0.45};
  }).filter((c) => c.ok);
};
const Subs: React.FC<{def: WideDef}> = ({def}) => {
  const g = useCurrentFrame();
  const cues = useMemo(() => subCues(def.tl.words, def.scenes, def.tl.total / 30), [def]);
  const c = cues.find((q) => g >= sec(q.a) && g < sec(q.b));
  if (!c) return null;
  const k = interpolate(g, [sec(c.a), sec(c.a) + 4], [0, 1], clamp);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateY(${(1 - k) * 8}px)`}}>
      <div style={{background: 'rgba(12,14,22,0.78)', borderRadius: 18, padding: '10px 34px 14px', fontFamily: WFONT, fontWeight: 800, fontSize: 58, lineHeight: 1.2, color: C.white, whiteSpace: 'nowrap'}}>
        {c.w.map((w, i) => <span key={i} style={{color: /\d/.test(w) ? C.gold : C.white}}>{w}{i < c.w.length - 1 ? ' ' : ''}</span>)}
      </div>
    </div>
  );
};

/** name lower third, left of the speaker */
const NameTag: React.FC<{n: NonNullable<WideDef['name']>}> = ({n}) => {
  const g = useCurrentFrame(), a = sec(n.from), b = sec(n.to);
  if (g < a || g > b) return null;
  const k = Math.min(interpolate(g, [a, a + 14], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)}), interpolate(g, [b - 10, b], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', left: 36, top: 680, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, display: 'flex', fontFamily: WFONT, background: 'rgba(12,14,22,0.82)', borderRadius: 16, overflow: 'hidden'}}>
      <div style={{width: 10, background: C.gold}} />
      <div style={{padding: '14px 24px 17px 20px', whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 52, fontWeight: 900, color: C.white, lineHeight: 1.15}}>{n.name}</div>
        <div style={{fontSize: 34, fontWeight: 800, color: C.gold, lineHeight: 1.25}}>{n.role}</div>
      </div>
    </div>
  );
};

/** small name box, top left, in every stretch (> 1 s) without a scene after the big name tag */
const NameBox: React.FC<{def: WideDef; n: NonNullable<WideDef['name']>}> = ({def, n}) => {
  const g = useCurrentFrame();
  const free = useMemo(() => {
    const sc = [...def.scenes].sort((p, q) => p.from - q.from);
    const out: [number, number][] = [];
    let t = n.to;
    for (const s of sc) { if (s.from - t > 1) out.push([t, s.from]); t = Math.max(t, s.to + 0.35); }
    if (def.tl.total / 30 - t > 1) out.push([t, def.tl.total / 30 + 1]);
    return out;
  }, [def, n]);
  const f = free.find(([a, b]) => g >= sec(a) && g < sec(b));
  if (!f) return null;
  const k = Math.min(interpolate(g, [sec(f[0]), sec(f[0]) + 8], [0, 1], clamp), interpolate(g, [sec(f[1]) - 7, sec(f[1]) - 1], [1, 0], clamp));
  return (
    <div style={{position: 'absolute', left: 36, top: 34, opacity: k, display: 'flex', fontFamily: WFONT, background: 'rgba(12,14,22,0.78)', borderRadius: 12, overflow: 'hidden'}}>
      <div style={{width: 7, background: C.gold}} />
      <div style={{padding: '9px 20px 11px 15px', whiteSpace: 'nowrap'}}>
        <div style={{fontSize: 36, fontWeight: 900, color: C.white, lineHeight: 1.15}}>{n.name}</div>
        <div style={{fontSize: 25, fontWeight: 800, color: C.gold, lineHeight: 1.25}}>{n.role}</div>
      </div>
    </div>
  );
};

const edgeFade = (f: number, d: number, i: boolean, o: boolean) => interpolate(f, [0, 2, d - 2, d], [i ? 0 : 1, 1, 1, o ? 0 : 1], clamp);
const joined = (a?: Clip, b?: Clip) => !!a && !!b && Math.abs(a.srcFrom + a.durationInFrames - b.srcFrom) <= 1;

export const WideEdit: React.FC<EditProps & {def: WideDef}> = ({def, preview}) => {
  const g = useCurrentFrame();
  const {clips} = def.tl.edl, total = def.tl.total;
  const duck = useMemo(() => {
    const sp = new Array(total).fill(false);
    def.tl.words.forEach((w) => { for (let f = sec(w.start - 0.12); f <= sec(w.end + 0.35); f++) if (f >= 0 && f < total) sp[f] = true; });
    let v = 0.15; return sp.map((x) => { const t = x ? 0.075 : 0.15; v += (t - v) * (t < v ? 0.35 : 0.06); return v; });
  }, [def, total]);
  const LOOP = sec(270); // bed is 288 s; restart it with a cross-fade on long videos
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Page def={def} />
      {clips.map((c, i) => {
        const last = i === clips.length - 1;
        return (
          <Sequence key={i} from={c.outFrom} durationInFrames={last ? total - c.outFrom : c.durationInFrames}>
            <Speaker def={def} clip={c} idx={i} />
            <Audio src={staticFile(`${def.id}/source/voice.wav`)} startFrom={c.srcFrom} endAt={c.srcFrom + c.durationInFrames} volume={(f) => edgeFade(f, c.durationInFrames, !joined(clips[i - 1], c), !joined(c, clips[i + 1]))} />
          </Sequence>
        );
      })}
      {def.scenes.map((s, i) => (
        <Sequence key={i} from={sec(s.from)} durationInFrames={sec(s.to) - sec(s.from)}><SceneBox s={s} /></Sequence>
      ))}
      {def.subs && <Subs def={def} />}
      {def.name && <NameTag n={def.name} />}
      {def.name && <NameBox def={def} n={def.name} />}
      {Array.from({length: Math.ceil(total / LOOP)}, (_, i) => (
        <Sequence key={`m${i}`} from={i * LOOP} durationInFrames={Math.min(LOOP + 60, total - i * LOOP)} layout="none">
          <Audio src={staticFile(`music/${def.music.file}`)} startFrom={sec(def.music.startAt)}
            volume={(f) => def.music.gain * duck[Math.min(i * LOOP + f, duck.length - 1)] * interpolate(f, [0, i ? 60 : 1], [i ? 0 : 1, 1], clamp) * interpolate(i * LOOP + f, [total - 45, total], [1, 0], clamp) * interpolate(f, [LOOP, LOOP + 60], [1, 0], clamp)} />
        </Sequence>
      ))}
      {def.sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, sec(s.t))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${s.f}.mp3`)} volume={s.v} /></Sequence>
      ))}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(g, [total - 14, total - 1], [0, 1], clamp)}} />
      {preview && <div style={{position: 'absolute', left: 24, top: 18, fontFamily: WFONT, fontWeight: 800, fontSize: 28, color: 'rgba(255,255,255,0.6)', textShadow: '0 1px 4px #000'}}>PREVIEW · {Math.floor(g / 1800)}.{String(Math.floor(g / 30) % 60).padStart(2, '0')}</div>}
    </AbsoluteFill>
  );
};
