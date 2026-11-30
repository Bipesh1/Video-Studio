import type { Graphic, JOURNEY_STOPS, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverMist, CoverSoft } from './BiteCover';
import { BiteToned as Toned } from './BiteWorld';
import { clamp, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';
import { RZ, RZCells, RZDeep, RZMotes, RZ_WRAP } from './RuleZeroKit';
import { Newborn } from './EmotionDemo';
import { PEOPLE, POSES, RZPerson } from './RZPerson';

/**
 * The world of "Did a Plague Rewrite Your Immune System?" (Rule Zero, 2026-11-22), in the
 * channel's Deep sea glow, every place drawn in the frame's own pixels (1080 by 1920) with depth:
 * something soft near the camera, the subject sharp, the far plane misty.
 *
 * Part 1 (rebuilt 2026-11-22, Biku: "it should be more thrilling and there's no drawing of a
 * scary Black plague ... why is the teeth being shown at first?"):
 * - `city`: a city at night under the moon; the Black Death as a black tide pouring over it from
 *   the far end, putting out the windows, coming at us; a few windows stay lit, and from one a
 *   thread of light runs to us with a blank price tag.
 * - `germ`: inside a flea's blood, a swarm of plague germs, one close with the Cheat's sly grin.
 * - `lab`: a scientist today in a dark lab, lit by a screen where the DNA turns.
 * - `street`: London in 1349 at dusk, timber houses, a bell tower in the fog, an empty cart, a rat
 *   in the gutter with its fleas; the dark creeping down the street; one lit doorway, where a
 *   mother stands with her child, the dark held back by her light, a thread from her to us.
 * - `graves`: old graves from above in the moonlight, London's and Denmark's, counted; they sort
 *   into before, during and after the plague; then each shows which version of the gene it
 *   carried, the better one more common after.
 * - `crowd`: a long line of people on a road at dusk across three continents; a shadow passes and
 *   half of them fade, the rest glow.
 * - `recipe`: a cell lifting a glowing page of its recipe; two pages, one word different; the
 *   page folds into a drop that falls into the skin, where a window opens on the cells.
 */

type Journey = Extract<Graphic, { kind: 'journey' }>;
type PlagueStop = (typeof JOURNEY_STOPS)['plague'][number];
type Place =
  | 'city'
  | 'germ'
  | 'lab'
  | 'street'
  | 'graves'
  | 'crowd'
  | 'recipe'
  | 'pyou'
  | 'pspared'
  | 'pbook'
  | 'pchain'
  | 'pgene'
  | 'ptwo'
  | 'pfamily'
  | 'pnest'
  | 'pline'
  | 'pgut'
  | 'pbody'
  | 'pread'
  | 'pgrave'
  | 'pthree'
  | 'phalf';
type S = {
  t: number;
  local: number;
  fps: number;
  thing: (name: JourneyThing, seconds?: number) => number;
  since: (name: JourneyThing) => number;
  has: (name: JourneyThing) => boolean;
};
type Pt = [number, number];
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const pxu = (v: View) => Math.min(v.W, v.H) / 1080;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const worldOf = (v: View) =>
  `translate(${v.fx - v.cam.x * v.k} ${v.fy - v.cam.y * v.k}) scale(${v.k})`;
/** Seconds since a thing came, or, when kept from an earlier shot, since this shot began plus
 * `carry`, so a movement goes on across the cut. */
const runOf = (s: S, name: JourneyThing, carry = 0) =>
  s.since(name) > 1e8 ? s.local / s.fps + carry : s.since(name);

const PW = 1080;
const PH = 1920;
/** A stop that shows a place drawn in frame pixels: its middle at (x, y), w wide. */
const framed = (place: Place, x: number, y: number, w: number) => ({
  place,
  cam: { x, y: y + (PH * 0.42 - PH / 2) * (w / PW), w },
});

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const f = (place: Place, x: number, y: number, w: number) => {
    const c = framed(place, x, y, w);
    return { place, cam: { ...c.cam, w: c.cam.w * (tall ? 1 : 1.9) } };
  };
  switch (stop as PlagueStop) {
    case 'tooth':
      return f('lab', 540, 920, 1080);
    case 'tooth-close':
      return f('lab', 540, 900, 760);
    case 'root':
      return f('lab', 540, 1040, 460);
    case 'p-read':
      return f('pread', 540, 960, 1080);
    case 'p-grave':
      return f('pgrave', 540, 960, 1080);
    case 'p-three':
      return f('pthree', 540, 960, 1080);
    case 'p-half':
      return f('phalf', 540, 960, 1080);
    case 'p-two':
      return f('ptwo', 540, 900, 1080);
    case 'p-family':
      return f('pfamily', 540, 700, 780);
    case 'p-odds':
      return f('pfamily', 540, 1180, 1080);
    case 'p-nest':
      return f('pnest', 540, 1100, 1080);
    case 'p-nest-close':
      return f('pnest', 480, 1010, 720);
    case 'p-line':
      return f('pline', 540, 960, 1080);
    case 'p-line-you':
      return f('pline', 700, 1000, 640);
    case 'p-gut':
      return f('pgut', 540, 900, 1080);
    case 'p-gut-close':
      return f('pgut', 690, 900, 660);
    case 'p-gene':
      return f('pgene', 540, 960, 1080);
    case 'p-body':
      return f('pbody', 540, 960, 1080);
    case 'p-body-close':
      return f('pbody', 560, 980, 620);
    case 'p-you':
      return f('pyou', 540, 960, 1080);
    case 'p-cell':
      return f('pyou', 540, 1180, 400);
    case 'p-spared':
      return f('pspared', 540, 960, 1080);
    case 'p-book':
      return f('pbook', 540, 900, 1080);
    case 'p-mother':
      return f('pchain', 430, 1100, 820);
    case 'p-you-end':
      return f('pchain', 1700, 1100, 820);
    case 'city':
      return f('city', 540, 960, 1080);
    case 'city-close':
      return f('city', 600, 1180, 760);
    case 'germ':
      return f('germ', 540, 960, 1080);
    case 'lab':
      return f('lab', 600, 960, 1080);
    case 'rat':
      return f('street', 540, 1600, 520);
    case 'street':
      return f('street', 540, 960, 1080);
    case 'tower':
      return f('street', 525, 860, 700);
    case 'door':
      return f('street', 840, 1250, 640);
    case 'street-line':
      return f('street', 600, 1500, 1080);
    case 'door-close':
      return f('street', 900, 1290, 440);
    case 'graves':
      return f('graves', 540, 960, 1080);
    case 'after':
      return f('graves', 540, 1100, 760);
    case 'crowd':
      return f('crowd', 540, 960, 1080);
    case 'crowd-close':
      return f('crowd', 600, 1060, 680);
    case 'recipe':
      return f('recipe', 540, 900, 1080);
    case 'pages':
      return f('recipe', 540, 820, 860);
    case 'recipe-down':
      return f('recipe', 540, 1500, 1000);
    default:
      return f('city', 540, 960, 1080);
  }
}

function flightFrames(from: JourneyStop, to: JourneyStop, fps: number, tall: boolean): number {
  if (from === to) return 0;
  const a = stopOf(from, tall);
  const b = stopOf(to, tall);
  // Slow enough to follow (Biku, 2026-11-23: "too fast one frame to another").
  if (a.place !== b.place) return Math.round(fps * 2.0);
  return Math.round(fps * clamp(1.1 + 0.2 * zoomPath(a.cam, b.cam).S, 1.4, 3.2));
}

/** Words in the world, sized with it. */
function Words({
  v,
  x,
  y,
  size,
  text,
  colour = '#FFFFFF',
  o = 1,
}: {
  v: View;
  x: number;
  y: number;
  size: number;
  text: string;
  colour?: string;
  o?: number;
}) {
  if (o <= 0) return null;
  const [px, py] = v.P(x, y);
  const fs = size * pxu(v) * v.k;
  return (
    <text
      x={px}
      y={py}
      textAnchor="middle"
      fontFamily={font}
      fontWeight={800}
      fontSize={fs}
      fill={colour}
      stroke={RZ.ink}
      strokeWidth={fs * 0.13}
      paintOrder="stroke"
      strokeLinejoin="round"
      opacity={o}
    >
      {text}
    </text>
  );
}

// ---- the black tide of the plague ------------------------------------------------------------------

const TIDE_PUFFS = Array.from({ length: 40 }, (_, i) => ({
  along: rnd(i, 7001),
  across: rnd(i, 7002) ** 1.6,
  r: 90 + 120 * rnd(i, 7003),
  ph: rnd(i, 7004) * 6.28,
}));

/**
 * The Black Death drawn as what it was to the people in its way: a rolling wall of dark smoke
 * with a sick grey-green edge. `dir` 'down': it covers everything above the line y = `edge`;
 * 'left': everything to the right of x = `edge`. Its front boils and reaches ahead.
 */
function Tide({
  edge,
  dir,
  t,
  from = -400,
  to = PW + 400,
}: {
  edge: number;
  dir: 'down' | 'left';
  t: number;
  from?: number;
  to?: number;
}) {
  const at = (along: number, across: number): Pt =>
    dir === 'down'
      ? [lerp(from, to, along), edge - across]
      : [edge + across, lerp(from, to, along)];
  const span = to - from;
  const body =
    dir === 'down'
      ? `M ${from - 200} ${edge - 3000} L ${to + 200} ${edge - 3000} L ${to + 200} ${edge - 90} L ${from - 200} ${edge - 90} Z`
      : `M ${edge + 90} ${from - 200} L ${edge + 3000} ${from - 200} L ${edge + 3000} ${to + 200} L ${edge + 90} ${to + 200} Z`;
  return (
    <g>
      <path d={body} fill={RZ.ink} opacity={0.94} />
      {/* the sick light along its edge */}
      <CoverSoft amount={40}>
        {Array.from({ length: 9 }, (_, i) => {
          const [x, y] = at(
            (i + 0.5) / 9 + 0.02 * Math.sin(t + i),
            -10 + 30 * Math.sin(t * 1.3 + i),
          );
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={span / 11}
              fill={mix(RZ.strangerShade, RZ.greenShade, 0.35)}
              opacity={0.6}
            />
          );
        })}
      </CoverSoft>
      {/* the front's rolling edge, catching the light */}
      <CoverSoft amount={8}>
        {TIDE_PUFFS.filter((_, i) => i % 2 === 0).map((p, i) => {
          const reach = 60 * Math.sin(t * 0.9 + p.ph) - 40;
          const [x, y] = at(
            p.along + 0.015 * Math.sin(t * 0.7 + p.ph),
            p.across * 120 + reach - 14,
          );
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={p.r * 0.9}
              fill={mix(RZ.strangerShade, RZ.strangerLight, 0.25)}
              opacity={0.7}
            />
          );
        })}
      </CoverSoft>
      <CoverSoft amount={22}>
        {TIDE_PUFFS.map((p, i) => {
          const reach = 60 * Math.sin(t * 0.9 + p.ph) - 40;
          const [x, y] = at(p.along + 0.015 * Math.sin(t * 0.7 + p.ph), p.across * 260 + reach);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={p.r * (1 + 0.12 * Math.sin(t * 1.1 + p.ph))}
              fill={i % 4 ? RZ.ink : mix(RZ.ink, RZ.strangerCore, 0.6)}
              opacity={0.92}
            />
          );
        })}
      </CoverSoft>
      {/* tendrils reaching ahead */}
      <CoverSoft amount={10}>
        {Array.from({ length: 7 }, (_, i) => {
          const along = (i + 0.3 + 0.4 * rnd(i, 7101)) / 7;
          const len = 120 + 90 * Math.sin(t * 1.4 + i * 1.7);
          const [x0, y0] = at(along, 40);
          const [x1, y1] = at(along + 0.02 * Math.sin(t + i), -len);
          return (
            <path
              key={i}
              d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + 30 * Math.sin(t * 2 + i)} ${(y0 + y1) / 2} ${x1} ${y1}`}
              stroke={RZ.ink}
              strokeWidth={26}
              strokeLinecap="round"
              fill="none"
              opacity={0.85}
            />
          );
        })}
      </CoverSoft>
    </g>
  );
}

/** A blank price tag on its string, swinging. */
function PriceTag({
  x,
  y,
  size,
  t,
  o,
}: {
  x: number;
  y: number;
  size: number;
  t: number;
  o: number;
}) {
  if (o <= 0) return null;
  return (
    <g
      opacity={o}
      transform={`translate(${x} ${y}) rotate(${10 * Math.sin(t * 1.7)}) scale(${size})`}
    >
      <CoverLight cx={0} cy={60} r={120} colour={RZ.lightSoft} strength={0.4} />
      <path d="M -46 0 L 46 0 L 46 120 L -46 120 Z" fill={RZ.guard} />
      <path d="M -46 0 L 0 -30 L 46 0 Z" fill={RZ.guard} />
      <circle cx={0} cy={-8} r={8} fill={RZ.bgLow} />
      <rect x={-30} y={30} width={60} height={8} rx={4} fill={RZ.guardShade} />
      <rect x={-30} y={52} width={40} height={8} rx={4} fill={RZ.guardShade} />
    </g>
  );
}

/** A small glowing gift box with a ribbon; `tag` hangs a blank price tag from its bow. */
function Gift({
  x,
  y,
  size,
  t,
  tag,
}: {
  x: number;
  y: number;
  size: number;
  t: number;
  tag: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(${6 * Math.sin(t * 1.3)})`}>
      <CoverLight cx={0} cy={0} r={190} colour={RZ.light} strength={0.85} />
      <rect x={-70} y={-50} width={140} height={110} rx={10} fill={RZ.light} />
      <rect x={-78} y={-74} width={156} height={34} rx={8} fill={RZ.lightSoft} />
      <rect x={-12} y={-74} width={24} height={134} fill={RZ.her} />
      <path
        d="M 0 -74 Q -50 -120 -56 -88 Q -50 -70 0 -74 Z M 0 -74 Q 50 -120 56 -88 Q 50 -70 0 -74 Z"
        fill={RZ.her}
      />
      {tag > 0 && (
        <g>
          <line
            x1={10}
            y1={-78}
            x2={84}
            y2={-10}
            stroke={RZ.lightSoft}
            strokeWidth={3}
            opacity={tag}
          />
          <PriceTag x={96} y={0} size={0.75} t={t} o={tag} />
        </g>
      )}
    </g>
  );
}

// ---- the city at night, and the plague coming through it ---------------------------------------------

/** The rows of roofs, far to near: each house with its windows; a few will be spared. */
const ROWS = [
  { y: 900, h: 150, w: 120, n: 11, tone: 0.75 },
  { y: 1130, h: 230, w: 170, n: 8, tone: 0.55 },
  { y: 1430, h: 330, w: 250, n: 6, tone: 0.35 },
  { y: 1820, h: 470, w: 360, n: 4, tone: 0.15 },
];
const SPARED = new Set(['1-3', '2-2', '0-7', '2-4', '1-6']);
const SPARED_DOOR: Pt = [640, 1300];

