import type { Graphic, JOURNEY_STOPS, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import tokens from '../../../styles/dilemma/tokens.json';
import youCard from '../../../characters/you.json';
import { lighten, mix } from '../tokens';
import { cloth } from '../wardrobe/cloth';
import { skinColors } from '../wardrobe/identity';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { clamp, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';
import {
  Amoeba,
  Banner,
  CoverBackdrop,
  CoverWords,
  GOLD,
  LILAC,
  Label,
  RED,
  smoothPath,
  tonesMix,
} from './SoilWorld';
import type { Tones } from './SoilWorld';

/**
 * The world of "The Cancer That Outlived Its Dog" (Rule Zero, 2026-11-10). One world the camera
 * travels through, in the channel's toned look; the cancer is always a red glow:
 *
 * - `time` (centimetres): a sunny street with one dog; to its left the misty past, where a line of
 *   ghost dogs runs back through time to the first dog; an old dog lying further along the street.
 * - `island` (centimetres): a rocky island at night where two Tasmanian devils snarl and snap; the
 *   same island at dawn, where a healthy devil wears the Copycat's orange beanie.
 * - `map` (kilometres): Tasmania and the sea round it, a light for each devil.
 * - `inside` (micrometres): the inside of a scratch, cells each wearing a gold name tag; the Saint
 *   as the police cell that checks them, the Cheat as the tumour cell that hides his.
 * - `seabed`, `hand`, `city`: the shellfish, your own hand, a city at dusk.
 *
 * Sources in the run's script.json. Nothing violent is shown: the devils snarl and snap, no wound.
 */

const C = tokens.bite;
type Journey = Extract<Graphic, { kind: 'journey' }>;
type BiteStop = (typeof JOURNEY_STOPS)['bite'][number];
type Place = 'time' | 'island' | 'map' | 'inside' | 'seabed' | 'hand' | 'city';
type Who = 'saint' | 'cheat' | 'copycat';
type S = {
  t: number;
  local: number;
  fps: number;
  thing: (name: JourneyThing, seconds?: number) => number;
  since: (name: JourneyThing) => number;
  has: (name: JourneyThing) => boolean;
  talk: (who: Who) => number;
  /** A thing shown on a word of this very shot (not carried over from an earlier one). */
  word: (name: JourneyThing, seconds?: number) => number;
};

const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const pxu = (v: View) => Math.min(v.W, v.H) / 1080;

// ---- where things are -------------------------------------------------------------------------

/** The ghost dogs of the past, every 160 cm to the left of today's dog; the first is the farthest. */
const CHAIN = 14;
const chainX = (i: number) => -230 - i * 160;
const FIRST_X = chainX(CHAIN - 1);
const OLD_X = 900;
/** Where the Cheat sits among the tissue cells, and where the scratch is on the devil's face. */
const CHEAT = { x: 70, y: 20 };
const SCRATCH = { x: -17, y: -15 };
const SCRAPE = { x: 1.2, y: 0.4 };

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const k = tall ? 1 : 1.9;
  const at = (place: Place, x: number, y: number, w: number) => ({
    place,
    cam: { x, y, w: w * k },
  });
  switch (stop as BiteStop) {
    case 'street':
      return at('time', -8, -88, 190);
    case 'street-wide':
      return at('time', -4, -100, 250);
    case 'island-wide':
      return at('island', 0, -55, 200);
    case 'chain':
      return at('time', -470, -115, 420);
    case 'old-dog':
      return at('time', OLD_X + 6, -70, 200);
    case 'first-dog':
      return at('time', FIRST_X - 8, -80, 260);
    case 'first-dog-close':
      return at('time', FIRST_X - 2, -62, 175);
    case 'island':
      return at('island', 0, -42, 140);
    case 'face':
      return at('island', -20, -20, 46);
    case 'dawn':
      return at('island', 0, -46, 130);
    case 'map':
      return at('map', 8, 22, 430);
    case 'sea':
      return at('map', -60, -230, 2300);
    case 'inside':
      return at('inside', 0, 0, 280);
    case 'check':
      return at('inside', CHEAT.x - 26, CHEAT.y + 10, 150);
    case 'seabed':
      return at('seabed', 0, -28, 92);
    case 'hand':
      return at('hand', 0.6, 0.6, 15);
    case 'city':
      return at('city', 0, -70, 320);
    default:
      return at('time', -12, -66, 230);
  }
}

type Leg = { stop: JourneyStop; start: number; frames: number };

function flightFrames(from: JourneyStop, to: JourneyStop, fps: number, tall: boolean): number {
  if (from === to) return 0;
  const a = stopOf(from, tall);
  const b = stopOf(to, tall);
  if (a.place !== b.place) return Math.round(fps * 1.2);
  return Math.round(fps * clamp(0.7 + 0.13 * zoomPath(a.cam, b.cam).S, 0.8, 2.4));
}

// ---- helpers -----------------------------------------------------------------------------------

/** A shape in three tones of its colour, lit from the upper left: shade, then the body, then a shine. */
function Toned({
  d,
  fill,
  shade,
  light,
  size,
  opacity = 1,
}: {
  d: string;
  fill: string;
  shade: string;
  light: string;
  /** Roughly how big the shape is, in the units it is drawn in. */
  size: number;
  opacity?: number;
}) {
  const id = uid();
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={size * 0.08} />
        </filter>
      </defs>
      <path d={d} fill={shade} />
      <g clipPath={`url(#${id}c)`}>
        <g filter={`url(#${id}b)`}>
          <path d={d} fill={light} transform={`translate(${-size * 0.14} ${-size * 0.16})`} />
          <path d={d} fill={fill} transform={`translate(${-size * 0.07} ${-size * 0.08})`} />
        </g>
      </g>
    </g>
  );
}

const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
const capsule = (x1: number, y1: number, x2: number, y2: number, w: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const nx = (-Math.sin(a) * w) / 2;
  const ny = (Math.cos(a) * w) / 2;
  return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny} A ${w / 2} ${w / 2} 0 0 0 ${x2 - nx} ${y2 - ny} L ${x1 - nx} ${y1 - ny} A ${w / 2} ${w / 2} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};

