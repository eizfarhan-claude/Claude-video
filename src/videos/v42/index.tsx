/* v42 — Terima kasih follower: hadiah ebook emas PERCUMA di pg2u.my/izzat (profil TikTok/IG/FB + rakaman skrin website) */
import React from 'react';
import edlJson from './edl.json';
import captionsJson from './captions.json';
import {Edit, EditProps, Sfx, VideoDef} from '../../engine/Edit';
import {IntroFlash, MythFact, PhoneVideoCut, ShotCut, TitleIntro, ZoomShot} from '../../engine/kit2';
import {Edl, makeTimeline, Word} from '../../engine/timeline';
import {GItem, IconGift, IconGrad, IconChat, Schedule, StepCard, Subtitles, TitleCard, motionBusy} from '../../engine/kit';
import {IconArrowUp, IconCheck} from '../../engine/ui';

const tl = makeTimeline({...(edlJson as Edl), words: captionsJson as Word[]}, 15);
const {at, sectionStart: S, sectionEnd: E} = tl;

const M = {
  f0: S('follower'),
  tt: at('follower', '10,000'),
  ig: at('follower', '5,000'),
  fb: at('follower', '14,000'),
  atas: at('follower', 'atas'),
  kewangan: at('follower', 'kewangan'),
  hadiahkan: at('hadiah', 'hadiahkan'),
  percumaH: at('hadiah', 'percuma'),
  websiteH: at('hadiah', 'website'),
  l0: S('langkah'),
  bio: at('langkah', 'bio'),
  dekat2: at('langkah', 'dekat', 1),
  instagram: at('langkah', 'instagram'),
  facebook: at('langkah', 'facebook'),
  link: at('langkah', 'pg2u.my/izzat'),
  w0: S('website'),
  scroll: at('website', 'scroll'),
  download: at('website', 'download'),
  baca: at('website', 'baca'),
  m0: S('mentor'),
  minit: at('mentor', 'minit'),
  mentor: at('mentor', 'mentor'),
  rm299: at('mentor', 'rm299'),
  p0: S('percuma'),
  percuma: at('percuma', 'percuma'),
  anda: at('percuma', 'anda'),
  terus: at('percuma', 'terus'),
  s0: S('semoga'),
  macam: at('semoga', 'macam'),
  kaya: at('semoga', 'kaya'),
  dapat: at('semoga', 'dapat'),
};

/* profile screenshots: [x0, y0, x1, y1] highlight boxes as fractions of the image */
const TT = {src: 'v42/broll/tiktok_profile.jpg', aspect: 1170 / 1131, follow: [0.39, 0.52, 0.61, 0.62] as const, link: [0.27, 0.73, 0.73, 0.79] as const};
const IG = {src: 'v42/broll/ig_cikgual.jpg', aspect: 1170 / 857, follow: [0.48, 0.36, 0.67, 0.50] as const, link: [0.03, 0.92, 0.44, 0.995] as const};
const FB = {src: 'v42/broll/fb_profile.jpg', aspect: 1170 / 1002, follow: [0.24, 0.79, 0.52, 0.865] as const, link: [0.30, 0.925, 0.71, 0.995] as const};
type Box = [number, number, number, number];

const SHOTS = [
  // follower counts, one profile per number
  {p: TT, from: M.f0 - 0.05, to: M.ig - 0.05, hl: TT.follow, label: 'TikTok · 10K'},
  {p: IG, from: M.ig - 0.05, to: M.fb - 0.05, hl: IG.follow, label: 'Instagram · 5K'},
  {p: FB, from: M.fb - 0.05, to: M.atas - 0.1, hl: FB.follow, label: 'Facebook · 14K'},
  // "dekat TikTok, Instagram dan juga Facebook, klik pg2u.my/izzat": link in bio
  {p: TT, from: M.dekat2 - 0.1, to: M.instagram - 0.05, hl: TT.link, label: 'Link di bio'},
  {p: IG, from: M.instagram - 0.05, to: M.facebook - 0.05, hl: IG.link, label: 'Link di bio'},
  {p: FB, from: M.facebook - 0.05, to: E('langkah') + 0.05, hl: FB.link, label: 'Langkah 2 · klik pg2u.my/izzat'},
];
const WEB = {from: M.w0 - 0.05, to: M.download - 0.05};
/* settled last frame of the recording, zoomed full screen on the download button */
const ZOOM = {from: M.download - 0.05, to: E('website') + 0.1};

