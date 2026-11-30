import type { Graphic, JOURNEY_STOPS, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { cloth } from '../wardrobe/cloth';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { clamp, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';
import {
  BiteInsideLight as InsideLight,
  BitePainted as Painted,
  BiteToned as Toned,
  biteCapsule as capsule,
  biteEll as ell,
} from './BiteWorld';
import { Amoeba, Banner, Label, smoothPath } from './SoilWorld';
import type { Tones } from './SoilWorld';

/**
 * The world of "Your Mother Is Still Inside You" (Rule Zero, 2026-11-16). One world the camera
 * travels through, in the channel's toned look; the mother's cells are always orange, her son's
 * always blue, the body's guards pale:
 *
 * - `kitchen` (centimetres): an evening kitchen, a mother and her grown son (the green cap) drawn
 *   as bodies of glowing cells; a lamp over them.
 * - `inside` (micrometres): the inside of his arm, his blue cells with a few of her orange ones
 *   among them, the Saint's face on one; pale guard cells cruise past, and swarm a stranger.
 * - `ward` (centimetres): a cool hospital room, a person with a new kidney, the pills beside them.
 * - `womb` (centimetres): the mother pregnant, side on; a round window in her belly on the baby,
 *   the cord and the placenta.
 * - `wall` (micrometres): the placenta's wall, her blood above and the baby's below, cells
 *   slipping through its gaps both ways.
 *
 * Sources in the run's script.json. Nothing violent is shown: a cell the guards catch shrinks
 * and fades.
 */

const C = tokens.mother;
type Journey = Extract<Graphic, { kind: 'journey' }>;
type MotherStop = (typeof JOURNEY_STOPS)['mother'][number];
type Place = 'kitchen' | 'inside' | 'ward' | 'womb' | 'wall' | 'node' | 'study';
type S = {
  t: number;
  local: number;
  fps: number;
  thing: (name: JourneyThing, seconds?: number) => number;
  since: (name: JourneyThing) => number;
  has: (name: JourneyThing) => boolean;
  word: (name: JourneyThing, seconds?: number) => number;
};
type Pt = [number, number];

const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const pxu = (v: View) => Math.min(v.W, v.H) / 1080;

const HER: Tones = { body: C.her, shade: C.herShade, light: C.herLight, core: C.herCore };
const HIM: Tones = { body: C.him, shade: C.himShade, light: C.himLight, core: C.himCore };
const PATIENT: Tones = {
  body: C.patient,
  shade: C.patientShade,
  light: C.patientLight,
  core: C.patientCore,
};
const GUARD: Tones = { body: C.guard, shade: C.guardShade, light: C.guardLight, core: C.guardCore };
const STRANGER: Tones = {
  body: C.stranger,
  shade: C.strangerShade,
  light: C.strangerLight,
  core: C.strangerCore,
};
const CAP = cloth('forest');

// ---- where things are -------------------------------------------------------------------------

/** In the kitchen: the mother on the left, her son on the right, his arm the door inside. */
const MUM_X = -36;
const SON_X = 34;
const MUM_SIZE = 0.96;
const SON_SIZE = 1.04;
const ARM = { x: SON_X + 23.5 * SON_SIZE, y: -96 };
/** Her head (the window on her brain), and the one cell of hers that glows in his chest at the end. */
const HEAD = { x: MUM_X, y: -157 * MUM_SIZE };
const CHEST = { x: SON_X + 4, y: -128 };
/** Inside his arm: the Saint's cell, and where the stranger is caught. */
const SAINT = { x: 46, y: 34 };
const CAUGHT = { x: -70, y: -40 };
/** In the hospital room: the person, their new kidney, the table with the pills. */
const PATIENT_X = -8;
const KIDNEY = { x: PATIENT_X + 7, y: -90 };
const TABLE_X = 46;
/** The mother pregnant, side on; the round window in her belly and the placenta inside it. */
const WOMB = { x: 8, y: -98, r: 15.5 };
const PLACENTA = { x: 9, y: -111 };
const BABY = { x: 5, y: -94 };
/** The placenta's wall: the gaps in it, in micrometres along the wall. */
const GAPS = [-150, -50, 50, 150];

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const k = tall ? 1 : 1.9;
  const at = (place: Place, x: number, y: number, w: number) => ({
    place,
    cam: { x, y, w: w * k },
  });
  switch (stop as MotherStop) {
    case 'kitchen-wide':
      return at('kitchen', 0, -128, 250);
    case 'kitchen':
      return at('kitchen', 0, -120, 190);
    case 'arm':
      return at('kitchen', ARM.x - 4, ARM.y - 4, 66);
    case 'inside':
      return at('inside', 0, 0, 300);
    case 'saint':
      return at('inside', SAINT.x - 8, SAINT.y + 6, 170);
    case 'ward':
      return at('ward', 8, -104, 160);
    case 'womb':
      return at('womb', 4, -104, 125);
    case 'belly':
      return at('womb', WOMB.x, WOMB.y + 1, 44);
    case 'wall':
      return at('wall', 0, 10, 330);
    case 'wall-close':
      return at('wall', 0, 0, 230);
    case 'wall-saint':
      return at('wall', 68, 60, 120);
    case 'wall-his':
      return at('wall', -66, -60, 150);
    case 'node':
      return at('node', 40, 0, 300);
    case 'list':
      return at('node', LIST.x - 40, LIST.y + 22, 190);
    case 'mum':
      return at('kitchen', MUM_X + 3, -112, 110);
    case 'head':
      return at('kitchen', HEAD.x, HEAD.y + 2, 42);
    case 'brains':
      return at('study', 0, 10, 330);
    case 'son':
      return at('kitchen', SON_X, -122, 105);
    default:
      return at('kitchen', 0, -140, 230);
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

// ---- a body of glowing cells ------------------------------------------------------------------

/** A standing person seen from the front, in centimetres, feet at (0, 0), about 170 tall. */
function frontShape(woman: boolean): string[] {
  const sh = woman ? 17.5 : 20.5;
  const waist = woman ? 12.5 : 14.5;
  const hip = woman ? 16.5 : 15.5;
  const torso = smoothPath([
    [-6, -147],
    [-sh + 2, -144.5],
    [-sh, -138],
    [-sh + 1.5, -121],
    [-waist, -105],
    [-hip, -90],
    [-hip + 0.5, -80],
    [0, -77],
    [hip - 0.5, -80],
    [hip, -90],
    [waist, -105],
    [sh - 1.5, -121],
    [sh, -138],
    [sh - 2, -144.5],
    [6, -147],
  ]);
  const ax = sh - 1;
  const out = [
    ell(0, -157, 9.6, 11.4),
    capsule(0, -150, 0, -140, 8.5),
    torso,
    capsule(-ax, -137, -ax - 3.5, -109, 8.8),
    capsule(-ax - 3.5, -109, -ax - 4, -84, 7.2),
    ell(-ax - 4.2, -79, 3.8, 5.4),
    capsule(ax, -137, ax + 3.5, -109, 8.8),
    capsule(ax + 3.5, -109, ax + 4, -84, 7.2),
    ell(ax + 4.2, -79, 3.8, 5.4),
    capsule(-8, -84, -8.5, -45, 12.5),
    capsule(-8.5, -45, -9, -6, 9),
    ell(-11, -3, 7, 3.4),
    capsule(8, -84, 8.5, -45, 12.5),
    capsule(8.5, -45, 9, -6, 9),
    ell(11, -3, 7, 3.4),
  ];
  if (woman) {
    out.push(ell(0, -158.5, 10.6, 12.2), ell(0, -171, 5.6, 5.2));
    out.push(
      smoothPath([
        [-15, -93],
        [0, -95],
        [15, -93],
        [21, -60],
        [22, -48],
        [0, -46],
        [-22, -48],
        [-21, -60],
      ]),
    );
  }
  return out;
}

/** The mother side on, facing right, her belly round with the baby (`bump` 0 to 1). */
function sideShape(bump: number): string[] {
  const b = bump;
  return [
    ell(-2, -159, 10.4, 11.8),
    ell(-11, -163, 5.6, 5.6),
    ell(1, -157, 9.6, 11),
    ell(5.5, -151, 5, 5),
    ell(10.4, -156, 1.8, 2.2),
    capsule(-1, -148, 0, -138, 8.5),
    smoothPath([
      [-4, -145],
      [-10, -140],
      [-12, -128],
      [-10, -112],
      [-12, -96],
      [-15, -82],
      [-2, -77],
      [10 + 4 * b, -80],
      [17 + 6 * b, -86],
      [19 + 8 * b, -96],
      [16 + 8 * b, -106],
      [10 + 4 * b, -114],
      [8, -119],
      [11, -126],
      [10, -133],
      [6, -140],
    ]),
    smoothPath([
      [-15, -84],
      [-17, -60],
      [-19, -30],
      [-20, -8],
      [-4, -7],
      [12, -8],
      [14, -30],
      [13 + 3 * b, -60],
      [12 + 4 * b, -80],
    ]),
    capsule(-3, -137, -5, -112, 8),
    capsule(-5, -112, 13 + 6 * b, -110, 7),
    ell(15 + 7 * b, -110, 4, 3),
    ell(-12, -3, 7, 3),
    ell(6, -3, 8, 3.2),
  ];
}

/** Where a few guest cells sit inside a standing body, in centimetres: chest, arms, legs, head. */
const GUEST_SPOTS: Pt[] = [
  [-7, -126],
  [8, -118],
  [-3, -101],
  [5, -134],
  [-12, -112],
  [11, -98],
  [-21, -101],
  [22, -92],
  [-9, -62],
  [9, -36],
  [-8, -20],
  [10, -70],
  [-3, -160],
  [4, -151],
];

type Guests = { tones: Tones; u: number };

/**
 * A body of glowing cells: a soft glow round it, a lit rim, and inside it small round cells in its
 * own colour, breathing and twinkling. `guests` light up a few cells in another body's colour.
 */
function Figure({
  v,
  x,
  tones,
  shape,
  size = 1,
  t,
  seed,
  guests,
  breathe = true,
  children,
}: {
  v: View;
  x: number;
  tones: Tones;
  shape: string[];
  size?: number;
  t: number;
  seed: number;
  guests?: Guests;
  breathe?: boolean;
  children?: ReactNode;
}) {
  const id = uid();
  const [px, py] = v.P(x, 0);
  const k = v.k * size;
  const b = breathe ? 1 + 0.006 * Math.sin(t * 1.9 + seed) : 1;
  const tf = `translate(${px} ${py}) scale(${k} ${k * b})`;
  const parts = (fill: string) => (
    <g transform={tf}>
      {shape.map((d, i) => (
        <path key={i} d={d} fill={fill} />
      ))}
    </g>
  );
  const cells: ReactNode[] = [];
  const step = 4.4;
  let n = 0;
  for (let ly = -182; ly < 2; ly += step * 0.87) {
    const row = Math.round(ly / (step * 0.87));
    for (let lx = -30; lx <= 30; lx += step) {
      n++;
      const cx = lx + (row % 2 ? step / 2 : 0) + (rnd(n, seed) - 0.5) * 1.2;
      const cy = ly + (rnd(n, seed + 1) - 0.5) * 1.2;
      const sx = px + cx * k;
      const sy = py + cy * k * b;
      const r = step * 0.43 * k;
      if (sx < -r || sx > v.W + r || sy < -r || sy > v.H + r) continue;
      const tw = 0.8 + 0.2 * Math.sin(t * (1.2 + rnd(n, seed + 2)) + n);
      cells.push(
        <g key={n}>
          <circle
            cx={sx}
            cy={sy}
            r={r}
            fill={mix(tones.body, tones.light, 0.15 + 0.35 * rnd(n, seed + 3))}
            opacity={tw}
          />
          {r > 3 && (
            <circle
              cx={sx + r * 0.12}
              cy={sy + r * 0.1}
              r={r * 0.32}
              fill={tones.shade}
              opacity={0.75}
            />
          )}
        </g>,
      );
    }
  }
  const lit =
    guests && guests.u > 0
      ? GUEST_SPOTS.map(([gx, gy], j) => {
          const u = clamp(guests.u * 1.8 - (j / GUEST_SPOTS.length) * 0.8);
          if (u <= 0) return null;
          const sx = px + gx * k;
          const sy = py + gy * k * b;
          const r = 4.4 * 0.5 * k * (0.6 + 0.4 * smooth(u));
          const pulse = 0.85 + 0.15 * Math.sin(t * 2.6 + j);
          return (
            <g key={j} opacity={smooth(u)}>
              <circle
                cx={sx}
                cy={sy}
                r={r * 2.6 * pulse}
                fill={guests.tones.light}
                opacity={0.45}
                filter={`url(#${id}h)`}
              />
              <circle cx={sx} cy={sy} r={r * 1.05} fill={guests.tones.body} />
              <circle
                cx={sx - r * 0.25}
                cy={sy - r * 0.28}
                r={r * 0.45}
                fill={guests.tones.light}
              />
            </g>
          );
        })
      : null;
  const rim = Math.max(1, 1.1 * k);
  return (
    <g>
      <defs>
        <filter id={`${id}w`} x="-20%" y="-20%" width="140%" height="140%">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
        </filter>
        <filter id={`${id}e`} x="-20%" y="-20%" width="140%" height="140%">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" />
          <feMorphology operator="erode" radius={rim} />
        </filter>
        <filter id={`${id}g`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={7 * k} />
        </filter>
        <filter id={`${id}h`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={2.2 * k} />
        </filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          <g filter={`url(#${id}w)`}>{parts('#fff')}</g>
        </mask>
        <mask id={`${id}i`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          <g filter={`url(#${id}e)`}>{parts('#fff')}</g>
        </mask>
        <radialGradient id={`${id}r`} cx="0.42" cy="0.32" r="0.75">
          <stop offset="0" stopColor={tones.body} />
          <stop offset="1" stopColor={tones.core} />
        </radialGradient>
      </defs>
      {/* the glow round the body */}
      <g filter={`url(#${id}g)`} opacity={0.55}>
        {parts(tones.body)}
      </g>
      {/* the lit rim */}
      <g mask={`url(#${id}m)`}>
        <rect width={v.W} height={v.H} fill={tones.light} />
      </g>
      {/* inside: a deep fill, then the cells */}
      <g mask={`url(#${id}i)`}>
        <rect width={v.W} height={v.H} fill={`url(#${id}r)`} />
        {cells}
        {lit}
        {children}
      </g>
    </g>
  );
}

/** His green cap, drawn over the head of the son's body (centimetres, feet at (x, 0)). */
function Cap({ v, x, size }: { v: View; x: number; size: number }) {
  const [px, py] = v.P(x, 0);
  const k = v.k * size;
  return (
    <g transform={`translate(${px} ${py}) scale(${k})`}>
      <Toned
        d="M -10.6 -161.5 Q -10.6 -170.5 0 -171 Q 10.6 -170.5 10.6 -161.5 Q 0 -163.5 -10.6 -161.5 Z"
        fill={CAP.fill}
        shade={CAP.shadow}
        light={mix(CAP.fill, C.light, 0.35)}
        size={9}
      />
      <path d={ell(0, -161.2, 12, 2.6)} fill={CAP.shadow} />
      <path d={ell(0, -161.8, 11.2, 1.6)} fill={CAP.fill} />
      <circle cx={0} cy={-170.6} r={1.1} fill={CAP.shadow} />
    </g>
  );
}

/** A brain seen from the side, facing right, in centimetres round its middle. */
function Brain({ lit, t }: { lit: number; t: number }) {
  const body = smoothPath([
    [-8, -1],
    [-7, -5],
    [-3, -7.5],
    [2, -7.6],
    [6, -5.5],
    [8.2, -2],
    [7.8, 1.5],
    [5, 3],
    [2, 3.2],
    [0, 4.6],
    [-3, 4.2],
    [-6, 3],
  ]);
  const folds = [
    'M -6 -3 Q -3 -5 0 -3 Q 3 -1 5 -4',
    'M -6.5 0.5 Q -3 -2 -0.5 0 Q 2 2 5.5 -0.5',
    'M -2 -6.5 Q -1 -4 -2.5 -2',
    'M 3 -6.6 Q 2 -4 3.5 -2.4',
    'M 1 1.5 Q 3 3 6.5 1.2',
  ];
  return (
    <g>
      <path d={capsule(-1, 3, -2, 7.5, 1.8)} fill={C.brainShade} />
      <Toned
        d={ell(-4.5, 4.2, 3, 1.8)}
        fill={C.brain}
        shade={C.brainShade}
        light={C.brainLight}
        size={3}
      />
      <Toned d={body} fill={C.brain} shade={C.brainShade} light={C.brainLight} size={9} />
      {folds.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={C.brainLine}
          strokeWidth={0.35}
          fill="none"
          strokeLinecap="round"
          opacity={0.7}
        />
      ))}
      {lit > 0 &&
        [
          [-4, -3],
          [1, -5],
          [4.5, -1],
          [-1, 1],
          [-5.5, 1.5],
          [2.5, 2.2],
        ].map(([x, y], j) => {
          const u = clamp(lit * 1.6 - j * 0.12);
          if (u <= 0) return null;
          return (
            <g key={j} opacity={u}>
              <circle
                cx={x}
                cy={y}
                r={1.4}
                fill={C.himLight}
                opacity={0.35 + 0.15 * Math.sin(t * 2.4 + j)}
              />
              <circle cx={x} cy={y} r={0.6} fill={C.him} />
            </g>
          );
        })}
    </g>
  );
}

/** A round window on the mother's head, opening on her brain with her son's cells in it. */
function BrainWindow({ v, s }: { v: View; s: S }) {
  const id = uid();
  const u = s.thing('brain', 0.9);
  if (u <= 0) return null;
  const [hx, hy] = v.P(HEAD.x, HEAD.y);
  const R = 8.6 * v.k * smooth(u);
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={hx} cy={hy} r={R} />
        </clipPath>
        <radialGradient id={`${id}f`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor={C.wombCore} />
          <stop offset="1" stopColor={C.brainBack} />
        </radialGradient>
      </defs>
      <circle cx={hx} cy={hy} r={R * 1.05} fill={C.herLight} opacity={0.9} />
      <g clipPath={`url(#${id}c)`}>
        <circle cx={hx} cy={hy} r={R} fill={`url(#${id}f)`} />
        <g transform={`translate(${hx} ${hy}) scale(${v.k * 0.92})`}>
          <Brain lit={s.thing('brain', 1.6)} t={s.t} />
        </g>
      </g>
    </g>
  );
}

/** The Copycat: one of his cells in her, climbing from her chest up toward her head. */
function Climber({ v, s }: { v: View; s: S }) {
  if (!s.has('climb')) return null;
  const u = smooth(clamp((s.since('climb') - 0.1) / 2.3));
  const inBrain = s.thing('brain', 0.9);
  const x = MUM_X - 6.7 + (6.7 + 2.5) * u;
  const y = -121 + (HEAD.y + 2 - -121) * u;
  const [px, py] = v.P(x, y + 0.6 * Math.sin(s.t * 3));
  const R = 5.2 * v.k * (1 - 0.6 * inBrain);
  return (
    <g>
      <circle cx={px} cy={py} r={R * 2.2} fill={C.himLight} opacity={0.45} />
      <Amoeba
        cx={px}
        cy={py}
        R={R}
        i={7}
        t={s.t}
        tones={HIM}
        who="copycat"
        mood="calm"
        dir={-Math.PI / 2}
      />
    </g>
  );
}

/** Threads of cells running between the two bodies: hers to him, his to her. */
function Threads({ v, s }: { v: View; s: S }) {
  const u = s.thing('threads', 1.2);
  if (u <= 0) return null;
  const t = s.t;
  const a: Pt = [MUM_X + 10, -122];
  const b: Pt = [SON_X - 11, -124];
  return (
    <g opacity={smooth(u)}>
      {[-26, 0, 22].map((bend, j) => {
        const c: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + bend];
        const [ax, ay] = v.P(a[0], a[1] + j * 6 - 6);
        const [cx, cy] = v.P(c[0], c[1]);
        const [bx, by] = v.P(b[0], b[1] + j * 6 - 6);
        const at = (q: number): Pt => [
          (1 - q) * (1 - q) * ax + 2 * (1 - q) * q * cx + q * q * bx,
          (1 - q) * (1 - q) * ay + 2 * (1 - q) * q * cy + q * q * by,
        ];
        return (
          <g key={j}>
            <path
              d={`M ${ax} ${ay} Q ${cx} ${cy} ${bx} ${by}`}
              stroke={C.warmLight}
              strokeWidth={1.1 * v.k}
              fill="none"
              opacity={0.55}
            />
            {Array.from({ length: 5 }, (_, n) => {
              const toHim = (n + j) % 2 === 0;
              const q0 = (t * 0.25 + n / 5 + j * 0.13) % 1;
              const q = toHim ? q0 : 1 - q0;
              const [x, y] = at(q);
              return (
                <circle
                  key={n}
                  cx={x}
                  cy={y}
                  r={2.3 * v.k}
                  fill={toHim ? C.her : C.him}
                  stroke={toHim ? C.herLight : C.himLight}
                  strokeWidth={0.6 * v.k}
                />
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/** The one cell of hers that glows in his chest at the end. */
function Speck({ v, s }: { v: View; s: S }) {
  const u = s.thing('speck', 1.2);
  if (u <= 0) return null;
  const [x, y] = v.P(CHEST.x, CHEST.y);
  const p = 0.85 + 0.15 * Math.sin(s.t * 2.2);
  return (
    <g opacity={smooth(u)}>
      <circle cx={x} cy={y} r={17 * v.k * p} fill={C.herLight} opacity={0.22} />
      <circle cx={x} cy={y} r={9 * v.k * p} fill={C.herLight} opacity={0.4} />
      <circle
        cx={x}
        cy={y}
        r={4.2 * v.k}
        fill={C.her}
        stroke={C.herLight}
        strokeWidth={0.8 * v.k}
      />
      <circle cx={x - 1.1 * v.k} cy={y - 1.3 * v.k} r={1.5 * v.k} fill={C.herLight} />
    </g>
  );
}

// ---- the study: brains, two in three lit --------------------------------------------------------

function Study({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const row = s.thing('row', 2.2);
  const LIT = [0, 1, 3, 4, 6, 8];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.studyTop} />
          <stop offset="1" stopColor={C.studyLow} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}g)`} />
      <Painted v={v} src="textures/dilemma-mother-blood-back.png" opacity={0.2} />
      {Array.from({ length: 9 }, (_, i) => {
        const cx = (i % 3) - 1;
        const cy = Math.floor(i / 3) - 1;
        const [x, y] = v.P(cx * 100, cy * 95 + 15);
        const order = LIT.indexOf(i);
        const lit = order < 0 ? 0 : clamp(row * 1.5 - order * 0.15);
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) scale(${v.k * 5.2})`}
            opacity={0.55 + 0.45 * lit}
          >
            {lit > 0 && <circle cx={0} cy={-1} r={11} fill={C.himLight} opacity={0.18 * lit} />}
            <Brain lit={lit} t={t + i} />
          </g>
        );
      })}
      <Banner v={v} text="ONE STUDY, 2012" show={clamp(s.local / (s.fps * 0.5))} y={0.1} />
      <Banner v={v} text="2 IN 3 WOMEN" show={row} y={0.16} />
    </g>
  );
}

// ---- the kitchen ------------------------------------------------------------------------------

/** One kitchen cupboard front, toned, with a knob. */
function Cupboard({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const d = `M ${x + 1} ${y} H ${x + w - 1} Q ${x + w} ${y} ${x + w} ${y + 1} V ${y + h - 1} Q ${x + w} ${y + h} ${x + w - 1} ${y + h} H ${x + 1} Q ${x} ${y + h} ${x} ${y + h - 1} V ${y + 1} Q ${x} ${y} ${x + 1} ${y} Z`;
  return (
    <g>
      <Toned d={d} fill={C.cabinet} shade={C.cabinetShade} light={C.cabinetLight} size={w} />
      <rect
        x={x + 3}
        y={y + 3}
        width={w - 6}
        height={h - 6}
        rx={1}
        fill="none"
        stroke={C.cabinetShade}
        strokeWidth={0.8}
        opacity={0.7}
      />
      <circle cx={x + w - 5} cy={y + (h > 50 ? 8 : h - 8)} r={1.2} fill={C.knob} />
    </g>
  );
}

/** The far side of the kitchen, in its own centimetres (the floor line at 0), drawn smaller. */
function KitchenBack({ t }: { t: number }) {
  const id = uid();
  const lower = [-200, -160, -120, -80, 60, 100, 140, 180];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.window} />
          <stop offset="0.7" stopColor={C.windowLow} />
          <stop offset="1" stopColor={C.windowLight} />
        </linearGradient>
      </defs>
      {/* the tiles behind the counter */}
      <rect x={-220} y={-150} width={440} height={58} fill={C.tile} opacity={0.85} />
      {Array.from({ length: 23 }, (_, i) => (
        <line
          key={`v${i}`}
          x1={-220 + i * 20}
          y1={-150}
          x2={-220 + i * 20}
          y2={-92}
          stroke={C.tileShade}
          strokeWidth={0.6}
        />
      ))}
      {[-131, -111].map((y) => (
        <line key={y} x1={-220} y1={y} x2={220} y2={y} stroke={C.tileShade} strokeWidth={0.6} />
      ))}
      {/* the window over the sink, dusk outside */}
      <rect x={-34} y={-205} width={72} height={92} rx={2} fill={C.frame} />
      <rect x={-30} y={-201} width={64} height={84} fill={`url(#${id}w)`} />
      <circle cx={18} cy={-186} r={4} fill={C.light} opacity={0.85} />
      <path
        d="M -30 -132 Q -18 -140 -8 -134 Q 4 -146 16 -136 Q 26 -142 34 -134 V -117 H -30 Z"
        fill={C.wallTop}
        opacity={0.8}
      />
      <rect x={0} y={-201} width={2.5} height={84} fill={C.frame} />
      <rect x={-30} y={-160} width={64} height={2.5} fill={C.frame} />
      <rect x={-37} y={-115} width={78} height={4} rx={1} fill={C.frameShade} />
      {/* the upper cupboards */}
      {[-200, -160, -120, 60, 100, 140, 180].map((x) => (
        <Cupboard key={`u${x}`} x={x} y={-232} w={38} h={62} />
      ))}
      {/* the lower cupboards and the counter */}
      {lower.map((x) => (
        <Cupboard key={`l${x}`} x={x} y={-86} w={38} h={80} />
      ))}
      <rect x={-40} y={-86} width={100} height={80} fill={C.cabinetShade} />
      {[-40, -10, 20].map((x) => (
        <Cupboard key={`s${x}`} x={x} y={-86} w={29} h={80} />
      ))}
      <rect x={-220} y={-6} width={440} height={6} fill={C.floorShade} />
      <Toned
        d="M -224 -94 H 224 V -86 H -224 Z"
        fill={C.counter}
        shade={C.counterShade}
        light={C.light}
        size={8}
      />
      {/* on the counter: a kettle, a bowl of fruit, a plant */}
      <g>
        <Toned
          d="M -96 -94 Q -100 -112 -86 -114 Q -72 -112 -76 -94 Z"
          fill={C.kettle}
          shade={C.kettleShade}
          light={C.kettleLight}
          size={14}
        />
        <path
          d="M -78 -110 Q -70 -112 -68 -104"
          stroke={C.kettleShade}
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
        <rect x={-89} y={-117} width={6} height={3} rx={1} fill={C.kettleShade} />
      </g>
      <g>
        {[
          [70, -99],
          [77, -100],
          [74, -104],
        ].map(([fx, fy], i) => (
          <circle key={i} cx={fx} cy={fy} r={4} fill={i === 2 ? C.kettle : C.fruit} />
        ))}
        <path d="M 62 -98 Q 74 -88 86 -98 Z" fill={C.bowl} />
      </g>
      <g>
        <Toned
          d="M 112 -94 L 110 -108 H 126 L 124 -94 Z"
          fill={C.pot}
          shade={C.potShade}
          light={C.kettleLight}
          size={10}
        />
        {Array.from({ length: 7 }, (_, i) => {
          const a = -Math.PI / 2 + (i - 3) * 0.32 + 0.04 * Math.sin(t * 0.8 + i);
          const L = 14 + 6 * rnd(i, 801);
          const ex = 118 + Math.cos(a) * L;
          const ey = -108 + Math.sin(a) * L;
          return (
            <path
              key={i}
              d={`M 118 -108 Q ${118 + Math.cos(a) * L * 0.5 - 3} ${-108 + Math.sin(a) * L * 0.6} ${ex} ${ey} Q ${118 + Math.cos(a) * L * 0.6 + 3} ${-108 + Math.sin(a) * L * 0.5} 118 -108 Z`}
              fill={i % 2 ? C.plant : C.plantShade}
            />
          );
        })}
      </g>
    </g>
  );
}

function Kitchen({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const cam = v.cam;
  // The far wall moves slower and looks smaller: its floor line sits 22 cm behind the pair.
  const vb = viewOf({ x: cam.x * 0.8, y: (cam.y + 22) / 0.8, w: cam.w / 0.8 }, v.W, v.H);
  const [, baseY] = vb.P(0, 0);
  const her = s.thing('her-cells', 1.4);
  // Years pass: the son grows from a small child to the man in the green cap.
  const grow = s.has('grow') ? smooth(clamp((s.since('grow') - 0.1) / 2.1)) : 1;
  const sonSize = SON_SIZE * (0.46 + 0.54 * grow);
  const years = s.thing('years', 0.5);
  const his = s.thing('his-cells', 1.4);
  const fade = s.has('fade') ? smooth(clamp((s.since('fade') - 0.2) / 2.6)) : 0;
  const herOn = 1 - 0.94 * fade;
  const [lx, ly] = v.P(0, -200);
  const lampTop = v.P(0, -420)[1];
  return (
    <g>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.floorShade} />
          <stop offset="1" stopColor={C.floor} />
        </linearGradient>
        <radialGradient id={`${id}l`} cx="0.5" cy="0.3" r="0.6">
          <stop offset="0" stopColor={C.lampGlow} stopOpacity={0.4} />
          <stop offset="1" stopColor={C.lampGlow} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.55} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={C.wallTop} />
      <Painted v={v} src="textures/dilemma-mother-kitchen-back.png" />
      <g transform={`translate(${vb.P(0, 0)[0]} ${baseY}) scale(${vb.k})`}>
        <KitchenBack t={t} />
      </g>
      {/* the floor, boards running toward us */}
      <rect x={0} y={baseY} width={v.W} height={Math.max(0, v.H - baseY)} fill={`url(#${id}f)`} />
      {Array.from({ length: 15 }, (_, i) => {
        const fx = -280 + i * 40;
        const [ax, ay] = vb.P(fx, 0);
        const [bx, by] = v.P(fx * 1.25, 60);
        return (
          <line
            key={i}
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            stroke={C.floorShade}
            strokeWidth={2 * pu}
            opacity={0.55}
          />
        );
      })}
      {/* the warm pools of light the two bodies throw on the floor */}
      <ellipse
        cx={v.P(MUM_X, 0)[0]}
        cy={v.P(0, 0)[1]}
        rx={34 * v.k}
        ry={7 * v.k}
        fill={C.her}
        opacity={0.28 * herOn}
        filter={`url(#${id}b)`}
      />
      <ellipse
        cx={v.P(SON_X, 0)[0]}
        cy={v.P(0, 0)[1]}
        rx={34 * v.k}
        ry={7 * v.k}
        fill={C.him}
        opacity={0.28}
        filter={`url(#${id}b)`}
      />
      <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={6 * v.k} />
      </filter>
      {/* the lamp's light falling on the pair */}
      <path
        d={`M ${lx - 10 * v.k} ${ly} L ${lx - 120 * v.k} ${v.P(0, 0)[1]} L ${lx + 120 * v.k} ${v.P(0, 0)[1]} L ${lx + 10 * v.k} ${ly} Z`}
        fill={`url(#${id}l)`}
        style={{ mixBlendMode: 'screen' }}
      />
      <g opacity={herOn}>
        <Figure
          v={v}
          x={MUM_X}
          tones={HER}
          shape={frontShape(true)}
          size={MUM_SIZE}
          t={t}
          seed={11}
          guests={{ tones: HIM, u: his }}
        />
        <BrainWindow v={v} s={s} />
        <Climber v={v} s={s} />
      </g>
      <Threads v={v} s={s} />
      <Figure
        v={v}
        x={SON_X}
        tones={HIM}
        shape={frontShape(false)}
        size={sonSize}
        t={t}
        seed={23}
        guests={{ tones: HER, u: her }}
      />
      <g opacity={smooth(clamp((grow - 0.8) / 0.2))}>
        <Cap v={v} x={SON_X} size={sonSize} />
      </g>
      <Speck v={v} s={s} />
      {/* the lamp over them */}
      <line x1={lx} y1={lampTop} x2={lx} y2={ly} stroke={C.cord} strokeWidth={1.2 * v.k} />
      <circle cx={lx} cy={ly + 6 * v.k} r={16 * v.k} fill={C.lampGlow} opacity={0.35} />
      <g transform={`translate(${lx} ${ly}) scale(${v.k})`}>
        <Toned
          d="M -14 6 Q -12 -6 0 -7 Q 12 -6 14 6 Z"
          fill={C.lamp}
          shade={C.lampShade}
          light={C.lampGlow}
          size={12}
        />
        <path d={ell(0, 6, 6, 2)} fill={C.lampGlow} />
      </g>
      <rect width={v.W} height={v.H} fill={`url(#${id}v)`} />
      {s.has('grow') && (
        <Label
          x={v.P(SON_X, -188 * sonSize)[0]}
          y={v.P(SON_X, -188 * sonSize)[1]}
          tx={v.P(SON_X, 0)[0]}
          ty={v.H * 0.26}
          text={`AGE ${Math.max(1, Math.round(1 + 26 * grow))}`}
          show={s.thing('grow', 0.4)}
          pu={pu}
        />
      )}
      <Label
        x={v.P(MUM_X - 6.7, -121)[0]}
        y={v.P(MUM_X - 6.7, -121)[1]}
        tx={v.P(MUM_X - 30, 0)[0]}
        ty={v.H * 0.24}
        text="HER SON'S CELLS"
        show={s.word('sons', 0.4)}
        pu={pu}
      />
      <Banner v={v} text="27 YEARS AFTER BIRTH" show={years} y={0.15} />
    </g>
  );
}

// ---- inside his arm ---------------------------------------------------------------------------

const TISSUE = (() => {
  const out: { x: number; y: number; r: number; i: number }[] = [];
  const step = 48;
  let i = 0;
  for (let row = -16; row <= 16; row++) {
    for (let col = -14; col <= 14; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0) + (rnd(i, 851) - 0.5) * 10;
      const y = row * step * 0.86 + (rnd(i, 852) - 0.5) * 10;
      i++;
      if (Math.hypot(x - SAINT.x, y - SAINT.y) < 40) continue;
      out.push({ x, y, r: 19.5 + rnd(i, 853) * 3, i });
    }
  }
  return out;
})();
/** The few tissue cells that are hers: orange among his blue. */
const HERS_IN_HIM = new Set(
  [
    [-150, -170],
    [170, -90],
    [-60, 150],
    [120, 210],
    [-210, 60],
    [240, 40],
    [10, -250],
  ].map(
    ([x, y]) =>
      TISSUE.reduce((best, c) =>
        Math.hypot(c.x - (x as number), c.y - (y as number)) <
        Math.hypot(best.x - (x as number), best.y - (y as number))
          ? c
          : best,
      ).i,
  ),
);

/** A pale guard cell gliding through the tissue on its rounds. */
function cruise(i: number, t: number): Pt {
  const span = 900;
  const x = -450 + ((t * (22 + 6 * i) + i * 330) % span);
  const y = -140 + i * 150 + 18 * Math.sin(t * 0.7 + i);
  return [x, y];
}

function Inside({ v, s }: { v: View; s: S }) {
  const k = v.k;
  const t = s.t;
  const T: Tones = HIM;
  const cells = TISSUE.map((c) => {
    const [px, py] = v.P(c.x + 2 * Math.sin(t * 0.6 + c.i), c.y + 2 * Math.cos(t * 0.5 + c.i));
    const R = c.r * k;
    if (px < -R * 2 || px > v.W + R * 2 || py < -R * 2 || py > v.H + R * 2) return null;
    const hers = HERS_IN_HIM.has(c.i);
    const tones = hers ? HER : T;
    const d = smoothPath(
      Array.from({ length: 9 }, (_, j) => {
        const a = (j / 9) * Math.PI * 2;
        const w = 0.92 + 0.12 * rnd(c.i * 9 + j, 855);
        return [px + Math.cos(a) * R * w, py + Math.sin(a) * R * w * 0.94] as Pt;
      }),
    );
    const dark = 0.45 * clamp(Math.hypot(px / v.W - 0.18, (py / v.H - 0.1) * 0.8) - 0.15);
    return (
      <g key={c.i}>
        {hers && (
          <circle
            cx={px}
            cy={py}
            r={R * 1.5}
            fill={C.herLight}
            opacity={0.25 + 0.08 * Math.sin(t * 2 + c.i)}
          />
        )}
        <Toned
          d={d}
          fill={mix(tones.body, tones.core, dark)}
          shade={mix(tones.shade, tones.core, dark)}
          light={mix(tones.light, tones.body, dark)}
          size={R}
        />
        <circle cx={px + R * 0.12} cy={py + R * 0.1} r={R * 0.3} fill={tones.core} opacity={0.8} />
      </g>
    );
  });
  // The stranger: a grey cell drifting in; four guards close in, and it shrinks away.
  const sinceS = s.since('stranger');
  const hasS = s.has('stranger') && sinceS > -1e8;
  const come = hasS ? smooth(clamp(sinceS / 1.4)) : 0;
  const close = hasS ? smooth(clamp((sinceS - 0.7) / 1.1)) : 0;
  const gone = hasS ? smooth(clamp((sinceS - 1.9) / 1.2)) : 0;
  const stranger =
    hasS && gone < 1 ? (
      <Amoeba
        cx={v.P(CAUGHT.x - 260 * (1 - come), CAUGHT.y + 30 * (1 - come))[0]}
        cy={v.P(CAUGHT.x - 260 * (1 - come), CAUGHT.y + 30 * (1 - come))[1]}
        R={24 * k * (1 - 0.8 * gone)}
        i={41}
        t={t}
        dir={0}
        stretch={1 + 0.15 * (1 - come)}
        tones={STRANGER}
        opacity={1 - gone}
      />
    ) : null;
  const attackers = hasS
    ? [0, 1, 2, 3].map((j) => {
        const a = (j / 4) * Math.PI * 2 + 0.6;
        const far = 240;
        const near = 36 * (1 - 0.3 * gone);
        const r = far + (near - far) * close;
        const [x, y] = v.P(CAUGHT.x + Math.cos(a) * r, CAUGHT.y + Math.sin(a) * r);
        return (
          <Amoeba
            key={j}
            cx={x}
            cy={y}
            R={20 * k}
            i={50 + j}
            t={t}
            dir={a + Math.PI}
            stretch={1 + 0.2 * close}
            tones={GUARD}
            opacity={clamp(close * 3)}
          />
        );
      })
    : null;
  const cruisers = [0, 1, 2].map((j) => {
    const [cx, cy] = cruise(j, t);
    const [x, y] = v.P(cx, cy);
    return <Amoeba key={j} cx={x} cy={y} R={20 * k} i={60 + j} t={t} tones={GUARD} />;
  });
  const [sx, sy] = v.P(SAINT.x, SAINT.y + 3 * Math.sin(t * 1.1));
  return (
    <g>
      <rect width={v.W} height={v.H} fill={C.himCore} />
      <Painted v={v} src="textures/dilemma-bite-tissue-back.png" opacity={0.5} />
      {cells}
      {cruisers}
      <circle cx={sx} cy={sy} r={40 * k} fill={C.herLight} opacity={0.3} />
      <Amoeba cx={sx} cy={sy} R={27 * k} i={3} t={t} tones={HER} who="saint" mood="calm" />
      {stranger}
      {attackers}
      <InsideLight v={v} warm={false} />
    </g>
  );
}

// ---- the hospital room ------------------------------------------------------------------------

function Ward({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const kid = s.thing('kidney', 1.6);
  const pills = s.thing('pills', 0.9);
  // (the floor starts behind the person, at -26 cm)
  const [kx, ky] = v.P(KIDNEY.x, KIDNEY.y);
  const kk = v.k;
  // The guards in the body: they swarm toward the new kidney, and the pills hold them back.
  const guards = Array.from({ length: 12 }, (_, j) => {
    const a = (j / 12) * Math.PI * 2 + 0.3;
    const start: Pt = [PATIENT_X + (rnd(j, 901) - 0.5) * 26, -150 + rnd(j, 902) * 120];
    const stopR = 6.5 + 7.5 * smooth(pills) + 0.6 * Math.sin(t * 3 + j);
    const end: Pt = [KIDNEY.x + Math.cos(a) * stopR, KIDNEY.y + Math.sin(a) * stopR * 0.9];
    const u = smooth(clamp(kid * 1.3 - (j % 4) * 0.08));
    const wob = 1.2 * Math.sin(t * 2 + j);
    const [x, y] = v.P(
      start[0] + (end[0] - start[0]) * u + wob,
      start[1] + (end[1] - start[1]) * u,
    );
    return <circle key={j} cx={x} cy={y} r={1.9 * kk} fill={C.guard} opacity={0.95} />;
  });
  const [tx, ty] = v.P(TABLE_X, -72);
  const pop = pills > 0 ? 1 + 0.18 * Math.sin(Math.PI * clamp(pills)) : 1;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.wardFloorLight} />
          <stop offset="1" stopColor={C.wardFloor} />
        </linearGradient>
        <filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={3 * kk} />
        </filter>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={C.wardTop} />
      <Painted v={v} src="textures/dilemma-mother-ward-back.png" />
      <rect
        x={0}
        y={v.P(0, -26)[1]}
        width={v.W}
        height={Math.max(0, v.H - v.P(0, -26)[1])}
        fill={`url(#${id}f)`}
      />
      {/* the bedside table and the pills */}
      <g transform={`translate(${tx} ${ty}) scale(${kk})`}>
        <Toned
          d="M -18 0 H 18 V 4 H -18 Z"
          fill={C.table}
          shade={C.tableShade}
          light={C.tableLight}
          size={6}
        />
        <rect x={-15} y={4} width={3} height={68} fill={C.tableShade} />
        <rect x={12} y={4} width={3} height={68} fill={C.tableShade} />
        <rect x={-15} y={40} width={30} height={3} fill={C.tableShade} />
        <g transform={`translate(-4 0) scale(${pop})`}>
          {pills > 0 && (
            <circle cx={0} cy={-8} r={13} fill={C.bottleLight} opacity={0.35 * pills} />
          )}
          <Toned
            d="M -5 0 V -13 Q -5 -15 -3 -15 H 3 Q 5 -15 5 -13 V 0 Z"
            fill={C.bottle}
            shade={C.bottleShade}
            light={C.bottleLight}
            size={8}
          />
          <rect x={-3.5} y={-10} width={7} height={5} rx={0.6} fill={C.bottleCap} opacity={0.9} />
          <Toned
            d="M -5.6 -15 V -19 H 5.6 V -15 Z"
            fill={C.bottleCap}
            shade={C.bottleCapShade}
            light={C.light}
            size={4}
          />
        </g>
        {[
          [7, -1],
          [10.5, -1.2],
          [8.5, -2.6],
        ].map(([px, py], i) => (
          <path key={i} d={ell(px as number, py as number, 1.7, 1)} fill={C.pill} />
        ))}
      </g>
      <Figure v={v} x={PATIENT_X} tones={PATIENT} shape={frontShape(false)} t={t} seed={37}>
        {kid > 0 && (
          <circle
            cx={kx}
            cy={ky}
            r={9 * kk}
            fill={C.kidneyLight}
            opacity={0.5 * kid}
            filter={`url(#${id}b)`}
          />
        )}
        <g
          transform={`translate(${kx} ${ky}) scale(${kk * 1.35 * (1 + 0.05 * kid * Math.sin(t * 3))}) rotate(-15)`}
        >
          <Toned
            d="M -3 -6 Q 4 -8 4.5 -1 Q 4.5 5 -1 6.5 Q -4.5 7 -4.5 3.5 Q -4.5 1 -2.2 0 Q -4.5 -1 -4.5 -3 Q -4.5 -5.5 -3 -6 Z"
            fill={C.kidney}
            shade={C.kidneyShade}
            light={C.kidneyLight}
            size={6}
          />
        </g>
        {pills > 0 && (
          <ellipse
            cx={kx}
            cy={ky}
            rx={12 * kk}
            ry={11 * kk}
            fill="none"
            stroke={C.shield}
            strokeWidth={1 * kk}
            opacity={0.8 * pills}
            strokeDasharray={`${2 * kk} ${1.2 * kk}`}
          />
        )}
        {guards}
      </Figure>
      {/* the light from the pills reaching the kidney */}
      {pills > 0 && (
        <path
          d={`M ${tx - 4 * kk} ${ty - 10 * kk} Q ${(tx + kx) / 2} ${ty - 60 * kk} ${kx + 10 * kk} ${ky}`}
          stroke={C.bottleLight}
          strokeWidth={1.4 * kk}
          strokeDasharray={`${0.5 * kk} ${3 * kk}`}
          strokeLinecap="round"
          fill="none"
          opacity={0.8 * pills}
        />
      )}
      <rect width={v.W} height={v.H} fill={`url(#${id}v)`} />
      <Label
        x={kx}
        y={ky}
        tx={kx - 200 * pu}
        ty={v.H * 0.2}
        text="NEW KIDNEY"
        show={s.thing('kidney', 0.4)}
        pu={pu}
      />
    </g>
  );
}

// ---- the mother pregnant ----------------------------------------------------------------------

/** The baby curled up, facing right, head at the top, in centimetres round its middle. */
function Fetus({ t }: { t: number }) {
  const T = (d: string, size: number) => (
    <Toned d={d} fill={C.him} shade={C.himShade} light={C.himLight} size={size} />
  );
  return (
    <g>
      {T(
        smoothPath([
          [-3, -1],
          [3, -0.5],
          [6.5, 3],
          [6.8, 8],
          [3.5, 11.5],
          [-3, 12],
          [-6.5, 8.5],
          [-6.5, 3],
        ]),
        9,
      )}
      {T(ell(1.5, -6.5, 6.4, 6.2), 8)}
      <path d={ell(-0.6, -5.8, 1.2, 1.7)} fill={C.himShade} />
      <path d={ell(7.7, -5.4, 1, 1.1)} fill={C.him} />
      <path
        d="M 3.4 -7.6 Q 4.5 -6.7 5.6 -7.6"
        stroke={C.himCore}
        strokeWidth={0.45}
        strokeLinecap="round"
        fill="none"
      />
      {T(capsule(-3.5, 9, 5.5, 5.5, 4.6), 5)}
      <path d={capsule(5.5, 5.5, 2.5, 11.2, 3.2)} fill={C.him} />
      <path d={ell(2, 12.2, 2.4, 1.3)} fill={C.himLight} />
      <path d={capsule(0.5, 1.5, 3.5, 4.2, 2.4)} fill={C.himShade} />
      <path d={capsule(3.5, 4.2, 6, 0.2, 2)} fill={C.him} />
      <path d={ell(6.3, -0.6, 1.4, 1.2)} fill={C.himLight} />
      {Array.from({ length: 18 }, (_, j) => (
        <circle
          key={j}
          cx={-5 + rnd(j, 911) * 11}
          cy={-11 + rnd(j, 912) * 22}
          r={0.5}
          fill={C.himLight}
          opacity={
            (0.35 + 0.3 * Math.sin(t * 2 + j)) *
            (Math.hypot(-5 + rnd(j, 911) * 11 - 1, -11 + rnd(j, 912) * 22 - 1) < 9 ? 1 : 0)
          }
        />
      ))}
    </g>
  );
}

/** The baby curled in the womb, the cord, the placenta: drawn inside the belly's round window. */
function WombInside({ v, s }: { v: View; s: S }) {
  const id = uid();
  const k = v.k;
  const t = s.t;
  const [wx, wy] = v.P(WOMB.x, WOMB.y);
  const R = WOMB.r * k;
  const food = s.has('food') ? s.since('food') : -1;
  const place = s.thing('placenta', 0.8);
  const P = (x: number, y: number) => v.P(x, y);
  const bob = 0.4 * Math.sin(t * 0.9);
  const cord: Pt[] = [
    [BABY.x + 2.9, BABY.y + 5.7 + bob],
    [19, -90],
    [19, -108],
    [PLACENTA.x + 2, PLACENTA.y + 1.5],
  ];
  const cordD = (() => {
    const p = cord.map(([x, y]) => P(x, y));
    const [a, b, c, d] = p as [Pt, Pt, Pt, Pt];
    return `M ${a[0]} ${a[1]} C ${b[0]} ${b[1]} ${c[0]} ${c[1]} ${d[0]} ${d[1]}`;
  })();
  const bez = (u: number): Pt => {
    const [a, b, c, d] = cord as [Pt, Pt, Pt, Pt];
    const m = 1 - u;
    return [
      m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0],
      m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1],
    ];
  };
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={wx} cy={wy} r={R} />
        </clipPath>
        <radialGradient id={`${id}f`} cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor={C.fluidLight} />
          <stop offset="0.6" stopColor={C.fluid} />
          <stop offset="1" stopColor={C.womb} />
        </radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={0.8 * k} />
        </filter>
      </defs>
      <circle cx={wx} cy={wy} r={R * 1.04} fill={C.wombShade} />
      <g clipPath={`url(#${id}c)`}>
        <circle cx={wx} cy={wy} r={R} fill={`url(#${id}f)`} />
        {/* the womb's wall, soft and thick at the rim */}
        <circle
          cx={wx}
          cy={wy}
          r={R * 0.98}
          fill="none"
          stroke={C.womb}
          strokeWidth={2.2 * k}
          opacity={0.9}
        />
        {/* the placenta: a soft disc on the wall, veins in it */}
        <g
          transform={`translate(${P(PLACENTA.x, PLACENTA.y)[0]} ${P(PLACENTA.x, PLACENTA.y)[1]}) scale(${k})`}
        >
          {place > 0 && (
            <circle
              cx={0}
              cy={0}
              r={9}
              fill={C.placentaLight}
              opacity={0.5 * place}
              filter={`url(#${id}b)`}
            />
          )}
          <Toned
            d={ell(0, -0.5, 8, 3.4)}
            fill={C.placenta}
            shade={C.placentaShade}
            light={C.placentaLight}
            size={6}
          />
          {[-4, -1.5, 1.5, 4].map((x, i) => (
            <path
              key={i}
              d={`M 0 1.5 Q ${x * 0.6} 0 ${x} -1.6`}
              stroke={C.placentaShade}
              strokeWidth={0.45}
              fill="none"
            />
          ))}
        </g>
        {/* the cord, twisting */}
        <path
          d={cordD}
          stroke={C.umbilicalShade}
          strokeWidth={1.9 * k}
          fill="none"
          strokeLinecap="round"
        />
        <path
          d={cordD}
          stroke={C.umbilical}
          strokeWidth={1.2 * k}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${0.9 * k} ${0.7 * k}`}
        />
        {food > 0 &&
          Array.from({ length: 6 }, (_, j) => {
            const u = 1 - ((((food * 0.55 + j / 6) % 1) + 1) % 1);
            const [x, y] = bez(u);
            const [px, py] = P(x, y);
            return (
              <circle
                key={j}
                cx={px}
                cy={py}
                r={0.7 * k}
                fill={C.lampGlow}
                opacity={clamp(food * 2)}
              />
            );
          })}
        {/* the baby, curled, a body of his own blue cells */}
        <g
          transform={`translate(${P(BABY.x, BABY.y + bob)[0]} ${P(BABY.x, BABY.y + bob)[1]}) scale(${k * 0.95})`}
        >
          <Fetus t={t} />
        </g>
      </g>
      <circle
        cx={wx}
        cy={wy}
        r={R * 1.04}
        fill="none"
        stroke={C.herLight}
        strokeWidth={0.7 * k}
        opacity={0.9}
      />
    </g>
  );
}

function Womb({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const t = s.t;
  const [pcx, pcy] = v.P(PLACENTA.x, PLACENTA.y);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.5" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.6} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={C.wallTop} />
      <Painted v={v} src="textures/dilemma-mother-kitchen-back.png" opacity={0.75} />
      <rect width={v.W} height={v.H} fill={C.wallTop} opacity={0.35} />
      <Figure v={v} x={0} tones={HER} shape={sideShape(1)} t={t} seed={11} />
      <WombInside v={v} s={s} />
      <rect width={v.W} height={v.H} fill={`url(#${id}v)`} />
      <Label
        x={pcx}
        y={pcy}
        tx={pcx + 160 * pu}
        ty={v.H * 0.2}
        text="PLACENTA"
        show={s.thing('placenta', 0.4)}
        pu={pu}
      />
    </g>
  );
}