/** The cancer: a soft red glow with a bright heart, pulsing slowly. */
function Glow({ x, y, r, u, t }: { x: number; y: number; r: number; u: number; t: number }) {
  const id = uid();
  if (u <= 0) return null;
  const p = 0.9 + 0.1 * Math.sin(t * 2.4);
  return (
    <g opacity={u}>
      <defs>
        <filter id={`${id}g`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={r * 0.45} />
        </filter>
      </defs>
      <circle cx={x} cy={y} r={r * 1.3 * p} fill={C.glow} opacity={0.55} filter={`url(#${id}g)`} />
      <circle cx={x} cy={y} r={r * 0.42 * p} fill={C.glow} />
      <circle cx={x - r * 0.12} cy={y - r * 0.12} r={r * 0.18} fill={C.glowLight} />
    </g>
  );
}

// ---- the dog ----------------------------------------------------------------------------------

type DogTones = { fur: string; shade: string; light: string; belly: string; nose: string };
const DOG: DogTones = {
  fur: C.dogFur,
  shade: C.dogShade,
  light: C.dogLight,
  belly: C.dogBelly,
  nose: C.dogNose,
};
const ghostTones = (u: number, i: number): DogTones => {
  const hue = [C.dogFur, C.grey, C.dogShade, C.dogLight][i % 4] as string;
  const m = (c: string) => mix(c, C.mist, u);
  return {
    fur: m(hue),
    shade: m(mix(hue, C.dogShade, 0.5)),
    light: m(lighten(hue, 0.2)),
    belly: m(C.dogBelly),
    nose: m(C.dogNose),
  };
};

/**
 * A dog seen from the side, in centimetres, feet at (x, 0) on the ground, facing `facing`: a deep
 * chest and a tucked belly, a thigh and a bent hock behind, real paws, a tapered muzzle and a soft
 * ear, the light along its back. It breathes and wags; `lie` lays it down; `grey` greys its muzzle;
 * `glow` is its cancer, a red light on its side.
 */
function Dog({
  v,
  x,
  scale = 1,
  facing = -1,
  tones = DOG,
  lie = false,
  grey = 0,
  glow = 0,
  opacity = 1,
  t,
  shadow = true,
}: {
  v: View;
  x: number;
  scale?: number;
  facing?: 1 | -1;
  tones?: DogTones;
  lie?: boolean;
  grey?: number;
  glow?: number;
  opacity?: number;
  t: number;
  collar?: boolean;
  shadow?: boolean;
}) {
  const [px, py] = v.P(x, 0);
  const k = v.k * scale;
  if (opacity <= 0.01) return null;
  const b = 1 + 0.012 * Math.sin(t * 2.2 + x);
  const wag = Math.sin(t * 5 + x) * 6;
  const muzzle = mix(tones.light, C.grey, grey);
  const sp = (pts: [number, number][]) => smoothPath(pts);
  if (lie) {
    const body = sp([
      [24, -20],
      [10, -24 * b],
      [-12, -24 * b],
      [-30, -20],
      [-36, -10],
      [-28, -2],
      [0, -1],
      [22, -2],
      [30, -10],
    ]);
    return (
      <g transform={`translate(${px} ${py}) scale(${facing * k} ${k})`} opacity={opacity}>
        {shadow && <ellipse cx={0} cy={0} rx={44} ry={3.5} fill={C.face} opacity={0.18} />}
        <path
          d="M -34 -6 Q -48 -2 -58 -4"
          stroke={tones.shade}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
        <Toned d={body} fill={tones.fur} shade={tones.shade} light={tones.light} size={26} />
        <path
          d={sp([
            [-26, -16],
            [-14, -18],
            [-8, -8],
            [-14, -2],
            [-28, -3],
            [-32, -9],
          ])}
          fill={tones.shade}
          opacity={0.55}
        />
        <path d={capsule(18, -5, 48, -3, 7)} fill={tones.fur} />
        <path d={ell(50, -3, 5.5, 3)} fill={tones.belly} />
        <Toned
          d={sp([
            [30, -32],
            [42, -33],
            [48, -26],
            [44, -18],
            [32, -16],
            [26, -23],
          ])}
          fill={tones.fur}
          shade={tones.shade}
          light={tones.light}
          size={11}
        />
        <path
          d={sp([
            [44, -27],
            [58, -24],
            [59, -19],
            [46, -17],
          ])}
          fill={muzzle}
        />
        <path d={ell(58.5, -22.5, 2.8, 2.2)} fill={tones.nose} />
        <path d="M 36 -33 Q 30 -26 33 -17 Q 38 -22 39 -31 Z" fill={tones.shade} />
        <path
          d="M 42 -27 Q 44 -26 46 -27.5"
          stroke={tones.nose}
          strokeWidth={1.2}
          fill="none"
          strokeLinecap="round"
        />
        {glow > 0 && <Glow x={-2} y={-13} r={12} u={glow} t={t} />}
      </g>
    );
  }
  const body = sp([
    [17, -57],
    [0, -55 * b],
    [-18, -54 * b],
    [-30, -52],
    [-36, -44],
    [-33, -34],
    [-22, -31],
    [-6, -33],
    [10, -31],
    [22, -30],
    [29, -38],
    [30, -48],
  ]);
  return (
    <g transform={`translate(${px} ${py}) scale(${facing * k} ${k})`} opacity={opacity}>
      {shadow && <ellipse cx={4} cy={0} rx={40} ry={4} fill={C.face} opacity={0.22} />}
      {/* the tail, wagging */}
      <path
        d={`M -33 -49 Q -42 ${-55 - wag * 0.3} -45 ${-64 + wag * 0.4}`}
        stroke={tones.shade}
        strokeWidth={5.5}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M -33 -49 Q -40 ${-54 - wag * 0.3} -43 ${-62 + wag * 0.4}`}
        stroke={tones.fur}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      {/* the far legs, in shade */}
      <path d={capsule(-20, -36, -15, -18, 9)} fill={tones.shade} />
      <path d={capsule(-15, -18, -18, -3, 5.5)} fill={tones.shade} />
      <path d={capsule(18, -34, 19, -3, 6.5)} fill={tones.shade} />
      <Toned d={body} fill={tones.fur} shade={tones.shade} light={tones.light} size={28} />
      {/* the chest, paler */}
      <path
        d={sp([
          [22, -31],
          [29, -38],
          [30, -47],
          [25, -44],
          [20, -36],
        ])}
        fill={tones.belly}
        opacity={0.7}
      />
      {/* the near back leg: a thigh, a bent hock, a paw */}
      <Toned
        d={sp([
          [-22, -50],
          [-12, -46],
          [-12, -34],
          [-18, -24],
          [-28, -30],
          [-32, -42],
        ])}
        fill={tones.fur}
        shade={tones.shade}
        light={tones.light}
        size={12}
      />
      <path d={capsule(-19, -25, -25, -12, 7)} fill={tones.fur} />
      <path d={capsule(-25, -12, -22, -3, 5.5)} fill={tones.fur} />
      <path d={ell(-20, -2.2, 5.8, 2.6)} fill={tones.belly} />
      {/* the near front leg */}
      <path d={capsule(24, -36, 25, -14, 7.5)} fill={tones.fur} />
      <path d={capsule(25, -14, 26, -3, 6)} fill={tones.fur} />
      <path d={ell(28, -2.2, 5.8, 2.6)} fill={tones.belly} />
      {/* the neck, the head, the muzzle, the ear */}
      <path
        d={sp([
          [18, -52],
          [30, -50],
          [37, -58],
          [30, -66],
          [20, -60],
        ])}
        fill={tones.fur}
      />
      <Toned
        d={sp([
          [26, -70],
          [38, -73],
          [45, -66],
          [43, -56],
          [33, -53],
          [25, -59],
        ])}
        fill={tones.fur}
        shade={tones.shade}
        light={tones.light}
        size={12}
      />
      <path
        d={sp([
          [41, -66],
          [55, -62],
          [57, -56],
          [44, -54],
        ])}
        fill={muzzle}
      />
      <path d={ell(56, -60.5, 3, 2.4)} fill={tones.nose} />
      <circle cx={55.2} cy={-61.4} r={0.8} fill={C.eye} opacity={0.6} />
      <path
        d="M 46 -55.5 Q 50 -54 54 -56"
        stroke={tones.nose}
        strokeWidth={1.1}
        fill="none"
        strokeLinecap="round"
      />
      <path d="M 30 -71 Q 22 -64 25 -52 Q 30 -55 34 -66 Z" fill={tones.shade} />
      <path
        d="M 30 -70 Q 25 -64 27 -56"
        stroke={tones.light}
        strokeWidth={1}
        fill="none"
        opacity={0.5}
      />
      <circle cx={41} cy={-65} r={2.3} fill={tones.nose} />
      <circle cx={41.7} cy={-65.8} r={0.8} fill={C.eye} />
      <path
        d="M 38.5 -69 Q 41 -70.5 43.5 -69"
        stroke={tones.shade}
        strokeWidth={1}
        fill="none"
        strokeLinecap="round"
      />
      {/* the light along the back */}
      <path
        d="M -26 -53.5 Q -6 -57 15 -57.5"
        stroke={tones.light}
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
        opacity={0.7}
      />
      {glow > 0 && <Glow x={-4} y={-42} r={12} u={glow} t={t} />}
    </g>
  );
}

// ---- the time: today's street, and the misty past ----------------------------------------------

// ---- the street: a painted sky, houses set back behind a hedge, a tree, late afternoon light -----

/**
 * A place painted once in watercolour (`npm run paint`), laid behind the drawings and drifting a
 * little with the camera. `width` and `fade` show only its left part, fading out to the right.
 */
function Painted({
  v,
  src,
  opacity = 1,
  width,
  fade = 0,
  lift = 0,
}: {
  v: View;
  src: string;
  opacity?: number;
  width?: number;
  fade?: number;
  /** Moves the painting up (negative) or down, in pixels, so its horizon meets the ground. */
  lift?: number;
}) {
  const dx = -(v.cam.x / 3000) * 90 - Math.log(v.cam.w / 300) * 30;
  const dy = -(v.cam.y / 3000) * 60;
  const w = width ?? v.W;
  if (w <= 0) return null;
  const mask =
    fade > 0
      ? `linear-gradient(to right, black ${Math.max(0, w - fade)}px, transparent ${w}px)`
      : undefined;
  return (
    <foreignObject x={0} y={0} width={w} height={v.H} opacity={opacity}>
      <div
        style={{
          position: 'relative',
          width: w,
          height: v.H,
          overflow: 'hidden',
          maskImage: mask,
          WebkitMaskImage: mask,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            position: 'absolute',
            left: dx - 60,
            top: dy - 80 + lift,
            width: v.W + 120,
            height: v.H + 160,
          }}
        />
      </div>
    </foreignObject>
  );
}

/**
 * Near the camera: a grass verge on our side of the road, a little soft, with blades and a few
 * flowers, sliding faster than the road. Only in the present: it starts where the past ends.
 */
function StreetNear({ v, gy, edge, t }: { v: View; gy: number; edge: number; t: number }) {
  const id = uid();
  const pu = pxu(v);
  // Never more than the bottom fifth, even when the camera is far out.
  const top = Math.max(gy + 46 * v.k, v.H * 0.8);
  if (top > v.H || edge > v.W) return null;
  const x0 = Math.max(-20 * pu, edge - 0.25 * v.W);
  // A wavy top edge of grass, tufts sliding with the near layer.
  const shift = (-v.cam.x * v.k * 1.5) % (60 * pu);
  let d = `M ${x0} ${v.H + 10} L ${x0} ${top + 10 * pu}`;
  for (let x = x0 - 60 * pu + shift; x < v.W + 60 * pu; x += 30 * pu) {
    const n = Math.round((x - shift) / (30 * pu));
    const h = (18 + 16 * rnd(n, 571)) * pu;
    if (x + 30 * pu < x0) continue;
    d += ` L ${Math.max(x0, x + 8 * pu)} ${top + 6 * pu} L ${Math.max(x0, x + 15 * pu)} ${top - h} L ${Math.max(x0, x + 22 * pu)} ${top + 6 * pu}`;
  }
  d += ` L ${v.W + 10} ${top + 10 * pu} L ${v.W + 10} ${v.H + 10} Z`;
  const blades: ReactNode[] = [];
  const flowers: ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const n = i - 10;
    const x = n * 19 * pu + shift;
    if (x < x0 || x > v.W + 20 * pu) continue;
    const y = top + (20 + 140 * rnd(n, 572)) * pu;
    const h = (30 + 30 * rnd(n, 573)) * pu;
    const lean = (rnd(n, 574) - 0.5) * 24 * pu + Math.sin(t * 1.2 + n) * 3 * pu;
    blades.push(
      <path
        key={`b${i}`}
        d={`M ${x} ${y} Q ${x + lean * 0.3} ${y - h * 0.6} ${x + lean} ${y - h}`}
        stroke={rnd(n, 575) > 0.5 ? C.leafLight : C.leafShade}
        strokeWidth={4 * pu}
        strokeLinecap="round"
        fill="none"
        opacity={0.8}
      />,
    );
    if (rnd(n, 576) > 0.8) {
      flowers.push(
        <g key={`f${i}`}>
          <circle
            cx={x + lean}
            cy={y - h}
            r={9 * pu}
            fill={rnd(n, 577) > 0.5 ? C.flower : C.frame}
          />
          <circle cx={x + lean} cy={y - h} r={3.5 * pu} fill={C.gold} />
        </g>,
      );
    }
  }
  return (
    <g filter={`url(#${id}n)`} mask={`url(#${id}m)`}>
      <defs>
        <filter id={`${id}n`} x="-10%" y="-20%" width="120%" height="140%">
          <feGaussianBlur stdDeviation={2.5 * pu} />
        </filter>
        <linearGradient
          id={`${id}mf`}
          gradientUnits="userSpaceOnUse"
          x1={edge - 0.25 * v.W}
          y1={0}
          x2={edge + 0.1 * v.W}
          y2={0}
        >
          <stop offset="0" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          <rect width={v.W} height={v.H} fill={`url(#${id}mf)`} />
        </mask>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.leaf} />
          <stop offset="0.35" stopColor={C.leafShade} />
          <stop offset="1" stopColor={mix(C.leafShade, C.near, 0.5)} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id}g)`} />
      {blades}
      {flowers}
    </g>
  );
}

/** Near the camera in the past: soft dark clumps of grass at the bottom edge, only left of the present. */
function PastNear({ v, edge, t }: { v: View; edge: number; t: number }) {
  const id = uid();
  const pu = pxu(v);
  if (edge <= 0) return null;
  const clumps: ReactNode[] = [];
  for (let i = 0; i < 10; i++) {
    const X = -2600 + i * 260;
    const sx = v.fx + (X - v.cam.x) * v.k * 1.5;
    if (sx < -260 * pu || sx > Math.min(v.W, edge) + 200 * pu) continue;
    clumps.push(
      <g key={i}>
        <ellipse cx={sx} cy={v.H + 30 * pu} rx={230 * pu} ry={150 * pu} fill={C.pastLow} />
        {Array.from({ length: 9 }, (_, n) => {
          const bx = sx + (n - 4) * 34 * pu;
          const h = (140 + 90 * rnd(i * 9 + n, 611)) * pu;
          const lean = (rnd(i * 9 + n, 612) - 0.5) * 80 * pu + Math.sin(t + n) * 6 * pu;
          return (
            <path
              key={n}
              d={`M ${bx} ${v.H} Q ${bx + lean * 0.3} ${v.H - h * 0.6} ${bx + lean} ${v.H - h}`}
              stroke={C.pastLow}
              strokeWidth={14 * pu}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
      </g>,
    );
  }
  const mask = `linear-gradient(to right, black ${Math.max(0, edge - 160 * pu)}px, transparent ${edge}px)`;
  return (
    <foreignObject x={0} y={0} width={v.W} height={v.H}>
      <svg
        width={v.W}
        height={v.H}
        style={{ maskImage: mask, WebkitMaskImage: mask, overflow: 'hidden' }}
      >
        <defs>
          <filter id={`${id}n`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={10 * pu} />
          </filter>
        </defs>
        <g filter={`url(#${id}n)`} opacity={0.9}>
          {clumps}
        </g>
      </svg>
    </foreignObject>
  );
}

/** How much further away the houses stand than the pavement: they slide slower and stand smaller. */
const BACK = 0.55;
const HOMES = Array.from({ length: 13 }, (_, i) => ({
  x: -150 + i * 128 + (rnd(i, 501) - 0.5) * 22,
  w: 92 + rnd(i, 502) * 22,
  h: 78 + rnd(i, 503) * 26,
  b: i % 2 === 1,
  tree: rnd(i, 504) > 0.45,
  box: rnd(i, 505) > 0.4,
  chimney: rnd(i, 506) > 0.35,
}));

/**
 * One house of the row, in its own units, its foot at (0, 0): a wall shaded on the left and lit on
 * the right edge by the low sun, a roof with its lit slope, windows with white frames and sills,
 * flower boxes, a door.
 */
function Home({ h }: { h: (typeof HOMES)[number] }) {
  const wall = h.b ? C.houseB : C.house;
  const wallS = h.b ? C.houseBShade : C.houseShade;
  const w = h.w;
  const H = h.h;
  const r = w * 0.36;
  const win = (x: number, y: number, ww: number, hh: number, box: boolean) => (
    <g key={`${x}-${y}`}>
      <rect x={x - 1.8} y={y - 1.8} width={ww + 3.6} height={hh + 3.6} rx={1} fill={C.frame} />
      <rect x={x} y={y} width={ww} height={hh} fill={C.window} />
      <path
        d={`M ${x + ww * 0.12} ${y + hh} L ${x + ww * 0.5} ${y} L ${x + ww * 0.78} ${y} L ${x + ww * 0.4} ${y + hh} Z`}
        fill={C.light}
        opacity={0.22}
      />
      <rect x={x + ww / 2 - 0.7} y={y} width={1.4} height={hh} fill={C.frame} />
      <rect x={x - 3.5} y={y + hh + 1.4} width={ww + 7} height={2.8} fill={C.frame} />
      {box && (
        <g>
          <rect x={x - 1} y={y + hh + 4.2} width={ww + 2} height={5} rx={1} fill={C.trunk} />
          {Array.from({ length: 6 }, (_, k) => (
            <circle
              key={k}
              cx={x + (k + 0.5) * (ww / 6)}
              cy={y + hh + 3.4 - (k % 2) * 1.6}
              r={2.7}
              fill={k % 3 === 0 ? C.flower : C.leaf}
            />
          ))}
        </g>
      )}
    </g>
  );
  return (
    <g>
      {h.chimney && (
        <g>
          <rect x={w * 0.66} y={-H - r * 0.95} width={w * 0.1} height={r * 0.6} fill={wallS} />
          <rect x={w * 0.64} y={-H - r * 0.98} width={w * 0.14} height={3} fill={C.roofShade} />
        </g>
      )}
      <rect x={0} y={-H} width={w} height={H + 40} fill={wall} />
      <rect x={0} y={-H} width={w * 0.16} height={H + 40} fill={wallS} />
      <rect x={0} y={-H} width={w} height={6} fill={wallS} opacity={0.75} />
      <rect x={w - 3} y={-H} width={3} height={H + 40} fill={C.light} opacity={0.4} />
      <path d={`M ${-w * 0.07} ${-H} L ${w / 2} ${-H - r} L ${w * 1.07} ${-H} Z`} fill={C.roof} />
      <path
        d={`M ${w / 2} ${-H - r} L ${w * 1.07} ${-H} L ${w * 0.78} ${-H} Z`}
        fill={C.roofLight}
        opacity={0.6}
      />
      <rect x={-w * 0.07} y={-H - 1} width={w * 1.14} height={3.6} fill={C.roofShade} />
      {win(w * 0.14, -H * 0.84, w * 0.24, H * 0.25, false)}
      {win(w * 0.62, -H * 0.84, w * 0.24, H * 0.25, h.box)}
      {win(w * 0.12, -H * 0.46, w * 0.28, H * 0.25, h.box)}
      <rect x={w * 0.56} y={-H * 0.5} width={w * 0.24} height={H * 0.5 + 40} fill={C.frame} />
      <rect x={w * 0.585} y={-H * 0.475} width={w * 0.19} height={H * 0.475 + 40} fill={C.door} />
      <circle cx={w * 0.74} cy={-H * 0.22} r={1.5} fill={C.gold} />
    </g>
  );
}

/** A tree in its own units, its foot at (0, 0): a trunk and a crown in three greens, lit from the right. */
function Tree({ t, i, size = 1 }: { t: number; i: number; size?: number }) {
  const sway = Math.sin(t * 0.9 + i) * 1.2;
  const crown: [number, number, number][] = [
    [0, -62, 22],
    [-18, -50, 17],
    [18, -50, 17],
    [-9, -76, 16],
    [11, -74, 15],
    [0, -42, 15],
  ];
  return (
    <g transform={`scale(${size})`}>
      <path d="M -3 0 L -2 -46 L 2 -46 L 3 0 Z" fill={C.trunk} />
      <path d="M 0 -30 L 9 -42" stroke={C.trunk} strokeWidth={2} strokeLinecap="round" />
      <g transform={`translate(${sway} 0)`}>
        {crown.map(([x, y, r], k) => (
          <circle key={`s${k}`} cx={x} cy={y} r={r} fill={C.leafShade} />
        ))}
        {crown.map(([x, y, r], k) => (
          <circle key={`m${k}`} cx={x + r * 0.18} cy={y - r * 0.2} r={r * 0.8} fill={C.leaf} />
        ))}
        {crown.slice(0, 5).map(([x, y, r], k) => (
          <circle
            key={`l${k}`}
            cx={x + r * 0.42}
            cy={y - r * 0.42}
            r={r * 0.36}
            fill={C.leafLight}
            opacity={0.85}
          />
        ))}
      </g>
    </g>
  );
}

