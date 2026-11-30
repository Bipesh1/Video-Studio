import { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverLight } from './BiteCover';
import { FaceToned as Toned } from './FaceLook';
import { clamp, smooth } from './Journey';
import {
  RZ,
  RZ_HER,
  RZ_YOU,
  RZBadge,
  RZCells,
  RZDeep,
  RZDive,
  RZGlow,
  RZMotes,
  RZNear,
  RZRoom,
  RZWindow,
} from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';
import type { Look } from './RZPerson';
import { smoothPath } from './SoilWorld';
import { DEMO_WORDS } from './rzMotherDemoWords';

/**
 * A demo of the lessons from Biku's sample Short (rule 34 of the script guide v4.3,
 * `knowledge/playbooks/shorts-study.md`) on a story we already made: the narrator's own lines
 * from "Your Mother Is Still Inside You", shown the new way, so the two can be compared.
 *
 * - The first frame is close and already alive: his face and chest fill the screen, a window on
 *   his chest already open on his blue cells with her coral ones glowing; the title is on screen
 *   from frame one; the voice starts at once.
 * - Every step bigger: in you, in her, 27 years later (a counter, her hair greying), in her brain,
 *   in two of every three women's brains (a counter), and "with you right now".
 * - One idea a picture; a number counts where the story has one; the channel's look.
 */
const W = 1080;
const H = 1920;
const F = tokens.faces;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Pt = [number, number];
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a)));

// When each step happens, in seconds (from where the narrator's lines are placed).
const T = {
  pan: 2.85,
  back: 5.5,
  count0: 6.0,
  count27: 7.88,
  open: 11.5,
  dive: 12.0,
  wide: 13.5,
  twoIn3: 15.2,
  cut: 17.4,
  gone: 20.9,
  badge: 22.95,
};
const SON = { x: 760, ground: 1850, s: 1.5 };
const MUM = { x: 330, ground: 1830, s: 1.42 };
const SON_LENS = { x: 748, y: 985, r: 100 };
const MUM_LENS = { x: 322, y: 1062, r: 92 };
const HEAD_LENS = { x: 326, y: 742, r: 46 };

const blinkAt = (t: number, times: number[]) =>
  Math.max(0, ...times.map((b) => 1 - Math.abs(t - b) / 0.09));

/** Where the camera looks and how close, outside the body. */
function cameraAt(t: number): { f: Pt; z: number } {
  const close: Pt = [758, 880];
  const her: Pt = [330, 950];
  const wide: Pt = [545, 1180];
  if (t < T.pan) return { f: close, z: 2.15 + 0.06 * (t / T.pan) };
  if (t < T.back) {
    const u = ease(t, T.pan, T.pan + 0.7);
    return {
      f: [lerp(close[0], her[0], u), lerp(close[1], her[1], u)],
      z: 2.21 + 0.07 * ease(t, T.pan + 0.7, T.back),
    };
  }
  if (t < T.cut) {
    const u = ease(t, T.back, T.back + 1.6);
    return {
      f: [lerp(her[0], wide[0], u), lerp(her[1], wide[1], u)],
      z: lerp(2.28, 1.0, u) + 0.04 * ease(t, T.back + 1.6, T.dive),
    };
  }
  // The end: the two of them, the camera easing in toward him.
  const u = ease(t, T.cut, 25);
  return { f: [lerp(545, 650, u), lerp(1080, 900, u)], z: lerp(1.3, 1.65, u) };
}

/** A brain from the side, in soft tones, with its folds. */
function Brain({
  x,
  y,
  s,
  specks,
  t,
  seed,
}: {
  x: number;
  y: number;
  s: number;
  specks: number;
  t: number;
  seed: number;
}) {
  const body = smoothPath([
    [-120, 10],
    [-128, -40],
    [-96, -88],
    [-40, -112],
    [20, -110],
    [80, -92],
    [122, -50],
    [130, 2],
    [110, 40],
    [60, 52],
    [20, 46],
    [-20, 60],
    [-70, 58],
    [-110, 44],
  ]);
  const pink = {
    fill: mix(RZ.herLight, RZ.lightSoft, 0.35),
    shade: mix(RZ.herLight, RZ.her, 0.45),
    light: RZ.lightSoft,
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the cerebellum and the stem */}
      <path d="M 40 46 Q 50 90 20 120 L 4 120 Q 18 80 10 50 Z" fill={pink.shade} />
      <Toned
        d="M 52 40 Q 110 40 112 74 Q 100 100 58 92 Q 40 70 52 40 Z"
        fill={pink.fill}
        shade={pink.shade}
        light={pink.light}
        size={30}
      />
      <Toned d={body} fill={pink.fill} shade={pink.shade} light={pink.light} size={110} />
      {[
        'M -96 -40 Q -70 -70 -40 -50 Q -20 -30 -40 -6',
        'M -30 -96 Q -10 -70 20 -84 Q 46 -96 60 -66',
        'M 6 -40 Q 30 -20 60 -36 Q 90 -50 100 -20',
        'M -100 10 Q -70 0 -50 22 Q -30 40 -6 20',
        'M 10 10 Q 30 30 60 14 Q 80 4 104 18',
        'M -64 -92 Q -60 -60 -84 -46',
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={pink.shade}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
          opacity={0.7}
        />
      ))}
      {/* sons' cells: blue specks glowing in the tissue */}
      {specks > 0 &&
        Array.from({ length: 7 }, (_, i) => {
          const px = -90 + 180 * rnd(i, 1701 + seed);
          const py = -80 + 110 * rnd(i, 1702 + seed);
          const on = clamp(specks * 1.4 - i * 0.06);
          const pulse = 1 + 0.15 * Math.sin(t * 3 + i);
          return (
            <g key={i} opacity={on}>
              <circle cx={px} cy={py} r={20 * pulse} fill={RZ.himLight} opacity={0.35} />
              <circle cx={px} cy={py} r={9} fill={RZ.him} />
              <circle cx={px - 2} cy={py - 2} r={3.5} fill={RZ.himLight} />
            </g>
          );
        })}
    </g>
  );
}