function CityRow({
  r,
  ri,
  t,
  lit,
  spared,
}: {
  r: (typeof ROWS)[number];
  ri: number;
  t: number;
  lit: boolean;
  spared: number;
}) {
  const wall = mix(RZ.ink, mix(RZ.far, RZ.stranger, 0.4), r.tone);
  return (
    <g>
      {Array.from({ length: r.n }, (_, i) => {
        const x = -120 + (i / (r.n - 1)) * (PW + 240) + 30 * rnd(i, 7200 + ri) - r.w / 2;
        const h = r.h * (0.85 + 0.3 * rnd(i, 7300 + ri));
        const key = `${ri}-${i}`;
        const keep = SPARED.has(key);
        const on = keep ? (lit ? 1 : 0) + spared : lit ? 1 : 0;
        const ww = r.w * 0.16;
        const flick = 0.85 + 0.15 * Math.sin(t * 7 + i * 3);
        return (
          <g key={i}>
            <rect x={x} y={r.y - h * 0.62} width={r.w} height={h * 0.62 + 40} fill={wall} />
            <path
              d={`M ${x - r.w * 0.08} ${r.y - h * 0.6} L ${x + r.w / 2} ${r.y - h} L ${x + r.w * 1.08} ${r.y - h * 0.6} Z`}
              fill={mix(wall, RZ.ink, 0.35)}
            />
            {[0.22, 0.6].map((fx, k) => (
              <g key={k}>
                {on > 0 && (
                  <CoverLight
                    cx={x + r.w * fx + ww / 2}
                    cy={r.y - h * 0.38}
                    r={ww * 3}
                    colour={RZ.light}
                    strength={0.5 * Math.min(1, on) * flick}
                  />
                )}
                <rect
                  x={x + r.w * fx}
                  y={r.y - h * 0.46}
                  width={ww}
                  height={ww * 1.3}
                  fill={
                    on > 0 ? mix(RZ.ink, RZ.light, Math.min(1, on) * flick) : mix(RZ.ink, wall, 0.4)
                  }
                />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
}

/** l01 and l02: a city at night under the moon; the black tide pours over it from the far end,
 * putting out the windows, and comes at us. A few windows stay lit; from one, a thread of light
 * runs to us, a price tag on it. */
function City({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const tide = s.has('tide') ? clamp(s.since('tide') / 9) : 0;
  const edge = lerp(520, 2350, smooth(tide));
  const spared = s.thing('spared', 0.8);
  const thread = s.has('thread') ? smooth(clamp(s.since('thread') / 1.2)) : 0;
  const tag = s.thing('tag', 0.6);
  const end: Pt = [lerp(SPARED_DOOR[0], 520, thread), lerp(SPARED_DOOR[1], 1980, thread)];
  const threadD = `M ${SPARED_DOOR[0]} ${SPARED_DOOR[1]} Q ${SPARED_DOOR[0] + 160} ${(SPARED_DOOR[1] + end[1]) / 2} ${end[0]} ${end[1]}`;
  return (
    <g>
      <RZDeep t={t} light={v.P(820, 340)} strength={0.3} seed={111} />
      <g transform={worldOf(v)}>
        <CoverLight cx={820} cy={340} r={900} colour={RZ.lightSoft} strength={0.35} />
        <circle cx={820} cy={340} r={74} fill={RZ.lightSoft} />
        <circle cx={845} cy={325} r={62} fill={RZ.bgLow} opacity={0.18} />
        {Array.from({ length: 5 }, (_, i) => (
          <path
            key={i}
            d={`M ${((i * 330 + t * 18) % 1500) - 300} ${260 + i * 70} q 120 -30 260 0 q 60 14 0 22 q -150 14 -260 -22 Z`}
            fill={RZ.farShade}
            opacity={0.5}
          />
        ))}
        {/* the cathedral, far */}
        <g fill={mix(RZ.ink, RZ.far, 0.6)}>
          <rect x={250} y={640} width={170} height={300} />
          <path d="M 300 640 L 335 360 L 370 640 Z" />
          <rect x={420} y={720} width={140} height={220} />
        </g>
        {ROWS.map((r, ri) => (
          <CityRow key={ri} r={r} ri={ri} t={t} lit spared={0} />
        ))}
        <Tide edge={edge} dir="down" t={t} />
        {/* the spared windows, burning through the dark */}
        {tide > 0 &&
          ROWS.map((r, ri) => (
            <g key={ri} opacity={Math.max(0.55 * clamp(tide * 3), spared)}>
              {Array.from({ length: r.n }, (_, i) => {
                if (!SPARED.has(`${ri}-${i}`)) return null;
                const x = -120 + (i / (r.n - 1)) * (PW + 240) + 30 * rnd(i, 7200 + ri) - r.w / 2;
                const h = r.h * (0.85 + 0.3 * rnd(i, 7300 + ri));
                const ww = r.w * 0.16;
                return [0.22, 0.6].map((fx, k) => (
                  <g key={`${i}-${k}`}>
                    <CoverLight
                      cx={x + r.w * fx + ww / 2}
                      cy={r.y - h * 0.38}
                      r={ww * 5}
                      colour={RZ.light}
                      strength={0.8 * (0.85 + 0.15 * Math.sin(t * 6 + i))}
                    />
                    <rect
                      x={x + r.w * fx}
                      y={r.y - h * 0.46}
                      width={ww}
                      height={ww * 1.3}
                      fill={RZ.lightSoft}
                    />
                  </g>
                ));
              })}
            </g>
          ))}
        {/* the gift: from one of the spared windows it comes down to us, its price tag on it */}
        {thread > 0 && (
          <Gift
            x={lerp(SPARED_DOOR[0], 540, thread)}
            y={lerp(SPARED_DOOR[1], 1560, thread) + 10 * Math.sin(t * 2)}
            size={lerp(0.35, 1.5, thread)}
            t={t}
            tag={tag}
          />
        )}
        {/* crows, and a roof edge near us */}
        {Array.from({ length: 4 }, (_, i) => {
          const x = ((t * (90 + 20 * i) + i * 300) % 1500) - 200;
          const y = 560 + 70 * i + 20 * Math.sin(t * 1.2 + i);
          const f = 16 * Math.sin(t * 8 + i * 2);
          return (
            <path
              key={i}
              d={`M ${x - 28} ${y - f} Q ${x - 10} ${y - 6} ${x} ${y} Q ${x + 10} ${y - 6} ${x + 28} ${y - f}`}
              stroke={RZ.ink}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
        <CoverSoft amount={20}>
          <path
            d={`M -300 ${PH + 300} L -300 1640 L 260 1500 L 420 1640 L 420 ${PH + 300} Z`}
            fill={RZ.ink}
          />
          <rect x={60} y={1380} width={70} height={200} fill={RZ.ink} />
        </CoverSoft>
        <RZMotes t={t} n={12} seed={113} colour={RZ.lightSoft} />
      </g>
    </g>
  );
}

// ---- the germ itself ------------------------------------------------------------------------------------

/** A rod-shaped germ, `len` long, turned `a` degrees. */
function Rod({
  x,
  y,
  len,
  a,
  fill,
  o = 1,
}: {
  x: number;
  y: number;
  len: number;
  a: number;
  fill: string;
  o?: number;
}) {
  const r = len * 0.22;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x={-len / 2} y={-r} width={len} height={r * 2} rx={r} fill={fill} />
      <rect
        x={-len / 2 + r * 0.5}
        y={-r * 0.7}
        width={len - r}
        height={r * 0.5}
        rx={r * 0.25}
        fill={RZ.guardLight}
        opacity={0.18}
      />
    </g>
  );
}

/** l03: inside the flea's blood: the plague germs, and one close, with the Cheat's sly grin. */
function Germ({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const sick = mix(RZ.strangerLight, RZ.greenShade, 0.35);
  const hist = s.has('history') ? smooth(clamp(s.since('history') / 0.9)) : 0;
  const sc = lerp(1, 0.5, hist);
  const [cx, cy] = [v.W * 0.5, v.H * 0.44];
  const page = { w: v.W * 0.62, h: v.H * 0.58 };
  return (
    <g>
      {/* the old book it becomes */}
      {hist > 0 && (
        <g opacity={hist}>
          <rect width={v.W} height={v.H} fill={RZ.deep} />
          <CoverLight cx={cx} cy={cy} r={v.W} colour={RZ.light} strength={0.3} />
          <rect
            x={cx - page.w * 1.02}
            y={cy - page.h / 2 - v.H * 0.02}
            width={page.w * 2.04}
            height={page.h + v.H * 0.04}
            rx={v.W * 0.02}
            fill={mix(RZ.herCore, RZ.ink, 0.4)}
          />
          <rect
            x={cx - page.w}
            y={cy - page.h / 2}
            width={page.w}
            height={page.h}
            fill={mix(RZ.lightSoft, RZ.herShade, 0.25)}
          />
          <rect
            x={cx}
            y={cy - page.h / 2}
            width={page.w}
            height={page.h}
            fill={mix(RZ.lightSoft, RZ.herShade, 0.18)}
          />
          {Array.from({ length: 14 }, (_, i) => (
            <rect
              key={i}
              x={cx - page.w * 0.88}
              y={cy - page.h * 0.4 + i * page.h * 0.058}
              width={page.w * (0.55 + 0.2 * rnd(i, 7701))}
              height={v.H * 0.006}
              rx={2}
              fill={RZ.herCore}
              opacity={0.45}
            />
          ))}
          <text
            x={cx - page.w * 0.5}
            y={cy - page.h * 0.43}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={v.W * 0.045}
            fill={RZ.herCore}
          >
            1349
          </text>
          <rect
            x={cx - 2}
            y={cy - page.h / 2}
            width={4}
            height={page.h}
            fill={RZ.ink}
            opacity={0.35}
          />
        </g>
      )}
      <defs>
        <filter id={`${id}sep`}>
          <feColorMatrix
            type="matrix"
            values="0.39 0.77 0.19 0 0  0.35 0.69 0.17 0 0  0.27 0.53 0.13 0 0  0 0 0 1 0"
          />
        </filter>
        <clipPath id={`${id}pg`}>
          <rect width={v.W} height={v.H} />
        </clipPath>
      </defs>
      <g
        transform={`translate(${lerp(cx, cx + page.w * 0.5, hist)} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}
        filter={hist > 0.05 ? `url(#${id}sep)` : undefined}
        clipPath={`url(#${id}pg)`}
      >
        <rect width={v.W} height={v.H} fill={mix(RZ.herCore, RZ.deep, 0.55)} />
        <g transform={worldOf(v)}>
          <CoverLight cx={540} cy={820} r={900} colour={RZ.her} strength={0.35} />
          {/* blood cells drifting far, soft */}
          <CoverSoft amount={10}>
            {Array.from({ length: 14 }, (_, i) => (
              <ellipse
                key={i}
                cx={((rnd(i, 7401) * 1500 + t * 30) % 1500) - 200}
                cy={200 + rnd(i, 7402) * 1500}
                rx={70 + 40 * rnd(i, 7403)}
                ry={50}
                fill={RZ.herShade}
                opacity={0.45}
              />
            ))}
          </CoverSoft>
          {/* the swarm */}
          {Array.from({ length: 34 }, (_, i) => (
            <Rod
              key={i}
              x={
                ((((rnd(i, 7501) * 1400 - t * (20 + 30 * rnd(i, 7502))) % 1400) + 1400) % 1400) -
                160
              }
              y={180 + rnd(i, 7503) * 1500 + 20 * Math.sin(t * 2 + i)}
              len={60 + 60 * rnd(i, 7504)}
              a={rnd(i, 7505) * 180 + 15 * Math.sin(t * 1.5 + i)}
              fill={sick}
              o={0.85}
            />
          ))}
          {/* the one close to us, with the Cheat's face */}
          <g
            transform={`translate(540 ${880 + 14 * Math.sin(t * 1.6)}) rotate(${-8 + 4 * Math.sin(t * 0.9)})`}
          >
            <CoverLight cx={0} cy={0} r={420} colour={RZ.strangerLight} strength={0.35} />
            <rect
              x={-230}
              y={-95}
              width={460}
              height={190}
              rx={95}
              fill={sick}
              stroke={RZ.strangerCore}
              strokeWidth={6}
            />
            <rect
              x={-200}
              y={-70}
              width={400}
              height={40}
              rx={20}
              fill={RZ.guardLight}
              opacity={0.2}
            />
            {/* half-lidded eyes, a thin moustache, a sly half grin */}
            <g stroke={RZ.ink} strokeLinecap="round" fill="none">
              <path d="M -110 -20 Q -80 -38 -50 -20" strokeWidth={9} />
              <path d="M 50 -20 Q 80 -38 110 -20" strokeWidth={9} />
              <path d="M -40 28 Q 0 18 40 28" strokeWidth={8} />
              <path d="M -36 50 Q 10 68 54 40" strokeWidth={9} />
            </g>
            <circle cx={-80} cy={-14} r={9} fill={RZ.ink} />
            <circle cx={80} cy={-14} r={9} fill={RZ.ink} />
          </g>
          <CoverSoft amount={24}>
            <ellipse cx={120} cy={1760} rx={260} ry={170} fill={RZ.herShade} opacity={0.8} />
            <ellipse cx={980} cy={180} rx={220} ry={140} fill={RZ.herShade} opacity={0.6} />
          </CoverSoft>
          <RZMotes t={t} n={14} seed={117} colour={RZ.herLight} />
        </g>
        <Words v={v} x={540} y={560} size={52} text="THE PLAGUE GERM" colour={RZ.lightSoft} />
      </g>
    </g>
  );
}

/** A rat in the gutter, facing right, sniffing; three fleas jumping on its back. */
function Rat({ x, y, s, t }: { x: number; y: number; s: number; t: number }) {
  const sniff = 4 * Math.sin(t * 9);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d={`M -90 10 Q -170 30 -230 ${-10 + 10 * Math.sin(t * 2)} Q -260 -30 -300 -10`}
        stroke={mix(RZ.ink, RZ.herCore, 0.3)}
        strokeWidth={9}
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx={0}
        cy={0}
        rx={100}
        ry={52}
        fill={mix(RZ.ink, RZ.strangerCore, 0.5)}
        stroke={RZ.herLight}
        strokeWidth={3}
      />
      <g transform={`translate(${86 + sniff * 0.5} -14) rotate(${sniff})`}>
        <path
          d="M -20 -36 Q 40 -40 76 0 Q 40 22 -20 30 Z"
          fill={mix(RZ.ink, RZ.strangerCore, 0.5)}
          stroke={RZ.herLight}
          strokeWidth={3}
        />
        <circle cx={10} cy={-40} r={18} fill={mix(RZ.ink, RZ.herCore, 0.4)} />
        <circle cx={34} cy={-10} r={5} fill={RZ.light} />
        <circle cx={78} cy={0} r={6} fill={RZ.herShade} />
      </g>
      <path
        d="M -50 46 L -60 62 M 40 46 L 50 62"
        stroke={RZ.ink}
        strokeWidth={8}
        strokeLinecap="round"
      />
      {[0, 1, 2].map((i) => {
        const hop = Math.max(0, Math.sin(t * 5 + i * 2.1)) * 26;
        return (
          <circle
            key={i}
            cx={-40 + i * 34}
            cy={-50 - hop}
            r={5}
            fill={RZ.ink}
            stroke={RZ.herLight}
            strokeWidth={1.5}
          />
        );
      })}
    </g>
  );
}

// ---- the lab today --------------------------------------------------------------------------------------

/** l05: a scientist in a dark lab, lit by a big screen where the DNA turns. */
function Lab({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const dna = s.thing('dna', 0.8);
  return (
    <g>
      <RZDeep t={t} light={v.P(730, 840)} strength={0.3} seed={119} />
      <g transform={worldOf(v)}>
        <CoverSoft amount={14}>
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x={40 + i * 120}
              y={300 + 60 * (i % 2)}
              width={50}
              height={120 + 60 * rnd(i, 7601)}
              rx={12}
              fill={RZ.farShade}
              opacity={0.6}
            />
          ))}
        </CoverSoft>
        {/* the screen */}
        <CoverLight cx={730} cy={840} r={900} colour={RZ.him} strength={0.3 + 0.35 * dna} />
        <rect x={410} y={500} width={640} height={700} rx={20} fill={RZ.ink} />
        <rect
          x={426}
          y={516}
          width={608}
          height={668}
          rx={12}
          fill={mix(RZ.deep, RZ.himCore, 0.5)}
        />
        {dna > 0 && (
          <g opacity={dna}>
            <DNA cx={760} cy={850} h={560} w={80} t={t} />
            {Array.from({ length: 12 }, (_, i) => (
              <text
                key={i}
                x={470}
                y={560 + ((i * 56 + t * 60) % 620)}
                fontFamily={font}
                fontWeight={800}
                fontSize={30}
                fill={RZ.himLight}
                opacity={0.55}
              >
                {'ATGCAGTCCGAT'.slice(i % 6, (i % 6) + 4)}
              </text>
            ))}
          </g>
        )}
        <rect x={-300} y={1520} width={PW + 600} height={900} fill={RZ.floor} />
        <RZPerson
          look={PEOPLE.woman}
          pose={POSES.point}
          yaw={40}
          mood="focus"
          gaze={[1.2, -0.6]}
          t={t}
          x={330}
          ground={1760}
          s={1.05}
        />
        <CoverSoft amount={20}>
          <path
            d={`M -300 ${PH + 200} L -300 1720 L 1380 1700 L 1380 ${PH + 200} Z`}
            fill={RZ.ink}
          />
          <rect x={720} y={1560} width={60} height={160} rx={14} fill={RZ.haze} opacity={0.4} />
          <rect x={820} y={1600} width={44} height={120} rx={10} fill={RZ.her} opacity={0.35} />
        </CoverSoft>
        <RZMotes t={t} n={14} seed={121} />
      </g>
    </g>
  );
}

export function DNA({ cx, cy, h, w, t }: { cx: number; cy: number; h: number; w: number; t: number }) {
  const n = 60;
  const strand = (phase: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const y = cy - h / 2 + (i / n) * h;
      const a = (i / n) * 10 + t * 2 + phase;
      return { x: cx + Math.sin(a) * w, y, front: Math.cos(a) > 0 };
    });
  const A = strand(0);
  const B = strand(Math.PI);
  const seg = (pts: { x: number; y: number; front: boolean }[], front: boolean, colour: string) =>
    pts.slice(1).map((p, i) => {
      const q = pts[i]!;
      return p.front === front ? (
        <line
          key={i}
          x1={q.x}
          y1={q.y}
          x2={p.x}
          y2={p.y}
          stroke={colour}
          strokeWidth={front ? 16 : 11}
          strokeLinecap="round"
          opacity={front ? 1 : 0.55}
        />
      ) : null;
    });
  return (
    <g>
      <CoverLight cx={cx} cy={cy} r={h * 0.6} colour={RZ.him} strength={0.45} />
      {seg(A, false, RZ.himShade)}
      {seg(B, false, RZ.himShade)}
      {A.filter((_, i) => i % 4 === 2).map((p, i) => {
        const q = B[A.indexOf(p)]!;
        return (
          <line
            key={i}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke={i % 3 ? RZ.himLight : RZ.light}
            strokeWidth={8}
            opacity={0.8}
          />
        );
      })}
      {seg(A, true, RZ.lightSoft)}
      {seg(B, true, RZ.himLight)}
    </g>
  );
}

// ---- London, 1349 -----------------------------------------------------------------------------------

const WALL = mix(mix(RZ.stranger, RZ.herShade, 0.3), RZ.deep, 0.3);
const BEAM = mix(RZ.ink, RZ.herCore, 0.3);

/** A timber house front, its foot at (x, y), w wide and h tall, its top storey jutting out;
 * `fog` fades it into the mist; `lamp` lights its windows; `door` opens a lit doorway. */
export function House({
  x,
  y,
  w,
  h,
  fog = 0,
  lamp = 0,
  door = 0,
  dim = 0,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  fog?: number;
  lamp?: number;
  door?: number;
  /** Night or against the light: the walls darken toward ink. */
  dim?: number;
}) {
  const wall = mix(mix(WALL, RZ.haze, fog * 0.45), RZ.ink, dim);
  const upper = mix(mix(mix(WALL, RZ.guard, 0.1), RZ.haze, fog * 0.45), RZ.ink, dim);
  const beam = mix(mix(BEAM, RZ.haze, fog * 0.4), RZ.ink, dim * 0.6);
  const j = w * 0.07;
  const win = (wx: number, wy: number, ww: number, wh: number) => (
    <g>
      <rect
        x={wx}
        y={wy}
        width={ww}
        height={wh}
        fill={lamp > 0 ? mix(RZ.ink, RZ.light, lamp) : RZ.ink}
      />
      {lamp > 0 && (
        <CoverLight
          cx={wx + ww / 2}
          cy={wy + wh / 2}
          r={ww * 2.2}
          colour={RZ.light}
          strength={0.5 * lamp}
        />
      )}
      <line
        x1={wx + ww / 2}
        y1={wy}
        x2={wx + ww / 2}
        y2={wy + wh}
        stroke={beam}
        strokeWidth={ww * 0.12}
      />
    </g>
  );
  return (
    <g>
      <rect x={x} y={y - h * 0.5} width={w} height={h * 0.5} fill={wall} />
      <rect x={x - j} y={y - h * 0.9} width={w + 2 * j} height={h * 0.4} fill={upper} />
      <path
        d={`M ${x - w * 0.14} ${y - h * 0.88} L ${x + w / 2} ${y - h * 1.28} L ${x + w * 1.14} ${y - h * 0.88} Z`}
        fill={beam}
      />
      <g stroke={beam} strokeWidth={w * 0.035}>
        <line x1={x - j} y1={y - h * 0.5} x2={x + w + j} y2={y - h * 0.5} />
        <line x1={x} y1={y} x2={x} y2={y - h * 0.5} />
        <line x1={x + w} y1={y} x2={x + w} y2={y - h * 0.5} />
        <line x1={x - j} y1={y - h * 0.9} x2={x - j} y2={y - h * 0.5} />
        <line x1={x + w + j} y1={y - h * 0.9} x2={x + w + j} y2={y - h * 0.5} />
        <line x1={x + w * 0.5} y1={y - h * 0.9} x2={x + w * 0.5} y2={y - h * 0.5} />
      </g>
      {win(x + w * 0.12, y - h * 0.8, w * 0.22, h * 0.17)}
      {win(x + w * 0.66, y - h * 0.8, w * 0.22, h * 0.17)}
      {door > 0 ? (
        <g>
          <CoverLight
            cx={x + w * 0.58}
            cy={y - h * 0.22}
            r={w * 1.1}
            colour={RZ.light}
            strength={0.6 * door}
          />
          <path
            d={`M ${x + w * 0.4} ${y} L ${x + w * 0.4} ${y - h * 0.36} Q ${x + w * 0.58} ${y - h * 0.48} ${x + w * 0.76} ${y - h * 0.36} L ${x + w * 0.76} ${y} Z`}
            fill={mix(RZ.herShade, RZ.light, 0.3 + 0.6 * door)}
          />
          <path
            d={`M ${x + w * 0.4} ${y} L ${x + w * 0.4} ${y - h * 0.36} Q ${x + w * 0.58} ${y - h * 0.48} ${x + w * 0.76} ${y - h * 0.36} L ${x + w * 0.76} ${y} Z`}
            fill="none"
            stroke={beam}
            strokeWidth={w * 0.03}
          />
          {/* the light spilling out over the cobbles */}
          <path
            d={`M ${x + w * 0.4} ${y} L ${x + w * 0.76} ${y} L ${x + w * 0.5} ${y + h * 0.3} L ${x - w * 0.1} ${y + h * 0.3} Z`}
            fill={RZ.light}
            opacity={0.18 * door}
          />
        </g>
      ) : (
        <path
          d={`M ${x + w * 0.42} ${y} L ${x + w * 0.42} ${y - h * 0.34} Q ${x + w * 0.57} ${y - h * 0.44} ${x + w * 0.72} ${y - h * 0.34} L ${x + w * 0.72} ${y} Z`}
          fill={mix(RZ.ink, RZ.herCore, 0.3)}
        />
      )}
    </g>
  );
}

/** The mother in her doorway, against its light: a headscarf, a long dress, her child on her hip.
 * Feet at (x, y); about 380 units tall at s = 1. */
function Mother({ x, y, s, t }: { x: number; y: number; s: number; t: number }) {
  const breathe = 1 + 0.012 * Math.sin(t * 1.6);
  const look = 4 * Math.sin(t * 0.7);
  const rim = { stroke: RZ.lightSoft, strokeWidth: 7, paintOrder: 'stroke' as const, fill: RZ.ink };
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * breathe})`}>
      <path
        d="M -78 0 Q -66 -120 -40 -200 Q -34 -235 -40 -262 Q -44 -282 -52 -292 L 52 -292 Q 44 -282 40 -262 Q 34 -235 40 -200 Q 66 -120 78 0 Z"
        {...rim}
      />
      <g transform={`rotate(${look} 0 -300)`}>
        <path
          d="M -34 -306 Q -40 -374 0 -382 Q 40 -374 34 -306 Q 40 -278 50 -256 Q 30 -262 0 -262 Q -30 -262 -50 -256 Q -40 -278 -34 -306 Z"
          {...rim}
        />
      </g>
      {/* the child on her hip, and her arm round it */}
      <path d="M 28 -248 Q 92 -250 84 -190 Q 78 -160 40 -166 Q 22 -200 28 -248 Z" {...rim} />
      <circle cx={66} cy={-270} r={24} {...rim} />
      <path
        d="M 30 -270 Q 70 -220 86 -176"
        stroke={RZ.ink}
        strokeWidth={20}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/** One person of a generation between 1349 and today, against the dusk: ink with a warm rim;
 * `era` 0 a hooded tunic, 1 a wide hat and a doublet, 2 a long coat and a top hat, 3 a suit and
 * a cap. Feet at (x, y), about 380 units tall at s = 1, one hand held out to the next. */
function EraFigure({
  x,
  y,
  s,
  era,
  lit,
  t,
}: {
  x: number;
  y: number;
  s: number;
  era: number;
  lit: number;
  t: number;
}) {
  const rim = { stroke: RZ.lightSoft, strokeWidth: 7, paintOrder: 'stroke' as const, fill: RZ.ink };
  const sway = 3 * Math.sin(t * 1.4 + era);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit > 0 && <CoverLight cx={0} cy={-230} r={150} colour={RZ.light} strength={0.9 * lit} />}
      {era === 0 ? (
        <path d="M -60 0 Q -52 -140 -40 -270 L 40 -270 Q 52 -140 60 0 Z" {...rim} />
      ) : (
        <g>
          <path d="M -40 0 L -30 -150 L 30 -150 L 40 0 L 14 0 L 0 -110 L -14 0 Z" {...rim} />
          <path
            d={
              era === 2
                ? 'M -48 -60 L -40 -275 L 40 -275 L 48 -60 Z'
                : 'M -42 -140 L -40 -275 L 40 -275 L 42 -140 Z'
            }
            {...rim}
          />
        </g>
      )}
      <circle cx={0} cy={-310} r={34} {...rim} />
      {era === 0 && (
        <path d="M -40 -300 Q -44 -360 0 -364 Q 44 -360 40 -300 L 46 -270 L -46 -270 Z" {...rim} />
      )}
      {era === 1 && <path d="M -78 -334 L 78 -334 L 52 -350 Q 0 -392 -52 -350 Z" {...rim} />}
      {era === 2 && (
        <path
          d="M -52 -336 L 52 -336 L 52 -344 L 32 -344 L 32 -416 L -32 -416 L -32 -344 L -52 -344 Z"
          {...rim}
        />
      )}
      {era === 3 && <path d="M -40 -330 Q -36 -368 4 -366 Q 40 -362 54 -334 Z" {...rim} />}
      {/* the hand held out toward the next one, down the street */}
      <path
        d={`M -26 -250 Q -70 -${200 + sway} -110 -${180 + sway}`}
        stroke={RZ.ink}
        strokeWidth={22}
        strokeLinecap="round"
        fill="none"
      />
      {lit > 0 && <circle cx={0} cy={-230} r={20} fill={RZ.lightSoft} opacity={lit} />}
    </g>
  );
}

/** Down the street from the mother's door to us: the generations from 1349 to today, and you. */
const LINE_UP: { x: number; y: number; s: number; era: number; year: string }[] = [
  { x: 800, y: 1500, s: 0.5, era: 0, year: '1400' },
  { x: 690, y: 1590, s: 0.6, era: 1, year: '1600' },
  { x: 580, y: 1680, s: 0.7, era: 2, year: '1850' },
  { x: 470, y: 1780, s: 0.8, era: 3, year: '1950' },
];

/** l03 and l04: London in 1349 at dusk; the mother at her lit door. */
function Street({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const dark = s.thing('dark', 1.0);
  const darkU = s.has('dark') ? smooth(clamp(s.since('dark') / 5)) : 0;
  const rat = s.thing('rat', 0.5);
  const mother = s.thing('mother', 0.8);
  const old = s.has('history') ? smooth(clamp(s.since('history') / 0.8)) * (1 - mother) : 0;
  const thread = s.has('thread') ? smooth(clamp(runOf(s, 'thread', 2) / 1.4)) : 0;
  const handed = s.thing('handed', 0.6);
  // the glow handed on: 0 in the mother, 1 in her child, 2 to 5 down the line, 6 in you
  const pass = s.has('pass') ? Math.max(0, s.since('pass')) * 2.1 + 1 : handed;
  const people = s.has('pass') ? smooth(clamp(s.since('pass') / 0.5)) : 0;
  const vp: Pt = [520, 1090];
  // the lit house: the third along on the right
  const lit = { x: 770, y: 1410, w: 255, h: 495 };
  const doorX = lit.x + lit.w * 0.58;
  const doorY = lit.y;
  const chest: Pt = [doorX + 10, doorY - 150];
  const threadD = `M ${chest[0]} ${chest[1]} Q ${doorX - 220} ${doorY + 120} ${lerp(chest[0], 260, thread)} ${lerp(chest[1], 2100, thread)}`;
  return (
    <g>
      <RZDeep t={t} light={v.P(540, 900)} strength={0.25} seed={91} />
      <g transform={worldOf(v)}>
        <rect
          x={-300}
          y={-300}
          width={PW + 600}
          height={1420}
          fill={mix(RZ.far, RZ.stranger, 0.35)}
          opacity={0.6}
        />
        <CoverLight cx={520} cy={950} r={800} colour={RZ.herLight} strength={0.25} />
        {/* the bell tower, far in the fog */}
        <CoverSoft amount={5}>
          <g fill={mix(RZ.farShade, RZ.stranger, 0.3)} opacity={0.8}>
            <rect x={470} y={620} width={110} height={480} />
            <path d="M 460 620 L 525 380 L 590 620 Z" />
            <rect x={506} y={700} width={38} height={60} rx={19} fill={RZ.ink} opacity={0.6} />
          </g>
        </CoverSoft>
        {/* crows crossing the sky */}
        {Array.from({ length: 5 }, (_, i) => {
          const x = ((t * (70 + 15 * i) + i * 260) % 1500) - 200;
          const y = 470 + 60 * i + 18 * Math.sin(t * 1.3 + i);
          const f = 14 * Math.sin(t * 8 + i * 2);
          return (
            <path
              key={i}
              d={`M ${x - 26} ${y - f} Q ${x - 10} ${y - 6} ${x} ${y} Q ${x + 10} ${y - 6} ${x + 26} ${y - f}`}
              stroke={RZ.ink}
              strokeWidth={6}
              fill="none"
              strokeLinecap="round"
            />
          );
        })}
        {/* the road in perspective, its cobbles */}
        <path
          d={`M -300 ${PH + 300} L ${vp[0] - 30} ${vp[1]} L ${vp[0] + 30} ${vp[1]} L ${PW + 300} ${PH + 300} Z`}
          fill={mix(RZ.floor, RZ.stranger, 0.25)}
        />
        {Array.from({ length: 16 }, (_, i) => {
          const u = (i / 15) ** 1.8;
          const y = lerp(vp[1] + 6, PH + 100, u);
          const half = lerp(30, 900, u);
          return (
            <line
              key={i}
              x1={vp[0] - half}
              y1={y}
              x2={vp[0] + half}
              y2={y}
              stroke={RZ.ink}
              strokeWidth={1 + 4 * u}
              opacity={0.3}
            />
          );
        })}
        {/* houses down both sides, smaller and mistier as they go */}
        {[0, 1, 2, 3].reverse().map((i) => {
          const u = 1 - i / 4;
          const w = lerp(90, 420, u);
          const h = lerp(170, 820, u);
          const yb = lerp(vp[1] + 10, 1720, u);
          const fog = 1 - u;
          return (
            <g key={i}>
              <House
                x={lerp(vp[0] - 120, -330, u)}
                y={yb}
                w={w}
                h={h}
                fog={fog}
                lamp={i === 2 ? 0.5 : 0}
              />
              <House
                x={lerp(vp[0] + 40, 980, u)}
                y={yb}
                w={w}
                h={h}
                fog={fog}
                lamp={i === 2 ? 0.4 + 0.5 * mother : 0}
                door={i === 2 ? 0.35 + 0.65 * mother : 0}
              />
            </g>
          );
        })}
        {/* the plague's dark creeping down the street; her doorway's light holds it back */}
        {dark > 0 && (
          <g opacity={dark}>
            <defs>
              <mask id={`${id}m`}>
                <rect x={-500} y={-500} width={PW + 1000} height={PH + 1000} fill={RZ.guardLight} />
                <CoverSoft amount={40}>
                  <circle
                    cx={doorX}
                    cy={doorY - 130}
                    r={250 * (0.4 + 0.6 * Math.max(mother, 0.3))}
                    fill={RZ.ink}
                  />
                </CoverSoft>
              </mask>
            </defs>
            <g mask={`url(#${id}m)`}>
              <Tide edge={lerp(760, 1330, darkU)} dir="down" t={t} />
            </g>
          </g>
        )}
        {mother > 0 && (
          <g opacity={mother}>
            <Mother x={doorX} y={doorY - 4} s={0.56} t={t} />
          </g>
        )}
        {/* the glow in her, handed to her child */}
        {mother > 0 && (
          <g>
            <CoverLight
              cx={doorX + 6}
              cy={doorY - 150}
              r={90}
              colour={RZ.light}
              strength={0.9 * mother}
            />
            {handed > 0 && (
              <CoverLight
                cx={doorX + 36}
                cy={doorY - 145}
                r={70 + 20 * Math.sin(t * 4)}
                colour={RZ.lightSoft}
                strength={handed}
              />
            )}
          </g>
        )}
        {/* the generations down the street, each handing the glow to the next, ending with you */}
        {people > 0 && (
          <g opacity={people}>
            {LINE_UP.map((p, i) => (
              <g key={i}>
                <EraFigure x={p.x} y={p.y} s={p.s} era={p.era} lit={clamp(pass - 1 - i)} t={t} />
              </g>
            ))}
            <RZPerson
              look={PEOPLE.son}
              pose={{ ...POSES.stand, nod: -6 }}
              yaw={30}
              mood="wonder"
              gaze={[1, -0.8]}
              t={t}
              x={300}
              ground={2000}
              s={0.62}
            />
            {pass >= 5 && (
              <CoverLight cx={300} cy={1720} r={200} colour={RZ.light} strength={clamp(pass - 5)} />
            )}
            {(() => {
              // the glow travelling from one to the next
              const pts: Pt[] = [
                [doorX + 36, doorY - 145],
                ...LINE_UP.map((p): Pt => [p.x, p.y - 230 * p.s]),
                [300, 1720],
              ];
              const k = Math.min(pts.length - 1.001, Math.max(0, pass));
              const j = Math.floor(k);
              const a = pts[j] as Pt;
              const b = pts[j + 1] as Pt;
              const u = smooth(k - j);
              const [gx, gy] = [
                lerp(a[0], b[0], u),
                lerp(a[1], b[1], u) - 60 * Math.sin(Math.PI * u),
              ];
              return pass < pts.length - 1 ? (
                <g>
                  <CoverLight cx={gx} cy={gy} r={110} colour={RZ.light} strength={1} />
                  <circle cx={gx} cy={gy} r={16} fill={RZ.guardLight} />
                </g>
              ) : null;
            })()}
          </g>
        )}
        {/* the thread from her toward us */}
        {thread > 0 && (
          <g>
            <CoverSoft amount={8}>
              <path d={threadD} stroke={RZ.light} strokeWidth={18} fill="none" />
            </CoverSoft>
            <path d={threadD} stroke={RZ.guardLight} strokeWidth={5} fill="none" />
          </g>
        )}
        {/* the cart, empty, at the side of the road */}
        <g transform="translate(150 1480)" opacity={1 - people}>
          <path d="M 0 0 L 300 -30 L 300 -110 L 0 -80 Z" fill={mix(RZ.herCore, RZ.ink, 0.4)} />
          <circle cx={90} cy={20} r={70} fill="none" stroke={RZ.ink} strokeWidth={16} />
          <line x1={90} y1={-50} x2={90} y2={90} stroke={RZ.ink} strokeWidth={8} />
          <line x1={20} y1={20} x2={160} y2={20} stroke={RZ.ink} strokeWidth={8} />
          <line x1={300} y1={-60} x2={470} y2={20} stroke={RZ.ink} strokeWidth={12} />
        </g>
        {rat > 0 && (
          <g opacity={rat}>
            {(() => {
              // it turns and runs off down the street when she appears
              const run = s.thing('mother', 0.3);
              const rx = 560 - 900 * smooth(s.thing('mother', 1.6));
              return (
                <g
                  transform={
                    run > 0 ? `translate(${rx} 0) scale(-1 1) translate(${-rx} 0)` : undefined
                  }
                >
                  <Rat x={rx} y={1690} s={0.95} t={t * (1 + 2 * run)} />
                </g>
              );
            })()}
          </g>
        )}
        <CoverMist y={1000} h={500} colour={RZ.haze} strength={0.22} />
        <CoverSoft amount={22}>
          <path
            d={`M -300 ${PH + 200} L -300 1500 Q -60 1560 40 1760 Q 80 1880 100 ${PH + 200} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        {Array.from({ length: 10 }, (_, i) => (
          <circle
            key={i}
            cx={(rnd(i, 9101) * PW + t * 12 * (1 + rnd(i, 9102))) % PW}
            cy={900 + rnd(i, 9103) * 700}
            r={60 + 80 * rnd(i, 9104)}
            fill={RZ.haze}
            opacity={0.05}
          />
        ))}
      </g>
      {old > 0 && (
        <g>
          <rect
            width={v.W}
            height={v.H}
            fill={mix(RZ.herShade, RZ.lightSoft, 0.35)}
            opacity={0.9 * old}
            style={{ mixBlendMode: 'color' }}
          />
          <rect width={v.W} height={v.H} fill={RZ.herCore} opacity={0.18 * old} />
          <rect
            width={v.W}
            height={v.H}
            fill={mix(RZ.lightSoft, RZ.herShade, 0.45)}
            opacity={0.4 * old}
            style={{ mixBlendMode: 'screen' }}
          />
          <rect
            x={v.W * 0.04}
            y={v.H * 0.03}
            width={v.W * 0.92}
            height={v.H * 0.94}
            fill="none"
            stroke={mix(RZ.herShade, RZ.lightSoft, 0.4)}
            strokeWidth={v.W * 0.015}
            opacity={old}
          />
        </g>
      )}
      <Words
        v={v}
        x={540}
        y={700}
        size={56}
        text="LONDON, 1349"
        colour={RZ.lightSoft}
        o={1 - people}
      />
      {people > 0 && (
        <g opacity={people}>
          <Words v={v} x={doorX} y={doorY + 60} size={34} text="1349" colour={RZ.lightSoft} />
          {LINE_UP.map((p, i) => (
            <Words
              key={i}
              v={v}
              x={p.x}
              y={p.y + 50}
              size={34}
              text={p.year}
              colour={RZ.lightSoft}
            />
          ))}
          <Words v={v} x={300} y={1240} size={60} text="YOU" colour={RZ.him} o={clamp(pass - 5)} />
        </g>
      )}
    </g>
  );
}

// ---- the graves -------------------------------------------------------------------------------------

/** The graves: where each lies at first (London left, Denmark right), its band, and its version. */
const GRAVES = Array.from({ length: 84 }, (_, i) => {
  const london = i < 50;
  const j = london ? i : i - 50;
  const cols = london ? 7 : 5;
  const x0 = london ? 90 : 640;
  const band = i % 3; // 0 before, 1 during, 2 after
  // the better version: about a third before, more after
  const r = rnd(i, 9201);
  const better = band === 2 ? r < 0.62 : r < 0.3;
  return {
    x: x0 + (j % cols) * 66 + 18 * rnd(i, 9202),
    y: 700 + Math.floor(j / cols) * 92 + 16 * rnd(i, 9203),
    band,
    better,
  };
});
const BANDS = ['BEFORE 1348', '1348 TO 1350', 'AFTER'];
const BAND_Y = [600, 860, 1120];

/** l05, l06 and l09: the graves from above, counted, sorted, and read. */
function Graves({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const count = s.has('count') ? Math.round(200 * smooth(clamp(runOf(s, 'count', 3) / 1.6))) : -1;
  const bands = s.has('bands') ? runOf(s, 'bands', 3) : -1;
  const common = s.thing('common', 0.6);
  const glowA = s.has('glow-a') ? runOf(s, 'glow-a', 2) : -1;
  const perBand = [0, 0, 0];
  return (
    <g>
      <RZDeep t={t} light={v.P(860, 200)} strength={0.3} seed={93} />
      <g transform={worldOf(v)}>
        <rect
          x={-300}
          y={420}
          width={PW + 600}
          height={PH}
          fill={mix(RZ.greenCore, RZ.deep, 0.55)}
        />
        {Array.from({ length: 60 }, (_, i) => (
          <path
            key={i}
            d={`M ${rnd(i, 9301) * PW} ${450 + rnd(i, 9302) * 1500} l -6 -18 l 6 8 l 6 -14 l 2 22 Z`}
            fill={RZ.greenShade}
            opacity={0.35}
          />
        ))}
        <CoverLight cx={860} cy={300} r={1200} colour={RZ.lightSoft} strength={0.3} />
        {/* the far church, its wall */}
        <CoverSoft amount={6}>
          <g fill={RZ.farShade} opacity={0.85}>
            <rect x={-300} y={400} width={PW + 600} height={40} />
            <rect x={140} y={250} width={180} height={160} />
            <path d="M 130 250 L 230 150 L 330 250 Z" />
            <rect x={300} y={160} width={60} height={250} />
            <path d="M 290 160 L 330 70 L 370 160 Z" />
          </g>
        </CoverSoft>
        {/* the path between the two places */}
        {bands < 0 && (
          <rect x={555} y={440} width={60} height={1500} fill={RZ.floor} opacity={0.5} />
        )}
        {/* the bands, once they are sorted */}
        {bands >= 0 &&
          BAND_Y.map((y, b) => (
            <g key={b} opacity={smooth(clamp(bands / 0.8))}>
              <rect
                x={40}
                y={y - 120}
                width={PW - 80}
                height={240}
                rx={30}
                fill={b === 1 ? RZ.herCore : RZ.floor}
                opacity={0.35}
              />
            </g>
          ))}
        {GRAVES.map((gr, i) => {
          let [x, y] = [gr.x, gr.y];
          if (bands >= 0) {
            const k = perBand[gr.band] ?? 0;
            perBand[gr.band] = k + 1;
            const tx = 120 + (k % 14) * 62 + (Math.floor(k / 14) % 2) * 30;
            const ty = BAND_Y[gr.band]! - 40 + Math.floor(k / 14) * 80;
            const u = smooth(clamp((bands - (i % 20) * 0.02) / 1.0));
            [x, y] = [lerp(gr.x, tx, u), lerp(gr.y, ty, u)];
          }
          const pulse =
            glowA >= 0 && gr.better && gr.band === 2 ? 0.5 + 0.5 * Math.sin(t * 4 + i) : 0;
          return (
            <g key={i}>
              <ellipse cx={x + 4} cy={y + 26} rx={24} ry={8} fill={RZ.deep} opacity={0.5} />
              <path
                d={`M ${x - 20} ${y + 24} L ${x - 20} ${y - 6} Q ${x - 20} ${y - 30} ${x} ${y - 30} Q ${x + 20} ${y - 30} ${x + 20} ${y - 6} L ${x + 20} ${y + 24} Z`}
                fill={RZ.guardShade}
              />
              <path
                d={`M ${x - 20} ${y + 24} L ${x - 20} ${y - 6} Q ${x - 20} ${y - 30} ${x} ${y - 30} L ${x} ${y + 24} Z`}
                fill={RZ.guard}
                opacity={0.5}
              />
              {common > 0 && (
                <g opacity={common}>
                  {gr.better && (
                    <CoverLight
                      cx={x}
                      cy={y}
                      r={40 + 30 * pulse}
                      colour={RZ.light}
                      strength={0.6}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={9 + 4 * pulse}
                    fill={gr.better ? RZ.light : RZ.strangerShade}
                  />
                </g>
              )}
            </g>
          );
        })}
        <CoverMist y={1500} h={500} colour={RZ.haze} strength={0.2} />
        <CoverSoft amount={20}>
          <path
            d={`M -300 ${PH + 200} L -300 1720 Q 100 1680 330 1760 Q 200 1860 240 ${PH + 200} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={14} seed={95} />
      </g>
      {bands < 0 && (
        <g>
          <Words v={v} x={290} y={620} size={46} text="LONDON" colour={RZ.lightSoft} />
          <Words v={v} x={790} y={620} size={46} text="DENMARK" colour={RZ.lightSoft} />
        </g>
      )}
      {bands >= 0 &&
        BAND_Y.map((y, b) => (
          <Words
            key={b}
            v={v}
            x={540}
            y={y - 136}
            size={40}
            text={BANDS[b]!}
            colour={b === 2 ? RZ.light : RZ.lightSoft}
            o={smooth(clamp(bands / 0.8))}
          />
        ))}
      {count >= 0 && bands < 0 && (
        <Words
          v={v}
          x={540}
          y={1560}
          size={110}
          text={count >= 200 ? 'OVER 200' : String(count)}
          colour={RZ.light}
        />
      )}
      {common > 0 && (
        <g>
          <Words
            v={v}
            x={300}
            y={1720}
            size={40}
            text="BETTER VERSION"
            colour={RZ.light}
            o={common}
          />
          <Words
            v={v}
            x={780}
            y={1720}
            size={40}
            text="OTHER VERSION"
            colour={RZ.guardShade}
            o={common}
          />
        </g>
      )}
    </g>
  );
}

// ---- the crowd ----------------------------------------------------------------------------------------

const PEOPLE_LINE = Array.from({ length: 26 }, (_, i) => {
  const row = i % 2;
  return {
    x: -10 + (i / 26) * 1110 + 16 * rnd(i, 9401),
    row,
    h: 1 + 0.25 * rnd(i, 9402),
    dies: rnd(i, 9403) < 0.5,
    better: rnd(i, 9403) < 0.5 ? rnd(i, 9404) < 0.25 : rnd(i, 9404) < 0.68,
  };
});

/** A small person: hooded, standing. */
function Figure({
  x,
  y,
  s,
  fill,
  rim,
}: {
  x: number;
  y: number;
  s: number;
  fill: string;
  rim: string;
}) {
  const r = { fill, stroke: rim, strokeWidth: 2.4, paintOrder: 'stroke' as const };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -16 0 Q -18 -40 -11 -62 L 11 -62 Q 18 -40 16 0 Z" {...r} />
      <circle cx={0} cy={-72} r={11} {...r} />
    </g>
  );
}

/** l07: three continents' people on a road at dusk; half of them fade; the rest glow. */
function Crowd({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const half = s.has('half') ? runOf(s, 'half', 3) : -1;
  const lived = s.thing('lived', 0.7);
  const common = s.thing('common', 0.8);
  const glowA = s.has('glow-a') ? 1 : 0;
  const shadowX = half >= 0 ? lerp(1300, -300, smooth(clamp(half / 2.6))) : 1500;
  return (
    <g>
      <RZDeep t={t} light={v.P(860, 1000)} strength={0.35} seed={97} />
      <g transform={worldOf(v)}>
        <rect
          x={-300}
          y={-300}
          width={PW + 600}
          height={1500}
          fill={mix(RZ.far, RZ.her, 0.25)}
          opacity={0.5}
        />
        <CoverLight cx={700} cy={1080} r={1000} colour={RZ.her} strength={0.6} />
        <CoverLight cx={700} cy={1080} r={420} colour={RZ.light} strength={0.6} />
        <circle cx={700} cy={1090} r={80} fill={RZ.light} />
        <path
          d="M -300 1130 Q 200 1100 600 1120 Q 900 1135 1380 1110 L 1380 1240 L -300 1240 Z"
          fill={mix(RZ.far, RZ.deep, 0.35)}
        />
        <rect
          x={-300}
          y={1180}
          width={PW + 600}
          height={1200}
          fill={mix(RZ.floor, RZ.herCore, 0.2)}
        />
        {half >= 0 && <Tide edge={shadowX} dir="left" t={t} from={-300} to={2200} />}
        {half >= 0 && (
          <DeathHand x={shadowX + 430} y={700} s={1.5} t={t} open={clamp(half / 0.5)} />
        )}
        {/* the road */}
        <path
          d="M -300 1170 Q 540 1150 1380 1170 L 1380 1260 Q 540 1240 -300 1260 Z"
          fill={mix(RZ.floor, RZ.stranger, 0.3)}
        />
        {[0, 1, 2].map((row) =>
          PEOPLE_LINE.filter((p) => p.row === row).map((p, i) => {
            const y = 1180 + row * 50;
            const sc = (1.8 + row * 0.45) * p.h;
            const gone = p.dies ? smooth(clamp((p.x - shadowX) / 220)) : 0;
            const fill = p.dies ? mix(RZ.ink, RZ.strangerShade, gone * 0.5) : RZ.ink;
            return (
              <g key={`${row}-${i}`} opacity={1 - 0.88 * gone}>
                {!p.dies && lived > 0 && (
                  <CoverLight
                    cx={p.x}
                    cy={y - 50 * sc}
                    r={130}
                    colour={RZ.light}
                    strength={0.85 * lived}
                  />
                )}
                <Figure
                  x={p.x}
                  y={y + 70 * gone}
                  s={sc}
                  fill={!p.dies && lived > 0 ? mix(RZ.ink, RZ.herCore, 0.55 * lived) : fill}
                  rim={
                    p.dies
                      ? mix(RZ.herLight, RZ.strangerShade, gone)
                      : mix(RZ.herLight, RZ.light, lived)
                  }
                />
                {common > 0 && (
                  <g opacity={common}>
                    {p.better && (
                      <CoverLight
                        cx={p.x}
                        cy={y + 70 * gone - 40 * sc}
                        r={60 + 20 * glowA * Math.sin(t * 4 + i)}
                        colour={RZ.light}
                        strength={0.9}
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={y + 70 * gone - 40 * sc}
                      r={7 * sc}
                      fill={p.better ? RZ.lightSoft : RZ.strangerShade}
                    />
                  </g>
                )}
              </g>
            );
          }),
        )}
        <CoverSoft amount={24}>
          <path
            d={`M -300 ${PH + 200} L -300 1560 Q 200 1600 420 1720 Q 300 1840 320 ${PH + 200} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={14} seed={99} colour={RZ.herLight} />
      </g>
    </g>
  );
}

// ---- the recipe ----------------------------------------------------------------------------------------

/** A page of the recipe: lines of writing, one word that can differ. */
function Page({
  x,
  y,
  w,
  odd,
  tilt,
  o,
  label,
  colour,
}: {
  x: number;
  y: number;
  w: number;
  odd: string;
  tilt: number;
  o: number;
  label?: string;
  colour?: string;
}) {
  if (o <= 0) return null;
  const h = w * 1.3;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <CoverLight cx={0} cy={0} r={w} colour={RZ.lightSoft} strength={0.5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.05} fill={RZ.lightSoft} />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <rect
            x={-w * 0.38}
            y={-h * 0.36 + i * h * 0.1}
            width={w * (0.3 + 0.4 * rnd(i, 9501))}
            height={w * 0.035}
            rx={w * 0.02}
            fill={RZ.guardCore}
            opacity={0.5}
          />
          {i === 3 && (
            <rect
              x={w * 0.05}
              y={-h * 0.36 + i * h * 0.1 - w * 0.015}
              width={w * 0.3}
              height={w * 0.065}
              rx={w * 0.03}
              fill={odd}
            />
          )}
        </g>
      ))}
      {label && (
        <text
          x={0}
          y={h / 2 + w * 0.2}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={w * 0.16}
          fill={colour ?? RZ.lightSoft}
          stroke={RZ.ink}
          strokeWidth={w * 0.02}
          paintOrder="stroke"
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** l08 and l10: a cell lifting a page of its recipe; two versions; the page falls as a drop. */
function Recipe({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const page = s.thing('page', 0.8);
  const versions = s.thing('versions', 0.7);
  const drop = s.has('drop') ? runOf(s, 'drop', 0) : -1;
  const fold = drop >= 0 ? smooth(clamp(drop / 0.5)) : 0;
  const fall = drop >= 0 ? clamp((drop - 0.35) / 0.6) : 0;
  const win = drop >= 0 ? smooth(clamp((drop - 1.0) / 0.8)) : 0;
  const ring = drop >= 0 ? clamp((drop - 0.95) / 0.5) : 0;
  const dropY = lerp(700, 1515, fall * fall);
  const el = (x: number, y: number, rx: number, ry: number) =>
    `M ${x - rx} ${y} A ${rx} ${ry} 0 1 0 ${x + rx} ${y} A ${rx} ${ry} 0 1 0 ${x - rx} ${y} Z`;
  const [cx, cy] = [540, 960];
  return (
    <g>
      <RZDeep t={t} light={v.P(540, 700)} strength={0.3} seed={101} />
      <g transform={worldOf(v)}>
        {/* far cells, soft */}
        <CoverSoft amount={12}>
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              cx={rnd(i, 9601) * PW}
              cy={200 + rnd(i, 9602) * 1100}
              r={70 + 60 * rnd(i, 9603)}
              fill={RZ.himShade}
              opacity={0.25}
            />
          ))}
        </CoverSoft>
        {/* the cell: its skin, the little parts inside, the round middle that keeps the recipe */}
        <g opacity={1 - 0.6 * fold}>
          <CoverLight cx={cx} cy={cy} r={420} colour={RZ.him} strength={0.35} />
          <path d={el(cx, cy, 310, 290)} fill={RZ.him} opacity={0.22} />
          <path
            d={el(cx, cy, 310, 290)}
            fill="none"
            stroke={RZ.himLight}
            strokeWidth={12}
            opacity={0.65}
          />
          {Array.from({ length: 9 }, (_, i) => {
            const a = (i / 9) * Math.PI * 2 + 0.3;
            const r = 205 + 25 * rnd(i, 9801);
            return (
              <path
                key={i}
                d={el(
                  cx + Math.cos(a) * r,
                  cy + Math.sin(a) * r * 0.92,
                  26 + 14 * rnd(i, 9802),
                  14 + 6 * rnd(i, 9803),
                )}
                fill={i % 3 ? RZ.himShade : RZ.green}
                opacity={0.7}
                transform={`rotate(${a * 57 + 20 * Math.sin(t + i)} ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r * 0.92})`}
              />
            );
          })}
          <Toned
            d={el(cx, cy, 125, 120)}
            fill={RZ.himShade}
            shade={RZ.himCore}
            light={RZ.himLight}
            size={260}
          />
        </g>
        {/* the page, lifted out of the middle; then two versions side by side */}
        {fold < 1 && (
          <g opacity={1 - fold}>
            <Page
              x={lerp(cx, 330, versions)}
              y={lerp(cy, 700, page) - 20 * Math.sin(t * 1.4)}
              w={lerp(80, 260, page) * (1 - 0.6 * fold)}
              odd={RZ.light}
              tilt={-4 * versions}
              o={page}
              label={versions > 0 ? 'VERSION A' : undefined}
              colour={RZ.light}
            />
            <Page
              x={lerp(cx, 750, versions)}
              y={700 - 20 * Math.sin(t * 1.4 + 1)}
              w={260 * (1 - 0.6 * fold)}
              odd={RZ.strangerShade}
              tilt={4}
              o={versions}
              label="VERSION B"
            />
          </g>
        )}
        {/* the skin below: its top layer of flat cells, the soft layer under it, a vessel */}
        <path
          d={`M -300 1520 Q 270 ${1500 + 6 * Math.sin(t)} 540 1515 Q 810 1530 1380 1505 L 1380 2600 L -300 2600 Z`}
          fill={mix(RZ.herShade, RZ.herCore, 0.25)}
        />
        <path
          d={`M -300 1520 Q 270 ${1500 + 6 * Math.sin(t)} 540 1515 Q 810 1530 1380 1505 L 1380 1600 Q 540 1610 -300 1615 Z`}
          fill={RZ.herLight}
        />
        {Array.from({ length: 16 }, (_, i) => (
          <rect
            key={i}
            x={-300 + i * 110}
            y={1545 + 8 * Math.sin(i)}
            width={100}
            height={34}
            rx={16}
            fill={RZ.her}
            opacity={0.55}
          />
        ))}
        <path
          d="M -300 1900 Q 200 1820 560 1960 Q 900 2080 1380 1960"
          stroke={RZ.herCore}
          strokeWidth={60}
          fill="none"
          opacity={0.6}
        />
        <path
          d="M -300 1900 Q 200 1820 560 1960 Q 900 2080 1380 1960"
          stroke={RZ.her}
          strokeWidth={22}
          fill="none"
          opacity={0.5}
        />
        {Array.from({ length: 30 }, (_, i) => (
          <circle
            key={i}
            cx={rnd(i, 9701) * PW}
            cy={1640 + rnd(i, 9702) * 700}
            r={4 + 5 * rnd(i, 9703)}
            fill={RZ.herCore}
            opacity={0.35}
          />
        ))}
        {/* the drop, falling into it */}
        {drop >= 0 && fall < 1 && (
          <g>
            <CoverLight cx={cx} cy={dropY} r={140} colour={RZ.light} strength={0.85} />
            <path
              d={`M ${cx} ${dropY - 50} Q ${cx + 36} ${dropY} ${cx} ${dropY + 36} Q ${cx - 36} ${dropY} ${cx} ${dropY - 50} Z`}
              fill={RZ.lightSoft}
              opacity={fold}
            />
          </g>
        )}
        {ring > 0 && ring < 1 && (
          <path
            d={el(cx, 1515, 40 + 420 * ring, 12 + 90 * ring)}
            fill="none"
            stroke={RZ.lightSoft}
            strokeWidth={8}
            opacity={1 - ring}
          />
        )}
        {/* the window it opens on the cells inside */}
        {win > 0 && (
          <g>
            <defs>
              <clipPath id={`${id}w`}>
                <circle cx={cx} cy={1780} r={440 * win} />
              </clipPath>
            </defs>
            <CoverLight cx={cx} cy={1780} r={600 * win} colour={RZ.glow} strength={0.5} />
            <circle cx={cx} cy={1780} r={440 * win + 12} fill={RZ.glow} opacity={0.8} />
            <g clipPath={`url(#${id}w)`}>
              <g transform={`translate(${cx - 500} ${1780 - 890}) scale(${1000 / 1080})`}>
                <RZCells t={t} />
              </g>
            </g>
          </g>
        )}
        <RZMotes t={t} n={16} seed={103} />
      </g>
    </g>
  );
}

// ---- told plainly (2026-11-23, after the phrase study of Kurzgesagt's Shorts): one phrase, one
// thing, big, on a plain ground in Deep sea glow; each word that matters its own object or action,
// on its word; abstract ideas as a small concrete scene; a steady frame; faces. ----------------------

/** The plain ground: the deep, one soft pool of light behind the subject, a few motes. No mist. */
function Ground({ v, t, at, colour = RZ.light }: { v: View; t: number; at: Pt; colour?: string }) {
  return (
    <g>
      <rect width={v.W} height={v.H} fill={RZ.deep} />
      <rect width={v.W} height={v.H} fill={RZ.bgLow} opacity={0.45} />
      <g transform={worldOf(v)}>
        <CoverLight cx={at[0]} cy={at[1]} r={760} colour={colour} strength={0.22} />
        <RZMotes t={t} n={10} seed={131} />
      </g>
    </g>
  );
}

/** A name or a number as a designed thing: a pill badge. */
function Badge({
  v,
  x,
  y,
  text,
  size = 44,
  colour = RZ.light,
  o = 1,
}: {
  v: View;
  x: number;
  y: number;
  text: string;
  size?: number;
  colour?: string;
  o?: number;
}) {
  if (o <= 0) return null;
  const [px, py] = v.P(x, y);
  const fs = size * pxu(v) * v.k;
  const w = fs * (0.62 * text.length + 1.4);
  return (
    <g opacity={o} transform={`translate(${px} ${py}) scale(${0.85 + 0.15 * smooth(o)})`}>
      <rect
        x={-w / 2}
        y={-fs * 0.85}
        width={w}
        height={fs * 1.6}
        rx={fs * 0.8}
        fill={RZ.ink}
        stroke={colour}
        strokeWidth={fs * 0.08}
      />
      <text
        x={0}
        y={fs * 0.3}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={fs}
        fill={colour}
      >
        {text}
      </text>
    </g>
  );
}

/** The plague (treatment.md): a low, rolling dark smoke with two glowing red eyes, the same in
 * every scene. Its middle at (x, y), about 600 units across at s = 1; `open` 0 to 1 opens the
 * eyes. (`rot` is kept for the callers of the old hand and leans it a little.) */
export function DeathHand({
  x,
  y,
  s,
  rot = 0,
  t,
  open = 1,
}: {
  x: number;
  y: number;
  s: number;
  rot?: number;
  t: number;
  open?: number;
}) {
  // Angry (Biku, 2026-11-24): a straight lid slanting down toward the middle, a narrow slit, a
  // heavy brow pressing on it. Outer corner at -x, inner corner at +x.
  const eye = (ex: number, flip: number) => (
    <g transform={`translate(${ex} -20) scale(${flip} 1)`}>
      <CoverLight cx={0} cy={4} r={130} colour={RZ.her} strength={0.95 * open} />
      <path
        d={`M -68 ${-26 * open} L 62 ${10 * open} Q 0 ${44 * open} -68 ${-26 * open} Z`}
        fill={RZ.herShade}
      />
      <path
        d={`M -46 ${-15 * open} L 42 ${8 * open} Q 0 ${30 * open} -46 ${-15 * open} Z`}
        fill={RZ.her}
      />
      <ellipse cx={-2} cy={8 * open} rx={6} ry={11 * open} fill={RZ.lightSoft} />
      <path
        d={`M -104 ${-40 - 22 * open} L 80 ${-4 + 2 * open} L 76 ${14} L -108 ${-30 - 6 * open} Z`}
        fill={RZ.deep}
        stroke={RZ.herCore}
        strokeWidth={4}
      />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot * 0.15}) scale(${s})`}>
      {/* a sick pale edge so the dark reads against the dark */}
      <CoverSoft amount={34}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * 6.283;
          return (
            <circle
              key={i}
              cx={Math.cos(a) * 240}
              cy={Math.sin(a) * 170 - 20}
              r={150}
              fill={mix(RZ.strangerShade, RZ.greenShade, 0.3)}
              opacity={0.7}
            />
          );
        })}
      </CoverSoft>
      <CoverSoft amount={18}>
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * 6.283 + 0.3;
          const d = 150 + 70 * rnd(i, 8801);
          return (
            <circle
              key={i}
              cx={Math.cos(a) * d * 1.3 + 16 * Math.sin(t * 1.1 + i)}
              cy={Math.sin(a) * d * 0.85 + 14 * Math.sin(t * 0.9 + i * 2) - 20}
              r={120 + 60 * rnd(i, 8802)}
              fill={RZ.ink}
            />
          );
        })}
        <ellipse cx={0} cy={-10} rx={270} ry={190} fill={RZ.ink} />
        {/* it trails and reaches */}
        {Array.from({ length: 5 }, (_, i) => (
          <circle
            key={i}
            cx={-260 - 70 * i + 20 * Math.sin(t + i)}
            cy={120 + 40 * i}
            r={110 - 14 * i}
            fill={RZ.ink}
            opacity={0.9 - 0.12 * i}
          />
        ))}
      </CoverSoft>
      <CoverSoft amount={7}>
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * 6.283;
          const d = 250 + 30 * Math.sin(t * 1.2 + i * 1.7);
          return (
            <circle
              key={i}
              cx={Math.cos(a) * d * 1.25}
              cy={Math.sin(a) * d * 0.8 - 20}
              r={92 + 22 * Math.sin(t * 0.9 + i)}
              fill={mix(RZ.ink, RZ.strangerCore, i % 2 ? 0.75 : 0.5)}
            />
          );
        })}
        <ellipse cx={0} cy={-20} rx={290} ry={185} fill={RZ.ink} />
      </CoverSoft>
      {eye(-92, 1)}
      {eye(92, -1)}
    </g>
  );
}

/** A fingerprint: dark rings, pressed into something. */
export function Print({ x, y, s, rot, o }: { x: number; y: number; s: number; rot: number; o: number }) {
  if (o <= 0) return null;
  return (
    <g
      opacity={o}
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1.25 - 0.25 * smooth(o))})`}
      fill="none"
      stroke={RZ.ink}
      strokeWidth={7}
      strokeLinecap="round"
    >
      <ellipse rx={40} ry={54} fill={RZ.ink} fillOpacity={0.25} />
      {[10, 20, 30, 40].map((r) => (
        <path
          key={r}
          d={`M ${-r} ${r * 0.5} Q ${-r} ${-r * 1.35} 0 ${-r * 1.35} Q ${r} ${-r * 1.35} ${r} ${r * 0.5}`}
        />
      ))}
      <path d="M -4 6 Q 0 -6 4 6" />
    </g>
  );
}

/* ---- places behind the people (2026-11-24, from the review Biku pasted: the people floated in an
   empty dark, stood stiff, and badges competed with the captions). Every scene now has a place,
   the people blink, breathe, look and hold things, and words live inside the scene. ---- */

export const blinkAt = (t: number, k = 0) => Math.max(0, 1 - Math.abs(((t * 0.31 + k) % 1) - 0.5) / 0.03);

/** Today, at night: a dim room, a window on the city, a shelf, the floor. */
function TodayRoom({ t, floorY = 1560 }: { t: number; floorY?: number }) {
  const wall = mix(RZ.bgLow, RZ.far, 0.22);
  return (
    <g>
      <rect x={-400} y={-400} width={PW + 800} height={floorY + 400} fill={wall} />
      {/* the window and the city lights */}
      <rect x={640} y={300} width={380} height={560} rx={8} fill={RZ.ink} />
      <rect x={656} y={316} width={348} height={528} fill={mix(RZ.deep, RZ.himCore, 0.45)} />
      {Array.from({ length: 30 }, (_, i) => (
        <rect
          key={i}
          x={666 + rnd(i, 9901) * 320}
          y={560 + rnd(i, 9902) * 270}
          width={10}
          height={14}
          fill={i % 3 ? RZ.light : RZ.himLight}
          opacity={0.35 + 0.4 * rnd(i, 9903) * (0.8 + 0.2 * Math.sin(t + i))}
        />
      ))}
      <path
        d="M 656 600 L 720 540 L 760 600 L 820 500 L 880 600 L 940 560 L 1004 600 L 1004 844 L 656 844 Z"
        fill={RZ.ink}
        opacity={0.55}
      />
      <rect x={826} y={300} width={14} height={560} fill={RZ.ink} />
      <rect x={600} y={290} width={80} height={600} rx={20} fill={mix(RZ.herCore, RZ.deep, 0.45)} />
      <CoverLight cx={830} cy={600} r={420} colour={RZ.him} strength={0.18} />
      {/* a shelf and a frame on the left */}
      <rect x={40} y={520} width={300} height={16} fill={RZ.farShade} />
      <rect x={70} y={440} width={60} height={80} rx={6} fill={mix(RZ.her, RZ.deep, 0.5)} />
      <rect x={150} y={460} width={40} height={60} rx={6} fill={mix(RZ.green, RZ.deep, 0.5)} />
      <rect x={80} y={180} width={200} height={150} rx={8} fill={RZ.farShade} />
      <rect x={-400} y={floorY} width={PW + 800} height={900} fill={mix(RZ.floor, RZ.deep, 0.35)} />
      <rect x={-400} y={floorY} width={PW + 800} height={10} fill={RZ.farShade} />
    </g>
  );
}

/** A library at night: shelves of old books, a desk lamp's warm pool. */
function Library({ t, floorY = 1560 }: { t: number; floorY?: number }) {
  const spines = [RZ.her, RZ.him, RZ.green, RZ.light, RZ.herShade, RZ.guardShade];
  return (
    <g>
      <rect
        x={-400}
        y={-400}
        width={PW + 800}
        height={floorY + 400}
        fill={mix(RZ.bgLow, RZ.herCore, 0.18)}
      />
      {[300, 560, 820, 1080, 1340].map((sy, r) => (
        <g key={r}>
          <rect x={-60} y={sy} width={1200} height={20} fill={mix(RZ.herCore, RZ.deep, 0.4)} />
          {Array.from({ length: 22 }, (_, i) => {
            const h = 150 + 70 * rnd(i, 9910 + r);
            return (
              <rect
                key={i}
                x={-40 + i * 52}
                y={sy - h}
                width={44}
                height={h}
                rx={4}
                fill={mix(spines[(i + r) % 6] as string, RZ.deep, 0.62)}
              />
            );
          })}
        </g>
      ))}
      <CoverLight
        cx={900}
        cy={1180}
        r={700}
        colour={RZ.light}
        strength={0.32 + 0.02 * Math.sin(t * 3)}
      />
      <rect
        x={-400}
        y={floorY}
        width={PW + 800}
        height={900}
        fill={mix(RZ.floor, RZ.herCore, 0.25)}
      />
    </g>
  );
}

/** A lab at night: shelves of glassware, a big screen on the wall, a bench. */
function LabRoom({ t, floorY = 1640 }: { t: number; floorY?: number }) {
  return (
    <g>
      <rect
        x={-400}
        y={-400}
        width={PW + 800}
        height={floorY + 400}
        fill={mix(RZ.bgLow, RZ.far, 0.2)}
      />
      {[260, 440].map((sy, r) => (
        <g key={r}>
          <rect x={-60} y={sy} width={420} height={12} fill={RZ.farShade} />
          {Array.from({ length: 6 }, (_, i) => (
            <rect
              key={i}
              x={-30 + i * 64}
              y={sy - 70 - 30 * rnd(i, 9920 + r)}
              width={40}
              height={70 + 30 * rnd(i, 9920 + r)}
              rx={10}
              fill={i % 2 ? mix(RZ.haze, RZ.deep, 0.6) : mix(RZ.her, RZ.deep, 0.6)}
            />
          ))}
        </g>
      ))}
      <rect x={-400} y={floorY - 140} width={PW + 800} height={30} fill={RZ.farShade} />
      <rect
        x={-400}
        y={floorY - 110}
        width={PW + 800}
        height={1000}
        fill={mix(RZ.floor, RZ.deep, 0.3)}
      />
      <RZMotes t={t} n={8} seed={141} />
    </g>
  );
}

/** A churchyard at night: the moon, the church with one lit window, bare trees, a stone wall. */
function Churchyard({ t, groundY = 1180 }: { t: number; groundY?: number }) {
  return (
    <g>
      <rect
        x={-400}
        y={-400}
        width={PW + 800}
        height={groundY + 400}
        fill={mix(RZ.deep, RZ.bgLow, 0.6)}
      />
      <CoverLight cx={860} cy={300} r={520} colour={RZ.lightSoft} strength={0.3} />
      <circle cx={860} cy={300} r={70} fill={RZ.lightSoft} />
      <circle cx={885} cy={285} r={60} fill={RZ.deep} opacity={0.25} />
      <g fill={mix(RZ.ink, RZ.far, 0.35)}>
        <rect x={110} y={560} width={260} height={groundY - 560} />
        <path d="M 90 560 L 240 420 L 390 560 Z" />
        <rect x={330} y={360} width={90} height={groundY - 360} />
        <path d="M 316 360 L 375 200 L 434 360 Z" />
      </g>
      <path d="M 210 700 L 210 640 Q 240 600 270 640 L 270 700 Z" fill={RZ.light} opacity={0.75} />
      <CoverLight cx={240} cy={660} r={140} colour={RZ.light} strength={0.5} />
      {[
        [620, 1.0],
        [1010, 0.8],
      ].map(([x, k], i) => (
        <g
          key={i}
          stroke={RZ.ink}
          strokeLinecap="round"
          fill="none"
          transform={`translate(${x} ${groundY}) scale(${k})`}
        >
          <path d="M 0 0 L 0 -380" strokeWidth={28} />
          <path d={`M 0 -250 Q -70 -330 -120 -${360 + 6 * Math.sin(t + i)}`} strokeWidth={14} />
          <path d={`M 0 -300 Q 60 -380 110 -${420 + 6 * Math.sin(t * 1.2 + i)}`} strokeWidth={12} />
          <path d="M 0 -360 Q -20 -420 -50 -470" strokeWidth={9} />
        </g>
      ))}
      <rect
        x={-400}
        y={groundY - 60}
        width={PW + 800}
        height={60}
        fill={mix(RZ.stranger, RZ.deep, 0.6)}
      />
      <rect
        x={-400}
        y={groundY}
        width={PW + 800}
        height={1200}
        fill={mix(RZ.greenCore, RZ.deep, 0.55)}
      />
    </g>
  );
}

/** One wall panel of a year, behind a person in the line from 1349 to you. */
function EraWall({
  x,
  top,
  bottom,
  era,
  t,
}: {
  x: number;
  top: number;
  bottom: number;
  era: number;
  t: number;
}) {
  const w = 330;
  const fills = [
    mix(WALL, RZ.deep, 0.3),
    mix(WALL, RZ.deep, 0.25),
    mix(RZ.guardShade, RZ.deep, 0.55),
    mix(RZ.her, RZ.deep, 0.72),
    mix(RZ.him, RZ.deep, 0.72),
    mix(RZ.bgLow, RZ.far, 0.22),
  ];
  const wx = x - 70;
  const wy = top + 120;
  return (
    <g>
      <rect x={x - w / 2} y={top} width={w} height={bottom - top} fill={fills[era]} />
      {era <= 1 && (
        <g stroke={BEAM} strokeWidth={16}>
          <line x1={x - w / 2} y1={top + 40} x2={x + w / 2} y2={top + 40} />
          <line x1={x - w / 2 + 20} y1={top} x2={x - w / 2 + 20} y2={bottom} />
          <line x1={x - w / 2 + 20} y1={bottom - 200} x2={x + w / 2 - 20} y2={top + 60} />
        </g>
      )}
      {/* its window or its lamp */}
      {era <= 1 && (
        <g>
          <rect x={wx} y={wy} width={120} height={140} fill={mix(RZ.deep, RZ.himCore, 0.4)} />
          <rect x={wx - 40} y={wy} width={40} height={140} fill={BEAM} />
          <rect x={wx + 120} y={wy} width={40} height={140} fill={BEAM} />
        </g>
      )}
      {era === 2 && (
        <g>
          <rect x={wx} y={wy} width={140} height={180} fill={mix(RZ.deep, RZ.himCore, 0.4)} />
          <path
            d={`M ${wx} ${wy} L ${wx + 140} ${wy + 180} M ${wx + 140} ${wy} L ${wx} ${wy + 180} M ${wx + 70} ${wy} L ${wx + 140} ${wy + 90} L ${wx + 70} ${wy + 180} L ${wx} ${wy + 90} Z`}
            stroke={RZ.ink}
            strokeWidth={5}
            fill="none"
          />
        </g>
      )}
      {era === 3 && (
        <g>
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={x - w / 2 + i * 42}
              y={top}
              width={14}
              height={bottom - top}
              fill={RZ.ink}
              opacity={0.12}
            />
          ))}
          <CoverLight
            cx={x + 90}
            cy={wy + 40}
            r={140}
            colour={RZ.light}
            strength={0.6 + 0.08 * Math.sin(t * 8)}
          />
          <path
            d={`M ${x + 90} ${wy + 20} L ${x + 76} ${wy + 60} L ${x + 104} ${wy + 60} Z`}
            fill={RZ.lightSoft}
          />
        </g>
      )}
      {era >= 4 && (
        <g>
          <rect x={wx} y={wy} width={170} height={200} fill={mix(RZ.deep, RZ.himCore, 0.45)} />
          {Array.from({ length: 10 }, (_, i) => (
            <rect
              key={i}
              x={wx + 10 + rnd(i, 9930 + era) * 150}
              y={wy + 90 + rnd(i, 9940 + era) * 100}
              width={8}
              height={12}
              fill={RZ.light}
              opacity={0.6}
            />
          ))}
          {era === 4 &&
            Array.from({ length: 7 }, (_, i) => (
              <rect
                key={i}
                x={wx}
                y={wy + i * 22}
                width={170}
                height={8}
                fill={RZ.farShade}
                opacity={0.8}
              />
            ))}
        </g>
      )}
    </g>
  );
}

/** A headstone, its foot at (x, y); `lit` warms it. */
function Stone({ x, y, s, lit = 0 }: { x: number; y: number; s: number; lit?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lit > 0 && <CoverLight cx={0} cy={-110} r={260} colour={RZ.light} strength={0.7 * lit} />}
      <path
        d="M -80 0 L -80 -150 Q -80 -230 0 -230 Q 80 -230 80 -150 L 80 0 Z"
        fill={mix(RZ.guardShade, RZ.light, 0.35 * lit)}
      />
      <path d="M -80 0 L -80 -150 Q -80 -230 0 -230 L 0 0 Z" fill={RZ.guard} opacity={0.45} />
      <path
        d="M -30 -150 L 30 -150 M 0 -180 L 0 -90"
        stroke={RZ.guardCore}
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.6}
      />
    </g>
  );
}

/** A white blood cell as it looks: a soft ruffled body, a lobed middle, small grains; with a face. */
export function ImmuneCell({
  r,
  t,
  worried,
  prints,
  prints2,
}: {
  r: number;
  t: number;
  worried: boolean;
  prints: number;
  prints2: number;
}) {
  const n = 64;
  const d =
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const rr =
        r *
        (1 +
          0.05 * Math.sin(9 * a + t * 2) +
          0.04 * Math.sin(5 * a - t) +
          (a > 5.3 && a < 6.0 ? 0.16 * Math.sin(((a - 5.3) / 0.7) * Math.PI) : 0));
      return `${i ? 'L' : 'M'} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
    }).join(' ') + ' Z';
  return (
    <g>
      <Toned d={d} fill={RZ.guard} shade={RZ.guardShade} light={RZ.guardLight} size={r * 2} />
      {/* the lobed middle, low in the cell, and its grains */}
      <g fill={mix(RZ.himShade, RZ.guardCore, 0.4)} opacity={0.55}>
        <circle cx={-r * 0.38} cy={r * 0.42} r={r * 0.2} />
        <circle cx={-r * 0.08} cy={r * 0.52} r={r * 0.22} />
        <circle cx={r * 0.26} cy={r * 0.44} r={r * 0.18} />
      </g>
      {Array.from({ length: 14 }, (_, i) => (
        <circle
          key={i}
          cx={(rnd(i, 9950) - 0.5) * r * 1.3}
          cy={(rnd(i, 9951) - 0.1) * r * 0.8}
          r={r * 0.025}
          fill={RZ.guardCore}
          opacity={0.35}
        />
      ))}
      <Print x={-r * 0.5} y={r * 0.05} s={r / 180} rot={-18} o={prints} />
      <Print x={r * 0.5} y={-r * 0.02} s={(r / 180) * 0.9} rot={22} o={prints2} />
      <circle cx={-r * 0.28} cy={-r * 0.32} r={r * (worried ? 0.11 : 0.09)} fill={RZ.ink} />
      <circle cx={r * 0.28} cy={-r * 0.32} r={r * (worried ? 0.11 : 0.09)} fill={RZ.ink} />
      <circle cx={-r * 0.25} cy={-r * 0.35} r={r * 0.035} fill={RZ.guardLight} />
      <circle cx={r * 0.31} cy={-r * 0.35} r={r * 0.035} fill={RZ.guardLight} />
      <g stroke={RZ.ink} strokeWidth={r * 0.045} strokeLinecap="round" fill="none">
        {worried ? (
          <g>
            <path d={`M ${-r * 0.44} ${-r * 0.55} L ${-r * 0.18} ${-r * 0.49}`} />
            <path d={`M ${r * 0.44} ${-r * 0.55} L ${r * 0.18} ${-r * 0.49}`} />
            <ellipse cx={0} cy={-r * 0.1} rx={r * 0.07} ry={r * 0.09} fill={RZ.ink} />
          </g>
        ) : (
          <path d={`M ${-r * 0.12} ${-r * 0.13} Q 0 ${-r * 0.04} ${r * 0.12} ${-r * 0.13}`} />
        )}
      </g>
    </g>
  );
}

/** l01: you, at night in your room; behind you the smoke gathers and its red eyes open, and you
 * turn; a lens on your chest opens on one of your immune cells; the smoke has hold of it, lets
 * go, and its fingerprints stay. */
function PYou({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const lens = s.thing('lens', 0.5);
  const grip = s.has('grip') ? Math.max(0, s.since('grip')) : -1;
  const prints = s.thing('prints', 0.35);
  const prints2 = s.has('prints') ? clamp((s.since('prints') - 0.15) / 0.35) : 0;
  const [cx, cy] = [540, 1180];
  const r = (grip >= 0 ? 205 + 600 * smooth(clamp(grip / 1.2)) : 205) * smooth(lens);
  const letGo = s.has('prints') ? smooth(clamp(s.since('prints') / 0.6)) : 0;
  const away = s.has('death') ? smooth(clamp(s.since('death') / 1.0)) : 0;
  const eyes = grip < 0 ? smooth(clamp((s.local / s.fps - 0.5) / 0.5)) : 1;
  const turned = smooth(clamp((s.local / s.fps - 0.8) / 0.6));
  return (
    <g>
      <Ground v={v} t={t} at={[160, 900]} colour={RZ.him} />
      <g transform={worldOf(v)}>
        <TodayRoom t={t} floorY={1900} />
        {grip < 0 && !s.has('quiet') && (
          <DeathHand
            x={640}
            y={lerp(1150, 640, smooth(clamp(s.local / s.fps / 1.2)))}
            s={1.5}
            t={t}
            open={eyes}
          />
        )}
        <RZPerson
          look={PEOPLE.son}
          pose={{
            ...POSES.stand,
            headTurn: grip < 0 ? -26 * turned : 0,
            nod: lens > 0 ? 14 : -4 * turned,
          }}
          yaw={0}
          mood={lens > 0 ? 'wonder' : turned > 0.3 ? 'fear' : 'calm'}
          gaze={lens > 0 ? [0, 1.4] : [-1.2 * turned, -0.6 * turned]}
          blink={blinkAt(t)}
          t={t}
          x={540}
          ground={1900}
          s={1.25}
        />
        {lens > 0 && (
          <g>
            <defs>
              <clipPath id={`${id}l`}>
                <circle cx={cx} cy={cy} r={r} />
              </clipPath>
            </defs>
            <circle cx={cx} cy={cy} r={r + 12} fill={RZ.glow} />
            <g clipPath={`url(#${id}l)`}>
              <rect x={cx - 1200} y={cy - 1200} width={2400} height={2400} fill={RZ.cellsLow} />
              <CoverLight cx={cx} cy={cy} r={520} colour={RZ.him} strength={0.5} />
              {Array.from({ length: 9 }, (_, i) => {
                const a = (i / 9) * 6.28 + 0.4;
                const d = 330 + 60 * rnd(i, 7801);
                return (
                  <circle
                    key={i}
                    cx={cx + Math.cos(a) * d + 8 * Math.sin(t + i)}
                    cy={cy + Math.sin(a) * d * 1.3}
                    r={70 + 30 * rnd(i, 7802)}
                    fill={RZ.himShade}
                    opacity={0.45}
                  />
                );
              })}
              <g transform={`translate(${cx} ${cy + 4 * Math.sin(t * 1.5)}) scale(0.7)`}>
                <ImmuneCell r={170} t={t} worried={prints > 0} prints={prints} prints2={prints2} />
              </g>
              {grip >= 0 && (
                <DeathHand
                  x={cx + 30 + 200 * away}
                  y={cy - 110 - 110 * letGo - 380 * away}
                  s={0.5}
                  t={t}
                />
              )}
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

/** l02: a street of 1349 at night, candles in the windows; three people it spared look up as the
 * smoke passes over and goes; they turn to each other; the mother holds out a gift to us, and a
 * price tag swings out of it. */
function PSpared({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const gone = s.has('leave') ? smooth(clamp(s.since('leave') / 1.0)) : 0;
  const gift = s.has('gift2') ? smooth(clamp(s.since('gift2') / 0.5)) : 0;
  const tag = s.thing('tag2', 0.4);
  const mood = gone > 0.5 ? 'smile' : 'fear';
  const up: Pt = gone > 0.5 ? [0, 0] : [0.5, -1.6];
  return (
    <g>
      <Ground v={v} t={t} at={[540, 900]} colour={RZ.light} />
      <g transform={worldOf(v)}>
        <rect x={-400} y={-400} width={PW + 800} height={2800} fill={mix(RZ.deep, RZ.bgLow, 0.5)} />
        <House x={-120} y={1380} w={400} h={900} fog={0.3} lamp={0.7} />
        <House x={330} y={1360} w={420} h={960} fog={0.25} lamp={0.4 + 0.5 * gone} />
        <House x={800} y={1380} w={400} h={880} fog={0.3} lamp={0.8} />
        <rect
          x={-400}
          y={1380}
          width={PW + 800}
          height={900}
          fill={mix(RZ.floor, RZ.stranger, 0.2)}
        />
        {Array.from({ length: 8 }, (_, i) => (
          <line
            key={i}
            x1={-400}
            y1={1400 + i * i * 9}
            x2={PW + 400}
            y2={1400 + i * i * 9}
            stroke={RZ.ink}
            strokeWidth={3}
            opacity={0.3}
          />
        ))}
        <DeathHand x={560 + 900 * gone} y={430 - 500 * gone} s={1.1} rot={10 + 20 * gone} t={t} />
        <RZPerson
          look={PEOPLE.grandmother}
          pose={POSES.stand}
          yaw={-14}
          mood={mood}
          gaze={gone > 0.5 ? [-1, 0] : up}
          blink={blinkAt(t, 0.3)}
          t={t + 1}
          x={860}
          ground={1640}
          s={0.92}
        />
        <RZPerson
          look={PEOPLE.man}
          pose={POSES.stand}
          yaw={14}
          mood={mood}
          gaze={gone > 0.5 ? [1, 0] : up}
          blink={blinkAt(t, 0.6)}
          t={t + 2}
          x={220}
          ground={1640}
          s={1.0}
        />
        <RZPerson
          look={PEOPLE.mother}
          pose={gift > 0 ? POSES.hold : POSES.stand}
          yaw={0}
          mood={mood}
          gaze={gift > 0 ? [0, 0.3] : up}
          blink={blinkAt(t)}
          t={t}
          x={540}
          ground={1660}
          s={1.08}
          held={
            gift > 0
              ? (h) => {
                  const gx = (h.near[0] + h.far[0]) / 2;
                  const gy = (h.near[1] + h.far[1]) / 2 - 60;
                  return (
                    <g opacity={gift}>
                      <Gift x={gx} y={gy} size={1.1 * (0.6 + 0.4 * gift)} t={t} tag={0} />
                      {tag > 0 && (
                        <g opacity={tag}>
                          <line
                            x1={gx + 50}
                            y1={gy - 70}
                            x2={gx + 210}
                            y2={gy + 20}
                            stroke={RZ.lightSoft}
                            strokeWidth={5}
                          />
                          <g
                            transform={`translate(${gx + 220} ${gy + 20}) rotate(${12 * Math.sin(t * 2)}) scale(${1.6 * (0.7 + 0.3 * smooth(tag))})`}
                          >
                            <path d="M -46 0 L 46 0 L 46 120 L -46 120 Z" fill={RZ.guard} />
                            <path d="M -46 0 L 0 -30 L 46 0 Z" fill={RZ.guard} />
                            <circle cx={0} cy={-8} r={8} fill={RZ.bgLow} />
                            <text
                              x={0}
                              y={92}
                              textAnchor="middle"
                              fontFamily={font}
                              fontWeight={800}
                              fontSize={84}
                              fill={RZ.herShade}
                            >
                              ?
                            </text>
                          </g>
                        </g>
                      )}
                    </g>
                  );
                }
              : undefined
          }
        />
      </g>
    </g>
  );
}

/** l03: an old history book alone on a desk under a lamp, open at 1349 with the plague drawn on its
 * left page (Biku, 2026-11-24: "you can just make a good looking book that's being closed without
 * the person"). A page turns on "seven hundred years ago"; on "just history" the left half swings
 * over and shuts, dust puffs, and the closed book slides to the middle: HISTORY on its cover. */
function PBook({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const turn = s.has('ago') ? smooth(clamp(s.since('ago') / 0.7)) : 0;
  const shutU = s.has('shut') ? smooth(clamp(s.since('shut') / 0.55)) : 0;
  const settle = s.has('shut') ? smooth(clamp((s.since('shut') - 0.5) / 0.5)) : 0;
  const dust = s.has('shut') ? clamp((s.since('shut') - 0.5) / 1.0) : 0;
  const spine = 540;
  const cy = 900;
  const pw = 400;
  const ph = 540;
  const paper = mix(RZ.lightSoft, RZ.herShade, 0.18);
  const paperShade = mix(RZ.lightSoft, RZ.herShade, 0.38);
  const cover = mix(RZ.herCore, RZ.her, 0.2);
  const coverDark = mix(RZ.herCore, RZ.ink, 0.35);
  const ink = RZ.herCore;
  const top = cy - ph / 2;
  // the left half swings over the spine: its width goes 1 to -1
  const fold = 1 - 2 * shutU;
  const closed = shutU >= 1;
  const slide = lerp(0, -pw / 2, settle);
  const lines = (x0: number, y0: number, n: number, w: number) =>
    Array.from({ length: n }, (_, i) => (
      <rect
        key={i}
        x={x0}
        y={y0 + i * 30}
        width={w - 60 * rnd(i + x0, 7905)}
        height={9}
        rx={4}
        fill={ink}
        opacity={0.4}
      />
    ));
  return (
    <g>
      <Ground v={v} t={t} at={[540, 820]} colour={RZ.light} />
      <g transform={worldOf(v)}>
        {/* the room behind, soft */}
        <CoverSoft amount={10}>
          <Library t={t} floorY={1300} />
        </CoverSoft>
        <rect x={-400} y={-400} width={PW + 800} height={2800} fill={RZ.deep} opacity={0.45} />
        {/* the desk and the lamp's pool */}
        <rect
          x={-400}
          y={1180}
          width={PW + 800}
          height={900}
          fill={mix(RZ.herCore, RZ.deep, 0.45)}
        />
        <rect
          x={-400}
          y={1180}
          width={PW + 800}
          height={14}
          fill={mix(RZ.herShade, RZ.deep, 0.3)}
        />
        <CoverLight
          cx={560}
          cy={880}
          r={760}
          colour={RZ.light}
          strength={0.5 + 0.03 * Math.sin(t * 3)}
        />
        <g transform={`translate(${slide} 0)`}>
          {/* its shadow on the desk */}
          <CoverSoft amount={20}>
            <ellipse
              cx={spine + (closed ? pw / 2 : 0)}
              cy={cy + ph / 2 + 40}
              rx={closed ? pw * 0.6 : pw * 1.15}
              ry={46}
              fill={RZ.ink}
              opacity={0.6}
            />
          </CoverSoft>
          {/* the right half: cover, page edges, the page */}
          <rect x={spine} y={top - 16} width={pw + 22} height={ph + 32} rx={12} fill={coverDark} />
          {[10, 7, 4].map((d, i) => (
            <rect
              key={i}
              x={spine}
              y={top + d - 4}
              width={pw + d}
              height={ph}
              fill={i % 2 ? paperShade : paper}
            />
          ))}
          <rect x={spine} y={top} width={pw} height={ph} fill={paper} />
          <text
            x={spine + pw / 2}
            y={top + 82}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={58}
            fill={ink}
          >
            1349
          </text>
          <rect x={spine + 60} y={top + 104} width={pw - 120} height={5} fill={ink} opacity={0.5} />
          {lines(spine + 44, top + 150, 11, pw - 80)}
          <rect x={spine} y={top} width={36} height={ph} fill={RZ.herCore} opacity={0.12} />
          {/* a ribbon */}
          <path
            d={`M ${spine + pw - 70} ${top - 10} L ${spine + pw - 70} ${top + ph + 70} L ${spine + pw - 54} ${top + ph + 50} L ${spine + pw - 38} ${top + ph + 70} L ${spine + pw - 38} ${top - 10} Z`}
            fill={RZ.her}
          />
          {/* a page turning over, on "seven hundred years ago" */}
          {turn > 0 && turn < 1 && (
            <path
              d={`M ${spine} ${top} L ${spine + pw * Math.cos(turn * Math.PI)} ${top - 34 * Math.sin(turn * Math.PI)} L ${spine + pw * Math.cos(turn * Math.PI)} ${top + ph - 34 * Math.sin(turn * Math.PI)} L ${spine} ${top + ph} Z`}
              fill={turn < 0.5 ? paper : paperShade}
              stroke={paperShade}
              strokeWidth={2}
            />
          )}
          {/* the left half, swinging over the spine as it shuts */}
          <g transform={`translate(${spine} 0) scale(${fold} 1) translate(${-spine} 0)`}>
            <rect
              x={spine - pw - 22}
              y={top - 16}
              width={pw + 22}
              height={ph + 32}
              rx={12}
              fill={coverDark}
            />
            {fold > 0 ? (
              <g>
                {[10, 7, 4].map((d, i) => (
                  <rect
                    key={i}
                    x={spine - pw - d}
                    y={top + d - 4}
                    width={pw + d}
                    height={ph}
                    fill={i % 2 ? paperShade : paper}
                  />
                ))}
                <rect
                  x={spine - pw}
                  y={top}
                  width={pw}
                  height={ph}
                  fill={mix(paper, RZ.herShade, 0.06)}
                />
                {/* the plague, drawn on the page: a night street, the smoke with its red eyes */}
                <rect
                  x={spine - pw + 40}
                  y={top + 50}
                  width={pw - 80}
                  height={ph - 170}
                  fill={mix(RZ.far, RZ.bgLow, 0.45)}
                />
                {[0, 1, 2, 3].map((i) => (
                  <g key={i}>
                    <rect
                      x={spine - pw + 60 + i * 78}
                      y={top + 240}
                      width={60}
                      height={120}
                      fill={mix(RZ.lightSoft, RZ.herShade, 0.3)}
                    />
                    <path
                      d={`M ${spine - pw + 54 + i * 78} ${top + 240} l 36 -42 l 36 42 Z`}
                      fill={RZ.herShade}
                    />
                    <rect
                      x={spine - pw + 82 + i * 78}
                      y={top + 280}
                      width={16}
                      height={22}
                      fill={RZ.light}
                    />
                  </g>
                ))}
                <DeathHand x={spine - pw / 2} y={top + 150} s={0.3} t={t} />
                {lines(spine - pw + 44, top + ph - 100, 3, pw - 80)}
                <rect
                  x={spine - 36}
                  y={top}
                  width={36}
                  height={ph}
                  fill={RZ.herCore}
                  opacity={0.16}
                />
              </g>
            ) : (
              <g>
                {/* its cover, seen as it comes over */}
                <rect
                  x={spine - pw - 22}
                  y={top - 16}
                  width={pw + 22}
                  height={ph + 32}
                  rx={12}
                  fill={cover}
                />
              </g>
            )}
          </g>
          {/* closed: the front cover on top, HISTORY in gold */}
          {closed && (
            <g>
              <rect x={spine} y={top - 16} width={pw + 22} height={ph + 32} rx={12} fill={cover} />
              <rect x={spine} y={top - 16} width={34} height={ph + 32} rx={8} fill={coverDark} />
              <rect
                x={spine + 70}
                y={top + 60}
                width={pw - 100}
                height={ph - 120}
                rx={10}
                fill="none"
                stroke={RZ.light}
                strokeWidth={6}
                opacity={0.85}
              />
              <text
                x={spine + 34 + (pw - 12) / 2}
                y={cy + 20}
                textAnchor="middle"
                fontFamily={font}
                fontWeight={800}
                fontSize={66}
                fill={RZ.light}
              >
                HISTORY
              </text>
              <CoverLight cx={spine + pw / 2} cy={cy} r={260} colour={RZ.light} strength={0.15} />
            </g>
          )}
        </g>
        {/* dust from the shut pages */}
        {dust > 0 && dust < 1 && (
          <CoverSoft amount={6}>
            {Array.from({ length: 12 }, (_, i) => (
              <circle
                key={i}
                cx={spine + (rnd(i, 7911) - 0.5) * 700 * (0.4 + dust)}
                cy={top - 20 - 160 * dust * (0.5 + rnd(i, 7912))}
                r={14 + 14 * rnd(i, 7913)}
                fill={RZ.lightSoft}
                opacity={0.55 * (1 - dust)}
              />
            ))}
          </CoverSoft>
        )}
        <RZMotes t={t} n={12} seed={151} colour={RZ.lightSoft} />
      </g>
    </g>
  );
}

/** l04: the line from 1349 to you, each in front of a wall of their own time: the mother holds her
 * newborn and the glow goes into the baby; then it goes from one to the next as the camera follows
 * it, each turning to take it, until it reaches you. */
const CHAIN: { look: keyof typeof PEOPLE; x: number; s: number; chest: number; year: string }[] = [
  { look: 'mother', x: 290, s: 1.0, chest: 610, year: '1349' },
  { look: 'child', x: 620, s: 0.9, chest: 400, year: '1370' },
  { look: 'grandmother', x: 950, s: 0.95, chest: 590, year: '1600' },
  { look: 'man', x: 1280, s: 1.0, chest: 620, year: '1850' },
  { look: 'woman', x: 1610, s: 1.0, chest: 610, year: '1990' },
  { look: 'son', x: 1940, s: 1.05, chest: 640, year: 'YOU' },
];

function PChain({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const give = s.has('give') ? smooth(clamp(s.since('give') / 0.7)) : 0;
  const hop = s.has('hop') ? clamp(s.since('hop') / 2.6) * 4 : 0;
  const k = Math.min(CHAIN.length - 1, give + hop);
  const ground = 1560;
  const j = Math.min(CHAIN.length - 2, Math.floor(k));
  const u = smooth(k - j);
  const a = CHAIN[j] as (typeof CHAIN)[number];
  const b = CHAIN[j + 1] as (typeof CHAIN)[number];
  const orb: Pt = [
    lerp(a.x, b.x, u),
    lerp(ground - a.chest * a.s, ground - b.chest * b.s, u) - 90 * Math.sin(Math.PI * u),
  ];
  return (
    <g>
      <Ground v={v} t={t} at={[v.cam.x, 1000]} />
      <g transform={worldOf(v)}>
        {CHAIN.map((c, i) => (
          <EraWall key={i} x={c.x} top={-200} bottom={ground} era={i} t={t} />
        ))}
        <rect x={-600} y={ground} width={3400} height={900} fill={mix(RZ.floor, RZ.deep, 0.5)} />
        {/* her candle */}
        <CoverLight
          cx={110}
          cy={ground - 330}
          r={560}
          colour={RZ.light}
          strength={0.55 + 0.06 * Math.sin(t * 9)}
        />
        <rect
          x={60}
          y={ground - 150}
          width={100}
          height={150}
          fill={mix(RZ.herCore, RZ.deep, 0.4)}
        />
        <rect x={96} y={ground - 280} width={28} height={130} rx={6} fill={RZ.lightSoft} />
        <path
          d={`M 110 ${ground - 350 - 8 * Math.sin(t * 9)} Q 132 ${ground - 300} 110 ${ground - 282} Q 88 ${ground - 300} 110 ${ground - 350 - 8 * Math.sin(t * 9)} Z`}
          fill={RZ.light}
        />
        {CHAIN.map((c, i) => {
          const has = k >= i - 0.05;
          const taking = k > i - 1 && k < i;
          return (
            <g key={i}>
              <RZPerson
                look={PEOPLE[c.look]}
                pose={i === 0 ? POSES.hold : { ...POSES.stand, headTurn: taking ? -24 : 0 }}
                yaw={i === CHAIN.length - 1 ? -10 : 24}
                mood={has ? 'smile' : 'calm'}
                gaze={i === 0 ? [0.4, 1] : taking ? [-1, 0] : [0.4, 0]}
                blink={blinkAt(t, i * 0.17)}
                t={t + i}
                x={c.x}
                ground={ground}
                s={c.s}
                held={
                  i === 0
                    ? (h) => (
                        <g
                          transform={`translate(${(h.near[0] + h.far[0]) / 2 - 20} ${(h.near[1] + h.far[1]) / 2 - 70}) scale(1.0) rotate(-28)`}
                        >
                          <Newborn t={t} gaze={[1, -2]} blink={blinkAt(t, 0.5)} wrap={RZ_WRAP} />
                        </g>
                      )
                    : undefined
                }
              />
              {k >= i && (i === CHAIN.length - 1 || k < i + 0.02) && (
                <CoverLight
                  cx={c.x}
                  cy={ground - c.chest * c.s}
                  r={150}
                  colour={RZ.light}
                  strength={0.95}
                />
              )}
            </g>
          );
        })}
        <CoverLight cx={orb[0]} cy={orb[1]} r={170} colour={RZ.light} strength={1} />
        <circle cx={orb[0]} cy={orb[1]} r={30} fill={RZ.lightSoft} />
        <circle cx={orb[0]} cy={orb[1]} r={16} fill={RZ.guardLight} />
      </g>
      {CHAIN.map((c, i) => (
        <Badge
          key={i}
          v={v}
          x={c.x}
          y={ground + 90}
          text={c.year}
          size={i === CHAIN.length - 1 ? 50 : 36}
          colour={i === CHAIN.length - 1 ? RZ.him : RZ.lightSoft}
        />
      ))}
    </g>
  );
}

/** l05, first half: a scientist in a lab at night points at the big screen on the wall, where a
 * strand of DNA turns and a ring of light reads down it, its letters running beside it. */
function PRead({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const dna = s.thing('dna', 0.5);
  const scan = ((t * 0.5) % 1) * 560;
  return (
    <g>
      <Ground v={v} t={t} at={[700, 900]} colour={RZ.him} />
      <g transform={worldOf(v)}>
        <LabRoom t={t} floorY={1900} />
        {/* the screen */}
        <CoverLight cx={720} cy={900} r={760} colour={RZ.him} strength={0.25 + 0.3 * dna} />
        <rect x={440} y={520} width={600} height={780} rx={18} fill={RZ.ink} />
        <rect
          x={456}
          y={536}
          width={568}
          height={748}
          rx={10}
          fill={mix(RZ.deep, RZ.himCore, 0.5)}
        />
        <defs>
          <clipPath id={`${id}s`}>
            <rect x={456} y={536} width={568} height={748} rx={10} />
          </clipPath>
        </defs>
        {dna > 0 && (
          <g opacity={dna} clipPath={`url(#${id}s)`}>
            <DNA cx={680} cy={910} h={640} w={100} t={t} />
            <ellipse
              cx={680}
              cy={590 + scan}
              rx={150}
              ry={30}
              fill="none"
              stroke={RZ.light}
              strokeWidth={8}
            />
            <CoverLight cx={680} cy={590 + scan} r={170} colour={RZ.light} strength={0.6} />
            {Array.from({ length: 12 }, (_, i) => (
              <text
                key={i}
                x={880}
                y={580 + ((i * 60 + t * 50) % 720)}
                fontFamily={font}
                fontWeight={800}
                fontSize={40}
                fill={i % 2 ? RZ.himLight : RZ.light}
                opacity={0.75}
              >
                {'ATGCAGTC'[i % 8]}
              </text>
            ))}
          </g>
        )}
        <RZPerson
          look={PEOPLE.woman}
          pose={POSES.point}
          yaw={36}
          mood="focus"
          gaze={[1.2, -0.4 + 0.2 * Math.sin(t)]}
          blink={blinkAt(t)}
          t={t}
          x={250}
          ground={2000}
          s={1.45}
        />
      </g>
    </g>
  );
}

/** l05, second half: a churchyard at night; one grave cut open, the bones, and the DNA rising out
 * of them in a thread of light; behind, a long row of headstones lighting one by one as they are
 * counted, over two hundred. */
function PGrave({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const n = s.has('count') ? smooth(clamp(s.since('count') / 1.6)) : 0;
  const gy = 860;
  return (
    <g>
      <Ground v={v} t={t} at={[860, 400]} colour={RZ.lightSoft} />
      <g transform={worldOf(v)}>
        <Churchyard t={t} groundY={gy} />
        {Array.from({ length: 18 }, (_, i) => (
          <Stone
            key={i}
            x={40 + (i % 9) * 125}
            y={gy - 30 - Math.floor(i / 9) * 70}
            s={0.34 - 0.06 * Math.floor(i / 9)}
            lit={n * 18 > i ? 0.7 : 0}
          />
        ))}
        {/* the grave cut open */}
        <path
          d={`M 160 ${gy + 140} Q 150 ${gy + 120} 190 ${gy + 112} L 880 ${gy + 108} Q 920 ${gy + 120} 910 ${gy + 160} L 900 ${gy + 430} Q 540 ${gy + 470} 180 ${gy + 440} Z`}
          fill={mix(RZ.ink, RZ.herCore, 0.25)}
        />
        <g fill={RZ.guard} stroke={RZ.guard} strokeLinecap="round">
          <circle cx={300} cy={gy + 290} r={70} stroke="none" />
          <rect x={272} y={gy + 330} width={56} height={46} rx={12} stroke="none" />
          <circle cx={278} cy={gy + 280} r={16} fill={RZ.deep} stroke="none" />
          <circle cx={322} cy={gy + 280} r={16} fill={RZ.deep} stroke="none" />
          <line x1={390} y1={gy + 295} x2={760} y2={gy + 295} strokeWidth={17} />
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M ${440 + i * 50} ${gy + 228} Q ${470 + i * 50} ${gy + 295} ${440 + i * 50} ${gy + 362}`}
              strokeWidth={12}
              fill="none"
            />
          ))}
          <line x1={660} y1={gy + 295} x2={840} y2={gy + 240} strokeWidth={14} />
          <line x1={660} y1={gy + 295} x2={840} y2={gy + 350} strokeWidth={14} />
        </g>
        {/* the DNA rising out of the bones into the night */}
        <g opacity={smooth(clamp(n * 3))}>
          <DNA cx={300} cy={gy - 200 - 60 * n} h={520} w={40} t={t} />
        </g>
      </g>
    </g>
  );
}

/** l06: three graves in the churchyard, the words cut into the stones, each lighting on its word;
 * the smoke over the middle one. */
function PThree({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const on = [s.thing('before', 0.3), s.thing('during', 0.3), s.thing('after', 0.3)];
  const xs = [200, 540, 880];
  const names = ['BEFORE', 'DURING', 'AFTER'];
  return (
    <g>
      <Ground v={v} t={t} at={[860, 400]} colour={RZ.lightSoft} />
      <g transform={worldOf(v)}>
        <Churchyard t={t} groundY={1180} />
        {(on[1] as number) > 0 && (
          <g opacity={on[1]}>
            <DeathHand x={540} y={470 + 12 * Math.sin(t * 2)} s={0.42} t={t} />
          </g>
        )}
        {xs.map((x, i) => (
          <g key={i}>
            <Stone x={x} y={1180} s={1.5} lit={on[i]} />
            <text
              x={x}
              y={1180 - 90}
              textAnchor="middle"
              fontFamily={font}
              fontWeight={800}
              fontSize={36}
              fill={(on[i] as number) > 0 ? (i === 1 ? RZ.herCore : RZ.guardCore) : RZ.guardShade}
            >
              {names[i]}
            </text>
          </g>
        ))}
      </g>
    </g>
  );
}

/** l07: six people, faces to us; the dark hand sweeps across and half of them fade; EUROPE,
 * ASIA, AFRICA; the ones left glow. */
const SIX: { look: keyof typeof PEOPLE; x: number; y: number; s: number; dies: boolean }[] = [
  { look: 'man', x: 180, y: 1240, s: 0.62, dies: true },
  { look: 'mother', x: 540, y: 1240, s: 0.62, dies: false },
  { look: 'grandmother', x: 900, y: 1240, s: 0.6, dies: true },
  { look: 'woman', x: 180, y: 2010, s: 0.6, dies: false },
  { look: 'son', x: 540, y: 2010, s: 0.6, dies: true },
  { look: 'child', x: 900, y: 2010, s: 0.68, dies: false },
];

function PHalf({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const sweep = s.has('sweep') ? clamp(s.since('sweep') / 1.8) : -1;
  const hx = sweep >= 0 ? lerp(-300, 1400, smooth(sweep)) : -600;
  const lived = s.thing('lived', 0.6);
  return (
    <g>
      <Ground v={v} t={t} at={[540, 1100]} colour={mix(RZ.far, RZ.light, 0.3 * lived)} />
      <g transform={worldOf(v)}>
        {SIX.map((p, i) => {
          const gone = p.dies && sweep >= 0 ? smooth(clamp((hx - p.x) / 220)) : 0;
          const afraid = sweep >= 0 && sweep < 1;
          return (
            <g key={i} opacity={1 - 0.85 * gone}>
              {!p.dies && lived > 0 && (
                <CoverLight
                  cx={p.x}
                  cy={p.y - 420 * p.s}
                  r={260}
                  colour={RZ.light}
                  strength={0.75 * lived}
                />
              )}
              <RZPerson
                look={PEOPLE[p.look]}
                pose={POSES.stand}
                yaw={0}
                mood={lived > 0 && !p.dies ? 'smile' : afraid ? 'fear' : 'calm'}
                gaze={afraid ? [hx > p.x ? 1 : -1, -1] : [0, 0]}
                t={t + i}
                x={p.x}
                ground={p.y + 40 * gone}
                s={p.s}
              />
            </g>
          );
        })}
        {sweep >= 0 && sweep < 1 && <DeathHand x={hx} y={640} s={0.8} rot={-70} t={t} />}
      </g>
      <Badge
        v={v}
        x={540}
        y={330}
        text="UP TO HALF"
        size={64}
        colour={RZ.her}
        o={s.thing('halfb', 0.3)}
      />
      <Badge
        v={v}
        x={220}
        y={470}
        text="EUROPE"
        size={38}
        colour={RZ.lightSoft}
        o={s.thing('eu', 0.3)}
      />
      <Badge
        v={v}
        x={540}
        y={470}
        text="ASIA"
        size={38}
        colour={RZ.lightSoft}
        o={s.thing('asia', 0.3)}
      />
      <Badge
        v={v}
        x={850}
        y={470}
        text="AFRICA"
        size={38}
        colour={RZ.lightSoft}
        o={s.thing('africa', 0.3)}
      />
    </g>
  );
}

/* ---- part 2: inside the body, the one bright place (treatment.md). ---- */

/** The inside of a body: a warm-blue glow, soft cells all round, drifting specks. */
function BodyInside({ v, t }: { v: View; t: number }) {
  // One smooth fall from the lighter top to the dark below (Biku, 2026-11-25: a hard line across
  // the bottom third, "a light shadow at the bottom where it shouldn't be").
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.cellsTop, RZ.cellsLow, 0.2)} />
          <stop offset="0.55" stopColor={mix(RZ.cellsTop, RZ.cellsLow, 0.3)} />
          <stop offset="1" stopColor={RZ.cellsLow} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}b)`} />
      <g transform={worldOf(v)}>
        <CoverLight cx={540} cy={900} r={1000} colour={RZ.him} strength={0.45} />
        <CoverSoft amount={14}>
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * 6.283;
            const d = 620 + 160 * rnd(i, 8101);
            return (
              <circle
                key={i}
                cx={540 + Math.cos(a) * d * 0.8 + 10 * Math.sin(t * 0.6 + i)}
                cy={900 + Math.sin(a) * d * 1.2}
                r={120 + 60 * rnd(i, 8102)}
                fill={i % 3 ? RZ.himShade : RZ.her}
                opacity={i % 3 ? 0.45 : 0.25}
              />
            );
          })}
        </CoverSoft>
        <RZMotes t={t} n={22} seed={161} colour={RZ.himLight} />
      </g>
    </g>
  );
}

/** A recipe card: a title line, lines of writing, one word that can differ. */
function RecipeCard({
  x,
  y,
  w,
  odd,
  o,
  label,
  tilt = 0,
  t,
}: {
  x: number;
  y: number;
  w: number;
  odd: string;
  o: number;
  label?: string;
  tilt?: number;
  t: number;
}) {
  if (o <= 0) return null;
  const h = w * 1.35;
  return (
    <g opacity={o} transform={`translate(${x} ${y + 10 * Math.sin(t * 1.4 + x)}) rotate(${tilt})`}>
      <CoverLight cx={0} cy={0} r={w * 1.1} colour={RZ.lightSoft} strength={0.55} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.05} fill={RZ.lightSoft} />
      <rect
        x={-w * 0.36}
        y={-h * 0.4}
        width={w * 0.5}
        height={w * 0.06}
        rx={w * 0.03}
        fill={RZ.herCore}
        opacity={0.7}
      />
      {Array.from({ length: 7 }, (_, i) => (
        <g key={i}>
          <rect
            x={-w * 0.36}
            y={-h * 0.24 + i * h * 0.09}
            width={w * (0.4 + 0.3 * rnd(i, 8111))}
            height={w * 0.035}
            rx={w * 0.02}
            fill={RZ.guardCore}
            opacity={0.5}
          />
          {i === 3 && (
            <g>
              <CoverLight
                cx={w * 0.2}
                cy={-h * 0.24 + i * h * 0.09}
                r={w * 0.25}
                colour={odd}
                strength={0.6}
              />
              <rect
                x={w * 0.05}
                y={-h * 0.24 + i * h * 0.09 - w * 0.02}
                width={w * 0.3}
                height={w * 0.075}
                rx={w * 0.035}
                fill={odd}
              />
            </g>
          )}
        </g>
      ))}
      {label && (
        <text
          x={0}
          y={h / 2 + w * 0.22}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={w * 0.17}
          fill={odd}
          stroke={RZ.ink}
          strokeWidth={w * 0.025}
          paintOrder="stroke"
        >
          {label}
        </text>
      )}
    </g>
  );
}

/** l08: inside a body cell; from its middle a glowing recipe card rises; it becomes two, one word
 * different. */
function PGene({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const page = s.thing('page', 0.8);
  const two = s.thing('versions2', 0.7);
  const [cx, cy] = [540, 1000];
  return (
    <g>
      <BodyInside v={v} t={t} />
      <g transform={worldOf(v)}>
        {/* the cell, its middle glowing */}
        <g opacity={1 - 0.35 * two}>
          <circle cx={cx} cy={cy} r={420} fill={RZ.him} opacity={0.22} />
          <circle
            cx={cx}
            cy={cy}
            r={420}
            fill="none"
            stroke={RZ.himLight}
            strokeWidth={12}
            opacity={0.6}
          />
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * 6.283 + 0.3;
            return (
              <ellipse
                key={i}
                cx={cx + Math.cos(a) * 300}
                cy={cy + Math.sin(a) * 300}
                rx={40}
                ry={18}
                fill={i % 2 ? RZ.green : RZ.himShade}
                opacity={0.6}
                transform={`rotate(${a * 57 + 15 * Math.sin(t + i)} ${cx + Math.cos(a) * 300} ${cy + Math.sin(a) * 300})`}
              />
            );
          })}
          <CoverLight cx={cx} cy={cy} r={300} colour={RZ.lightSoft} strength={0.4 * page} />
          <Toned
            d={`M ${cx - 160} ${cy} A 160 150 0 1 0 ${cx + 160} ${cy} A 160 150 0 1 0 ${cx - 160} ${cy} Z`}
            fill={RZ.himShade}
            shade={RZ.himCore}
            light={RZ.himLight}
            size={320}
          />
        </g>
        <RecipeCard
          x={lerp(cx, 330, two)}
          y={lerp(cy, 720, page)}
          w={lerp(90, 300, page)}
          odd={RZ.light}
          o={page}
          label={two > 0.5 ? 'VERSION A' : undefined}
          tilt={-5 * two}
          t={t}
        />
        <RecipeCard
          x={750}
          y={720}
          w={300}
          odd={RZ.strangerShade}
          o={two}
          label="VERSION B"
          tilt={5}
          t={t + 1}
        />
      </g>
    </g>
  );
}

/** A tiny police cell: a round pale cell with a navy cap and a gold badge. */
function PoliceCell({
  x,
  y,
  r,
  t,
  look = 1,
}: {
  x: number;
  y: number;
  r: number;
  t: number;
  look?: number;
}) {
  return (
    <g transform={`translate(${x} ${y + 6 * Math.sin(t * 6)})`}>
      <circle r={r} fill={RZ.guard} />
      <circle r={r} fill="none" stroke={RZ.guardShade} strokeWidth={r * 0.08} />
      <path
        d={`M ${-r * 0.8} ${-r * 0.45} Q 0 ${-r * 1.25} ${r * 0.8} ${-r * 0.45} Z`}
        fill={RZ.himCore}
      />
      <rect
        x={-r * 0.95}
        y={-r * 0.5}
        width={r * 1.9}
        height={r * 0.18}
        rx={r * 0.09}
        fill={RZ.ink}
      />
      <circle cx={0} cy={-r * 0.78} r={r * 0.13} fill={RZ.light} />
      <circle cx={-r * 0.3 + look * r * 0.08} cy={-r * 0.05} r={r * 0.13} fill={RZ.ink} />
      <circle cx={r * 0.3 + look * r * 0.08} cy={-r * 0.05} r={r * 0.13} fill={RZ.ink} />
      <path
        d={`M ${-r * 0.35} ${-r * 0.32} L ${-r * 0.12} ${-r * 0.22} M ${r * 0.35} ${-r * 0.32} L ${r * 0.12} ${-r * 0.22}`}
        stroke={RZ.ink}
        strokeWidth={r * 0.08}
        strokeLinecap="round"
      />
      <path
        d={`M ${-r * 0.2} ${r * 0.35} L ${r * 0.2} ${r * 0.35}`}
        stroke={RZ.ink}
        strokeWidth={r * 0.08}
        strokeLinecap="round"
      />
    </g>
  );
}

/** A wanted poster pinned up: WANTED, and a picture of the germ's piece. */
function Poster({
  x,
  y,
  s,
  rot,
  o,
  t,
}: {
  x: number;
  y: number;
  s: number;
  rot: number;
  o: number;
  t: number;
}) {
  if (o <= 0) return null;
  return (
    <g
      opacity={o}
      transform={`translate(${x} ${y}) rotate(${rot + 3 * Math.sin(t * 2 + x)}) scale(${s * (0.6 + 0.4 * smooth(o))})`}
    >
      <rect
        x={-60}
        y={-80}
        width={120}
        height={160}
        rx={6}
        fill={mix(RZ.lightSoft, RZ.herShade, 0.15)}
      />
      <text
        x={0}
        y={-48}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={26}
        fill={RZ.herCore}
      >
        WANTED
      </text>
      <circle cx={0} cy={14} r={34} fill={RZ.ink} />
      <circle cx={-12} cy={8} r={6} fill={RZ.her} />
      <circle cx={12} cy={8} r={6} fill={RZ.her} />
      <rect x={-40} y={58} width={80} height={6} rx={3} fill={RZ.herCore} opacity={0.5} />
      <circle cx={0} cy={-72} r={7} fill={RZ.her} />
    </g>
  );
}

const POSTER_AT: [number, number, number][] = [
  [-200, -150, -12],
  [210, -130, 10],
  [-230, 150, 8],
  [220, 170, -9],
];

/** l11 to l14: inside your body: your immune cell takes the plague germ (the smoke, small, its red
 * eyes angry), cuts it into pieces, pins the pieces up as wanted posters; the body's police come,
 * read them, and race off to hunt; the cell shrugs; close in: the scissors doing the cutting,
 * ERAP2 on them. */
function PBody({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const [cx, cy] = [540, 960];
  const germIn = s.has('germ') ? smooth(clamp(s.since('germ') / 1.2)) : 0;
  const grab = s.has('grab') ? smooth(clamp(s.since('grab') / 0.6)) : 0;
  const cut = s.has('cut') ? clamp(s.since('cut') / 0.9) : -1;
  const posters = s.has('posters') ? s.since('posters') : -1;
  const police = s.has('police') ? s.since('police') : -1;
  const shrug = s.has('shrug') ? s.since('shrug') : -1;
  const scissors = s.thing('scissors', 0.5);
  const squash = shrug >= 0 && shrug < 0.8 ? Math.sin((shrug / 0.8) * Math.PI) : 0;
  const gx = lerp(1200, cx + 120, germIn);
  const gy = lerp(500, cy - 20, germIn);
  return (
    <g>
      <BodyInside v={v} t={t} />
      <g transform={worldOf(v)}>
        {/* the germ, before the cut */}
        {germIn > 0 && cut < 0 && (
          <g transform={`translate(${lerp(gx, cx, grab * 0.6)} ${gy})`}>
            <DeathHand x={0} y={0} s={0.42 * (1 - 0.3 * grab)} t={t} />
          </g>
        )}
        {/* the immune cell */}
        <g transform={`translate(${cx} ${cy}) scale(${1 + 0.08 * squash} ${1 - 0.1 * squash})`}>
          <ImmuneCell r={260} t={t} worried={germIn > 0.6 && cut < 0} prints={0} prints2={0} />
          {/* it reaches round the germ */}
          {grab > 0 && cut < 0 && (
            <path
              d={`M 180 -170 Q ${300 + 60 * grab} -60 180 ${120}`}
              stroke={RZ.guard}
              strokeWidth={60}
              strokeLinecap="round"
              fill="none"
              opacity={grab}
            />
          )}
        </g>
        {/* the pieces, flying out, then pinned up as posters */}
        {cut >= 0 &&
          POSTER_AT.map(([dx, dy, rot], i) => {
            const fly = smooth(clamp(cut));
            const px = cx + dx * (0.4 + 0.6 * fly) * 1.05;
            const py = cy + dy * (0.4 + 0.6 * fly) * 1.05;
            const pinned = posters >= 0 ? smooth(clamp((posters - i * 0.25) / 0.4)) : 0;
            return (
              <g key={i}>
                {pinned < 1 && (
                  <g opacity={1 - pinned}>
                    <circle cx={px} cy={py} r={30} fill={RZ.ink} />
                    <circle cx={px - 9} cy={py - 4} r={5} fill={RZ.her} />
                    <circle cx={px + 9} cy={py - 4} r={5} fill={RZ.her} />
                  </g>
                )}
                <Poster x={px} y={py} s={1} rot={rot} o={pinned} t={t} />
              </g>
            );
          })}
        {/* the body's police: in, they read, they race off */}
        {police >= 0 &&
          [0, 1, 2].map((i) => {
            const arrive = smooth(clamp((police - i * 0.2) / 0.8));
            const go = smooth(clamp((police - 1.6 - i * 0.15) / 0.9));
            const x = lerp(-200, 230 + i * 60, arrive) + lerp(0, 1300, go);
            const y = 560 + i * 380 + 20 * Math.sin(t * 3 + i);
            return (
              <g key={i}>
                {go > 0 && (
                  <path
                    d={`M ${x - 60} ${y} L ${x - 60 - 260 * go} ${y}`}
                    stroke={RZ.guard}
                    strokeWidth={10}
                    strokeLinecap="round"
                    opacity={0.4}
                  />
                )}
                <PoliceCell x={x} y={y} r={70} t={t + i} look={go > 0 ? 1 : 1} />
              </g>
            );
          })}
        {/* close in: the scissors that do the cutting, ERAP2 on them */}
        {scissors > 0 && (
          <g
            opacity={scissors}
            transform={`translate(${cx + 20} ${cy - 150}) rotate(-20) scale(1.6)`}
          >
            <CoverLight cx={0} cy={0} r={200} colour={RZ.light} strength={0.7} />
            {[1, -1].map((k) => (
              <g key={k} transform={`rotate(${k * (8 + 10 * Math.abs(Math.sin(t * 5)))})`}>
                <path d={`M 0 0 L 150 ${-k * 14} L 150 ${k * 6} Z`} fill={RZ.guardLight} />
                <circle
                  cx={-60}
                  cy={k * 30}
                  r={30}
                  fill="none"
                  stroke={RZ.light}
                  strokeWidth={14}
                />
                <line x1={0} y1={0} x2={-36} y2={k * 20} stroke={RZ.light} strokeWidth={14} />
              </g>
            ))}
            <circle r={9} fill={RZ.herCore} />
            <g transform="translate(40 70) rotate(20)">
              <rect
                x={-60}
                y={-24}
                width={120}
                height={48}
                rx={10}
                fill={RZ.ink}
                stroke={RZ.light}
                strokeWidth={4}
              />
              <text
                x={0}
                y={12}
                textAnchor="middle"
                fontFamily={font}
                fontWeight={800}
                fontSize={32}
                fill={RZ.light}
              >
                ERAP2
              </text>
            </g>
          </g>
        )}
      </g>
    </g>
  );
}

/* ---- part 3: tenderness, then unease (treatment.md). ---- */

/** Small scissors snipping: open and close at `speed`; gold for the better version. */
function Snips({
  x,
  y,
  s,
  speed,
  t,
  gold,
}: {
  x: number;
  y: number;
  s: number;
  speed: number;
  t: number;
  gold: boolean;
}) {
  const a = 6 + 16 * Math.abs(Math.sin(t * speed));
  const edge = gold ? RZ.light : RZ.stranger;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-55)`}>
      {gold && <CoverLight cx={40} cy={0} r={120} colour={RZ.light} strength={0.6} />}
      {[1, -1].map((k) => (
        <g key={k} transform={`rotate(${k * a})`}>
          <path
            d={`M 0 0 L 110 ${-k * 10} L 110 ${k * 5} Z`}
            fill={gold ? RZ.lightSoft : RZ.strangerLight}
          />
          <circle cx={-44} cy={k * 22} r={22} fill="none" stroke={edge} strokeWidth={10} />
          <line x1={0} y1={0} x2={-26} y2={k * 14} stroke={edge} strokeWidth={10} />
        </g>
      ))}
      <circle r={7} fill={RZ.herCore} />
    </g>
  );
}

const TWO = [
  { x: 280, gold: false, label: 'VERSION A' },
  { x: 790, gold: true, label: 'VERSION B' },
];
const TWO_POSTERS: [number, number, number][] = [
  [-170, -150, -10],
  [170, -160, 9],
  [-185, 130, 8],
  [180, 140, -8],
];

/** l15: two of your immune cells side by side, VERSION A and VERSION B, each holding a plague
 * germ. A's scissors chew slowly and its germ wriggles on; B's snip fast, and on "better" its germ
 * falls into pieces that pin up as wanted posters. On "police" B's police come, read them, and
 * race off to catch another germ lurking above; A's one policeman is still reading. */
function PTwo({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const better = s.has('better') ? s.since('better') : -1;
  const hunt = s.has('hunt') ? s.since('hunt') : -1;
  const snip = better >= 0 ? clamp(better / 0.5) : 0;
  const cy = 860;
  const lurk: Pt = [930, 330];
  const caught = hunt >= 0 ? smooth(clamp((hunt - 2.0) / 0.6)) : 0;
  return (
    <g>
      <BodyInside v={v} t={t} />
      <g transform={worldOf(v)}>
        {/* another germ, lurking up in the body */}
        {caught < 1 && (
          <g opacity={1 - caught}>
            <DeathHand x={lurk[0]} y={lurk[1]} s={0.3 * (1 - 0.5 * caught)} t={t + 2} />
          </g>
        )}
        {TWO.map((c, i) => {
          const wriggle = 12 * Math.sin(t * 5 + i);
          const cutNow = c.gold ? snip : 0;
          return (
            <g key={i}>
              {c.gold && (
                <CoverLight
                  cx={c.x}
                  cy={cy}
                  r={340}
                  colour={RZ.light}
                  strength={0.3 + 0.3 * smooth(snip)}
                />
              )}
              <g transform={`translate(${c.x} ${cy + 5 * Math.sin(t * 1.4 + i)})`}>
                <ImmuneCell
                  r={170}
                  t={t + i}
                  worried={!c.gold || cutNow < 1}
                  prints={0}
                  prints2={0}
                />
              </g>
              {/* the germ it holds, until it is cut */}
              {cutNow < 0.4 && (
                <g transform={`translate(${c.x + 150 + wriggle} ${cy - 170})`}>
                  <DeathHand x={0} y={0} s={0.27} t={t + i} />
                </g>
              )}
              {/* B's pieces fly out and pin up as posters */}
              {c.gold &&
                cutNow >= 0.4 &&
                TWO_POSTERS.map(([dx, dy, rot], j) => {
                  const fly = smooth(clamp((better - 0.2) / 0.5));
                  const pin = smooth(clamp((better - 0.5 - j * 0.12) / 0.4));
                  const px = c.x + 150 + (dx - 150) * fly;
                  const py = cy - 170 + (dy + 170) * fly;
                  return (
                    <g key={j}>
                      {pin < 1 && (
                        <g opacity={1 - pin}>
                          <circle cx={px} cy={py} r={20} fill={RZ.ink} />
                          <circle cx={px - 6} cy={py - 3} r={4} fill={RZ.her} />
                          <circle cx={px + 6} cy={py - 3} r={4} fill={RZ.her} />
                        </g>
                      )}
                      <Poster x={px} y={py} s={0.6} rot={rot} o={pin} t={t} />
                    </g>
                  );
                })}
              <Snips
                x={c.x + 95}
                y={cy - 95}
                s={0.85}
                speed={c.gold ? 13 : 2.4}
                t={t + i}
                gold={c.gold}
              />
            </g>
          );
        })}
        {/* B's police: in, they read, they race up and catch the lurking germ */}
        {hunt >= 0 &&
          [0, 1, 2].map((i) => {
            const arrive = smooth(clamp((hunt - i * 0.15) / 0.6));
            const go = smooth(clamp((hunt - 1.1 - i * 0.1) / 0.9));
            const ax = lerp(1200, 640 + i * 110, arrive);
            const ay = lerp(1250, 1060 - (i % 2) * 30, arrive);
            const x = lerp(ax, lurk[0] - 90 + i * 70, go);
            const y = lerp(ay, lurk[1] + 40 + (i % 2) * 50, go);
            return (
              <g key={i}>
                {go > 0 && go < 1 && (
                  <path
                    d={`M ${x} ${y + 40} L ${x + (ax - x) * 0.35} ${y + (ay - y) * 0.35 + 40}`}
                    stroke={RZ.guard}
                    strokeWidth={9}
                    strokeLinecap="round"
                    opacity={0.45}
                  />
                )}
                <PoliceCell x={x} y={y} r={46} t={t + i} />
              </g>
            );
          })}
        {/* A's one policeman, late, still reading */}
        {hunt >= 0 && (
          <PoliceCell
            x={lerp(-120, 150, smooth(clamp((hunt - 1.0) / 1.4)))}
            y={1110}
            r={46}
            t={t * 0.4}
            look={-1}
          />
        )}
      </g>
      {TWO.map((c, i) => (
        <Badge
          key={i}
          v={v}
          x={c.x}
          y={cy + 300}
          text={c.label}
          size={34}
          colour={c.gold ? RZ.light : RZ.strangerLight}
        />
      ))}
    </g>
  );
}

/** l16: a father and a mother, each with the glow in the chest, and their child between them; on
 * "both" a glow goes from each parent into the child, who now carries two. Then the camera comes
 * down to two rows of ten people: the top row plain, the bottom row each with the two glows. The
 * smoke rolls through both rows: five of the plain row live, seven of the glowing row. */
const ROWS2 = [
  { y: 1180, dies: [1, 3, 4, 7, 8], gold: false, text: '5 OF 10' },
  { y: 1420, dies: [2, 6, 9], gold: true, text: '7 OF 10' },
];

function PFamily({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const ground = 860;
  const sc = 0.62;
  const lit = smooth(clamp(s.local / s.fps / 0.6));
  const both = s.has('both') ? s.since('both') : -1;
  const pass = both >= 0 ? smooth(clamp(both / 1.1)) : 0;
  const odds = s.has('odds') ? s.since('odds') : -1;
  const smokeX = odds >= 0 ? lerp(1500, -500, smooth(clamp((odds - 0.3) / 2.2))) : 1600;
  const after = odds >= 0 ? smooth(clamp((odds - 2.4) / 0.5)) : 0;
  const rows = odds >= 0 ? smooth(clamp(odds / 0.8)) : 0;
  const parents = [
    { look: PEOPLE.man, x: 260, yaw: 30, chest: ground - 620 * sc, gaze: [0.7, 0.8] as Pt },
    { look: PEOPLE.woman, x: 820, yaw: -30, chest: ground - 610 * sc, gaze: [-0.7, 0.8] as Pt },
  ];
  const kid: Pt = [540, ground - 400 * sc * 0.9];
  return (
    <g>
      <Ground v={v} t={t} at={[540, 520]} />
      <g transform={worldOf(v)}>
        <rect
          x={-400}
          y={ground}
          width={PW + 800}
          height={1800}
          fill={mix(RZ.floor, RZ.deep, 0.4)}
        />
        <CoverLight
          cx={540}
          cy={560}
          r={620}
          colour={RZ.light}
          strength={0.25 * lit + 0.1 * pass}
        />
        {parents.map((p, i) => (
          <RZPerson
            key={i}
            look={p.look}
            pose={POSES.stand}
            yaw={p.yaw}
            mood="smile"
            gaze={p.gaze}
            blink={blinkAt(t, i * 0.3)}
            t={t + i}
            x={p.x}
            ground={ground}
            s={sc}
          />
        ))}
        <RZPerson
          look={PEOPLE.child}
          pose={POSES.stand}
          yaw={0}
          mood={pass > 0.8 ? 'smile' : 'calm'}
          gaze={pass > 0.8 ? [0, 0] : [0, -0.6]}
          blink={blinkAt(t, 0.6)}
          t={t + 2}
          x={540}
          ground={ground}
          s={sc * 0.9}
        />
        {/* the glow in each parent, and a glow from each into the child */}
        {parents.map((p, i) => {
          const to: Pt = [kid[0] + (i ? 16 : -16), kid[1]];
          const o: Pt = [
            lerp(p.x, to[0], pass),
            lerp(p.chest, to[1], pass) - 120 * Math.sin(Math.PI * pass),
          ];
          return (
            <g key={i}>
              <CoverLight cx={p.x} cy={p.chest} r={120} colour={RZ.light} strength={0.85 * lit} />
              <circle cx={p.x} cy={p.chest} r={12} fill={RZ.lightSoft} opacity={lit} />
              {pass > 0 && (
                <g>
                  <CoverLight cx={o[0]} cy={o[1]} r={110} colour={RZ.light} strength={0.95} />
                  <circle cx={o[0]} cy={o[1]} r={13} fill={RZ.guardLight} />
                </g>
              )}
            </g>
          );
        })}
        {pass >= 1 && (
          <CoverLight cx={kid[0]} cy={kid[1]} r={150} colour={RZ.light} strength={0.9} />
        )}
        {/* the two rows, and the smoke rolling through them */}
        {ROWS2.map((row, r) =>
          Array.from({ length: 10 }, (_, i) => {
            const x = 120 + i * 72;
            const dies = row.dies.includes(i);
            const gone = dies ? smooth(clamp((x - smokeX) / 220)) : 0;
            const fs = 2.2;
            const chest = row.y - 45 * fs;
            const saved = !dies && smokeX < x - 100;
            return (
              <g key={`${r}-${i}`} opacity={rows * (1 - 0.9 * gone)}>
                {saved && <CoverLight cx={x} cy={chest} r={70} colour={RZ.light} strength={0.5} />}
                <Figure
                  x={x}
                  y={row.y + 40 * gone}
                  s={fs}
                  fill={saved ? mix(RZ.herCore, RZ.ink, 0.2) : mix(RZ.strangerShade, RZ.deep, 0.35)}
                  rim={saved ? RZ.light : RZ.herLight}
                />
                {row.gold &&
                  [-7, 7].map((dx) => (
                    <g key={dx}>
                      <CoverLight cx={x + dx} cy={chest} r={34} colour={RZ.light} strength={0.7} />
                      <circle cx={x + dx} cy={chest} r={5} fill={RZ.lightSoft} />
                    </g>
                  ))}
              </g>
            );
          }),
        )}
        {odds >= 0 && smokeX > -480 && (
          <g>
            <CoverSoft amount={40}>
              <ellipse cx={smokeX} cy={1260} rx={260} ry={330} fill={RZ.ink} opacity={0.8} />
            </CoverSoft>
            <DeathHand x={smokeX} y={1180} s={1.1} t={t} />
          </g>
        )}
        <RZMotes t={t} n={10} seed={171} colour={RZ.lightSoft} />
      </g>
      {ROWS2.map((row, r) => (
        <Badge
          key={r}
          v={v}
          x={960}
          y={row.y - 80}
          text={row.text}
          size={36}
          colour={row.gold ? RZ.light : RZ.strangerLight}
          o={after}
        />
      ))}
    </g>
  );
}

/** l17, l18: London, 1349, night. The woman in her room by a candle, rocking her newborn; the
 * smoke at the window, its eyes half open. On "Say" it comes in at her; on "saved" her chest
 * glows gold and it pulls back out and fades; on "got" the glow goes from her into the baby. */
function PNest({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const nb = s.thing('newborn', 0.8);
  const come = s.has('come') ? s.since('come') : -1;
  const saved = s.has('saved') ? s.since('saved') : -1;
  const got = s.has('got') ? s.since('got') : -1;
  const inward = come >= 0 ? smooth(clamp(come / 1.4)) : 0;
  const shine = saved >= 0 ? smooth(clamp(saved / 0.5)) : 0;
  const back = saved >= 0 ? smooth(clamp((saved - 0.3) / 1.4)) : 0;
  const give = got >= 0 ? smooth(clamp(got / 1.0)) : 0;
  const ground = 1640;
  const mx = 420;
  const ms = 1.1;
  const chest: Pt = [mx, ground - 610 * ms];
  const win = { x: 590, y: 380, w: 330, h: 470 };
  const flick = Math.sin(t * 9) + 0.5 * Math.sin(t * 23);
  const smoke: Pt = [
    lerp(lerp(760, 610, inward), 980, back),
    lerp(lerp(600, 720, inward), 470, back),
  ];
  const afraid = inward > 0.2 && back < 0.6;
  return (
    <g>
      <rect width={v.W} height={v.H} fill={RZ.deep} />
      <g transform={worldOf(v)}>
        {/* the room: a dark timber wall, posts and a beam */}
        <rect
          x={-400}
          y={-400}
          width={PW + 800}
          height={ground + 400}
          fill={mix(WALL, RZ.deep, 0.55)}
        />
        <g fill={mix(BEAM, RZ.deep, 0.3)}>
          <rect x={60} y={-400} width={44} height={ground + 400} />
          <rect x={1010} y={-400} width={44} height={ground + 400} />
          <rect x={-400} y={250} width={PW + 800} height={40} />
        </g>
        {/* the window, and London at night beyond it */}
        <defs>
          <clipPath id={`${id}w`}>
            <rect x={win.x} y={win.y} width={win.w} height={win.h} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}w)`}>
          <rect
            x={win.x}
            y={win.y}
            width={win.w}
            height={win.h}
            fill={mix(RZ.far, RZ.bgLow, 0.55)}
          />
          <circle cx={win.x + 250} cy={win.y + 90} r={34} fill={RZ.lightSoft} opacity={0.7} />
          {[0, 1, 2, 3].map((i) => {
            const hx = win.x - 30 + i * 100;
            const hy = win.y + win.h - 40 - 60 * rnd(i, 7301);
            return (
              <g key={i}>
                <path
                  d={`M ${hx} ${win.y + win.h} L ${hx} ${hy} L ${hx + 45} ${hy - 50} L ${hx + 90} ${hy} L ${hx + 90} ${win.y + win.h} Z`}
                  fill={mix(RZ.ink, RZ.far, 0.25)}
                />
                {i !== 1 && (
                  <rect
                    x={hx + 36}
                    y={hy + 30}
                    width={16}
                    height={22}
                    fill={RZ.window}
                    opacity={i === 2 ? 0.9 : 0.25}
                  />
                )}
              </g>
            );
          })}
        </g>
        <g stroke={BEAM} strokeWidth={18} fill="none">
          <rect x={win.x} y={win.y} width={win.w} height={win.h} />
          <line x1={win.x + win.w / 2} y1={win.y} x2={win.x + win.w / 2} y2={win.y + win.h} />
          <line x1={win.x} y1={win.y + win.h / 2} x2={win.x + win.w} y2={win.y + win.h / 2} />
        </g>
        <rect x={win.x - 30} y={win.y + win.h} width={win.w + 60} height={26} fill={BEAM} />
        {/* the floor, and the candle on its stool */}
        <rect
          x={-400}
          y={ground}
          width={PW + 800}
          height={800}
          fill={mix(RZ.floor, RZ.herCore, 0.25)}
        />
        <CoverLight cx={170} cy={1130} r={760} colour={RZ.light} strength={0.5 + 0.05 * flick} />
        <rect x={90} y={1260} width={170} height={380} fill={mix(RZ.herCore, RZ.deep, 0.35)} />
        <rect
          x={70}
          y={1240}
          width={210}
          height={30}
          rx={6}
          fill={mix(RZ.herCore, RZ.deep, 0.15)}
        />
        <rect x={156} y={1130} width={30} height={112} rx={6} fill={RZ.lightSoft} />
        <path
          d={`M 171 ${1068 - 7 * flick} Q 194 1112 171 1128 Q 148 1112 171 ${1068 - 7 * flick} Z`}
          fill={RZ.light}
        />
        {/* her, rocking her newborn */}
        <g transform={`rotate(${1.5 * Math.sin(t * 1.3)} ${mx} ${ground})`}>
          <RZPerson
            look={PEOPLE.mother}
            pose={{ ...POSES.hold, headTurn: afraid ? 22 : 0, nod: afraid ? -6 : 12 }}
            yaw={22}
            mood={afraid ? 'fear' : nb > 0 || back > 0.6 ? 'smile' : 'calm'}
            gaze={afraid ? [1.4, -0.6] : [0.5, 1]}
            blink={blinkAt(t, 0.2)}
            t={t}
            x={mx}
            ground={ground}
            s={ms}
            held={(h) => {
              const bx = (h.near[0] + h.far[0]) / 2 - 20;
              const by = (h.near[1] + h.far[1]) / 2 - 70;
              const to: Pt = [bx + 8, by + 6];
              const o: Pt = [
                lerp(chest[0], to[0], give),
                lerp(chest[1], to[1], give) - 150 * Math.sin(Math.PI * give),
              ];
              return (
                <g>
                  {nb > 0 && (
                    <CoverLight
                      cx={bx}
                      cy={by}
                      r={240}
                      colour={RZ.lightSoft}
                      strength={0.35 * nb}
                    />
                  )}
                  <g transform={`translate(${bx} ${by}) rotate(-28)`}>
                    <Newborn t={t} gaze={[1, -2]} blink={blinkAt(t, 0.5)} wrap={RZ_WRAP} />
                  </g>
                  {give > 0 && give < 1 && (
                    <g>
                      <CoverLight cx={o[0]} cy={o[1]} r={110} colour={RZ.light} strength={1} />
                      <circle cx={o[0]} cy={o[1]} r={14} fill={RZ.guardLight} />
                    </g>
                  )}
                  {give >= 1 && (
                    <CoverLight
                      cx={to[0]}
                      cy={to[1]}
                      r={130 + 10 * Math.sin(t * 3)}
                      colour={RZ.light}
                      strength={0.95}
                    />
                  )}
                </g>
              );
            }}
          />
        </g>
        {/* the better version in her: it glows as the smoke reaches her */}
        {shine > 0 && (
          <g>
            <CoverLight
              cx={chest[0]}
              cy={chest[1]}
              r={260 * shine}
              colour={RZ.light}
              strength={0.95}
            />
            <circle cx={chest[0]} cy={chest[1]} r={16 * shine} fill={RZ.lightSoft} />
          </g>
        )}
        {/* the smoke: at the window, then in at her, then out and gone */}
        {back < 1 && (
          <g opacity={1 - back}>
            <DeathHand
              x={smoke[0]}
              y={smoke[1]}
              s={lerp(0.55, 0.95, inward) * (1 - 0.4 * back)}
              t={t}
              open={0.4 + 0.6 * inward}
            />
          </g>
        )}
        <RZMotes t={t} n={10} seed={181} colour={RZ.lightSoft} />
      </g>
    </g>
  );
}

