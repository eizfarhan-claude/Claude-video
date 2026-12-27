import React, {useMemo} from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Clip, sec, Timeline} from './timeline';
import {BAND_X, CENTER_X, SAFE, TOP_BAND} from './theme';

export type Sfx = {t: number; f: string; v: number};

/** Everything that makes one video unique. Shared look/mix logic lives in <Edit>. */
export type VideoDef = {
  id: string;                         // asset folder: public/<id>/source/{video,video_4k}.mp4 + voice.wav
  tl: Timeline;
  Overlays: React.FC<{hq: boolean}>;  // B-roll + motion graphics
  sfx: Sfx[];
  punches: number[];                  // output seconds of quick zoom punch-ins
  zoom: Record<string, number[]>;     // per-section base zoom pattern, alternates per cut
  music: {file: string; startAt: number; gain?: number};  // gain scales the ducked bed (default 1)
  /** intro "focus": background blurs, speaker (cut-out from public/<id>/fg/<srcFrame>.webp) pushes forward. Output seconds. */
  focus?: {to: number};
  /** smooth jump cuts (owner v34/v36 "smoothkan audio dan video antara cutting"): N-frame video cross-dissolve +
   *  audio crossfade, made by letting the previous clip's source run on for N frames under the new clip. */
  smooth?: number;
  /** false = no audio tail under the cut (the previous clip's source must not bleed into the next take — v39/v40
   *  "audio mix / bunyi pelik"); the video still dissolves, voice gets 2-frame edge fades instead. Default true. */
  audioTail?: boolean;
  /** longer video dissolve (frames) into the first clip of these sections — big pose jumps (v39 1.10 "transition tak smooth") */
  smoothInto?: Record<string, number>;
  /** brightness lift for dark footage (seminar rooms), applied to picture only, not graphics. 1 = off */
  bright?: number;
  /** glowing line around the speaker cut-out during the intro focus (owner asked, v53 sample) */
  outline?: boolean;
  /** false = intro focus WITHOUT the blurred background: the whole picture zooms in smoothly instead (owner's v53 test) */
  introBlur?: boolean;
  /** extra zoom of the whole picture during the intro focus, e.g. 0.1 (anchored at the top of the head) */
  introZoom?: number;
  /** px the picture moves down during the intro zoom when the head touches the title card (keep ≤ introZoom × 518, else the top edge shows) */
  introShift?: number;
  /** owner's standard since v37: no base zoom / drift (TikTok zooms in itself) — only the punch-ins on key words */
  softZoom?: boolean;
};

export type EditProps = {preview: boolean; showSafeZones: boolean; hq?: boolean; /** comparison stills: camera without zoom/punch-ins */ noZoom?: boolean};

/** white line (4 chained shadows = an even ~5 px dilation of the cut-out) + soft gold glow; grows in and out with the focus */
const outlineFilter = (k: number) => {
  const w = 5 * k;
  return `drop-shadow(${w}px 0 0 #fff) drop-shadow(${-w}px 0 0 #fff) drop-shadow(0 ${w}px 0 #fff) drop-shadow(0 ${-w}px 0 #fff) drop-shadow(0 0 ${16 * k}px rgba(245,200,76,${0.95 * k})) `;
};

