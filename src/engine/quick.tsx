/* quickDef — the owner's standard video (title intro + focus + top-band cards + captions + quiet music) without the
   per-file boilerplate. A video file only lists its cards, extra SFX and punch-ins. Used from v53 (seminar batch). */
import React from 'react';
import {Edit, EditProps, Sfx, VideoDef} from './Edit';
import {IntroFlash, TitleIntro} from './kit2';
import {Edl, makeTimeline, Timeline, Word} from './timeline';
import {FONT} from './theme';
import {CtaCard, GItem, Schedule, Subtitles} from './kit';

const INTRO_SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
];

/** calm-screen rule with shorter windows than kit's motionBusy: fast live talk + many cards left only ~25-35 % of the
 *  words captioned; this keeps captions off just while a card is really popping in/out (approved videos: 39-53 %) */
const quickBusy = (items: GItem[], sfx: Sfx[]): [number, number][] => [
  ...items.map((i) => [i.from, i.from + 0.35] as [number, number]),
  ...sfx.map((s) => [s.t, s.t + 0.25] as [number, number]),
];

const FOOT: React.CSSProperties = {position: 'absolute', left: 0, width: 1080, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT, fontWeight: 700, lineHeight: 1.15, textShadow: '0 2px 6px rgba(0,0,0,.8), 0 0 3px rgba(0,0,0,.8)'};

export type QuickCard = GItem & {sfx?: string; v?: number};
export const quickDef = (o: {
  id: string; edl: unknown; captions: unknown; tag: string; line1: string; line2: string; l2Max?: number; introShift?: number; musicAt: number;
  /** softer joins: frames of the cross-dissolve on jump cuts (default 5) and of the intro zoom-out (default 10) */
  smooth?: number; focusOut?: number;
  build: (tl: Timeline) => {cards: QuickCard[]; sfx?: Sfx[]; punches: number[]};
  /** closing card over the tail (no spoken CTA in seminar footage): starts right after the last word */
  cta: string;
  /** small permanent line under the captions, e.g. 'Pendapatan tidak dijamin…' on income videos */
  note?: string;
  /** yellow line under the captions for the whole video (owner, seminar batch); default = the Temerloh seminar, '' = none */
  watermark?: string;
  /** respectful mode (kisah arwah): softer intro/card SFX, no bell, and `end` replaces the pin/beg-biru card */
  calm?: boolean; end?: (dur: number) => React.ReactNode;
}): {def: VideoDef; Comp: React.FC<EditProps>} => {
  const words = o.captions as Word[];
  const tl = makeTimeline({...(o.edl as Edl), words}, 75);
  const {cards, sfx = [], punches} = o.build(tl);
  const hookEnd = tl.sectionEnd('hook') + 0.15;
  const end = tl.edl.durationInFrames / 30;
  const items: GItem[] = [
    {from: 0, to: hookEnd, render: (d) => <TitleIntro dur={d} tag={o.tag} line1={o.line1} line2={o.line2} l2At={14} l2Max={o.l2Max} />},
    ...cards,
    {from: end + 0.05, to: 9999, render: (d) => o.end ? o.end(d) : <CtaCard dur={d} head={o.cta} pin={8} guide={18} guideText="Isi BEG BIRU" />},
  ];
  const allSfx: Sfx[] = [
    ...(o.calm ? [{t: 0, f: 'whoosh_cine', v: 0.12}] : INTRO_SFX),
    ...cards.map((c) => ({t: c.from, f: c.sfx ?? 'whoosh_small', v: c.v ?? (o.calm ? 0.14 : 0.3)})),
    ...sfx,
    ...(o.calm ? [] : [{t: end + 0.05, f: 'whoosh_small', v: 0.28}, {t: end + 0.32, f: 'bell_notif', v: 0.26}]),
  ];
  const busy = quickBusy(items, allSfx);
  const Overlays: React.FC<{hq: boolean}> = () => (
    <>
      <IntroFlash />
      <Schedule items={items} total={tl.total} />
      <Subtitles words={words} busy={busy} />
      <div style={{...FOOT, top: 1418, fontSize: 38, fontWeight: 800, color: '#FFD400', WebkitTextStroke: '6px rgba(0,0,0,.85)', paintOrder: 'stroke fill'}}>{o.watermark ?? 'Seminar Kaya Dengan Emas, Temerloh'}</div>
      {o.note && <div style={{...FOOT, top: 1466, fontSize: 22, color: 'rgba(255,255,255,.88)'}}>{o.note}</div>}
    </>
  );
  const def: VideoDef = {
    id: o.id, tl, Overlays, sfx: allSfx, punches, zoom: {hook: [1.0]},
    music: {file: 'bgm.mp3', startAt: o.musicAt, gain: 0.5},
    focus: {to: hookEnd}, smooth: o.smooth ?? 5, focusOut: o.focusOut, softZoom: true, audioTail: false, bright: 1.14, outline: true, introZoom: 0.1, introShift: o.introShift,
  };
  return {def, Comp: (p) => <Edit def={def} {...p} />};
};