/** The street behind the dog: the painted sky, the row of houses and trees, a hedge, a tree. */
function StreetBack({ v, t, gy }: { v: View; t: number; gy: number }) {
  const id = uid();
  const pu = pxu(v);
  const B = v.k * BACK;
  // The houses' ground, just behind the hedge.
  const gb = gy - 30 * v.k;
  const homes = HOMES.map((h, i) => {
    const sx = v.fx + (h.x - v.cam.x) * B;
    if (sx + (h.w + 40) * B < 0 || sx - 40 * B > v.W) return null;
    return (
      <g key={i} transform={`translate(${sx} ${gb}) scale(${B})`}>
        {h.tree && (
          <g transform={`translate(${h.w + 12} 4)`}>
            <Tree t={t} i={i} size={1.25} />
          </g>
        )}
        <Home h={h} />
      </g>
    );
  });
  // The hedge along the back of the pavement, bump by bump.
  const bumps: ReactNode[] = [];
  let hedge = '';
  for (let i = 0; i < 110; i++) {
    const xa = -150 + i * 13;
    const [sa] = v.P(xa, 0);
    if (sa < -60 * pu || sa > v.W + 60 * pu) continue;
    const top = -36 - 4 * rnd(i, 520);
    const [ax, ay] = v.P(xa, -12);
    const [bx, by] = v.P(xa + 13, -12);
    const [cx, cy] = v.P(xa + 6.5, top - 6);
    hedge += `M ${ax} ${ay} L ${ax} ${v.P(xa, -33)[1]} Q ${cx} ${cy} ${bx} ${v.P(xa + 13, -33)[1]} L ${bx} ${by} Z `;
    const [lx, ly] = v.P(xa + 7.5, top + 2);
    bumps.push(<circle key={`h${i}`} cx={lx} cy={ly} r={6.5 * v.k} fill={C.leaf} />);
    const [mx, my] = v.P(xa + 10, top - 1);
    bumps.push(
      <circle key={`l${i}`} cx={mx} cy={my} r={2.8 * v.k} fill={C.leafLight} opacity={0.75} />,
    );
  }
  const [tx, ty] = v.P(82, -14);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sun`} cx="1" cy="0.12" r="0.9">
          <stop offset="0" stopColor={C.sunGlow} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={C.sunGlow} stopOpacity={0.12} />
          <stop offset="1" stopColor={C.sunGlow} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}hz`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.haze} stopOpacity={0} />
          <stop offset="1" stopColor={C.haze} stopOpacity={0.35} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={C.skyWarm} />
      <Painted v={v} src="textures/dilemma-bite-street-back.png" lift={gb - 70 * B - 0.62 * v.H} />
      {homes}
      {/* a little haze over the houses, so they sit back */}
      <rect x={0} y={gb - 140 * B} width={v.W} height={140 * B} fill={`url(#${id}hz)`} />
      <path d={hedge} fill={C.leafShade} />
      {bumps}
      <g transform={`translate(${tx} ${ty}) scale(${v.k * 1.6})`}>
        <Tree t={t} i={99} />
      </g>
      <rect width={v.W} height={v.H} fill={`url(#${id}sun)`} style={{ mixBlendMode: 'screen' }} />
    </g>
  );
}

/** The pavement with its slabs and kerb, the road in front with its line, and soft dark leaves near the camera. */
function StreetFront({ v, gy }: { v: View; gy: number }) {
  const id = uid();
  const pu = pxu(v);
  const joints: ReactNode[] = [];
  for (let i = 0; i < 50; i++) {
    const x = -150 + i * 32;
    const [a, ay] = v.P(x, -14);
    const [b, by] = v.P(x - 4, 0);
    if (a < -20 || a > v.W + 20) continue;
    joints.push(
      <path
        key={i}
        d={`M ${a} ${ay} L ${b} ${by}`}
        stroke={C.pavementShade}
        strokeWidth={1.6 * pu}
        opacity={0.55}
      />,
    );
  }
  const dashes: ReactNode[] = [];
  for (let i = 0; i < 30; i++) {
    const x = -150 + i * 60;
    const [a, ay] = v.P(x, 26);
    const [b] = v.P(x + 28, 26);
    if (b < 0 || a > v.W) continue;
    dashes.push(
      <rect
        key={i}
        x={a}
        y={ay}
        width={b - a}
        height={2.4 * v.k}
        fill={C.roadLine}
        opacity={0.4}
      />,
    );
  }
  return (
    <g>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.road} />
          <stop offset="1" stopColor={C.roadShade} />
        </linearGradient>
        <linearGradient id={`${id}w`} x1="1" y1="0" x2="0" y2="0.6">
          <stop offset="0" stopColor={C.sunGlow} stopOpacity={0.28} />
          <stop offset="1" stopColor={C.sunGlow} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={gy - 14 * v.k} width={v.W} height={14 * v.k} fill={C.pavement} />
      <rect x={0} y={gy - 14 * v.k} width={v.W} height={2.2 * v.k} fill={C.pavementShade} />
      {joints}
      <rect x={0} y={gy} width={v.W} height={6 * v.k} fill={C.kerb} />
      <rect x={0} y={gy + 4.5 * v.k} width={v.W} height={1.5 * v.k} fill={C.pavementShade} />
      <rect
        x={0}
        y={gy + 6 * v.k}
        width={v.W}
        height={Math.max(0, v.H - gy - 6 * v.k)}
        fill={`url(#${id}r)`}
      />
      {dashes}
      {/* the tree's long shadow across the pavement and the road */}
      <path
        d={`M ${v.P(76, -10)[0]} ${v.P(76, -10)[1]} L ${v.P(90, -10)[0]} ${v.P(90, -10)[1]} L ${v.P(10, 70)[0]} ${v.P(10, 70)[1]} L ${v.P(-30, 70)[0]} ${v.P(-30, 70)[1]} Z`}
        fill={C.roadShade}
        opacity={0.35}
      />
      <rect
        x={0}
        y={gy - 14 * v.k}
        width={v.W}
        height={Math.max(0, v.H - gy + 14 * v.k)}
        fill={`url(#${id}w)`}
        style={{ mixBlendMode: 'screen' }}
      />
    </g>
  );
}

function Time({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const [, gy] = v.P(0, 0);
  // Where the present ends and the misty past begins.
  const [edge] = v.P(-150, 0);
  const pastW = Math.max(0, edge + 0.05 * v.W);
  // How wide the soft edge between the past and the present is, on screen.
  const soft = 0.35 * v.W;
  // The glow leaving the dog and drifting back along the line of dogs.
  const drift = s.has('drift') ? clamp(s.since('drift') / 2.6) : 0;
  const hop = s.has('hop');
  const fade = s.thing('fade', 2.0);
  const first = s.thing('first-cell', 0.8);
  const ghosts = Array.from({ length: CHAIN }, (_, i) => {
    const x = chainX(i);
    const [gx] = v.P(x, 0);
    if (gx < -200 || gx > v.W + 200) return null;
    const age = i / (CHAIN - 1);
    const isFirst = i === CHAIN - 1;
    return (
      <Dog
        key={i}
        v={v}
        x={x}
        scale={0.92 + 0.08 * rnd(i, 511)}
        tones={ghostTones(0.35 + 0.35 * age, i)}
        opacity={(0.85 - 0.45 * age) * (isFirst ? 1 : 1)}
        t={t + i}
        collar={false}
        glow={isFirst ? first : hop ? 0.35 : 0}
      />
    );
  });
  // The cells hopping from dog to dog, toward today.
  const hops: ReactNode[] = [];
  if (hop) {
    for (let i = 0; i < CHAIN - 1; i++) {
      const u = (t * 0.7 + i * 0.37) % 1;
      const xa = chainX(i + 1) - 2;
      const xb = chainX(i) - 2;
      const x = xa + (xb - xa) * u;
      const y = -40 - Math.sin(u * Math.PI) * 45;
      const [hx, hy] = v.P(x, y);
      hops.push(<Glow key={i} x={hx} y={hy} r={7 * v.k} u={s.thing('hop', 0.8)} t={t + i} />);
    }
  }
  // Where BACK IN TIME stands: just inside the past, never off the frame.
  const ax = Math.min(edge - 195 * pu, v.W - 170 * pu);
  const dx = -drift * 900;
  const [gx2, gy2] = v.P(-2 + dx, -38 - Math.abs(Math.sin(drift * 9)) * 40);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}pg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(C.past, C.mist, 0.25)} />
          <stop offset="0.4" stopColor={C.past} />
          <stop offset="1" stopColor={C.pastLow} />
        </linearGradient>
        <linearGradient id={`${id}pm`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.mist} stopOpacity={0} />
          <stop offset="0.55" stopColor={C.mist} stopOpacity={0.28} />
          <stop offset="1" stopColor={C.mist} stopOpacity={0} />
        </linearGradient>
        <linearGradient
          id={`${id}pfade`}
          gradientUnits="userSpaceOnUse"
          x1={pastW - soft}
          y1={0}
          x2={pastW}
          y2={0}
        >
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={`${id}pmask`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          <rect width={v.W} height={v.H} fill={`url(#${id}pfade)`} />
        </mask>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.face} stopOpacity={0.5} />
          <stop offset="1" stopColor={C.face} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}past`} x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor={C.past} stopOpacity={0} />
          <stop offset="0.35" stopColor={C.past} stopOpacity={0.92} />
          <stop offset="1" stopColor={C.pastLow} stopOpacity={1} />
        </linearGradient>
      </defs>
      {edge < v.W && <StreetBack v={v} t={t} gy={gy} />}
      {/* two birds crossing the sky over the street */}
      {[0, 1].map((n) => {
        const bx = ((t * 70 + n * 520) % (v.W + 300)) - 150;
        const by = v.H * (0.24 + n * 0.05) + 10 * Math.sin(t * 2 + n) * pu;
        const f = Math.sin(t * 12 + n) * 10 * pu;
        return bx < edge ? null : (
          <path
            key={`bird${n}`}
            d={`M ${bx - 22 * pu} ${by - f} Q ${bx - 10 * pu} ${by - 6 * pu} ${bx} ${by} Q ${bx + 10 * pu} ${by - 6 * pu} ${bx + 22 * pu} ${by - f}`}
            stroke={C.face}
            strokeWidth={4 * pu}
            fill="none"
            strokeLinecap="round"
            opacity={0.55}
          />
        );
      })}
      {/* a soft shade at the top, so words over the street always read */}
      <rect width={v.W} height={v.H * 0.3} fill={`url(#${id}top)`} />
      <StreetFront v={v} gy={gy} />
      {/* the past, misty, to the left: painted, fading into the street */}
      {pastW > 0 && (
        <Painted
          v={v}
          src="textures/dilemma-bite-past-back.png"
          lift={gy - 14 * v.k - 0.66 * v.H}
          width={Math.min(v.W, pastW)}
          fade={Math.min(pastW, soft)}
        />
      )}
      {pastW > 0 && (
        <rect x={0} y={0} width={pastW} height={v.H} fill={`url(#${id}past)`} opacity={0.45} />
      )}
      {pastW > 0 && (
        <g mask={`url(#${id}pmask)`}>
          <rect
            x={0}
            y={gy - 14 * v.k}
            width={Math.max(0, edge)}
            height={v.H}
            fill={`url(#${id}pg)`}
            opacity={0.9}
          />
          <rect
            x={0}
            y={gy - 40 * v.k}
            width={Math.max(0, edge)}
            height={60 * v.k}
            fill={`url(#${id}pm)`}
          />
          {Array.from({ length: 160 }, (_, i) => {
            const x = -150 - i * 17 - rnd(i, 595) * 20;
            const deep = rnd(i, 596);
            const [gx, gy0] = v.P(x, -6 + deep * 160);
            if (gx > edge || gx < -40 || gy0 > v.H + 20) return null;
            const h = (8 + rnd(i, 597) * 10) * v.k * (1 + deep);
            return (
              <path
                key={`g${i}`}
                d={`M ${gx - 4 * v.k} ${gy0} Q ${gx - 3 * v.k} ${gy0 - h * 0.6} ${gx - 6 * v.k} ${gy0 - h} M ${gx} ${gy0} Q ${gx + v.k} ${gy0 - h * 0.7} ${gx + 2 * v.k} ${gy0 - h * 1.15} M ${gx + 4 * v.k} ${gy0} Q ${gx + 5 * v.k} ${gy0 - h * 0.5} ${gx + 8 * v.k} ${gy0 - h * 0.8}`}
                stroke={C.mist}
                strokeWidth={1.4 * v.k}
                fill="none"
                strokeLinecap="round"
                opacity={0.22}
              />
            );
          })}
          {Array.from({ length: 40 }, (_, i) => {
            const mx =
              ((rnd(i, 591) * v.W * 1.4 - t * 12 * (0.5 + rnd(i, 592))) % (v.W * 1.4)) - 20;
            return mx < edge ? (
              <circle
                key={i}
                cx={mx}
                cy={rnd(i, 593) * v.H}
                r={(1.5 + rnd(i, 594) * 3) * pu}
                fill={C.mist}
                opacity={0.35}
              />
            ) : null;
          })}
          {edge > v.W * 0.3 && v.cam.x > FIRST_X + 900 && (
            <g opacity={0.8}>
              <path
                d={`M ${ax + 135 * pu} ${gy + 70 * pu} L ${ax - 135 * pu} ${gy + 70 * pu} M ${ax - 105 * pu} ${gy + 50 * pu} L ${ax - 135 * pu} ${gy + 70 * pu} L ${ax - 105 * pu} ${gy + 90 * pu}`}
                stroke={C.mist}
                strokeWidth={5 * pu}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <text
                x={ax}
                y={gy + 130 * pu}
                textAnchor="middle"
                fontFamily={font}
                fontWeight={800}
                fontSize={30 * pu}
                letterSpacing={4 * pu}
                fill={C.mist}
              >
                BACK IN TIME
              </text>
            </g>
          )}
        </g>
      )}
      {ghosts}
      {hops}
      <Dog
        v={v}
        x={0}
        facing={-1}
        t={t}
        collar={false}
        glow={s.has('drift') ? 1 - clamp(drift * 4) * 0.5 : 1}
      />
      {s.has('drift') && drift > 0 && drift < 1 && (
        <Glow x={gx2} y={gy2} r={10 * v.k} u={1} t={t} />
      )}
      <Dog
        v={v}
        x={OLD_X}
        facing={-1}
        lie
        grey={1}
        t={t * 0.4}
        glow={1 - fade}
        opacity={1 - 0.75 * fade}
        tones={{
          ...DOG,
          fur: mix(C.dogFur, C.grey, 0.45 + 0.4 * fade),
          light: mix(C.dogLight, C.grey, 0.5 + 0.4 * fade),
        }}
      />
      <StreetNear v={v} gy={gy} edge={edge} t={t} />
      <PastNear v={v} edge={edge} t={t} />
      {first > 0 && (
        <Label
          x={v.P(FIRST_X + 2, -38)[0]}
          y={v.P(FIRST_X + 2, -38)[1]}
          tx={v.P(FIRST_X, -38)[0] + 160 * pu}
          ty={v.P(FIRST_X, -38)[1] - 300 * pu}
          text="ONE CELL MISSED"
          show={first}
          pu={pu}
        />
      )}
    </g>
  );
}