/* camera: per-cut zoom + punch-ins. Origin on the face, max 1.16 → face never cropped/covered. */
const ClipVideo: React.FC<{def: VideoDef; clip: Clip; idx: number; hq: boolean; noZoom?: boolean}> = ({def, clip, idx, hq, noZoom}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clips = def.tl.edl.clips;
  const sectionIdx = clips.filter((c, i) => i < idx && c.section === clip.section).length;
  const pattern = def.zoom[clip.section] ?? [1, 1.06];
  const base = def.softZoom ? 1 : pattern[sectionIdx % pattern.length];
  const drift = def.softZoom ? 0 : interpolate(frame, [0, clip.durationInFrames], [0, 0.025]);
  const g = clip.outFrom + frame;
  const punch = def.punches.map(sec).reduce((acc, p) => {
    if (g < p || g > p + 40) return acc;
    const s = spring({frame: g - p, fps, config: {damping: 9, stiffness: 160, mass: 0.6}});
    return acc + 0.06 * s * interpolate(g - p, [18, 40], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  }, 0);
  const focusEnd = def.focus ? sec(def.focus.to) : -1;
  const focusK = g < focusEnd
    ? interpolate(g, [0, 8, focusEnd - 10, focusEnd], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)})
    : 0;
  const blur = def.introBlur !== false;
  // intro zoom: picture and outlined cut-out together, anchored at the top of the head so it stays under the title
  const introZoom = noZoom ? 1 : 1 + (def.introZoom ?? (blur ? 0 : 0.13)) * focusK;
  return (
    <AbsoluteFill style={{transform: `translateY(${noZoom ? 0 : (def.introShift ?? 0) * focusK}px) scale(${introZoom}) scale(${noZoom ? 1 : Math.min(1.16, base + drift + punch)})`, transformOrigin: introZoom > 1 ? '50% 27%' : '50% 36%', filter: def.bright && def.bright !== 1 ? `brightness(${def.bright})` : undefined}}>
      <OffthreadVideo src={staticFile(`${def.id}/source/${hq ? 'video_4k' : 'video'}.mp4`)} startFrom={clip.srcFrom} muted style={{width: '100%', height: '100%'}} />
      {focusK > 0.001 && (
        <>
          {blur && <AbsoluteFill style={{opacity: focusK}}>
            <OffthreadVideo src={staticFile(`${def.id}/source/video.mp4`)} startFrom={clip.srcFrom} muted style={{width: '100%', height: '100%', filter: 'blur(18px) brightness(0.62) saturate(1.15)', transform: 'scale(1.06)'}} />
          </AbsoluteFill>}
          {/* min(): the dissolving-out copy runs past the clip end, where no cut-out exists — hold its last one (without focus
              the sharp background flashed for 5 frames at every cut inside the hook, v56 4.4s) */}
          <Img src={staticFile(`${def.id}/fg/${clip.srcFrom + Math.min(frame, clip.durationInFrames - 1)}.webp`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', transform: `scale(${blur ? 1 + 0.07 * focusK : 1})`, transformOrigin: def.introZoom ? '50% 27%' : '50% 40%', filter: `${def.outline ? outlineFilter(focusK) : ''}drop-shadow(0 20px 40px rgba(0,0,0,${(blur ? 0.55 : 0.35) * focusK}))`}} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** renders children (a clip continued past its end) fading out over `frames` after `offset` */
const XfadeLayer: React.FC<{frames: number; offset: number; children: React.ReactNode}> = ({frames, offset, children}) => {
  const f = useCurrentFrame() - offset;
  if (f >= frames) return null;
  return <AbsoluteFill style={{opacity: interpolate(f, [0, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)})}}>{children}</AbsoluteFill>;
};

// 2-frame fades only on real jump cuts; clips that continue the source seamlessly (section splits) are not faded
const edgeFade = (f: number, d: number, fadeIn = true, fadeOut = true) =>
  d < 6 ? 1 : interpolate(f, [0, 2, d - 2, d], [fadeIn ? 0 : 1, 1, 1, fadeOut ? 0 : 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const joined = (a?: Clip, b?: Clip) => !!a && !!b && Math.abs(a.srcFrom + a.durationInFrames - b.srcFrom) <= 1;

// Music ducking: low under speech (≈ -24 dB below voice), lifts in gaps, fast duck / slow release.
const MUSIC_UNDER = 0.075;
const MUSIC_GAP = 0.15;
const useDuckCurve = (tl: Timeline) =>
  useMemo(() => {
    const total = tl.total;
    const speaking = new Array(total).fill(false);
    tl.words.forEach((w) => {
      for (let f = sec(w.start - 0.12); f <= sec(w.end + 0.35); f++) if (f >= 0 && f < total) speaking[f] = true;
    });
    const out: number[] = [];
    let v = MUSIC_GAP;
    for (let f = 0; f < total; f++) {
      const target = speaking[f] ? MUSIC_UNDER : MUSIC_GAP;
      v += (target - v) * (target < v ? 0.35 : 0.06);
      out.push(v);
    }
    return out;
  }, [tl]);

const SafeZones: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: SAFE.top, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: SAFE.bottom, bottom: 0, background: 'rgba(255,0,0,0.28)'}} />
    <div style={{position: 'absolute', left: SAFE.right, width: 1080 - SAFE.right, top: SAFE.top, bottom: 1920 - SAFE.bottom, background: 'rgba(255,0,0,0.2)'}} />
    <div style={{position: 'absolute', left: 0, width: SAFE.left, top: SAFE.top, bottom: 1920 - SAFE.bottom, background: 'rgba(255,0,0,0.2)'}} />
    <div style={{position: 'absolute', left: BAND_X.left, width: BAND_X.width, top: TOP_BAND.y, height: TOP_BAND.h, border: '4px dashed #00e5ff'}} />
    <div style={{position: 'absolute', left: CENTER_X - 1, width: 2, top: 0, bottom: 0, background: '#00e5ff'}} />
  </AbsoluteFill>
);

export const Edit: React.FC<EditProps & {def: VideoDef}> = ({def, preview, showSafeZones, hq = false, noZoom = false}) => {
  const duck = useDuckCurve(def.tl);
  const frame = useCurrentFrame();
  const clips = def.tl.edl.clips;
  const total = def.tl.total;
  const {Overlays} = def;
  const xf0 = def.smooth ?? 0;
  const xfAt = (i: number) => (i > 0 && clips[i].section !== clips[i - 1].section && def.smoothInto?.[clips[i].section]) || xf0;
  const jump = (i: number) => i > 0 && !joined(clips[i - 1], clips[i]) && clips[i - 1].durationInFrames > xfAt(i) && clips[i].durationInFrames > xfAt(i);
  return (
    <AbsoluteFill style={{backgroundColor: 'black'}}>
      {clips.map((c, i) => { const xf = xfAt(i); return (
        <Sequence key={i} from={c.outFrom} durationInFrames={i === clips.length - 1 ? total - c.outFrom : c.durationInFrames}>
          <ClipVideo def={def} clip={c} idx={i} hq={hq} noZoom={noZoom} />
          {xf > 0 && jump(i) && (
            <>
              {/* previous shot keeps running for xf frames and dissolves into this one */}
              <AbsoluteFill style={{opacity: 1}}>
                <Sequence from={-clips[i - 1].durationInFrames} layout="none">
                  <XfadeLayer frames={xf} offset={clips[i - 1].durationInFrames}>
                    <ClipVideo def={def} clip={clips[i - 1]} idx={i - 1} hq={hq} noZoom={noZoom} />
                  </XfadeLayer>
                </Sequence>
              </AbsoluteFill>
              {def.audioTail !== false && <Sequence durationInFrames={xf} layout="none">
                <Audio src={staticFile(`${def.id}/source/voice.wav`)} startFrom={clips[i - 1].srcFrom + clips[i - 1].durationInFrames} endAt={clips[i - 1].srcFrom + clips[i - 1].durationInFrames + xf}
                  volume={(f) => interpolate(f, [0, xf], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
              </Sequence>}
            </>
          )}
          <Audio src={staticFile(`${def.id}/source/voice.wav`)} startFrom={c.srcFrom} endAt={c.srcFrom + c.durationInFrames}
            volume={(f) => xf > 0 && def.audioTail !== false
              ? interpolate(f, [0, jump(i) ? Math.min(xf, 4) : 0.001], [jump(i) ? 0 : 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
              : edgeFade(f, c.durationInFrames, !joined(clips[i - 1], c), !joined(c, clips[i + 1]))} />
        </Sequence>
      ); })}

      {/* subtle vignette keeps graphics readable without touching the face */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.35) 100%)'}} />

      <Overlays hq={hq} />

      <Audio
        src={staticFile(`music/${def.music.file}`)}
        startFrom={sec(def.music.startAt)}
        volume={(f) => (def.music.gain ?? 1) * duck[Math.min(f, duck.length - 1)] * interpolate(f, [total - 40, total], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
      />
      {def.sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, sec(s.t))} durationInFrames={sec(4.5)} layout="none">
          <Audio src={staticFile(`sfx/${s.f}.mp3`)} volume={s.v} />
        </Sequence>
      ))}

      {showSafeZones && <SafeZones />}
      {preview && (
        <div style={{position: 'absolute', left: 24, bottom: 24, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 26, color: 'rgba(255,255,255,0.55)'}}>
          PREVIEW · {(frame / 30).toFixed(1)}s
        </div>
      )}
    </AbsoluteFill>
  );
};