/** Inside her head: one brain, then the camera pulls back to three; sons' cells in two of them. */
function Brains({ t }: { t: number }) {
  const back = ease(t, T.wide, T.wide + 1.2);
  const z = lerp(2.5, 1, back);
  const specks = ease(t, T.twoIn3, T.twoIn3 + 0.7);
  const label = ease(t, T.twoIn3, T.twoIn3 + 0.4);
  return (
    <g>
      <RZDeep t={t} light={[W / 2, H * 0.4]} strength={0.35} seed={4} />
      <g
        transform={`translate(${W / 2} ${H * 0.46}) scale(${z}) translate(${-W / 2} ${-H * 0.46})`}
      >
        {[-1, 0, 1].map((k) => (
          <g key={k}>
            <CoverLight
              cx={W / 2 + k * 330}
              cy={H * 0.46}
              r={260}
              colour={RZ.light}
              strength={0.25}
            />
            <Brain
              x={W / 2 + k * 330}
              y={H * 0.46}
              s={1.15}
              specks={
                k === 1 ? 0 : k === 0 ? Math.max(specks, 0.6 * ease(t, T.dive, T.wide)) : specks
              }
              t={t}
              seed={k + 2}
            />
          </g>
        ))}
      </g>
      {label > 0 && (
        <g opacity={label} transform={`translate(${W / 2} ${H * 0.66})`}>
          <text
            textAnchor="middle"
            fontFamily="Fredoka, Arial, sans-serif"
            fontWeight={800}
            fontSize={150}
            fill={RZ.him}
          >
            2 IN 3
          </text>
          <text
            y={70}
            textAnchor="middle"
            fontFamily="Fredoka, Arial, sans-serif"
            fontWeight={700}
            fontSize={44}
            letterSpacing={4}
            fill={RZ.lightSoft}
          >
            WOMEN'S BRAINS
          </text>
        </g>
      )}
      <RZMotes t={t} n={20} seed={9} colour={RZ.lightSoft} />
    </g>
  );
}

/** Words on screen: the title from frame one, a counter, the captions. */
function Big({
  y,
  text,
  size,
  colour,
  o = 1,
}: {
  y: number;
  text: string;
  size: number;
  colour: string;
  o?: number;
}) {
  return (
    <text
      x={W / 2}
      y={y}
      textAnchor="middle"
      fontFamily="Fredoka, Arial, sans-serif"
      fontWeight={800}
      fontSize={size}
      fill={colour}
      stroke={RZ.ink}
      strokeWidth={size * 0.14}
      paintOrder="stroke"
      strokeLinejoin="round"
      opacity={o}
    >
      {text}
    </text>
  );
}

function Captions({ t }: { t: number }) {
  // Two or three words at a time, the stressed word in gold.
  const lineWords = DEMO_WORDS.filter((w) => w.a <= t + 0.05 && t < w.b + 0.45);
  if (!lineWords.length) return null;
  const now = lineWords[lineWords.length - 1]!;
  const same = DEMO_WORDS.filter((w) => w.line === now.line);
  const i = same.indexOf(now);
  const start = Math.floor(i / 3) * 3;
  const chunk = same.slice(start, start + 3);
  return (
    <text
      x={W / 2}
      y={1560}
      textAnchor="middle"
      fontFamily="Fredoka, Arial, sans-serif"
      fontWeight={800}
      fontSize={78}
      stroke={RZ.ink}
      strokeWidth={14}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {chunk.map((w, k) => (
        <tspan key={k} fill={w.stress ? RZ.light : '#FFFFFF'} dx={k ? 18 : 0}>
          {w.text}
        </tspan>
      ))}
    </text>
  );
}