// ---- the placenta's wall ----------------------------------------------------------------------

const MUM_FLOW = Array.from({ length: 30 }, (_, i) => ({
  x: -420 + rnd(i, 921) * 840,
  y: -230 + rnd(i, 922) * 195,
  r: 11 + rnd(i, 923) * 4,
  i,
}));
const BABY_FLOW = Array.from({ length: 30 }, (_, i) => ({
  x: -420 + rnd(i, 931) * 840,
  y: 35 + rnd(i, 932) * 280,
  r: 11 + rnd(i, 933) * 4,
  i,
}));
/** The cells that slip through: hers down, his up; which gap; which are caught. */
const CROSSERS = [
  { hers: true, gap: 0, dies: true },
  { hers: true, gap: 1, dies: true },
  { hers: true, gap: 2, dies: false },
  { hers: true, gap: 3, dies: true },
  { hers: false, gap: 0, dies: true },
  { hers: false, gap: 1, dies: false },
  { hers: false, gap: 2, dies: true },
  { hers: false, gap: 3, dies: true },
];

function crosserAt(j: number, u: number): { x: number; y: number; squeeze: number } {
  const c = CROSSERS[j] as (typeof CROSSERS)[number];
  const gx = GAPS[c.gap] as number;
  const dir = c.hers ? 1 : -1;
  const sx = gx - 34 * dir;
  const sy = -70 * dir;
  const ex = gx + (c.hers ? 18 : -22);
  const ey = 66 * dir;
  if (u < 0.5) {
    const e = smooth(u / 0.5);
    return { x: sx + (gx - sx) * e, y: sy + (0 - sy) * e, squeeze: e };
  }
  const e = smooth((u - 0.5) / 0.5);
  return { x: gx + (ex - gx) * e, y: ey * e, squeeze: 1 - e };
}