// ---- the island: devils at night, and at dawn --------------------------------------------------

/**
 * A Tasmanian devil seen from the side, in centimetres, feet at (x, 0), facing `facing`: black, a
 * white band on the chest, pink ears. `snarl` opens its jaw; `snap` thrusts the head forward;
 * `glow` is its cancer on the cheek; `beanie` is the Copycat's.
 */
function Devil({
  v,
  x,
  facing,
  snarl = 0,
  snap = 0,
  glow = 0,
  beanie = false,
  scratch = 0,
  t,
}: {
  v: View;
  x: number;
  facing: 1 | -1;
  snarl?: number;
  snap?: number;
  glow?: number;
  beanie?: boolean;
  scratch?: number;
  t: number;
}) {
  const [px, py] = v.P(x, 0);
  const k = v.k;
  const breath = 1 + 0.015 * Math.sin(t * 2.6 + x);
  const hx = 25 + snap * 8;
  const hy = -23 - snap * 1;
  const jaw = snarl * 5.5;
  const hat = cloth('orange');
  return (
    <g transform={`translate(${px} ${py}) scale(${facing * k} ${k})`}>
      <path
        d="M -22 -16 Q -32 -14 -40 -9"
        stroke={C.devilShade}
        strokeWidth={7}
        strokeLinecap="round"
        fill="none"
      />
      <path d={capsule(-13, -12, -12, -2, 6)} fill={C.devilShade} />
      <path d={capsule(13, -12, 14, -2, 6)} fill={C.devilShade} />
      <Toned
        d={ell(0, -16, 22, 12 * breath)}
        fill={C.devil}
        shade={C.devilShade}
        light={C.devilLight}
        size={20}
      />
      <path d={`M 12 -22 Q 20 -16 15 -5 Q 11 -12 12 -22 Z`} fill={C.devilChest} />
      <path d={capsule(-18, -12, -18, -2, 6.5)} fill={C.devil} />
      <path d={capsule(18, -12, 19, -2, 6.5)} fill={C.devil} />
      <path d={ell(-17, -1.5, 4.5, 2)} fill={C.devilShade} />
      <path d={ell(20, -1.5, 4.5, 2)} fill={C.devilShade} />
      {/* the head: big and broad, the ears pink inside */}
      <g transform={`translate(${hx - 25} ${hy + 23})`}>
        <circle cx={19} cy={-32} r={4.2} fill={C.devil} />
        <circle cx={19} cy={-32} r={2.4} fill={C.devilEar} />
        <circle cx={26} cy={-33.5} r={3.8} fill={C.devil} />
        <circle cx={26} cy={-33.5} r={2.1} fill={C.devilEar} />
        <Toned
          d={ell(25, -23, 11.5, 10)}
          fill={C.devil}
          shade={C.devilShade}
          light={C.devilLight}
          size={11}
        />
        {/* the jaw, open in a snarl */}
        {jaw > 0.3 && (
          <g>
            <path
              d={`M 31 -20 L 42 -21 L 41 ${-20 + jaw} L 31 ${-17 + jaw * 0.4} Z`}
              fill={C.devilMouth}
            />
            {[33, 36, 39].map((tx) => (
              <path
                key={tx}
                d={`M ${tx} -20.6 L ${tx + 1} -18.6 L ${tx + 2} -20.8 Z`}
                fill={C.teeth}
              />
            ))}
            {[34, 37].map((tx) => (
              <path
                key={`b${tx}`}
                d={`M ${tx} ${-19.5 + jaw * 0.9} L ${tx + 1} ${-21.3 + jaw * 0.9} L ${tx + 2} ${-19.5 + jaw * 0.9} Z`}
                fill={C.teeth}
              />
            ))}
          </g>
        )}
        <path d={ell(35.5, -22.5, 6.5, 4.6)} fill={C.devil} />
        <circle cx={41.5} cy={-23.2} r={1.9} fill={C.devilMouth} />
        <circle cx={29.5} cy={-27} r={2.1} fill={C.devilShade} />
        <circle cx={29.5} cy={-27} r={1.6} fill={C.face} />
        <circle cx={30.1} cy={-27.6} r={0.6} fill={C.eye} />
        {[0, 1, 2].map((w) => (
          <path
            key={w}
            d={`M 37 ${-21 + w} L 44 ${-23 + w * 2}`}
            stroke={C.devilLight}
            strokeWidth={0.3}
            opacity={0.7}
          />
        ))}
        {scratch > 0 && (
          <g opacity={scratch}>
            {[0, 1, 2].map((n) => (
              <path
                key={n}
                d={`M ${26 + n * 1.3} ${-13.5 - n * 0.5} l 3.2 -1.1`}
                stroke={C.scrape}
                strokeWidth={0.4}
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
        {beanie && (
          <g>
            <path d={`M 15 -30 Q 17 -42 26 -42 Q 35 -42 36 -30 Z`} fill={hat.fill} />
            <rect x={14} y={-31.5} width={23} height={3.6} rx={1.6} fill={hat.shadow} />
            <circle cx={26} cy={-43} r={2} fill={lighten(hat.fill, 0.15)} />
          </g>
        )}
        {glow > 0 && <Glow x={22} y={-19} r={5} u={glow} t={t} />}
      </g>
    </g>
  );
}

const ROCKS = Array.from({ length: 16 }, (_, i) => ({
  x: -160 + i * 22 + (rnd(i, 521) - 0.5) * 12,
  y: 6 + rnd(i, 522) * 30,
  r: 8 + rnd(i, 523) * 14,
}));

/** A fern in screen pixels, its root at (x, y): a curved stem with leaflets, `s` pixels tall. */
function Fern({
  x,
  y,
  s,
  lean,
  fill,
  t,
}: {
  x: number;
  y: number;
  s: number;
  lean: number;
  fill: string;
  t: number;
}) {
  const sway = Math.sin(t * 0.8 + x * 0.01) * 0.04;
  const at = (u: number): [number, number] => [
    x + (lean + sway) * s * u * u,
    y - s * u + s * 0.25 * u * u,
  ];
  const leaves: ReactNode[] = [];
  for (let k = 1; k < 12; k++) {
    const u = k / 12;
    const [px, py] = at(u);
    const len = s * 0.22 * (1 - u * 0.75);
    for (const side of [-1, 1]) {
      leaves.push(
        <ellipse
          key={`${k}${side}`}
          cx={px + side * len * 0.5}
          cy={py + len * 0.12}
          rx={len * 0.55}
          ry={len * 0.16}
          transform={`rotate(${side * -18} ${px} ${py})`}
          fill={fill}
        />,
      );
    }
  }
  const [ex, ey] = at(1);
  const [mx, my] = at(0.5);
  return (
    <g>
      <path
        d={`M ${x} ${y} Q ${mx} ${my} ${ex} ${ey}`}
        stroke={fill}
        strokeWidth={s * 0.025}
        fill="none"
      />
      {leaves}
    </g>
  );
}

function Island({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const [, gy] = v.P(0, 0);
  const dawn = s.has('healthy');
  const snapU = s.has('jump') ? s.since('jump') - 1.3 : s.has('snap') ? s.since('snap') : -1;
  // One snap: the left devil lunges and draws back, the right one flinches.
  const lunge =
    snapU > 0
      ? Math.max(0, Math.sin(clamp(snapU / 0.5) * Math.PI)) +
        0.8 * Math.max(0, Math.sin(clamp((snapU - 0.9) / 0.5) * Math.PI))
      : 0;
  const snarl = dawn ? 0 : 0.55 + 0.45 * Math.abs(Math.sin(t * 1.6));
  const mx = v.W * 0.78;
  const my = v.H * 0.14;
  const stars = Array.from({ length: 60 }, (_, i) => (
    <circle
      key={i}
      cx={rnd(i, 531) * v.W}
      cy={rnd(i, 532) * gy * 0.85}
      r={(0.8 + rnd(i, 533) * 1.8) * pu}
      fill={C.light}
      opacity={(dawn ? 0.15 : 0.7) * (0.6 + 0.4 * Math.sin(t * 2 + i))}
    />
  ));
  const rocks = ROCKS.map((r, i) => {
    const [rx, ry] = v.P(r.x, r.y);
    const R = r.r * v.k;
    const d = smoothPath(
      Array.from({ length: 8 }, (_, j) => {
        const a = (j / 8) * Math.PI * 2;
        const w = 0.85 + 0.25 * rnd(i * 8 + j, 534);
        return [rx + Math.cos(a) * R * w * 1.3, ry + Math.sin(a) * R * w * 0.8] as [number, number];
      }),
    );
    return (
      <g key={i}>
        <Toned d={d} fill={C.rock} shade={C.rockShade} light={C.rockLight} size={R} />
        <path
          d={`M ${rx - R * 0.9} ${ry - R * 0.45} Q ${rx} ${ry - R * 0.95} ${rx + R * 0.9} ${ry - R * 0.45}`}
          stroke={C.moon}
          strokeWidth={Math.min(R * 0.05, 5 * pxu(v))}
          fill="none"
          strokeLinecap="round"
          opacity={0.22}
        />
      </g>
    );
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn ? C.dawnSky : C.night} />
          <stop offset="1" stopColor={dawn ? C.dawn : C.nightLow} />
        </linearGradient>
        <radialGradient id={`${id}m`}>
          <stop offset="0" stopColor={dawn ? C.sun : C.moon} stopOpacity={0.35} />
          <stop offset="0.3" stopColor={dawn ? C.sun : C.moon} stopOpacity={0.1} />
          <stop offset="1" stopColor={dawn ? C.sun : C.moon} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dawn ? C.rockLight : C.rock} />
          <stop offset="0.35" stopColor={dawn ? C.rock : C.rockShade} />
          <stop offset="1" stopColor={dawn ? C.rockShade : C.face} />
        </linearGradient>
        <linearGradient id={`${id}mist`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.mist} stopOpacity={0} />
          <stop offset="0.5" stopColor={C.mist} stopOpacity={0.6} />
          <stop offset="1" stopColor={C.mist} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}nf`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={10 * pu} />
        </filter>
        <radialGradient id={`${id}pool`}>
          <stop offset="0" stopColor={dawn ? C.sun : C.moon} stopOpacity={0.28} />
          <stop offset="1" stopColor={dawn ? C.sun : C.moon} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}s)`} />
      <Painted
        v={v}
        src={dawn ? 'textures/dilemma-bite-dawn-back.png' : 'textures/dilemma-bite-night-back.png'}
        lift={gy - 40 * pu - 0.64 * v.H}
      />
      {stars}
      {/* the moon, and its soft light over the island */}
      <circle cx={mx} cy={my} r={420 * pu} fill={`url(#${id}m)`} />
      <circle cx={mx} cy={my} r={60 * pu} fill={dawn ? C.sun : C.moon} opacity={0.92} />
      {!dawn && (
        <g opacity={0.25}>
          <circle cx={mx - 18 * pu} cy={my - 10 * pu} r={14 * pu} fill={C.rockLight} />
          <circle cx={mx + 20 * pu} cy={my + 16 * pu} r={9 * pu} fill={C.rockLight} />
          <circle cx={mx + 6 * pu} cy={my - 26 * pu} r={6 * pu} fill={C.rockLight} />
        </g>
      )}
      {/* scrub along the skyline, the far one paler */}
      <path
        d={`M 0 ${gy - 90 * pu} Q ${v.W * 0.3} ${gy - 170 * pu} ${v.W * 0.55} ${gy - 100 * pu} Q ${v.W * 0.8} ${gy - 40 * pu} ${v.W} ${gy - 120 * pu} L ${v.W} ${gy} L 0 ${gy} Z`}
        fill={dawn ? C.dawnLow : C.bush}
        opacity={0.8}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <Fern
          key={`f${i}`}
          x={(i + 0.3 * rnd(i, 541)) * (v.W / 8)}
          y={gy + 4 * pu}
          s={(70 + 50 * rnd(i, 542)) * pu}
          lean={(rnd(i, 543) - 0.5) * 0.8}
          fill={dawn ? C.landShade : mix(C.bush, C.rockLight, 0.35)}
          t={t}
        />
      ))}
      {/* the ground, lit by the moon at the back, dark at the front */}
      <rect x={0} y={gy} width={v.W} height={Math.max(0, v.H - gy)} fill={`url(#${id}g)`} />
      {/* mist lying low over the ground */}
      <rect
        x={0}
        y={gy - 50 * pu}
        width={v.W}
        height={120 * pu}
        fill={`url(#${id}mist)`}
        opacity={dawn ? 0.5 : 0.35}
      />
      {/* a pool of moonlight behind the devils, so their dark shapes stand out */}
      <ellipse
        cx={v.P(0, -20)[0]}
        cy={v.P(0, -20)[1]}
        rx={95 * v.k}
        ry={42 * v.k}
        fill={`url(#${id}pool)`}
      />
      {rocks}
      {dawn ? (
        <Devil v={v} x={-6} facing={1} t={t} beanie />
      ) : (
        <g>
          <Devil
            v={v}
            x={-46}
            facing={1}
            snarl={snarl}
            snap={lunge}
            glow={1}
            t={t}
            scratch={s.thing('scratch', 0.5)}
          />
          <Devil v={v} x={48} facing={-1} snarl={snarl * 0.9} snap={-lunge * 0.4} t={t + 1} />
        </g>
      )}
      {!dawn && s.has('jump') && snapU > 0.2 && (
        <g>
          {[0, 1, 2].map((n) => {
            const u = clamp((snapU - 0.2 - n * 0.15) / 0.9);
            const [jx, jy] = v.P(-16 + 40 * u, -22 - Math.sin(u * Math.PI) * 10);
            return u > 0 && u < 1 ? (
              <Glow key={n} x={jx} y={jy} r={3 * v.k} u={1} t={t + n} />
            ) : null;
          })}
        </g>
      )}
      {/* ferns right in front of the camera, soft, at the bottom corners */}
      <g filter={`url(#${id}nf)`} opacity={0.9}>
        {(
          [
            [-0.04, 1.02, -0.5],
            [0.1, 1.04, 0.3],
            [1.03, 1.02, 0.55],
            [0.9, 1.05, -0.2],
          ] as const
        ).map(([fx, fy, lean], i) => (
          <Fern
            key={`n${i}`}
            x={fx * v.W}
            y={fy * v.H}
            s={(380 + 80 * rnd(i, 544)) * pu}
            lean={lean}
            fill={dawn ? C.landShade : mix(C.bush, C.face, 0.55)}
            t={t}
          />
        ))}
      </g>
      <Label
        x={v.P(-14, -30)[0]}
        y={v.P(-14, -30)[1]}
        tx={v.W * 0.36}
        ty={v.H * 0.22}
        text="TASMANIAN DEVIL"
        show={s.thing('devil-label', 0.4)}
        pu={pu}
      />
    </g>
  );
}