const ITEMS: GItem[] = [
  {from: 0.0, to: E('hook') + 0.15, render: (d) => (
    <TitleIntro dur={d} tag="Hadiah hujung tahun" line1="TERIMA KASIH FOLLOWER!" line2="EBOOK EMAS PERCUMA" l2At={14} />
  )},
  {from: M.atas - 0.1, to: E('follower') + 0.15, render: (d) => (
    <TitleCard dur={d} icon={<IconChat size={80} />} label="Atas sokongan anda" title="TERIMA KASIH!" size={66} sub="sharing emas & kewangan" subAt={0} shine />
  )},
  {from: M.hadiahkan - 0.1, to: E('hadiah') + 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGift size={80} />} label="Tanda terima kasih saya" title="EBOOK EMAS PERCUMA" size={58} sub="terus dari website saya" subAt={r(M.websiteH)} />
  )},
  {from: M.l0 - 0.05, to: M.dekat2 - 0.1, render: (d) => (
    <StepCard dur={d} n={1} total={3} title="Pergi ke bio saya" sub="TikTok · Instagram · Facebook" subAt={0} />
  )},
  {from: M.m0 + 0.05, to: E('mentor') + 0.15, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGrad size={80} />} label="Ditulis oleh mentor saya" title="EBOOK 5 MINIT EMAS" size={58} sub="harga sekitar RM299" subAt={r(M.rm299)} />
  )},
  {from: M.p0 + 0.05, to: M.anda - 0.1, render: (d, r) => (
    <MythFact dur={d} myth="RM299" fact="PERCUMA" mythLabel="Harga ebook" factLabel="Khas untuk follower" strikeAt={r(M.percuma)} factAt={r(M.percuma) + 3} />
  )},
  {from: M.anda - 0.1, to: E('percuma') + 0.15, render: (d) => (
    <StepCard dur={d} n={3} total={3} title="Download & terus baca" icon={<IconCheck size={70} />} />
  )},
  {from: M.s0 + 0.05, to: M.macam - 0.1, render: (d) => (
    <TitleCard dur={d} icon={<IconGrad size={80} />} label="Semoga ilmu mentor saya" title="BERMANFAAT UNTUK ANDA" size={52} sub="dari sudut simpanan emas" subAt={0} />
  )},
  {from: M.macam - 0.1, to: M.dapat - 0.1, render: (d, r) => (
    <TitleCard dur={d} icon={<IconArrowUp size={80} />} label="Macam mana emas menjadikan anda" title="LEBIH KAYA" size={68} shine />
  )},
  {from: M.dapat - 0.1, to: 9999, render: (d, r) => (
    <TitleCard dur={d} icon={<IconGift size={80} />} label="Dapat sesuatu?" title="EBOOK EMAS PERCUMA" size={58} sub="link di bio · pg2u.my/izzat" subAt={0} shine />
  )},
];

const SFX: Sfx[] = [
  {t: 0.0, f: 'whoosh_impact', v: 0.26},
  {t: 0.1, f: 'tech_slide', v: 0.12},
  {t: 0.2, f: 'zoom_impact', v: 0.18},
  {t: 0.47, f: 'impact_deep', v: 0.13},
  {t: 0.7, f: 'sparkle', v: 0.12},
  ...SHOTS.map((s) => ({t: s.from, f: 'whoosh_small', v: 0.26})),
  {t: M.tt, f: 'pop_msg', v: 0.24},
  {t: M.ig, f: 'pop_msg', v: 0.24},
  {t: M.fb, f: 'pop_msg', v: 0.24},
  {t: M.atas - 0.1, f: 'sparkle', v: 0.2},
  {t: M.hadiahkan - 0.1, f: 'whoosh_pop', v: 0.36},
  {t: M.l0 - 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.link, f: 'ding_correct', v: 0.24},
  {t: WEB.from, f: 'whoosh_pop', v: 0.34},
  {t: ZOOM.from, f: 'zoom_impact', v: 0.2},
  {t: ZOOM.from + 0.5, f: 'ding_correct', v: 0.24},
  {t: M.m0 + 0.05, f: 'whoosh_pop', v: 0.36},
  {t: M.p0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.percuma, f: 'ding_correct', v: 0.28},
  {t: M.anda - 0.1, f: 'whoosh_small', v: 0.3},
  {t: M.s0 + 0.05, f: 'whoosh_small', v: 0.3},
  {t: M.macam - 0.1, f: 'whoosh_pop', v: 0.34},
  {t: M.dapat - 0.1, f: 'bell_notif', v: 0.26},
];

const CUTS: [number, number][] = [...SHOTS.map((s) => [s.from, s.to] as [number, number]), [WEB.from, WEB.to], [ZOOM.from, ZOOM.to]];

const Overlays: React.FC<{hq: boolean}> = () => (
  <>
    <IntroFlash />
    {SHOTS.map((s, i) => (
      <ShotCut key={i} src={s.p.src} aspect={s.p.aspect} from={s.from} to={s.to} label={s.label} hl={[...s.hl] as Box} hlAt={s.from + 0.25} />
    ))}
    <PhoneVideoCut src="v42/broll/pg2u_smooth.mp4" aspect={720 / 1558} from={WEB.from} to={WEB.to} label="pg2u.my/izzat" crop={[0.085, 0.0]} />
    <ZoomShot src="v42/broll/pg2u_download.png" iw={1170} ih={2532} from={ZOOM.from} to={ZOOM.to}
      region={[0.0, 0.36, 1.0, 0.86]} target={[0.10, 0.711, 0.90, 0.767]} label="Tekan butang ini" W={880} />
    <Schedule items={ITEMS} total={tl.total} />
    <Subtitles words={captionsJson as Word[]} busy={motionBusy(ITEMS, SFX, CUTS)} />
  </>
);

export const v42: VideoDef = {
  id: 'v42', tl, Overlays, sfx: SFX,
  punches: [M.hadiahkan, M.rm299, M.percuma, M.kaya],
  zoom: {hook: [1.0]},
  music: {file: 'bgm.mp3', startAt: 100, gain: 0.5},
  focus: {to: E('hook') + 0.15},
  smooth: 5,
  softZoom: true,
};
export const HadiahEbookPercuma: React.FC<EditProps> = (p) => <Edit def={v42} {...p} />;