export function RZMotherDemo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const id = uid();
  const { f, z } = cameraAt(t);
  const view = (depth: number) => {
    const zz = 1 + (z - 1) * depth;
    return `translate(${W / 2} ${H / 2}) scale(${zz}) translate(${-f[0]} ${-f[1]})`;
  };
  // Twenty-seven years: the counter, and her hair going grey with it.
  const years = Math.round(27 * ease(t, T.count0, T.count27));
  const grey = ease(t, T.count0, T.count27);
  const mother: Look = {
    ...PEOPLE.mother,
    hairTone: {
      fill: mix(F.hair, F.grey, 0.7 * grey),
      shade: mix(F.hairShade, mix(F.grey, F.hairShade, 0.35), 0.7 * grey),
      light: mix(F.hairLight, F.under, 0.6 * grey),
    },
  };
  const herFade = t < T.cut ? 1 : 1 - ease(t, T.gone, T.gone + 0.9);
  const glowHim = ease(t, T.gone, T.gone + 1.2);
  const lensOn = (L: { x: number; y: number }, cam: { f: Pt; z: number }): Pt => [
    W / 2 + (L.x - cam.f[0]) * cam.z,
    H / 2 + (L.y - cam.f[1]) * cam.z,
  ];
  const sonCells = <RZCells t={t} push={0.3} />;
  const herCells = <RZCells t={t + 4} main={RZ_HER} guest={RZ_YOU} push={0.2} />;

  const scene = (vw: (d: number) => string, cam: { f: Pt; z: number }) => {
    const zz = cam.z;
    const sl = lensOn(SON_LENS, cam);
    const ml = lensOn(MUM_LENS, cam);
    return (
      <g>
        <g transform={vw(0.5)}>
          <RZRoom t={t} floorY={H * 0.72} />
        </g>
        <g transform={vw(1)}>
          <g opacity={herFade}>
            <RZPerson
              look={mother}
              pose={POSES.stand}
              yaw={26}
              mood="smile"
              gaze={[0.8, 0]}
              blink={blinkAt(t, [4.2, 9.6, 18.8])}
              t={t + 1}
              x={MUM.x}
              ground={MUM.ground}
              s={MUM.s}
            />
          </g>
          <RZPerson
            look={PEOPLE.son}
            pose={POSES.stand}
            yaw={-14}
            mood={t > T.cut ? 'smile' : 'calm'}
            gaze={[0, 0]}
            blink={blinkAt(t, [1.6, 8.4, 19.6])}
            t={t}
            x={SON.x}
            ground={SON.ground}
            s={SON.s}
          />
        </g>
        <g opacity={herFade}>
          <RZWindow x={ml[0]} y={ml[1]} r={MUM_LENS.r * zz} open={1}>
            {herCells}
          </RZWindow>
        </g>
        <RZWindow x={sl[0]} y={sl[1]} r={SON_LENS.r * zz} open={1}>
          {sonCells}
        </RZWindow>
        {glowHim > 0 && (
          <RZGlow x={sl[0]} y={sl[1]} r={SON_LENS.r * zz * 2.2 * glowHim} t={t} colour={RZ.her} />
        )}
        <g transform={vw(1.4)}>
          <RZNear side="left" />
        </g>
        <RZMotes t={t} n={22} />
      </g>
    );
  };

  const inBrain = t >= T.open && t < T.cut;
  return (
    <TonedContext.Provider value>
      <g>
        <defs>
          <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={RZ.deep} stopOpacity={0.55} />
            <stop offset="0.25" stopColor={RZ.deep} stopOpacity={0} />
            <stop offset="0.7" stopColor={RZ.deep} stopOpacity={0} />
            <stop offset="1" stopColor={RZ.deep} stopOpacity={0.6} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={RZ.ink} />
        {inBrain ? (
          <RZDive
            t={t}
            lens={HEAD_LENS}
            start={f}
            startZoom={z}
            openAt={T.open}
            inAt={T.dive}
            dur={1.3}
            outside={(vw, cam) => scene(vw, cam)}
            inside={<Brains t={t} />}
          />
        ) : (
          scene(view, { f, z })
        )}
        {/* the frame's top and bottom a little darker, so the words read */}
        <rect width={W} height={H} fill={`url(#${id}v)`} />
        {/* the title, whole from the first frame */}
        {t < T.back && (
          <g opacity={1 - ease(t, T.back - 0.4, T.back)}>
            <Big y={190} text="YOUR MOTHER IS" size={92} colour="#FFFFFF" />
            <Big y={300} text="STILL INSIDE YOU" size={92} colour={RZ.light} />
          </g>
        )}
        {/* twenty-seven years: the counter */}
        {t >= T.count0 - 0.2 && t < T.open && (
          <g
            opacity={ease(t, T.count0 - 0.2, T.count0 + 0.1) * (1 - ease(t, T.open - 0.3, T.open))}
          >
            <Big y={330} text={`${years}`} size={230} colour={RZ.light} />
            <Big y={420} text="YEARS AFTER BIRTH" size={56} colour="#FFFFFF" />
          </g>
        )}
        {t >= T.badge && <RZBadge n={3} y={H * 0.16} show={ease(t, T.badge, T.badge + 0.5)} />}
        <Captions t={t} />
      </g>
    </TonedContext.Provider>
  );
}