// ---- the map: Tasmania, a light for each devil ------------------------------------------------

type LL = readonly [number, number];
const TAS: LL[] = [
  [144.6, -40.7],
  [145.2, -40.8],
  [145.9, -41.05],
  [146.6, -41.15],
  [147.2, -40.95],
  [147.9, -40.85],
  [148.3, -40.95],
  [148.32, -41.4],
  [148.2, -41.9],
  [148.02, -42.25],
  [147.95, -42.6],
  [147.92, -43.0],
  [147.95, -43.22],
  [147.6, -43.1],
  [147.3, -43.25],
  [147.0, -43.55],
  [146.6, -43.62],
  [146.2, -43.5],
  [145.9, -43.3],
  [145.5, -42.9],
  [145.2, -42.3],
  [144.9, -41.9],
  [144.7, -41.4],
  [144.65, -41.0],
];
const MAINLAND: LL[] = [
  [139.5, -34],
  [139.6, -37.4],
  [140.8, -38.0],
  [141.6, -38.35],
  [142.5, -38.4],
  [143.5, -38.8],
  [144.3, -38.3],
  [144.9, -38.5],
  [145.5, -38.65],
  [146.2, -39.1],
  [146.6, -38.85],
  [147.4, -38.2],
  [148.3, -37.8],
  [149.5, -37.6],
  [150.1, -37.2],
  [150.4, -34],
];
const km = ([lon, lat]: LL): [number, number] => [(lon - 146.5) * 84, -(lat + 42) * 111];
const TAS_KM = TAS.map(km);
function inside(poly: [number, number][], x: number, y: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i] as [number, number];
    const [xj, yj] = poly[j] as [number, number];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const DOTS = (() => {
  const out: { x: number; y: number; keep: boolean; back: boolean }[] = [];
  for (let i = 0; out.length < 260 && i < 4000; i++) {
    const x = -170 + rnd(i, 541) * 340;
    const y = -140 + rnd(i, 542) * 330;
    if (inside(TAS_KM, x, y)) out.push({ x, y, keep: rnd(i, 543) < 0.22, back: rnd(i, 544) < 0.3 });
  }
  return out;
})();
const NE = km([148.2, -41.0]);

function MapPlace({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const dark = s.has('dark') ? s.since('dark') : -1;
  const relight = s.has('relight') ? s.since('relight') : -1;
  const poly = (pts: LL[]) => smoothPath(pts.map((p) => v.P(...km(p))));
  const land = poly(TAS);
  const dots = DOTS.map((d, i) => {
    const [x, y] = v.P(d.x, d.y);
    // The disease spread from the north-east, west across the island.
    const reach = Math.hypot(d.x - NE[0], d.y - NE[1]) / 330;
    const off = !d.keep && dark > 0 ? clamp((dark - reach * 2.2) / 0.4) : 0;
    const on = d.back && relight > 0 ? clamp((relight - rnd(i, 545) * 1.2) / 0.5) : 0;
    const lit = 1 - off * (1 - on);
    const r = Math.max(1.6 * pu, 1.6 * v.k);
    return (
      <g key={i}>
        {lit > 0.5 && <circle cx={x} cy={y} r={r * 2.4} fill={C.dot} opacity={0.18 * lit} />}
        <circle
          cx={x}
          cy={y}
          r={r}
          fill={mix(C.dotOff, C.dot, lit)}
          opacity={0.6 + 0.4 * Math.sin(t * 2 + i) * 0.2}
        />
      </g>
    );
  });
  const [lx, ly] = v.P(0, -10);
  // Wave marks on the sea, drifting slowly.
  const waves = Array.from({ length: 46 }, (_, i) => {
    const x = ((rnd(i, 561) * v.W * 1.2 + t * 8 * (0.5 + rnd(i, 562))) % (v.W * 1.2)) - v.W * 0.1;
    const y = rnd(i, 563) * v.H;
    const w = (18 + 22 * rnd(i, 564)) * pu;
    return (
      <path
        key={i}
        d={`M ${x - w} ${y} Q ${x - w / 2} ${y - w * 0.3} ${x} ${y} Q ${x + w / 2} ${y - w * 0.3} ${x + w} ${y}`}
        stroke={C.seaLight}
        strokeWidth={3 * pu}
        fill="none"
        strokeLinecap="round"
        opacity={0.35}
      />
    );
  });
  // Forests and ridges inside the island, in its own shade.
  const forests = Array.from({ length: 14 }, (_, i) => {
    const lon = 145 + rnd(i, 565) * 3;
    const lat = -41.2 - rnd(i, 566) * 2.1;
    const [fx, fy] = v.P(...km([lon, lat]));
    const r = (14 + 16 * rnd(i, 567)) * v.k;
    return (
      <ellipse
        key={i}
        cx={fx}
        cy={fy}
        rx={r * 1.3}
        ry={r}
        fill={i % 3 ? C.landShade : C.landLight}
        opacity={i % 3 ? 0.45 : 0.35}
      />
    );
  });
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sea`} cx="0.5" cy="0.45" r="0.8">
          <stop offset="0" stopColor={C.seaLight} />
          <stop offset="0.6" stopColor={C.sea} />
          <stop offset="1" stopColor={C.seaDeep} />
        </radialGradient>
        <filter id={`${id}sh`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={Math.max(6 * pu, 7 * v.k)} />
        </filter>
        <filter id={`${id}cl`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={16 * pu} />
        </filter>
        <clipPath id={`${id}lc`}>
          <path d={land} />
        </clipPath>
        <radialGradient id={`${id}moon`} cx="0.85" cy="0.08" r="0.9">
          <stop offset="0" stopColor={C.moon} stopOpacity={0.28} />
          <stop offset="0.5" stopColor={C.moon} stopOpacity={0.06} />
          <stop offset="1" stopColor={C.moon} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}vig`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}sea)`} />
      {waves}
      <path
        d={poly(MAINLAND)}
        fill="none"
        stroke={C.seaLight}
        strokeWidth={Math.max(30 * pu, 26 * v.k)}
        filter={`url(#${id}sh)`}
        opacity={0.9}
      />
      <path
        d={poly(MAINLAND)}
        fill="none"
        stroke={C.coast}
        strokeWidth={Math.max(5 * pu, 3 * v.k)}
        opacity={0.75}
      />
      <Toned
        d={poly(MAINLAND)}
        fill={C.landShade}
        shade={mix(C.landShade, C.face, 0.3)}
        light={C.land}
        size={Math.max(200 * pu, 300 * v.k)}
      />
      {/* the shallows round the coast, glowing pale, and the surf */}
      <path
        d={land}
        fill="none"
        stroke={C.seaLight}
        strokeWidth={Math.max(30 * pu, 26 * v.k)}
        filter={`url(#${id}sh)`}
        opacity={0.9}
      />
      <path
        d={land}
        fill="none"
        stroke={C.coast}
        strokeWidth={Math.max(5 * pu, 3 * v.k)}
        opacity={0.75}
      />
      <Toned d={land} fill={C.land} shade={C.landShade} light={C.landLight} size={60 * v.k} />
      <g clipPath={`url(#${id}lc)`}>{forests}</g>
      {/* seen from high up, clouds drift over the sea */}
      {v.k < 0.9 && (
        <g filter={`url(#${id}cl)`} opacity={0.5 * clamp((0.9 - v.k) / 0.4)}>
          {Array.from({ length: 7 }, (_, i) => {
            const x = ((rnd(i, 601) * v.W * 1.4 + t * 10) % (v.W * 1.4)) - v.W * 0.2;
            const y = (0.1 + 0.8 * rnd(i, 602)) * v.H;
            const w = (120 + 140 * rnd(i, 603)) * pu;
            return (
              <g key={i}>
                <ellipse cx={x} cy={y} rx={w} ry={w * 0.3} fill={C.light} />
                <ellipse
                  cx={x + w * 0.4}
                  cy={y - w * 0.15}
                  rx={w * 0.5}
                  ry={w * 0.25}
                  fill={C.light}
                />
              </g>
            );
          })}
        </g>
      )}
      {dots}
      {v.k > 0.8 && (
        <text
          x={lx}
          y={ly}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={34 * pu}
          letterSpacing={6 * pu}
          fill={C.labelText}
          opacity={0.85}
        >
          TASMANIA
        </text>
      )}
      {v.k < 0.6 && (
        <text
          x={v.P(...km([145.5, -36.5]))[0]}
          y={v.P(...km([145.5, -36.5]))[1]}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={30 * pu}
          letterSpacing={6 * pu}
          fill={C.labelText}
          opacity={0.7}
        >
          AUSTRALIA
        </text>
      )}
      <rect width={v.W} height={v.H} fill={`url(#${id}moon)`} style={{ mixBlendMode: 'screen' }} />
      <rect width={v.W} height={v.H} fill={`url(#${id}vig)`} />
      <Banner v={v} text="SINCE 1996" show={s.thing('dark', 0.4)} y={0.18} />
    </g>
  );
}

// ---- inside the scratch: cells and their name tags ---------------------------------------------

const TISSUE = (() => {
  const out: { x: number; y: number; r: number; a: number; i: number }[] = [];
  const step = 48;
  let i = 0;
  for (let row = -16; row <= 16; row++) {
    for (let col = -12; col <= 18; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0) + (rnd(i, 551) - 0.5) * 10;
      const y = row * step * 0.86 + (rnd(i, 552) - 0.5) * 10;
      i++;
      if (Math.hypot(x - CHEAT.x, y - CHEAT.y) < 40) continue;
      out.push({ x, y, r: 19.5 + rnd(i, 553) * 3, a: rnd(i, 554) * Math.PI * 2, i });
    }
  }
  return out;
})();

/** The cell whose tag the NAME TAG label points at: one near the middle, above and left of the Cheat. */
const NAMED = TISSUE.reduce((best, c) =>
  Math.hypot(c.x - (CHEAT.x - 90), c.y - (CHEAT.y - 70)) <
  Math.hypot(best.x - (CHEAT.x - 90), best.y - (CHEAT.y - 70))
    ? c
    : best,
);

/** A name tag on a cell's skin: a small gold badge with a mark, at angle `a` on the cell's edge. */
function Tag({
  cx,
  cy,
  R,
  a,
  u,
  k,
}: {
  cx: number;
  cy: number;
  R: number;
  a: number;
  u: number;
  k: number;
}) {
  if (u <= 0) return null;
  const x = cx + Math.cos(a) * R * 0.95;
  const y = cy + Math.sin(a) * R * 0.95;
  const w = 11 * k * u;
  const h = 6.5 * k * u;
  return (
    <g transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.35} fill={C.tagShade} />
      <rect
        x={-w / 2 + w * 0.06}
        y={-h / 2}
        width={w * 0.88}
        height={h * 0.82}
        rx={h * 0.32}
        fill={C.tag}
      />
      <rect
        x={-w * 0.28}
        y={-h * 0.12}
        width={w * 0.56}
        height={h * 0.16}
        rx={h * 0.08}
        fill={C.tagMark}
      />
    </g>
  );
}