/** l19, l20 (first half): a road winding from the far past to you. Twenty people stand along it,
 * the woman of 1349 tiny at the far end, you near and big; the glow runs from one to the next,
 * counted, and every one it passes stays lit, until it reaches you. On "Crohn's" a sore red light
 * wakes in your belly and you look down at it. */
const LINE20 = Array.from({ length: 20 }, (_, i) => {
  const d = i / 19;
  return {
    x: 540 + (60 + 300 * d * d) * Math.sin(d * 7),
    y: 430 + 820 * d ** 2.2,
    s: 0.3 + 2.0 * d ** 2.2,
  };
});
const YOU_AT = LINE20[19] as { x: number; y: number; s: number };
const YOU_S = 0.5;

function PLine({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const run = s.has('twenty') ? s.since('twenty') : -1;
  const you = s.has('you') ? s.since('you') : -1;
  const crohns = s.has('crohns') ? s.since('crohns') : -1;
  let k = run >= 0 ? Math.min(18, (run / 3.0) * 18) : -1;
  if (you >= 0) k = Math.max(k, Math.min(19, 18 + you / 0.5));
  const j = Math.max(0, Math.min(18, Math.floor(k)));
  const u = smooth(clamp(k - j));
  const a = LINE20[j] as (typeof LINE20)[number];
  const b = LINE20[j + 1] as (typeof LINE20)[number];
  const chestOf = (i: number) => {
    const p = LINE20[i] as (typeof LINE20)[number];
    return i === 19 ? YOU_AT.y - 630 * YOU_S : p.y - 45 * p.s;
  };
  const orb: Pt = [
    lerp(a.x, b.x, u),
    lerp(chestOf(j), chestOf(j + 1), u) - (20 + 80 * (b.s / 2.3)) * Math.sin(Math.PI * u),
  ];
  const orbR = lerp(a.s, b.s, u);
  const reached = k >= 19;
  const sore = crohns >= 0 ? smooth(clamp(crohns / 0.6)) : 0;
  const counter = run >= 0 ? clamp(run / 0.4) * (1 - smooth(clamp((you - 1.6) / 0.5))) : 0;
  const gen = Math.max(1, Math.min(20, Math.round(k) + 1));
  return (
    <g>
      <rect width={v.W} height={v.H} fill={RZ.deep} />
      <g transform={worldOf(v)}>
        {/* the far past: a misty horizon, low hills */}
        <rect x={-400} y={-600} width={PW + 800} height={1060} fill={mix(RZ.bgLow, RZ.far, 0.2)} />
        <CoverLight cx={540} cy={420} r={900} colour={RZ.light} strength={0.28} />
        <CoverSoft amount={10}>
          <path
            d="M -400 470 Q -100 380 200 440 Q 480 400 700 450 Q 950 390 1480 450 L 1480 600 L -400 600 Z"
            fill={mix(RZ.far, RZ.deep, 0.45)}
          />
        </CoverSoft>
        <rect x={-400} y={455} width={PW + 800} height={2000} fill={mix(RZ.floor, RZ.deep, 0.35)} />
        {/* the road */}
        {LINE20.slice(0, 19).map((p, i) => {
          const q = LINE20[i + 1] as (typeof LINE20)[number];
          return (
            <line
              key={i}
              x1={p.x}
              y1={p.y + 6}
              x2={q.x}
              y2={q.y + 6}
              stroke={mix(RZ.floor, RZ.far, 0.55)}
              strokeWidth={14 + 70 * p.s}
              strokeLinecap="round"
            />
          );
        })}
        {/* the line of people, far to near */}
        {LINE20.slice(0, 19).map((p, i) => {
          const has = k >= i - 0.02;
          return (
            <g key={i}>
              {has && (
                <CoverLight
                  cx={p.x}
                  cy={p.y - 45 * p.s}
                  r={60 * p.s + 30}
                  colour={RZ.light}
                  strength={0.8}
                />
              )}
              <Figure
                x={p.x}
                y={p.y}
                s={p.s}
                fill={mix(RZ.ink, RZ.herCore, has ? 0.45 : 0.1)}
                rim={has ? RZ.light : RZ.herLight}
              />
              {i === 0 && (
                <ellipse
                  cx={p.x + 6 * p.s}
                  cy={p.y - 42 * p.s}
                  rx={8 * p.s}
                  ry={6 * p.s}
                  fill={RZ.wrap}
                />
              )}
              {has && <circle cx={p.x} cy={p.y - 45 * p.s} r={4 * p.s + 1} fill={RZ.lightSoft} />}
            </g>
          );
        })}
        {/* you, at the near end */}
        <RZPerson
          look={PEOPLE.son}
          pose={{ ...POSES.stand, nod: reached ? 12 : 0, headTurn: reached ? 0 : -20 }}
          yaw={-12}
          mood={sore > 0.3 ? 'worry' : reached ? 'wonder' : 'calm'}
          gaze={reached || sore > 0 ? [0, 1.3] : [-1, -0.8]}
          blink={blinkAt(t, 0.4)}
          t={t}
          x={YOU_AT.x}
          ground={YOU_AT.y}
          s={YOU_S}
        />
        {reached && (
          <CoverLight
            cx={YOU_AT.x}
            cy={chestOf(19)}
            r={150 + 12 * Math.sin(t * 2.5)}
            colour={RZ.light}
            strength={0.95 - 0.25 * sore}
          />
        )}
        {sore > 0 && (
          <CoverLight
            cx={YOU_AT.x}
            cy={YOU_AT.y - 500 * YOU_S}
            r={(170 + 20 * Math.sin(t * 4)) * sore}
            colour={RZ.her}
            strength={1}
          />
        )}
        {sore > 0 &&
          [0, 1].map((i) => {
            const ring = (t * 0.9 + i * 0.5) % 1;
            return (
              <circle
                key={i}
                cx={YOU_AT.x}
                cy={YOU_AT.y - 500 * YOU_S}
                r={(30 + 90 * ring) * sore}
                fill="none"
                stroke={RZ.her}
                strokeWidth={6}
                opacity={sore * (1 - ring)}
              />
            );
          })}
        {k >= 0 && !reached && (
          <g>
            <CoverLight cx={orb[0]} cy={orb[1]} r={50 + 50 * orbR} colour={RZ.light} strength={1} />
            <circle cx={orb[0]} cy={orb[1]} r={5 + 6 * orbR} fill={RZ.guardLight} />
          </g>
        )}
        <RZMotes t={t} n={12} seed={191} colour={RZ.lightSoft} />
      </g>
      <Badge v={v} x={LINE20[0]?.x ?? 540} y={350} text="1349" size={32} colour={RZ.lightSoft} />
      {counter > 0 && (
        <g opacity={counter}>
          <rect
            x={v.W / 2 - 230}
            y={150}
            width={460}
            height={84}
            rx={42}
            fill={RZ.ink}
            stroke={RZ.light}
            strokeWidth={4}
          />
          <text
            x={v.W / 2}
            y={207}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={48}
            fill={RZ.light}
          >
            {`GENERATION ${gen}`}
          </text>
        </g>
      )}
    </g>
  );
}

/** Inside your gut: soft finger-like folds of lining, each with small cells on its tip. */
const VILLI = Array.from({ length: 7 }, (_, i) => ({
  x: 60 + i * 160,
  top: 1260 - 330 - 60 * rnd(i, 7401),
}));
const GUT_BASE = 1260;
const ATTACKED = [1, 3, 5];
const WRONG = 4;

function Villus({
  x,
  top,
  sore,
  scared,
  t,
}: {
  x: number;
  top: number;
  sore: number;
  scared: boolean;
  t: number;
}) {
  const w = 140;
  const sway = 6 * Math.sin(t * 1.2 + x);
  const d = `M ${x - w / 2} ${GUT_BASE + 40} L ${x - w / 2 + sway * 0.3} ${top + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w / 2 + sway * 0.3} ${top + w / 2} L ${x + w / 2} ${GUT_BASE + 40} Z`;
  const fy = top + 70;
  const fx = x + sway * 0.3;
  return (
    <g>
      <Toned
        d={d}
        fill={mix(mix(RZ.herLight, RZ.lightSoft, 0.35), RZ.her, 0.85 * sore)}
        shade={mix(RZ.herShade, RZ.herLight, 0.4)}
        light={RZ.lightSoft}
        size={w * 2}
      />
      {sore > 0 && (
        <g>
          <CoverLight cx={fx} cy={fy + 20} r={150} colour={RZ.her} strength={0.85 * sore} />
          {[0, 1, 2].map((i) => (
            <ellipse
              key={i}
              cx={x + (rnd(i, x + 7411) - 0.5) * 80}
              cy={top + 130 + i * 70 + 20 * rnd(i, x + 7412)}
              rx={14 + 8 * rnd(i, x + 7413)}
              ry={9}
              fill={RZ.herShade}
              opacity={0.8 * sore}
            />
          ))}
        </g>
      )}
      <circle cx={fx - 18} cy={fy} r={scared ? 9 : 7} fill={RZ.ink} />
      <circle cx={fx + 18} cy={fy} r={scared ? 9 : 7} fill={RZ.ink} />
      {scared ? (
        <ellipse cx={fx} cy={fy + 30} rx={8} ry={11} fill={RZ.ink} />
      ) : (
        <path
          d={`M ${fx - 12} ${fy + 24} Q ${fx} ${fy + 32} ${fx + 12} ${fy + 24}`}
          stroke={RZ.ink}
          strokeWidth={5}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {scared && (
        <g stroke={RZ.ink} strokeWidth={5} strokeLinecap="round">
          <line x1={fx - 30} y1={fy - 14} x2={fx - 10} y2={fy - 24} />
          <line x1={fx + 30} y1={fy - 14} x2={fx + 10} y2={fy - 24} />
        </g>
      )}
    </g>
  );
}

/** l20 (second half), l21: inside your gut. On "attacks" the body's police come down on the lining
 * and its folds turn sore and red. On "police" more of them race about hunting hard, posters in
 * hand, while the real germ hides up in the corner. Close: on "wrong" one holds up its wanted
 * poster, looks from it to a gut cell, and pounces on the gut cell; the germ slips away. */
function PGut({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const attack = s.has('attack') ? s.since('attack') : -1;
  const search = s.has('search') ? s.since('search') : -1;
  const wrong = s.has('wrong') ? s.since('wrong') : -1;
  const pounce = wrong >= 0 ? smooth(clamp((wrong - 0.45) / 0.35)) : 0;
  const slip = wrong >= 0 ? smooth(clamp((wrong - 0.5) / 1.6)) : 0;
  const target = VILLI[WRONG] as (typeof VILLI)[number];
  return (
    <g>
      <BodyInside v={v} t={t} />
      <g transform={worldOf(v)}>
        <rect
          x={-400}
          y={GUT_BASE}
          width={PW + 800}
          height={1400}
          fill={mix(RZ.herShade, RZ.deep, 0.55)}
        />
        {/* the real germ, hiding up in the corner, then slipping away */}
        {search >= 0 && slip < 1 && (
          <g opacity={smooth(clamp(search / 0.6)) * (1 - slip)}>
            <DeathHand x={lerp(940, 1300, slip)} y={lerp(520, 380, slip)} s={0.26} t={t + 3} />
          </g>
        )}
        {VILLI.map((c, i) => {
          const hit = ATTACKED.indexOf(i);
          const sore =
            (hit >= 0 && attack >= 0 ? smooth(clamp((attack - 0.6 - hit * 0.15) / 1.2)) : 0) +
            (i === WRONG ? pounce : 0);
          return (
            <Villus
              key={i}
              x={c.x}
              top={c.top}
              sore={Math.min(1, sore)}
              scared={sore > 0.2 || (i === WRONG && wrong >= 0)}
              t={t}
            />
          );
        })}
        {/* the police on the lining */}
        {attack >= 0 &&
          ATTACKED.map((vi, i) => {
            const c = VILLI[vi] as (typeof VILLI)[number];
            const arrive = smooth(clamp((attack - i * 0.15) / 0.7));
            const bump = arrive >= 1 ? 40 * Math.abs(Math.sin(t * 8 + i)) : 0;
            const px = lerp(c.x + 260, c.x + 10, arrive);
            const py = lerp(260, c.top - 46 + bump, arrive);
            return (
              <g key={i}>
                {arrive >= 1 && bump < 14 && (
                  <g stroke={RZ.light} strokeWidth={7} strokeLinecap="round">
                    {[-60, -20, 20, 60].map((a) => (
                      <line
                        key={a}
                        x1={c.x + 10 + Math.sin((a * Math.PI) / 180) * 70}
                        y1={c.top + 6 - Math.cos((a * Math.PI) / 180) * 20}
                        x2={c.x + 10 + Math.sin((a * Math.PI) / 180) * 110}
                        y2={c.top + 6 - Math.cos((a * Math.PI) / 180) * 50}
                      />
                    ))}
                  </g>
                )}
                <PoliceCell x={px} y={py} r={52} t={t + i} />
              </g>
            );
          })}
        {/* hunting hard: more police racing about with their posters */}
        {search >= 0 &&
          [0, 1, 2].map((i) => {
            const k = smooth(clamp((search - i * 0.2) / 0.5));
            const x = 540 + 440 * Math.sin(t * 2.6 + i * 2.1);
            const y = 330 + i * 150 + 50 * Math.sin(t * 3.1 + i);
            const dx = Math.cos(t * 2.6 + i * 2.1);
            return (
              <g key={i} opacity={k}>
                <path
                  d={`M ${x - 50 * Math.sign(dx)} ${y} L ${x - 200 * Math.sign(dx)} ${y}`}
                  stroke={RZ.guard}
                  strokeWidth={8}
                  strokeLinecap="round"
                  opacity={0.4}
                />
                <PoliceCell x={x} y={y} r={44} t={t + i} look={Math.sign(dx)} />
                <Poster
                  x={x + 46 * Math.sign(dx)}
                  y={y + 30}
                  s={0.32}
                  rot={10 * Math.sign(dx)}
                  o={1}
                  t={t}
                />
              </g>
            );
          })}
        {/* the wrong target: it holds its poster up beside a gut cell, looks from one to the
            other, and pounces on the gut cell, poster still in hand */}
        {wrong >= 0 &&
          (() => {
            const shot = s.local / s.fps;
            const px = lerp(target.x + 60, target.x + 6, pounce);
            const py =
              lerp(target.top - 170, target.top - 44, pounce) +
              (pounce >= 1 ? 16 * Math.abs(Math.sin(t * 10)) : 0);
            return (
              <g>
                <Poster
                  x={px + 120}
                  y={py - 10}
                  s={0.85}
                  rot={10}
                  o={smooth(clamp(shot / 0.3))}
                  t={t}
                />
                <PoliceCell
                  x={px}
                  y={py}
                  r={64}
                  t={t}
                  look={pounce > 0 ? -1 : Math.sin(shot * 7) > 0 ? 1 : -1}
                />
              </g>
            );
          })()}
        <RZMotes t={t} n={14} seed={201} colour={RZ.himLight} />
      </g>
      <Badge
        v={v}
        x={540}
        y={330}
        text="YOUR GUT"
        size={44}
        colour={RZ.herLight}
        o={attack >= 0 && search < 0 ? smooth(clamp(attack / 0.5)) : 0}
      />
    </g>
  );
}

// ---- the journey ---------------------------------------------------------------------------------------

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
    case 'pread':
      return <PRead v={v} s={s} />;
    case 'pgrave':
      return <PGrave v={v} s={s} />;
    case 'pthree':
      return <PThree v={v} s={s} />;
    case 'phalf':
      return <PHalf v={v} s={s} />;
    case 'pgene':
      return <PGene v={v} s={s} />;
    case 'ptwo':
      return <PTwo v={v} s={s} />;
    case 'pfamily':
      return <PFamily v={v} s={s} />;
    case 'pnest':
      return <PNest v={v} s={s} />;
    case 'pline':
      return <PLine v={v} s={s} />;
    case 'pgut':
      return <PGut v={v} s={s} />;
    case 'pbody':
      return <PBody v={v} s={s} />;
    case 'pyou':
      return <PYou v={v} s={s} />;
    case 'pspared':
      return <PSpared v={v} s={s} />;
    case 'pbook':
      return <PBook v={v} s={s} />;
    case 'pchain':
      return <PChain v={v} s={s} />;
    case 'city':
      return <City v={v} s={s} />;
    case 'germ':
      return <Germ v={v} s={s} />;
    case 'lab':
      return <Lab v={v} s={s} />;
    case 'street':
      return <Street v={v} s={s} />;
    case 'graves':
      return <Graves v={v} s={s} />;
    case 'crowd':
      return <Crowd v={v} s={s} />;
    case 'recipe':
      return <Recipe v={v} s={s} />;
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
          stroke={RZ.glow}
          strokeWidth={Math.min(W, Ht) * 0.01 * rim}
          opacity={0.8}
        />
      )}
    </g>
  );
}