function Wall({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const k = v.k;
  const t = s.t;
  const [, wy] = v.P(0, 0);
  const leak = s.thing('leak', 0.8);
  const crossT = s.has('cross') ? s.since('cross') : -1;
  const killT = s.has('kill') ? s.since('kill') : -1;
  const stay = s.thing('stay', 1.2);
  const flow = (list: typeof MUM_FLOW, tones: Tones, dir: number) =>
    list.map((c) => {
      const span = 840;
      const x = -420 + ((((c.x + 420 + dir * t * 9) % span) + span) % span);
      const [px, py] = v.P(x, c.y + 3 * Math.sin(t * 0.8 + c.i));
      const R = c.r * k;
      if (px < -R * 2 || px > v.W + R * 2 || py < -R * 2 || py > v.H + R * 2) return null;
      return (
        <g key={c.i} opacity={0.85}>
          <Toned
            d={ell(px, py, R, R * 0.92)}
            fill={tones.body}
            shade={tones.shade}
            light={tones.light}
            size={R}
          />
          <circle
            cx={px + R * 0.12}
            cy={py + R * 0.1}
            r={R * 0.3}
            fill={tones.core}
            opacity={0.7}
          />
        </g>
      );
    });
  // The wall: a row of soft cells along y = 0, broken at the gaps.
  const wall: ReactNode[] = [];
  for (let x = -460; x <= 460; x += 21) {
    if (GAPS.some((g) => Math.abs(g - x) < 16)) continue;
    const yy = 2.5 * Math.sin(x * 0.05 + t * 0.6);
    const [px, py] = v.P(x, yy);
    const R = 13 * k;
    if (px < -R * 2 || px > v.W + R * 2) continue;
    wall.push(
      <g key={x}>
        <Toned
          d={ell(px, py, R * 0.95, R * 0.72)}
          fill={C.membrane}
          shade={C.membraneShade}
          light={C.membraneLight}
          size={R}
        />
        <circle
          cx={px + R * 0.1}
          cy={py + R * 0.05}
          r={R * 0.24}
          fill={C.membraneCore}
          opacity={0.7}
        />
      </g>,
    );
  }
  const gapGlow = GAPS.map((g, j) => {
    const [px, py] = v.P(g, 0);
    return (
      <ellipse
        key={j}
        cx={px}
        cy={py}
        rx={16 * k}
        ry={11 * k}
        fill={C.warmLight}
        opacity={0.55 * leak * (0.75 + 0.25 * Math.sin(t * 3 + j))}
        filter={`url(#${id}b)`}
      />
    );
  });
  const crossers =
    crossT > 0
      ? CROSSERS.map((c, j) => {
          const u = clamp((crossT - (j % 4) * 0.22 - (c.hers ? 0 : 0.11)) / 2.2);
          const p = crosserAt(j, u);
          const dieU = c.dies && killT > 0 ? smooth(clamp((killT - 0.8) / 1.0)) : 0;
          const [px, py] = v.P(p.x, p.y);
          const tones = c.hers ? HER : HIM;
          const glowU = !c.dies ? stay : 0;
          return (
            <g key={j}>
              {glowU > 0 && (
                <circle
                  cx={px}
                  cy={py}
                  r={30 * k}
                  fill={tones.light}
                  opacity={0.4 * glowU}
                  filter={`url(#${id}b)`}
                />
              )}
              <Amoeba
                cx={px}
                cy={py}
                R={15 * k * (1 - 0.85 * dieU)}
                i={70 + j}
                t={t}
                dir={Math.PI / 2}
                stretch={1 + 0.7 * p.squeeze}
                tones={tones}
                who={c.hers && !c.dies ? 'saint' : undefined}
                mood="calm"
                opacity={1 - dieU}
              />
            </g>
          );
        })
      : null;
  // The guards: two for each cell that is caught, closing in from the sides.
  const guards =
    killT > 0
      ? CROSSERS.flatMap((c, j) => {
          if (!c.dies) return [];
          const p = crosserAt(j, 1);
          const close = smooth(clamp(killT / 1.0));
          const done = smooth(clamp((killT - 1.8) / 0.8));
          return [-1, 1].map((side) => {
            const r = 30 + 170 * (1 - close) + 14 * done;
            const [x, y] = v.P(p.x + side * r, p.y + 8 * side * (1 - close));
            return (
              <Amoeba
                key={`${j}${side}`}
                cx={x}
                cy={y}
                R={14 * k}
                i={80 + j * 2 + (side > 0 ? 1 : 0)}
                t={t}
                dir={side > 0 ? Math.PI : 0}
                stretch={1.1}
                tones={GUARD}
              />
            );
          });
        })
      : null;
  const bands = s.has('leak') && !s.has('cross') ? clamp(s.local / (s.fps * 0.6)) : 0;
  // Her guards come up to the son's cell that crossed into her, and leave it alone.
  const spareT = s.has('spare') ? s.since('spare') : -1;
  const spareGuards =
    spareT > 0
      ? [0, 1, 2].map((j) => {
          const c = crosserAt(5, 1);
          const a = -Math.PI / 2 + (j - 1) * 0.9;
          const come = smooth(clamp(spareT / 1.2));
          const back = smooth(clamp((spareT - 1.6) / 1.2));
          const r = 34 + 200 * (1 - come) + 26 * back;
          const [x, y] = v.P(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
          return (
            <Amoeba
              key={j}
              cx={x}
              cy={y}
              R={15 * k}
              i={90 + j}
              t={t}
              dir={a + (back > 0.5 ? 0 : Math.PI)}
              stretch={1.08}
              tones={GUARD}
            />
          );
        })
      : null;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.motherSideLow} />
          <stop offset="1" stopColor={C.motherSide} />
        </linearGradient>
        <linearGradient id={`${id}y`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.babySide} />
          <stop offset="1" stopColor={C.babySideLow} />
        </linearGradient>
        <filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={6 * k} />
        </filter>
      </defs>
      <rect x={0} y={0} width={v.W} height={Math.max(0, wy)} fill={`url(#${id}m)`} />
      <rect x={0} y={wy} width={v.W} height={Math.max(0, v.H - wy)} fill={`url(#${id}y)`} />
      <Painted v={v} src="textures/dilemma-mother-blood-back.png" opacity={0.3} />
      {flow(MUM_FLOW, HER, 1)}
      {flow(BABY_FLOW, HIM, -1)}
      {gapGlow}
      {wall}
      {crossers}
      {guards}
      {spareGuards}
      <InsideLight v={v} warm />
      <Label
        x={v.W * 0.5}
        y={v.H * 0.13}
        tx={v.W * 0.5}
        ty={v.H * 0.13}
        text="HER BLOOD"
        show={bands}
        pu={pu}
      />
      <Label
        x={v.W * 0.5}
        y={v.H * 0.86}
        tx={v.W * 0.5}
        ty={v.H * 0.86}
        text="YOUR BLOOD"
        show={bands}
        pu={pu}
      />
    </g>
  );
}