/** Big soft cells right in front of the camera, at the edges, sliding faster than the tissue. */
const NEAR_CELLS = [
  { x: -95, y: -150, r: 34, i: 1 },
  { x: 110, y: 190, r: 38, i: 2 },
  { x: -112, y: 175, r: 30, i: 3 },
  { x: 108, y: -125, r: 28, i: 4 },
];

/** The light inside the scratch: a soft glow from the upper left, two faint beams, dark corners. */
function InsideLight({ v, warm }: { v: View; warm: boolean }) {
  const id = uid();
  const lit = warm ? C.skinTissueLight : C.tissueLight;
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`${id}r`} cx="0.18" cy="0.1" r="0.85">
          <stop offset="0" stopColor={C.light} stopOpacity={0.3} />
          <stop offset="0.5" stopColor={lit} stopOpacity={0.08} />
          <stop offset="1" stopColor={lit} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.light} stopOpacity={0.14} />
          <stop offset="1" stopColor={C.light} stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.5} />
        </radialGradient>
      </defs>
      <g style={{ mixBlendMode: 'screen' }}>
        <rect width={v.W} height={v.H} fill={`url(#${id}r)`} />
        <path
          d={`M ${v.W * 0.02} 0 L ${v.W * 0.2} 0 L ${v.W * 0.8} ${v.H} L ${v.W * 0.52} ${v.H} Z`}
          fill={`url(#${id}b)`}
        />
        <path
          d={`M ${v.W * 0.3} 0 L ${v.W * 0.38} 0 L ${v.W * 1.05} ${v.H * 0.85} L ${v.W * 0.92} ${v.H * 0.9} Z`}
          fill={`url(#${id}b)`}
        />
      </g>
      <rect width={v.W} height={v.H} fill={`url(#${id}v)`} />
    </g>
  );
}

/** The near cells, blurred, in front of everything. */
function InsideNear({ v, T, t }: { v: View; T: Tones; t: number }) {
  const id = uid();
  const pu = pxu(v);
  return (
    <g filter={`url(#${id}n)`} opacity={0.8}>
      <defs>
        <filter id={`${id}n`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={14 * pu} />
        </filter>
      </defs>
      {NEAR_CELLS.map((c) => {
        const sx = v.fx + (c.x - v.cam.x) * v.k * 1.4;
        const sy = v.fy + (c.y + 3 * Math.sin(t * 0.4 + c.i) - v.cam.y) * v.k * 1.4;
        const R = c.r * v.k * 1.4;
        if (sx < -R * 1.2 || sx > v.W + R * 1.2 || sy < -R * 1.2 || sy > v.H + R * 1.2) return null;
        return (
          <g key={c.i}>
            <circle cx={sx} cy={sy} r={R} fill={mix(T.shade, T.core, 0.5)} />
            <circle cx={sx - R * 0.15} cy={sy - R * 0.18} r={R * 0.75} fill={T.shade} />
            <circle cx={sx + R * 0.1} cy={sy + R * 0.08} r={R * 0.28} fill={T.core} />
          </g>
        );
      })}
    </g>
  );
}

function Inside({ v, s }: { v: View; s: S }) {
  const pu = pxu(v);
  const k = v.k;
  const t = s.t;
  const human = s.has('human');
  const T: Tones = human
    ? {
        body: C.skinTissue,
        shade: C.skinTissueShade,
        light: C.skinTissueLight,
        core: C.skinTissueCore,
      }
    : { body: C.tissue, shade: C.tissueShade, light: C.tissueLight, core: C.tissueCore };
  const tagsU = s.has('tags')
    ? s.since('tags')
    : human || s.has('police') || s.has('three')
      ? 9
      : -1;
  const policeIn = s.thing('police', 2.2);
  const hide = s.thing('hide', 1.0);
  const spread = s.has('spread') ? s.since('spread') : -1;
  const catchU = s.thing('catch', 1.0);
  const three = s.thing('three', 0.8);
  const cells = TISSUE.map((c) => {
    const [px, py] = v.P(c.x + 2 * Math.sin(t * 0.6 + c.i), c.y + 2 * Math.cos(t * 0.5 + c.i));
    const R = c.r * k;
    if (px < -R * 2 || px > v.W + R * 2 || py < -R * 2 || py > v.H + R * 2) return null;
    const d = smoothPath(
      Array.from({ length: 9 }, (_, j) => {
        const a = (j / 9) * Math.PI * 2;
        const w = 0.92 + 0.12 * rnd(c.i * 9 + j, 555);
        return [px + Math.cos(a) * R * w, py + Math.sin(a) * R * w * 0.94] as [number, number];
      }),
    );
    const tagIn = tagsU > 0 ? clamp((tagsU - rnd(c.i, 556) * 0.8) / 0.25) : 0;
    // Further from the light (upper left), a cell sinks into the dark.
    const dark = 0.5 * clamp(Math.hypot(px / v.W - 0.18, (py / v.H - 0.1) * 0.8) - 0.15);
    return (
      <g key={c.i}>
        <Toned
          d={d}
          fill={mix(T.body, T.core, dark)}
          shade={mix(T.shade, T.core, dark)}
          light={mix(T.light, T.body, dark)}
          size={R}
        />
        <circle cx={px + R * 0.12} cy={py + R * 0.1} r={R * 0.3} fill={T.core} opacity={0.8} />
        <Tag cx={px} cy={py} R={R} a={c.a} u={tagIn} k={k} />
      </g>
    );
  });
  // The Cheat: a red cell in the crowd, its tag sliding under its skin; then its copies spreading.
  const [cx, cy] = v.P(CHEAT.x, CHEAT.y);
  const cR = 26 * k;
  const tagA = -0.7;
  const copies =
    spread > 0
      ? Array.from({ length: 7 }, (_, i) => {
          const u = clamp((spread - i * 0.12) / 1.6);
          const a = (i / 7) * Math.PI * 2 + 0.4;
          const [x, y] = v.P(
            CHEAT.x + Math.cos(a) * 120 * smooth(u),
            CHEAT.y + Math.sin(a) * 120 * smooth(u),
          );
          return u > 0 ? (
            <Amoeba key={i} cx={x} cy={y} R={22 * k} i={60 + i} t={t} tones={RED} opacity={u} />
          ) : null;
        })
      : null;
  // The Saint: the police cell gliding in to check tags, stopping at the Cheat; later passing by.
  const passU = spread > 0 ? clamp(spread / 2.2) : 0;
  const sx0 = CHEAT.x - 260;
  const sx = sx0 + (CHEAT.x - 58 - sx0) * smooth(policeIn) + 220 * smooth(passU);
  const sy = CHEAT.y + 6 + 8 * Math.sin(t * 1.4);
  const [spx, spy] = v.P(sx, sy);
  // The Copycat: a police cell with his beanie, catching the Cheat.
  const [kpx, kpy] = v.P(CHEAT.x - 70 + 22 * smooth(catchU), CHEAT.y - 4);
  const caught = catchU;
  // The three together for the rule.
  const trio = three > 0;
  return (
    <g>
      <rect width={v.W} height={v.H} fill={T.core} />
      <Painted v={v} src="textures/dilemma-bite-tissue-back.png" opacity={human ? 0.18 : 0.55} />
      {cells}
      {trio ? (
        <g opacity={three}>
          <Amoeba
            cx={v.W * 0.25}
            cy={v.H * 0.45}
            R={95 * pu}
            i={3}
            t={t}
            tones={LILAC}
            who="saint"
            mood="happy"
          />
          <Amoeba
            cx={v.W * 0.5}
            cy={v.H * 0.4}
            R={95 * pu}
            i={9}
            t={t}
            tones={RED}
            who="cheat"
            mood="sly"
          />
          <Amoeba
            cx={v.W * 0.75}
            cy={v.H * 0.45}
            R={95 * pu}
            i={7}
            t={t}
            tones={LILAC}
            who="copycat"
            mood="calm"
          />
        </g>
      ) : (
        <g>
          {copies}
          <Amoeba
            cx={cx}
            cy={cy}
            R={cR * (1 - 0.25 * caught)}
            i={9}
            t={t}
            tones={tonesMix(
              RED,
              { body: C.dotOff, shade: C.devilShade, light: C.rockLight, core: C.face },
              caught * 0.6,
            )}
            who="cheat"
            mood="sly"
            wink={s.has('hide') && s.since('hide') > 1.2 ? 1 : 0}
            talk={s.talk('cheat')}
          />
          {/* the Cheat's own tag, sliding in under his skin on "hide" */}
          {!human && (
            <g opacity={1 - hide}>
              <Tag
                cx={cx - Math.cos(tagA) * cR * 0.4 * hide}
                cy={cy - Math.sin(tagA) * cR * 0.4 * hide}
                R={cR}
                a={tagA}
                u={(tagsU > 0 ? clamp(tagsU / 0.3) : 0) * (1 - 0.6 * hide)}
                k={k}
              />
            </g>
          )}
          {(policeIn > 0 || human) && (
            <Amoeba
              cx={human ? v.W * 0.4 : spx}
              cy={human ? v.H * 0.42 + 10 * Math.sin(t) * pu : spy}
              R={28 * k}
              i={3}
              t={t}
              tones={LILAC}
              who="saint"
              mood="calm"
              dir={0}
              stretch={1.08}
              talk={s.talk('saint')}
            />
          )}
          {catchU > 0 && (
            <Amoeba
              cx={kpx}
              cy={kpy}
              R={28 * k}
              i={7}
              t={t}
              tones={LILAC}
              who="copycat"
              mood="calm"
              talk={s.talk('copycat')}
            />
          )}
        </g>
      )}
      <InsideLight v={v} warm={human} />
      <InsideNear v={v} T={T} t={t} />
      <Label
        x={
          v.P(
            NAMED.x + Math.cos(NAMED.a) * NAMED.r * 0.95,
            NAMED.y + Math.sin(NAMED.a) * NAMED.r * 0.95,
          )[0]
        }
        y={
          v.P(
            NAMED.x + Math.cos(NAMED.a) * NAMED.r * 0.95,
            NAMED.y + Math.sin(NAMED.a) * NAMED.r * 0.95,
          )[1]
        }
        tx={v.W * 0.3}
        ty={v.H * 0.16}
        text="NAME TAG"
        show={s.word('tags', 0.4)}
        pu={pu}
      />
      <Label
        x={spx}
        y={spy - 30 * k}
        tx={spx + 40 * pu}
        ty={v.H * 0.2}
        text="IMMUNE CELL"
        show={s.word('police', 0.4)}
        pu={pu}
      />
      <Label
        x={cx}
        y={cy + 30 * k}
        tx={cx}
        ty={v.H * 0.62}
        text="TUMOUR CELL"
        show={s.word('hide', 0.4)}
        pu={pu}
      />
    </g>
  );
}

// ---- part 2: the seabed, your hand, a city at dusk ----------------------------------------------

function Shell({
  kind,
  x,
  y,
  s,
  glow,
  t,
}: {
  kind: 'clam' | 'mussel' | 'cockle';
  x: number;
  y: number;
  s: number;
  glow: number;
  t: number;
}) {
  const body =
    kind === 'mussel'
      ? {
          d: `M ${x - 1.1 * s} ${y} Q ${x - 1.2 * s} ${y - 0.5 * s} ${x - 0.4 * s} ${y - 0.55 * s} Q ${x + 0.9 * s} ${y - 0.5 * s} ${x + 1.2 * s} ${y - 0.05 * s} Q ${x + 0.4 * s} ${y + 0.12 * s} ${x - 1.1 * s} ${y} Z`,
          f: C.mussel,
          sh: C.musselShade,
          l: C.musselLight,
        }
      : kind === 'clam'
        ? {
            d: `M ${x - s} ${y} Q ${x - 0.9 * s} ${y - 0.9 * s} ${x} ${y - 0.95 * s} Q ${x + 0.9 * s} ${y - 0.9 * s} ${x + s} ${y} Q ${x} ${y + 0.12 * s} ${x - s} ${y} Z`,
            f: C.clam,
            sh: C.clamShade,
            l: C.light,
          }
        : {
            d: `M ${x - 0.9 * s} ${y} Q ${x - 1.0 * s} ${y - 1.0 * s} ${x} ${y - 1.05 * s} Q ${x + 1.0 * s} ${y - 1.0 * s} ${x + 0.9 * s} ${y} Q ${x} ${y + 0.15 * s} ${x - 0.9 * s} ${y} Z`,
            f: C.cockle,
            sh: C.cockleShade,
            l: C.cockleLight,
          };
  return (
    <g>
      <Toned d={body.d} fill={body.f} shade={body.sh} light={body.l} size={s} />
      {kind !== 'mussel' &&
        [0.3, 0.55, 0.8].map((u) => (
          <path
            key={u}
            d={`M ${x - s * u} ${y - 0.05 * s} Q ${x} ${y - 1.05 * s * u} ${x + s * u} ${y - 0.05 * s}`}
            stroke={body.sh}
            strokeWidth={s * 0.03}
            fill="none"
            opacity={0.7}
          />
        ))}
      {kind === 'cockle' &&
        [-0.6, -0.3, 0, 0.3, 0.6].map((u) => (
          <path
            key={`r${u}`}
            d={`M ${x + u * s * 0.3} ${y - 0.02 * s} L ${x + u * s} ${y - 0.85 * s}`}
            stroke={body.sh}
            strokeWidth={s * 0.03}
            opacity={0.6}
          />
        ))}
      <Glow x={x} y={y - 0.45 * s} r={s * 0.5} u={glow} t={t} />
    </g>
  );
}

function Seabed({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const [, gy] = v.P(0, 0);
  const sh = s.has('shells') ? s.since('shells') : -1;
  const kinds = [
    ['clam', -24, 'CLAM'],
    ['mussel', 2, 'MUSSEL'],
    ['cockle', 27, 'COCKLE'],
  ] as const;
  // Seaweed standing on the sand, swaying.
  const weeds = [-44, -36, 14, 40, 47].map((x, i) => {
    const [wx, wy] = v.P(x, 1 + (i % 2) * 2);
    const h = (16 + 10 * rnd(i, 581)) * v.k;
    const sway = Math.sin(t * 1.1 + i) * 2.2 * v.k;
    return (
      <g key={i}>
        {[-1, 0, 1].map((n) => (
          <path
            key={n}
            d={`M ${wx + n * 0.8 * v.k} ${wy} Q ${wx + n * 2 * v.k - sway} ${wy - h * 0.5} ${wx + n * 1.5 * v.k + sway} ${wy - h * (0.8 + 0.2 * Math.abs(n))}`}
            stroke={n === 0 ? C.leaf : C.leafShade}
            strokeWidth={1.3 * v.k}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </g>
    );
  });
  // Rocks half sunk in the sand behind the shells.
  const rocks = [-50, -8, 46].map((x, i) => {
    const [rx, ry] = v.P(x, -1);
    const R = (7 + 4 * rnd(i, 582)) * v.k;
    const d = smoothPath(
      Array.from({ length: 8 }, (_, j) => {
        const a = (j / 8) * Math.PI * 2;
        const w = 0.85 + 0.25 * rnd(i * 8 + j, 583);
        return [rx + Math.cos(a) * R * w * 1.4, ry + Math.sin(a) * R * w * 0.75] as [
          number,
          number,
        ];
      }),
    );
    return <Toned key={i} d={d} fill={C.rock} shade={C.rockShade} light={C.rockLight} size={R} />;
  });
  // Ripples in the sand.
  const ripples = Array.from({ length: 9 }, (_, i) => {
    const y = gy + (30 + i * 70) * pu;
    const x = (rnd(i, 584) - 0.5) * 200 * pu;
    return (
      <path
        key={i}
        d={`M ${x - 200 * pu} ${y} Q ${x + v.W * 0.25} ${y - 26 * pu} ${x + v.W * 0.5} ${y} T ${x + v.W * 1.2} ${y}`}
        stroke={C.sandShade}
        strokeWidth={5 * pu}
        fill="none"
        opacity={0.45}
      />
    );
  });
  // Light dancing on the sand.
  const caustics = Array.from({ length: 14 }, (_, i) => {
    const x = rnd(i, 585) * v.W + Math.sin(t * 0.9 + i) * 20 * pu;
    const y = gy + (10 + rnd(i, 586) * 420) * pu;
    return (
      <ellipse
        key={i}
        cx={x}
        cy={y}
        rx={(30 + 30 * rnd(i, 587)) * pu}
        ry={(8 + 6 * rnd(i, 588)) * pu}
        fill={C.light}
        opacity={0.12 + 0.08 * Math.sin(t * 2 + i)}
      />
    );
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.water} />
          <stop offset="1" stopColor={C.waterDeep} />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.light} stopOpacity={0.2} />
          <stop offset="1" stopColor={C.light} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sand} />
          <stop offset="1" stopColor={mix(C.sandShade, C.waterDeep, 0.35)} />
        </linearGradient>
        <filter id={`${id}n`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={12 * pu} />
        </filter>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}w)`} />
      <Painted v={v} src="textures/dilemma-bite-sea-back.png" lift={gy - 30 * pu - 0.64 * v.H} />
      <g style={{ mixBlendMode: 'screen' }}>
        {[0.06, 0.3, 0.55].map((f, i) => (
          <path
            key={i}
            d={`M ${v.W * f} 0 L ${v.W * (f + 0.14)} 0 L ${v.W * (f + 0.42)} ${gy} L ${v.W * (f + 0.22)} ${gy} Z`}
            fill={`url(#${id}b)`}
          />
        ))}
      </g>
      <path
        d={`M 0 ${gy - 20 * pu} Q ${v.W * 0.5} ${gy - 60 * pu} ${v.W} ${gy - 10 * pu} L ${v.W} ${v.H} L 0 ${v.H} Z`}
        fill={`url(#${id}s)`}
      />
      {ripples}
      {caustics}
      {rocks}
      {weeds}
      {Array.from({ length: 16 }, (_, i) => {
        const y = (((rnd(i, 561) * v.H - t * 60 * (0.6 + rnd(i, 562))) % v.H) + v.H) % v.H;
        return (
          <circle
            key={i}
            cx={rnd(i, 563) * v.W}
            cy={y}
            r={(4 + rnd(i, 564) * 6) * pu}
            fill="none"
            stroke={C.bubble}
            strokeWidth={2 * pu}
            opacity={0.5}
          />
        );
      })}
      {kinds.map(([kind, x, name], i) => {
        const [px, py] = v.P(x, 0);
        const glow = sh > 0 ? clamp((sh - i * 0.6) / 0.4) : 0;
        return (
          <g key={kind}>
            <ellipse
              cx={px}
              cy={py + 1.5 * v.k}
              rx={10 * v.k}
              ry={2 * v.k}
              fill={C.sandShade}
              opacity={0.6}
            />
            <Shell
              kind={kind}
              x={px}
              y={py}
              s={(kind === 'mussel' ? 10 : 9) * v.k}
              glow={glow}
              t={t}
            />
            <Label
              x={px}
              y={py - 10 * v.k}
              tx={px}
              ty={py - 26 * v.k - (i % 2) * 60 * pu}
              text={name}
              show={glow}
              pu={pu}
            />
          </g>
        );
      })}
      {/* a rock and seaweed right in front of the camera, soft */}
      <g filter={`url(#${id}n)`} opacity={0.9}>
        <ellipse cx={-30 * pu} cy={v.H - 40 * pu} rx={260 * pu} ry={170 * pu} fill={C.rockShade} />
        <ellipse
          cx={v.W + 40 * pu}
          cy={v.H + 20 * pu}
          rx={240 * pu}
          ry={150 * pu}
          fill={C.rockShade}
        />
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            d={`M ${v.W - (90 - n * 50) * pu} ${v.H} Q ${v.W - (120 - n * 40) * pu + Math.sin(t + n) * 20 * pu} ${v.H - 260 * pu} ${v.W - (80 - n * 45) * pu} ${v.H - (420 + n * 60) * pu}`}
            stroke={C.leafShade}
            strokeWidth={22 * pu}
            strokeLinecap="round"
            fill="none"
          />
        ))}
      </g>
    </g>
  );
}