type Leg = { stop: JourneyStop; start: number; frames: number };

/** A shot of this world earlier in the part: its graphic, its first frame, its length, and the
 * frames (from its start) its things arrive on. */
export type JourneyShotBefore = { g: Journey; start: number; duration: number; times: number[] };

/**
 * One continuous camera (Biku, 2026-11-22: "until a different subject or frame is shown it should
 * be smooth in one movement or camera movement ... If it's not feasible then only another frame
 * should be shown directly"). The shots of the part are laid end to end on one clock: while the
 * place stays the same the camera goes on from wherever the last shot left it and flies to the
 * next stop; a shot whose `from` is the stop the last one ended at flies there through a round
 * door even into another place; only a shot in another place with no `from` is a hard cut. At a
 * stop the camera keeps drifting in, across shots, so nothing holds still. Things kept from earlier
 * shots go on from the moment they arrived instead of jumping to their end.
 */
function timeline(chain: readonly JourneyShotBefore[], fps: number, tall: boolean) {
  let legs: Leg[] = [];
  const seen = new Map<JourneyThing, number>();
  chain.forEach((sh) => {
    const first = sh.g.from ?? sh.g.at;
    const last = legs[legs.length - 1];
    const carryOn =
      last !== undefined &&
      (sh.g.from !== undefined
        ? sh.g.from === last.stop || stopOf(sh.g.from, tall).place === stopOf(last.stop, tall).place
        : stopOf(sh.g.at, tall).place === stopOf(last.stop, tall).place);
    if (!carryOn || last === undefined) {
      legs = [{ stop: first, start: sh.start, frames: 0 }];
      if (sh.g.at !== first) {
        legs.push({
          stop: sh.g.at,
          start: sh.start,
          frames: flightFrames(first, sh.g.at, fps, tall),
        });
      }
    } else if (sh.g.at !== last.stop) {
      legs.push({
        stop: sh.g.at,
        start: Math.max(sh.start, last.start + last.frames),
        frames: flightFrames(last.stop, sh.g.at, fps, tall),
      });
    }
    sh.g.show.forEach((x, i) => seen.set(x.item, sh.start + (sh.times[i] ?? 0)));
    sh.g.show
      .map((x, i) => ({ cam: x.cam, at: sh.start + (sh.times[i] ?? 0) }))
      .filter((x): x is { cam: JourneyStop; at: number } => !!x.cam)
      .sort((p, q) => p.at - q.at)
      .forEach((x) => {
        const l = legs[legs.length - 1] as Leg;
        legs.push({
          stop: x.cam,
          start: Math.max(x.at, l.start + l.frames),
          frames: flightFrames(l.stop, x.cam, fps, tall),
        });
      });
  });
  return { legs, seen };
}