// ---- the guards' post, inside the baby ---------------------------------------------------------

/** The guard holding the list, and the list beside it (micrometres; the list's middle and size). */
const POST = { x: 52, y: 6 };
const LIST = { x: 110, y: -30, w: 76, h: 108 };
const NODE_FLOW = Array.from({ length: 36 }, (_, i) => ({
  x: -420 + rnd(i, 941) * 840,
  y: -280 + rnd(i, 942) * 600,
  r: 10 + rnd(i, 943) * 4,
  i,
}));
const FIBRES = Array.from({ length: 22 }, (_, i) => ({
  x: -420 + rnd(i, 951) * 840,
  y: -320 + rnd(i, 952) * 640,
  a: rnd(i, 953) * Math.PI,
  L: 120 + rnd(i, 954) * 200,
  i,
}));

/** The guards' list of what's yours: rows of cells already written, one being written, room left. */
function ListBoard({ v, s }: { v: View; s: S }) {
  const k = v.k;
  const writing = s.has('writing') ? smooth(clamp((s.since('writing') - 0.3) / 2.2)) : 0;
  const her = s.has('write-her') ? smooth(clamp((s.since('write-her') - 0.2) / 1.8)) : 0;
  const kept = s.thing('kept', 0.8);
  const [cx, cy] = v.P(LIST.x, LIST.y);
  const L = -LIST.w / 2;
  const top = -LIST.h / 2;
  const rowY = (r: number) => top + 24 + r * 10.5;
  const x0 = L + 19;
  const x1 = -L - 14;
  const rows = Array.from({ length: 8 }, (_, r) => {
    const y = rowY(r);
    const p = r < 4 ? 1 : r === 4 ? writing : r === 5 ? her : 0;
    const tones = r === 5 ? HER : HIM;
    return (
      <g key={r}>
        <line
          x1={x0}
          y1={y}
          x2={x1}
          y2={y}
          stroke={C.inkFaint}
          strokeWidth={0.6}
          strokeDasharray="2 1.6"
        />
        {p > 0 && (
          <g>
            {r === 5 && (
              <circle
                cx={L + 10}
                cy={y}
                r={6.5 + 3 * kept * (0.6 + 0.4 * Math.sin(s.t * 3))}
                fill={C.herLight}
                opacity={0.5 * p + 0.3 * kept}
              />
            )}
            {r === 5 && kept > 0 && (
              <rect
                x={L + 4}
                y={y - 5}
                width={LIST.w - 8}
                height={10}
                rx={5}
                fill={C.herLight}
                opacity={0.28 * kept}
              />
            )}
            <circle cx={L + 10} cy={y} r={3.4 * Math.min(1, p * 3)} fill={tones.body} />
            <circle cx={L + 9.2} cy={y - 0.9} r={1.2 * Math.min(1, p * 3)} fill={tones.light} />
            <line
              x1={x0}
              y1={y}
              x2={x0 + (x1 - x0) * p}
              y2={y}
              stroke={C.ink}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
            {p >= 1 && (
              <path
                d={`M ${x1 + 3} ${y} l 2 2.2 l 4 -4.6`}
                stroke={C.tick}
                strokeWidth={1.4}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </g>
        )}
      </g>
    );
  });
  // The pen, at the end of the line being written; resting at the bottom when nothing is.
  const inRow = her > 0 && her < 1 ? 5 : writing > 0 && writing < 1 ? 4 : -1;
  const pp = inRow === 5 ? her : writing;
  const penX = inRow < 0 ? -L - 8 : x0 + (x1 - x0) * pp;
  const penY = inRow < 0 ? -top - 10 : rowY(inRow) + 0.4 * Math.sin(s.t * 30);
  const card = `M ${L + 5} ${top} H ${-L - 5} Q ${-L} ${top} ${-L} ${top + 5} V ${-top - 5} Q ${-L} ${-top} ${-L - 5} ${-top} H ${L + 5} Q ${L} ${-top} ${L} ${-top - 5} V ${top + 5} Q ${L} ${top} ${L + 5} ${top} Z`;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${k}) rotate(-5)`}>
      <rect
        x={L + 2}
        y={top + 3}
        width={LIST.w}
        height={LIST.h}
        rx={5}
        fill={C.face}
        opacity={0.3}
      />
      <Toned d={card} fill={C.paper} shade={C.paperShade} light={C.light} size={40} />
      <text
        x={0}
        y={top + 13}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={8}
        letterSpacing={0.6}
        fill={C.ink}
      >
        WHAT&apos;S YOURS
      </text>
      {rows}
      <g transform={`translate(${penX} ${penY}) rotate(35)`}>
        <path d={capsule(0, -16, 0, -2, 2.6)} fill={C.pen} />
        <path d="M -1.1 -2.4 L 0 1 L 1.1 -2.4 Z" fill={C.penTip} />
      </g>
    </g>
  );
}

function Node({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = pxu(v);
  const k = v.k;
  const t = s.t;
  const flow = NODE_FLOW.map((c) => {
    const span = 840;
    const x = -420 + ((((c.x + 420 + t * 12) % span) + span) % span);
    const [px, py] = v.P(x, c.y + 4 * Math.sin(t * 0.7 + c.i));
    const R = c.r * k;
    if (px < -R * 2 || px > v.W + R * 2 || py < -R * 2 || py > v.H + R * 2) return null;
    return (
      <g key={c.i} opacity={0.75}>
        <Toned
          d={ell(px, py, R, R * 0.92)}
          fill={C.him}
          shade={C.himShade}
          light={C.himLight}
          size={R}
        />
        <circle cx={px + R * 0.12} cy={py + R * 0.1} r={R * 0.3} fill={C.himCore} opacity={0.7} />
      </g>
    );
  });
  const fibres = FIBRES.map((f) => {
    const [ax, ay] = v.P(f.x, f.y);
    const [bx, by] = v.P(f.x + Math.cos(f.a) * f.L, f.y + Math.sin(f.a) * f.L);
    const [qx, qy] = v.P(
      f.x + Math.cos(f.a) * f.L * 0.5 + 30 * Math.sin(f.i),
      f.y + Math.sin(f.a) * f.L * 0.5 + 30 * Math.cos(f.i),
    );
    return (
      <path
        key={f.i}
        d={`M ${ax} ${ay} Q ${qx} ${qy} ${bx} ${by}`}
        stroke={C.fibre}
        strokeWidth={2.2 * k}
        fill="none"
        opacity={0.35}
        strokeLinecap="round"
      />
    );
  });
  // A cell of his, checked against the list and passed with a tick.
  const chk = s.has('check') ? s.since('check') : -1;
  const chkX =
    chk < 0 || chk > 1e8
      ? -1e4
      : chk < 0.6
        ? -200 + 200 * smooth(chk / 0.6)
        : chk < 2.2
          ? 0
          : 300 * smooth((chk - 2.2) / 1.4);
  const [ckx, cky] = v.P(chkX, 34);
  const tick = chk > 0.6 ? clamp((chk - 0.6) / 0.25) * (1 - clamp((chk - 2.6) / 0.5)) : 0;
  // Her cell, the Saint: arriving at the guards, written onto the list, passing on in.
  const inT = s.has('saint-in') ? s.since('saint-in') : -1;
  const herT = s.has('write-her') ? s.since('write-her') : -1;
  const sx =
    inT < 0 && herT < 0
      ? -1e4
      : herT > 2.2
        ? 14 + 240 * smooth((herT - 2.2) / 2)
        : inT > 0 && inT < 1e8
          ? -260 + 274 * smooth(inT / 1.5)
          : 14;
  const [spx, spy] = v.P(sx, 52 + 3 * Math.sin(t * 1.3));
  const guardBob = (j: number) => 3 * Math.sin(t * 1.1 + j);
  const [gx, gy] = v.P(POST.x, POST.y + guardBob(0));
  const welcome = herT > 1.8 ? clamp((herT - 1.8) / 0.5) : 0;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.nodeTop} />
          <stop offset="1" stopColor={C.nodeLow} />
        </linearGradient>
        <filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={6 * k} />
        </filter>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}n)`} />
      <Painted v={v} src="textures/dilemma-mother-blood-back.png" opacity={0.25} />
      {fibres}
      {flow}
      {[
        [10, -86],
        [26, 110],
      ].map(([x, y], j) => {
        const [px, py] = v.P(x as number, (y as number) + guardBob(j + 1));
        return <Amoeba key={j} cx={px} cy={py} R={22 * k} i={100 + j} t={t} tones={GUARD} />;
      })}
      <Amoeba cx={gx} cy={gy} R={27 * k} i={104} t={t} tones={GUARD} dir={0} stretch={1.05} />
      <ListBoard v={v} s={s} />
      {chk > 0 && chk < 3.5 && (
        <g>
          <Amoeba cx={ckx} cy={cky} R={17 * k} i={110} t={t} tones={HIM} dir={0} />
          {tick > 0 && (
            <path
              d={`M ${ckx - 8 * k} ${cky - 28 * k} l ${5 * k} ${5 * k} l ${10 * k} ${-11 * k}`}
              stroke={C.tick}
              strokeWidth={3.5 * k}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={tick}
            />
          )}
        </g>
      )}
      {sx > -1e3 && (
        <g>
          <circle
            cx={spx}
            cy={spy}
            r={36 * k}
            fill={C.herLight}
            opacity={0.25 + 0.3 * welcome}
            filter={`url(#${id}b)`}
          />
          <Amoeba cx={spx} cy={spy} R={22 * k} i={3} t={t} tones={HER} who="saint" mood="calm" />
        </g>
      )}
      <InsideLight v={v} warm={false} />
      <Label
        x={gx}
        y={gy - 24 * k}
        tx={gx - 120 * pu}
        ty={v.H * 0.15}
        text="IMMUNE CELLS"
        show={s.thing('guards', 0.4)}
        pu={pu}
      />
    </g>
  );
}