const youSkin = skinColors(
  (youCard as { identity?: { skinTone?: number } }).identity?.skinTone ?? 3,
);

/** Your green sleeve, the You card's own shirt. */
const SLEEVE = cloth(
  (youCard as { outfit?: { clothes?: { top?: { cloth?: string } } } }).outfit?.clothes?.top
    ?.cloth ?? 'forest',
);

function Hand({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const k = v.k;
  const t = s.t;
  const [hx, hy] = v.P(0, 0);
  const scrape = s.thing('scrape', 0.5);
  const knuckles = [-3, -1, 1, 3];
  const d = `M ${hx - 9 * k} ${hy + 14 * k} L ${hx - 7 * k} ${hy - 3 * k} Q ${hx - 6 * k} ${hy - 7 * k} ${hx - 3 * k} ${hy - 7.5 * k} L ${hx + 4.5 * k} ${hy - 7.2 * k} Q ${hx + 7.5 * k} ${hy - 6 * k} ${hx + 7.5 * k} ${hy - 2 * k} L ${hx + 9 * k} ${hy + 14 * k} Z`;
  const [sx, sy] = v.P(SCRAPE.x, SCRAPE.y);
  // Where the table's far edge is: the room behind it out of focus.
  const edgeY = v.H * 0.4;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(C.house, C.skyLow, 0.35)} />
          <stop offset="1" stopColor={C.houseShade} />
        </linearGradient>
        <linearGradient id={`${id}tab`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.cockleLight} />
          <stop offset="0.5" stopColor={C.cockle} />
          <stop offset="1" stopColor={C.cockleShade} />
        </linearGradient>
        <filter id={`${id}far`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={18 * pu} />
        </filter>
        <filter id={`${id}sh`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={2.2 * k} />
        </filter>
        <radialGradient id={`${id}sun`} cx="0.15" cy="0.12" r="0.9">
          <stop offset="0" stopColor={C.sunGlow} stopOpacity={0.45} />
          <stop offset="0.5" stopColor={C.sunGlow} stopOpacity={0.1} />
          <stop offset="1" stopColor={C.sunGlow} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* the room behind, out of focus: a wall, a sunny window, a plant, a lamp */}
      <rect width={v.W} height={v.H} fill={`url(#${id}wall)`} />
      <g filter={`url(#${id}far)`}>
        <rect x={v.W * 0.06} y={v.H * 0.04} width={v.W * 0.36} height={v.H * 0.3} fill={C.skyLow} />
        <rect
          x={v.W * 0.06}
          y={v.H * 0.04}
          width={v.W * 0.36}
          height={v.H * 0.3}
          fill={C.light}
          opacity={0.55}
        />
        <rect
          x={v.W * 0.235}
          y={v.H * 0.04}
          width={v.W * 0.015}
          height={v.H * 0.3}
          fill={C.frame}
        />
        <ellipse cx={v.W * 0.8} cy={v.H * 0.28} rx={v.W * 0.16} ry={v.H * 0.1} fill={C.leafShade} />
        <ellipse cx={v.W * 0.74} cy={v.H * 0.24} rx={v.W * 0.1} ry={v.H * 0.07} fill={C.leaf} />
        <rect x={v.W * 0.74} y={v.H * 0.33} width={v.W * 0.12} height={v.H * 0.08} fill={C.roof} />
      </g>
      {[0, 1, 2, 3, 4].map((n) => (
        <circle
          key={n}
          cx={v.W * (0.12 + n * 0.08)}
          cy={v.H * (0.1 + (n % 2) * 0.12)}
          r={(26 + 14 * rnd(n, 591)) * pu}
          fill={C.light}
          opacity={0.18 + 0.06 * Math.sin(t + n)}
        />
      ))}
      {/* the table, its grain, the hand's soft shadow on it */}
      <rect x={0} y={edgeY} width={v.W} height={v.H - edgeY} fill={`url(#${id}tab)`} />
      <rect x={0} y={edgeY} width={v.W} height={6 * pu} fill={C.cockleLight} opacity={0.8} />
      {Array.from({ length: 9 }, (_, i) => {
        const y = edgeY + (60 + i * 140 + rnd(i, 592) * 40) * pu;
        return (
          <path
            key={i}
            d={`M 0 ${y} Q ${v.W * 0.4} ${y - 18 * pu} ${v.W} ${y + 10 * pu}`}
            stroke={C.cockleShade}
            strokeWidth={3 * pu}
            fill="none"
            opacity={0.35}
          />
        );
      })}
      <path
        d={d}
        fill={C.cockleShade}
        opacity={0.55}
        transform={`translate(${1.6 * k} ${1.4 * k})`}
        filter={`url(#${id}sh)`}
      />
      <Toned
        d={d}
        fill={youSkin.skin}
        shade={youSkin.shadow}
        light={lighten(youSkin.skin, 0.2)}
        size={8 * k}
      />
      {knuckles.map((x) => {
        const [kx, ky] = v.P(x, -5);
        return (
          <path
            key={x}
            d={`M ${kx - 0.8 * k} ${ky} Q ${kx} ${ky - 0.5 * k} ${kx + 0.8 * k} ${ky}`}
            stroke={youSkin.shadow}
            strokeWidth={0.12 * k}
            fill="none"
          />
        );
      })}
      {/* your sleeve at the wrist */}
      <path
        d={`M ${hx - 10.5 * k} ${hy + 16 * k} L ${hx - 9.6 * k} ${hy + 9 * k} Q ${hx} ${hy + 8 * k} ${hx + 10 * k} ${hy + 9 * k} L ${hx + 11 * k} ${hy + 16 * k} Z`}
        fill={SLEEVE.fill}
      />
      <path
        d={`M ${hx - 9.6 * k} ${hy + 9 * k} Q ${hx} ${hy + 8 * k} ${hx + 10 * k} ${hy + 9 * k} L ${hx + 10.1 * k} ${hy + 10 * k} Q ${hx} ${hy + 9 * k} ${hx - 9.7 * k} ${hy + 10 * k} Z`}
        fill={SLEEVE.shadow}
      />
      <g opacity={scrape}>
        {[0, 1, 2].map((n) => (
          <path
            key={n}
            d={`M ${sx - 1.2 * k + n * 0.3 * k} ${sy - 0.3 * k + n * 0.35 * k} l ${2.2 * k} ${-0.7 * k}`}
            stroke={C.scrape}
            strokeWidth={0.16 * k}
            strokeLinecap="round"
          />
        ))}
      </g>
      <rect width={v.W} height={v.H} fill={`url(#${id}sun)`} style={{ mixBlendMode: 'screen' }} />
      <Label
        x={sx}
        y={sy}
        tx={sx + 120 * pu}
        ty={sy - 280 * pu}
        text="YOUR HAND"
        show={scrape}
        pu={pu}
      />
    </g>
  );
}