/** The camera pushes slowly in and across while it rests at a stop: 9 % every 4 seconds, at most
 * about a fifth. */
const drift = (c: Cam, h: number): Cam => ({
  ...c,
  x: c.x + c.w * 0.012 * h,
  w: c.w * (1 - 0.09 * h),
});

export function PlaguePicture({
  g,
  local,
  duration,
  times,
  clock,
  fps,
  width,
  height,
  before = [],
}: {
  g: Journey;
  local: number;
  duration: number;
  times: number[];
  clock: number;
  fps: number;
  width: number;
  height: number;
  /** The shots of this world just before this one, in order (`ShotPicture`). */
  before?: readonly JourneyShotBefore[];
}) {
  const tall = width < height;
  const start = clock - local;
  const { legs, seen } = timeline([...before, { g, start, duration, times }], fps, tall);
  const now = clock;
  const rest = (l: Leg, frame: number) =>
    Math.min(2.2, Math.max(0, frame - l.start - l.frames) / (fps * 4));
  const li = legs.reduce((found, l, i) => (l.start <= now ? i : found), 0);
  const leg = legs[li] as Leg;
  const prev = legs[Math.max(0, li - 1)] as Leg;
  const u = leg.frames > 0 ? clamp((now - leg.start) / leg.frames) : 1;

  const atWord = new Map<JourneyThing, number>();
  g.show.forEach((x, i) => atWord.set(x.item, times[i] ?? 0));
  const sinceOf = (name: JourneyThing): number => {
    if (atWord.has(name)) return (local - (atWord.get(name) ?? 0)) / fps;
    if (g.keep.includes(name)) {
      const at = seen.get(name);
      return at === undefined ? 1e9 : Math.max(0, (now - at) / fps);
    }
    return -1e9;
  };
  const s: S = {
    t: clock / fps,
    local,
    fps,
    thing: (name, seconds = 0.35) => clamp(sinceOf(name) / seconds),
    since: sinceOf,
    has: (name) => g.keep.includes(name) || atWord.has(name),
  };

  const b = stopOf(leg.stop, tall);
  const W = width;
  const Ht = height;
  const far = Math.hypot(W, Ht) * 0.62;
  let picture: ReactNode;
  if (li === 0 || u >= 1) {
    picture = <PlaceAt place={b.place} cam={drift(b.cam, rest(leg, now))} W={W} Ht={Ht} s={s} />;
  } else {
    const a0 = stopOf(prev.stop, tall);
    const a = { ...a0, cam: drift(a0.cam, rest(prev, leg.start)) };
    if (a.place === b.place) {
      picture = (
        <PlaceAt place={b.place} cam={zoomPath(a.cam, b.cam).at(smooth(u))} W={W} Ht={Ht} s={s} />
      );
    } else {
      // Into another place through a round door opening in the middle of the frame.
      const into = smooth(clamp(u / 0.55));
      const open = smooth(clamp((u - 0.35) / 0.65) ** 0.8);
      const ac = { ...a.cam, w: a.cam.w * (1 - 0.6 * into) };
      const bc = { ...b.cam, w: b.cam.w * (1 + 0.4 * (1 - open)) };
      picture = (
        <g>
          <PlaceAt place={a.place} cam={ac} W={W} Ht={Ht} s={s} />
          {open > 0 && (
            <Door
              cx={W / 2}
              cy={Ht * 0.45}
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
  }
  return (
    <TonedContext.Provider value>
      <g>{picture}</g>
    </TonedContext.Provider>
  );
}