// ---- the journey ------------------------------------------------------------------------------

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
    case 'kitchen':
      return <Kitchen v={v} s={s} />;
    case 'inside':
      return <Inside v={v} s={s} />;
    case 'ward':
      return <Ward v={v} s={s} />;
    case 'womb':
      return <Womb v={v} s={s} />;
    case 'wall':
      return <Wall v={v} s={s} />;
    case 'node':
      return <Node v={v} s={s} />;
    case 'study':
      return <Study v={v} s={s} />;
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

export function MotherPicture({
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
  } else if (a.place === b.place) {
    picture = (
      <PlaceAt place={b.place} cam={zoomPath(a.cam, b.cam).at(smooth(u))} W={W} Ht={Ht} s={s} />
    );
  } else {
    // Into another place through a round door, opening round the spot the old picture closes in
    // on: his arm, the Saint's cell, the placenta, or the middle.
    const into = smooth(clamp(u / 0.55));
    const open = smooth(clamp((u - 0.35) / 0.65) ** 0.8);
    const va = viewOf(a.cam, W, Ht);
    const spot: [number, number] =
      a.place === 'kitchen'
        ? prev.stop === 'head'
          ? va.P(HEAD.x, HEAD.y)
          : va.P(ARM.x, ARM.y)
        : a.place === 'inside'
          ? va.P(SAINT.x, SAINT.y)
          : a.place === 'womb'
            ? va.P(PLACENTA.x, PLACENTA.y)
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

/** Colours and pieces for anything that needs them outside this file (the thumbnail). */
export const MOTHER = C;
export type MotherS = S;
export {
  BrainWindow as MotherBrainWindow,
  Inside as MotherInside,
  ListBoard as MotherListBoard,
  Node as MotherNode,
  LIST as MOTHER_LIST,
  POST as MOTHER_POST,
  Kitchen as MotherKitchen,
  Womb as MotherWomb,
  GUEST_SPOTS as MOTHER_GUEST_SPOTS,
  SAINT as MOTHER_SAINT,
  GUARD as MOTHER_GUARD,
  Cap as MotherCap,
  Climber as MotherClimber,
  Figure as MotherFigure,
  KitchenBack as MotherKitchenBack,
  WombInside as MotherWombInside,
  frontShape as motherFrontShape,
  sideShape as motherSideShape,
  HER as MOTHER_HER,
  HIM as MOTHER_HIM,
  MUM_X as MOTHER_MUM_X,
  SON_X as MOTHER_SON_X,
  MUM_SIZE as MOTHER_MUM_SIZE,
  SON_SIZE as MOTHER_SON_SIZE,
  HEAD as MOTHER_HEAD,
  WOMB as MOTHER_WOMB,
  PLACENTA as MOTHER_PLACENTA,
  BABY as MOTHER_BABY,
};