function City({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const [, gy] = v.P(0, 0);
  const buildings = Array.from({ length: 14 }, (_, i) => {
    const x = -200 + i * 30 + rnd(i, 571) * 10;
    const w = 22 + rnd(i, 572) * 12;
    const h = 40 + rnd(i, 573) * 110;
    const [bx, by] = v.P(x, 0);
    const W = w * v.k;
    const H = h * v.k;
    const body = i % 2 ? C.building : C.buildingLight;
    return (
      <g key={i}>
        <rect x={bx} y={by - H} width={W} height={H} fill={body} />
        {/* the shaded side, and the last of the sun on the right edge */}
        <rect x={bx} y={by - H} width={W * 0.18} height={H} fill={C.face} opacity={0.25} />
        <rect
          x={bx + W - 1.2 * v.k}
          y={by - H}
          width={1.2 * v.k}
          height={H}
          fill={C.duskLow}
          opacity={0.7}
        />
        <rect
          x={bx - 0.6 * v.k}
          y={by - H - 1.6 * v.k}
          width={W + 1.2 * v.k}
          height={1.6 * v.k}
          fill={C.buildingLight}
        />
        {i % 3 === 0 && (
          <path
            d={`M ${bx + W * 0.6} ${by - H} L ${bx + W * 0.6} ${by - H - 9 * v.k}`}
            stroke={C.buildingLight}
            strokeWidth={0.6 * v.k}
          />
        )}
        {i % 3 === 0 && (
          <circle
            cx={bx + W * 0.6}
            cy={by - H - 9 * v.k}
            r={0.9 * v.k}
            fill={C.glow}
            opacity={0.6 + 0.4 * Math.sin(t * 3 + i)}
          />
        )}
        {Array.from({ length: Math.floor(h / 9) }, (_, r) =>
          [0.2, 0.55].map((f) => {
            const on = rnd(i * 50 + r * 2 + (f > 0.3 ? 1 : 0), 574) < 0.6;
            return on ? (
              <rect
                key={`${r}-${f}`}
                x={bx + W * f}
                y={by - H + (r * 9 + 4) * v.k}
                width={W * 0.22}
                height={3.6 * v.k}
                fill={C.windowLit}
                opacity={0.75 + 0.25 * Math.sin(t + i + r)}
              />
            ) : null;
          }),
        )}
      </g>
    );
  });
  // Street lamps along the road, glowing.
  const lamps = Array.from({ length: 12 }, (_, i) => {
    const [lx, ly] = v.P(-200 + i * 40, 6);
    if (lx < -40 * pu || lx > v.W + 40 * pu) return null;
    const hh = 26 * v.k;
    return (
      <g key={i}>
        <circle cx={lx} cy={ly - hh} r={7 * v.k} fill={`url(#${id}lamp)`} />
        <rect x={lx - 0.4 * v.k} y={ly - hh} width={0.8 * v.k} height={hh} fill={C.face} />
        <circle cx={lx} cy={ly - hh} r={1.3 * v.k} fill={C.windowLit} />
      </g>
    );
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.duskTop} />
          <stop offset="0.6" stopColor={C.duskMid} />
          <stop offset="1" stopColor={C.duskLow} />
        </linearGradient>
        <radialGradient id={`${id}sun`} cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor={C.duskLow} stopOpacity={0.8} />
          <stop offset="1" stopColor={C.duskLow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}lamp`}>
          <stop offset="0" stopColor={C.windowLit} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.windowLit} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.buildingLight} />
          <stop offset="1" stopColor={C.face} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}d)`} />
      <Painted v={v} src="textures/dilemma-bite-dusk-back.png" lift={gy - 120 * v.k - 0.62 * v.H} />
      <rect x={0} y={gy - v.H * 0.5} width={v.W} height={v.H * 0.5} fill={`url(#${id}sun)`} />
      {Array.from({ length: 30 }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 575) * v.W}
          cy={rnd(i, 576) * v.H * 0.25}
          r={(0.8 + rnd(i, 577) * 1.5) * pu}
          fill={C.light}
          opacity={0.6}
        />
      ))}
      {buildings}
      <rect x={0} y={gy} width={v.W} height={Math.max(0, v.H - gy)} fill={`url(#${id}road)`} />
      {/* the lamps' light lying on the wet road */}
      {lamps}
      {Array.from({ length: 12 }, (_, i) => {
        const [lx, ly] = v.P(-200 + i * 40, 6);
        if (lx < -40 * pu || lx > v.W + 40 * pu) return null;
        return (
          <ellipse
            key={`r${i}`}
            cx={lx}
            cy={ly + 14 * v.k}
            rx={3 * v.k}
            ry={14 * v.k}
            fill={C.windowLit}
            opacity={0.18}
          />
        );
      })}
    </g>
  );
}

// ---- the picture: the camera's legs, and the doors between places -------------------------------

function PlaceAt({
  place,
  cam,
  W,
  Ht,
  s,
}: {
  place: Place;
  cam: Cam;
  W: number;
  Ht: number;
  s: S;
}) {
  const v = viewOf(cam, W, Ht);
  switch (place) {
    case 'time':
      return <Time v={v} s={s} />;
    case 'island':
      return <Island v={v} s={s} />;
    case 'map':
      return <MapPlace v={v} s={s} />;
    case 'inside':
      return <Inside v={v} s={s} />;
    case 'seabed':
      return <Seabed v={v} s={s} />;
    case 'hand':
      return <Hand v={v} s={s} />;
    case 'city':
      return <City v={v} s={s} />;
  }
}

function Door({
  cx,
  cy,
  r,
  W,
  Ht,
  children,
}: {
  cx: number;
  cy: number;
  r: number;
  W: number;
  Ht: number;
  children: ReactNode;
}) {
  const id = uid();
  const rim = Math.max(0, 1 - r / (Math.hypot(W, Ht) * 0.5));
  return (
    <g>
      <defs>
        <clipPath id={`${id}d`}>
          <circle cx={cx} cy={cy} r={Math.max(0, r)} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}d)`}>{children}</g>
      {rim > 0.02 && (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={C.light}
          strokeWidth={Math.min(W, Ht) * 0.01 * rim}
          opacity={0.8}
        />
      )}
    </g>
  );
}

export function BitePicture({
  g,
  local,
  duration,
  times,
  clock,
  fps,
  width,
  height,
}: {
  g: Journey;
  local: number;
  duration: number;
  times: number[];
  clock: number;
  fps: number;
  width: number;
  height: number;
}) {
  const tall = width < height;
  const from = g.from ?? g.at;
  const legs: Leg[] = [{ stop: from, start: -1e9, frames: 0 }];
  const first = g.fly === 'whole' ? Math.max(1, duration - 2) : flightFrames(from, g.at, fps, tall);
  if (g.at !== from) legs.push({ stop: g.at, start: 0, frames: first });
  g.show
    .map((x, i) => ({ cam: x.cam, start: times[i] ?? 0 }))
    .filter((x): x is { cam: JourneyStop; start: number } => !!x.cam)
    .sort((p, q) => p.start - q.start)
    .forEach((x) => {
      const last = legs[legs.length - 1] as Leg;
      const start = Math.max(x.start, last.start + last.frames);
      legs.push({ stop: x.cam, start, frames: flightFrames(last.stop, x.cam, fps, tall) });
    });
  const li = legs.reduce((found, l, i) => (l.start <= local ? i : found), 0);
  const leg = legs[li] as Leg;
  const prev = legs[Math.max(0, li - 1)] as Leg;
  const u = leg.frames > 0 ? clamp((local - leg.start) / leg.frames) : 1;
  const nextStart = legs[li + 1]?.start ?? duration;
  const held =
    u >= 1
      ? clamp((local - leg.start - leg.frames) / Math.max(1, nextStart - leg.start - leg.frames))
      : 0;
  const drift = (c: Cam, h: number): Cam => ({
    ...c,
    x: c.x + c.w * 0.01 * h,
    w: c.w * (1 - 0.05 * h),
  });

  const atWord = new Map<JourneyThing, number>();
  g.show.forEach((x, i) => atWord.set(x.item, times[i] ?? 0));
  const s: S = {
    t: clock / fps,
    local,
    fps,
    thing: (name, seconds = 0.35) =>
      g.keep.includes(name)
        ? 1
        : atWord.has(name)
          ? clamp((local - (atWord.get(name) ?? 0)) / (fps * seconds))
          : 0,
    since: (name) =>
      g.keep.includes(name)
        ? 1e9
        : atWord.has(name)
          ? (local - (atWord.get(name) ?? 0)) / fps
          : -1e9,
    has: (name) => g.keep.includes(name) || atWord.has(name),
    word: (name, seconds = 0.35) =>
      atWord.has(name) ? clamp((local - (atWord.get(name) ?? 0)) / (fps * seconds)) : 0,
    talk: (who) =>
      g.talks === who && local < duration - fps * 0.9
        ? 0.25 + 0.75 * Math.abs(Math.sin((local / fps) * Math.PI * 5.2))
        : 0,
  };

  const a0 = stopOf(prev.stop, tall);
  const a = { ...a0, cam: drift(a0.cam, 1) };
  const b = stopOf(leg.stop, tall);
  const W = width;
  const Ht = height;
  const far = Math.hypot(W, Ht) * 0.62;
  let picture: ReactNode;
  if (u >= 1 || li === 0) {
    picture = <PlaceAt place={b.place} cam={drift(b.cam, held)} W={W} Ht={Ht} s={s} />;
  } else if (a.place === b.place && b.place === 'time') {
    // Along the street and back in time: a level pan, only a little wider in the middle, with the
    // ground kept where it sits in the frame (a high zoom-out showed a sea of road and hard edges).
    const e = smooth(u);
    const ground = (c: Cam) => Ht * (W < Ht ? 0.42 : 0.46) - (c.y * W) / c.w;
    const w = (a.cam.w + (b.cam.w - a.cam.w) * e) * (1 + 0.5 * Math.sin(Math.PI * e));
    const gyAt = ground(a.cam) + (ground(b.cam) - ground(a.cam)) * e;
    const cam = {
      x: a.cam.x + (b.cam.x - a.cam.x) * e,
      y: -((gyAt - Ht * (W < Ht ? 0.42 : 0.46)) * w) / W,
      w,
    };
    picture = <PlaceAt place={b.place} cam={cam} W={W} Ht={Ht} s={s} />;
  } else if (a.place === b.place) {
    picture = (
      <PlaceAt place={b.place} cam={zoomPath(a.cam, b.cam).at(smooth(u))} W={W} Ht={Ht} s={s} />
    );
  } else {
    // Into another place through a round door, opening round the spot the old picture closes in on:
    // the scratch on the devil's face, the scrape on your hand, or the middle.
    const into = smooth(clamp(u / 0.55));
    const open = smooth(clamp((u - 0.35) / 0.65) ** 0.8);
    const va = viewOf(a.cam, W, Ht);
    const spot: [number, number] =
      a.place === 'island'
        ? va.P(SCRATCH.x, SCRATCH.y)
        : a.place === 'hand'
          ? va.P(SCRAPE.x, SCRAPE.y)
          : [W / 2, Ht * 0.42];
    const ac = { ...a.cam, w: a.cam.w * (1 - 0.6 * into) };
    const bc = { ...b.cam, w: b.cam.w * (1 + 0.4 * (1 - open)) };
    picture = (
      <g>
        <PlaceAt place={a.place} cam={ac} W={W} Ht={Ht} s={s} />
        {open > 0 && (
          <Door
            cx={spot[0]}
            cy={spot[1]}
            r={0.04 * Math.min(W, Ht) + far * 1.3 * open}
            W={W}
            Ht={Ht}
          >
            <PlaceAt place={b.place} cam={bc} W={W} Ht={Ht} s={s} />
          </Door>
        )}
      </g>
    );
  }
  return (
    <TonedContext.Provider value>
      <g>{picture}</g>
    </TonedContext.Provider>
  );
}

/** Colours for anything that needs them outside this file (the thumbnail). */
export const BITE = C;
export {
  Devil as BiteDevil,
  Dog as BiteDog,
  GOLD as BiteGold,
  Glow as BiteGlow,
  Fern as BiteFern,
  ghostTones as biteGhostTones,
  TISSUE as BITE_TISSUE,
  Tag as BiteTag,
  Toned as BiteToned,
  Painted as BitePainted,
  InsideLight as BiteInsideLight,
  ell as biteEll,
  capsule as biteCapsule,
};

/**
 * The thumbnail, Rule Zero's cover style ("the thing itself, glowing", `knowledge/playbooks/thumbnails.md`):
 * the dog of the first line big in the middle, its red glow out of a backdrop of rays, the
 * Cheat leaping from the glow toward a small devil, faint ghost dogs going back in time behind.
 * `words` 1 is Biku's own ("IT JUMPED / BODIES"), 2 says what jumped.
 */
export function BiteThumb({ words }: { words: 1 | 2 }) {
  const W = 1080;
  const H = 1920;
  // The dog a little left of the middle, standing at about three quarters of the way down.
  const v = viewOf({ x: 4, y: -94, w: 150 }, W, H);
  // The dog faces left, so its glow (at -4 along its body) sits 4 to the right.
  const [gx, gy] = v.P(4, -42);
  // The devil small at the bottom right, looking back at the dog.
  const devil = viewOf({ x: -72, y: -228, w: 240 }, W, H);
  return (
    <TonedContext.Provider value>
      <g>
        <CoverBackdrop cx={gx} cy={gy} inner={C.glowLight} outer={C.pastLow} rays={C.light} />
        <ellipse cx={gx} cy={v.P(0, 0)[1] + 6} rx={360} ry={34} fill={C.face} opacity={0.25} />
        <Dog v={v} x={0} t={0.3} glow={1} />
        <Glow x={gx} y={gy} r={70} u={1} t={0.6} />
        {/* the cancer's leap, from the dog's glow down to the devil */}
        <path
          d={`M ${gx} ${gy} Q ${W * 0.92} ${H * 0.56} ${W * 0.8} ${H * 0.86}`}
          stroke={C.glowLight}
          strokeWidth={10}
          strokeDasharray="4 26"
          strokeLinecap="round"
          fill="none"
          opacity={0.85}
        />
        <Amoeba
          cx={W * 0.84}
          cy={H * 0.69}
          R={78}
          i={9}
          t={0.2}
          tones={RED}
          who="cheat"
          mood="sly"
          dir={1.9}
          stretch={1.12}
        />
        <Devil v={devil} x={0} facing={-1} snarl={0.3} t={0.5} />
        <CoverWords
          lines={
            words === 1
              ? [{ text: 'IT JUMPED' }, { text: 'BODIES', gold: true }]
              : [{ text: 'THIS CANCER' }, { text: 'JUMPED BODIES', gold: true }]
          }
          top={70}
          size={190}
        />
      </g>
    </TonedContext.Provider>
  );
}
