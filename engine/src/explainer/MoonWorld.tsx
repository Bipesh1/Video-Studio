import type { Graphic, JOURNEY_STOPS, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { BiteToned as Toned, biteEll as ell } from './BiteWorld';
import { clamp, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';
import { RZ, RZDeep, RZMotes, RZNear, RZRoom } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';
import { smoothPath } from './SoilWorld';

/**
 * The world of "What If the Moon Never Formed?" (Rule Zero, 2026-11-18), in the channel's one
 * look, Deep sea glow. Drawn simply (Biku, 2026-11-18: the story leads, each picture holds one
 * idea). Places:
 *
 * - `space`: the Earth turning, its axis a bright line with a degree counter; the Moon in the
 *   corner (later with the Saint's calm face, a thread of light to the Earth); the other planets
 *   far off, their pulls tugging at the axis; a classroom globe's stand that comes and goes.
 * - `orbit`: the Sun and the Earth going round it, leaning the same way all year, so one half
 *   leans toward the Sun in summer and away in winter.
 * - `screen`: a dark computer screen of streaming numbers, an Earth with no Moon, "1993".
 *
 * Units: the Earth's radius is 100. Not to scale (the Moon is much farther away, the planets far
 * more so); nothing on screen says it is.
 */

type Journey = Extract<Graphic, { kind: 'journey' }>;
type MoonStop = (typeof JOURNEY_STOPS)['moon'][number];
type Place =
  | 'space'
  | 'orbit'
  | 'screen'
  | 'open'
  | 'lab'
  | 'seasons'
  | 'year'
  | 'classroom'
  | 'office'
  | 'poles'
  | 'nasa'
  | 'path'
  | 'clock'
  | 'forest'
  | 'flight'
  | 'rhythm'
  | 'crops';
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
const DEG = Math.PI / 180;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** The world drawn in its own units inside the view. */
const worldOf = (v: View) =>
  `translate(${v.fx - v.cam.x * v.k} ${v.fy - v.cam.y * v.k}) scale(${v.k})`;

const R = 100;
const MOON = { x: 98, y: 196, r: 20 };
const OCEAN = {
  fill: mix(RZ.him, RZ.far, 0.45),
  shade: mix(RZ.himShade, RZ.deep, 0.35),
  light: RZ.him,
};
const LAND = { fill: RZ.green, shade: RZ.greenShade, light: RZ.greenLight };
const MOON_T = {
  fill: mix(RZ.lightSoft, RZ.haze, 0.25),
  shade: mix(RZ.far, RZ.haze, 0.45),
  light: '#FFFFFF',
};
const WIDE_FAN = RZ.light;
const NARROW_FAN = RZ.him;

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const k = tall ? 1 : 1.9;
  const at = (place: Place, x: number, y: number, w: number) => ({
    place,
    cam: { x, y, w: w * k },
  });
  switch (stop as MoonStop) {
    case 'earth':
      return at('space', 0, -12, 262);
    case 'earth-wide':
      return at('space', 0, -40, 440);
    case 'globe':
      return at('space', 0, 34, 330);
    case 'moon':
      return at('space', 40, 150, 250);
    case 'tugs':
      return at('space', 0, -20, 1150);
    case 'orbit':
      return at('orbit', 0, 0, 700);
    case 'screen':
      return at('screen', 0, 0, 400);
    case 'open':
      return framed('open', 540, 960, 1080);
    case 'open-earth':
      return framed('open', 500, 860, 800);
    case 'lab':
      return framed('lab', 540, 960, 1080);
    case 'lab-screens':
      return framed('lab', 540, 760, 900);
    case 'seasons':
      return framed('seasons', 540, 960, 1080);
    case 'year':
      return framed('year', 540, 960, 1080);
    case 'classroom':
      return framed('classroom', 540, 960, 1080);
    case 'office':
      return framed('office', 540, 960, 1080);
    case 'crt':
      return framed('office', 790, 1045, 430);
    case 'goodbye':
      return at('space', 200, -200, 300);
    case 'side':
      return at('space', -150, -20, 600);
    case 'two':
      return at('space', 0, 10, 540);
    case 'poles':
      return framed('poles', 540, 960, 1080);
    case 'nasa':
      return framed('nasa', 540, 960, 1080);
    case 'path':
      return framed('path', 540, 960, 1080);
    case 'path-far':
      return framed('path', 540, 980, 760);
    case 'clock-you':
      return framed('clock', 450, 1180, 820);
    case 'clock':
      return framed('clock', 540, 960, 1080);
    case 'forest':
      return framed('forest', 540, 960, 1080);
    case 'branch':
      return framed('forest', 600, 1120, 600);
    case 'flight':
      return framed('flight', 540, 960, 1080);
    case 'flight-wide':
      return framed('flight', 400, 1000, 1300);
    case 'bird-close':
      return framed('flight', 620, 860, 600);
    case 'rhythm':
      return framed('rhythm', 540, 960, 1080);
    case 'rhythm-close':
      return framed('rhythm', 560, 980, 820);
    case 'rhythm-far':
      return framed('rhythm', 540, 1000, 2000);
    case 'crops-sky':
      return framed('crops', 540, 960, 1080);
    case 'crops':
      return framed('crops', 640, 1260, 720);
    case 'open-close':
      return framed('open', 560, 760, 900);
    case 'screen-earth':
      return at('screen', 70, -150, 250);
    default:
      return at('space', 0, -12, 262);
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

// ---- the tilt: what it is at every moment -----------------------------------------------------

/**
 * The axis's lean from upright, in degrees. Steady at 23 while the Moon holds it or while the
 * story explains; swaying once the Moon fades ("may start to change"); trembling once the stand
 * dissolves ("nothing locks it in place"); swinging 23, 27, 20, 25 at "how far".
 */
function tiltOf(s: S): number {
  if (s.has('stand') && !s.has('unstand')) return 23;
  let a = 23;
  if (s.has('sway')) {
    const u = clamp(s.since('sway') / 2.2);
    a += 7 * u * Math.sin(s.t * 1.7) + 2.5 * u * Math.sin(s.t * 3.1 + 1);
  }
  if (s.has('unstand')) a += 0.9 * clamp(s.since('unstand') / 0.4) * Math.sin(s.t * 13);
  if (s.has('moon-back')) {
    const k = s.since('moon-back');
    const keys = [23, 23, 27, 20, 25];
    const i = clamp(k / 0.55, 0, keys.length - 1.001);
    const j = Math.floor(i);
    a = lerp(keys[j] as number, keys[j + 1] as number, smooth(i - j));
  }
  // Part 2: held steady by the Moon; swinging to 85; on its side toward the Sun; NASA's range.
  if (s.has('steady')) a = 23.3 + 1.2 * Math.sin(s.t * 0.9);
  if (s.has('swing')) {
    const k = s.since('swing');
    const keys = [23, 10, 3, 30, 62, 85];
    const i = clamp(k / 0.5, 0, keys.length - 1.001);
    const j = Math.floor(i);
    a =
      lerp(keys[j] as number, keys[j + 1] as number, smooth(i - j)) +
      (k > 2.5 ? 2 * Math.sin(s.t * 2) : 0);
  }
  if (s.has('side')) a = -85 + 1.5 * Math.sin(s.t * 1.5);
  if (s.has('nasa-range')) a = 25 + 13 * Math.sin(s.t * 1.1);
  // Part 3: no tilt at all; at the close, a little or a lot, nobody knows which.
  if (s.has('no-tilt')) a = lerp(23, 0, smooth(clamp(s.since('no-tilt') / 1.0)));
  if (s.has('which') && s.since('which') >= 0) a = 40 + 38 * Math.sin(s.t * 1.4);
  return a;
}

// ---- the Earth ---------------------------------------------------------------------------------

const CONTINENTS = Array.from({ length: 9 }, (_, i) => ({
  lon: (i / 9) * 360 + 25 * rnd(i, 3101),
  lat: -55 + 110 * rnd(i, 3102),
  size: 18 + 26 * rnd(i, 3103),
  pts: Array.from({ length: 9 }, (_, k) => {
    const a = (k / 9) * Math.PI * 2;
    const r = 0.7 + 0.5 * rnd(i * 13 + k, 3104);
    return [Math.cos(a) * r, Math.sin(a) * r * 0.8] as Pt;
  }),
}));
const CLOUDS = Array.from({ length: 10 }, (_, i) => ({
  lon: 360 * rnd(i, 3201),
  lat: -60 + 120 * rnd(i, 3202),
  w: 14 + 22 * rnd(i, 3203),
}));

/**
 * The Earth at (x, y), radius r, leaning `tilt` degrees, turning with time; lit from the left,
 * night on the right; its axis a bright line through the poles.
 */
function Earth({
  x,
  y,
  r,
  tilt,
  t,
  axis = 1,
  lightFrom = -1,
  lightY = 0,
  ice = 1,
}: {
  x: number;
  y: number;
  r: number;
  tilt: number;
  t: number;
  axis?: number;
  /** Where the Sun is: -1 on the left, 1 on the right. */
  lightFrom?: number;
  /** Where the Sun is up or down: -1 above, 1 below. */
  lightY?: number;
  /** How big the ice cap at the top pole is (bigger in its winter). */
  ice?: number;
}) {
  const id = uid();
  const spin = t * 30;
  const k = r / R;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`${id}c`}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${id}n`} cx={0.5 - 0.45 * lightFrom} cy={0.5 - 0.45 * lightY} r="0.75">
          <stop offset="0" stopColor={RZ.deep} stopOpacity={0.85} />
          <stop offset="0.55" stopColor={RZ.deep} stopOpacity={0.55} />
          <stop offset="1" stopColor={RZ.deep} stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* the air: a soft glow round the edge */}
      <CoverSoft amount={r * 0.08}>
        <circle r={r * 1.06} fill={RZ.haze} opacity={0.35} />
      </CoverSoft>
      <g clipPath={`url(#${id}c)`}>
        <Toned
          d={ell(0, 0, r, r)}
          fill={OCEAN.fill}
          shade={OCEAN.shade}
          light={OCEAN.light}
          size={r * 2}
        />
        <g transform={`rotate(${tilt})`}>
          {CONTINENTS.map((c, i) => {
            const lon = ((c.lon + spin) % 360) * DEG;
            const front = Math.cos(lon);
            if (front < -0.15) return null;
            const cx = r * Math.sin(lon) * Math.cos(c.lat * DEG);
            const cy = -r * Math.sin(c.lat * DEG);
            const sq = Math.max(0.15, front) * Math.cos(c.lat * DEG);
            const s = c.size * k;
            return (
              <g
                key={i}
                transform={`translate(${cx} ${cy}) scale(${s * sq} ${s})`}
                opacity={clamp(front * 4 + 0.6)}
              >
                <path
                  d={smoothPath(c.pts)}
                  fill={i % 3 ? LAND.fill : mix(LAND.fill, RZ.light, 0.25)}
                />
              </g>
            );
          })}
          {/* the ice at the poles */}
          <path
            d={ell(0, -r * 0.97, r * 0.42 * ice, r * 0.12 * ice)}
            fill={RZ.guard}
            opacity={0.9}
          />
          <path d={ell(0, r * 0.97, r * 0.38, r * 0.1)} fill={RZ.guard} opacity={0.85} />
          {CLOUDS.map((c, i) => {
            const lon = ((c.lon + spin * 1.3) % 360) * DEG;
            const front = Math.cos(lon);
            if (front < 0) return null;
            const cx = r * Math.sin(lon) * Math.cos(c.lat * DEG);
            const cy = -r * Math.sin(c.lat * DEG);
            return (
              <path
                key={i}
                d={ell(cx, cy, c.w * k * Math.max(0.2, front), 3.2 * k)}
                fill={RZ.lightSoft}
                opacity={0.45 * front}
              />
            );
          })}
        </g>
        {/* night on the side away from the Sun */}
        <circle r={r} fill={`url(#${id}n)`} />
      </g>
      {/* the axis: a bright line through the poles, past them */}
      {axis > 0 && (
        <g transform={`rotate(${tilt})`} opacity={axis}>
          <line
            x1={0}
            y1={-r * 1.45}
            x2={0}
            y2={r * 1.45}
            stroke={RZ.light}
            strokeWidth={r * 0.035}
            strokeLinecap="round"
          />
          <circle cx={0} cy={-r * 1.45} r={r * 0.045} fill={RZ.light} />
          <CoverSoft amount={r * 0.04}>
            <line
              x1={0}
              y1={-r * 1.45}
              x2={0}
              y2={r * 1.45}
              stroke={RZ.light}
              strokeWidth={r * 0.08}
              opacity={0.35}
            />
          </CoverSoft>
        </g>
      )}
    </g>
  );
}

/** A big round number in the view's own pixels: the tilt counter, a year. */
function Count({
  v,
  x,
  y,
  text,
  size,
  colour = RZ.light,
  o = 1,
  sub,
}: {
  v: View;
  x: number;
  y: number;
  text: string;
  size: number;
  colour?: string;
  o?: number;
  sub?: string;
}) {
  const pu = pxu(v);
  const [px, py] = v.P(x, y);
  if (o <= 0) return null;
  return (
    <g opacity={o} transform={`translate(${px} ${py})`}>
      <text
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={size * pu}
        fill={colour}
        stroke={RZ.ink}
        strokeWidth={size * pu * 0.12}
        paintOrder="stroke"
      >
        {text}
      </text>
      {sub && (
        <text
          y={size * pu * 0.48}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={700}
          fontSize={size * pu * 0.3}
          letterSpacing={3 * pu}
          fill={RZ.lightSoft}
          stroke={RZ.ink}
          strokeWidth={size * pu * 0.05}
          paintOrder="stroke"
        >
          {sub}
        </text>
      )}
    </g>
  );
}

/** The Moon: a pale ball with soft craters; with the Saint's calm face when she is the guide. */
function Moon({
  x,
  y,
  r,
  face,
  t,
  wave = 0,
}: {
  x: number;
  y: number;
  r: number;
  face: number;
  t: number;
  wave?: number;
}) {
  const id = uid();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}g`}>
          <stop offset="0.75" stopColor={RZ.lightSoft} stopOpacity={0.3} />
          <stop offset="1" stopColor={RZ.lightSoft} stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}n`} cx="0.95" cy="0.6" r="0.8">
          <stop offset="0" stopColor={RZ.deep} stopOpacity={0.8} />
          <stop offset="0.6" stopColor={RZ.deep} stopOpacity={0.35} />
          <stop offset="1" stopColor={RZ.deep} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle r={r * 1.3} fill={`url(#${id}g)`} />
      <Toned
        d={ell(0, 0, r, r)}
        fill={MOON_T.fill}
        shade={MOON_T.shade}
        light={MOON_T.light}
        size={r * 2}
      />
      {[
        [-0.35, -0.3, 0.2],
        [0.3, 0.25, 0.16],
        [-0.15, 0.45, 0.12],
        [0.45, -0.35, 0.1],
      ].map(([cx, cy, cr], i) => (
        <circle
          key={i}
          cx={(cx as number) * r}
          cy={(cy as number) * r}
          r={(cr as number) * r}
          fill={MOON_T.shade}
          opacity={0.35}
        />
      ))}
      <circle r={r} fill={`url(#${id}n)`} />
      {face > 0 && (
        <g opacity={face} stroke={RZ.ink} strokeWidth={r * 0.06} strokeLinecap="round" fill="none">
          {/* calm, eyes half closed, a small smile */}
          <path
            d={`M ${-r * 0.42} ${-r * 0.08} Q ${-r * 0.28} ${r * 0.02} ${-r * 0.14} ${-r * 0.08}`}
          />
          <path
            d={`M ${r * 0.14} ${-r * 0.08} Q ${r * 0.28} ${r * 0.02} ${r * 0.42} ${-r * 0.08}`}
          />
          <path d={`M ${-r * 0.16} ${r * 0.3} Q 0 ${r * 0.42} ${r * 0.16} ${r * 0.3}`} />
          <circle
            cx={-r * 0.45}
            cy={r * 0.16}
            r={r * 0.09}
            fill={RZ.her}
            stroke="none"
            opacity={0.45}
          />
          <circle
            cx={r * 0.45}
            cy={r * 0.16}
            r={r * 0.09}
            fill={RZ.her}
            stroke="none"
            opacity={0.45}
          />
        </g>
      )}
      {wave > 0 && (
        <g
          opacity={wave}
          transform={`translate(${r * 0.95} ${r * 0.1}) rotate(${-30 + 22 * Math.sin(t * 7)})`}
        >
          <path
            d={`M 0 0 L ${r * 0.5} ${-r * 0.35}`}
            stroke={MOON_T.shade}
            strokeWidth={r * 0.14}
            strokeLinecap="round"
          />
          <circle cx={r * 0.55} cy={-r * 0.4} r={r * 0.12} fill={MOON_T.fill} />
        </g>
      )}
    </g>
  );
}

// ---- space --------------------------------------------------------------------------------------

const PLANETS = [
  {
    name: 'JUPITER',
    x: -470,
    y: -470,
    r: 46,
    body: mix(RZ.her, RZ.light, 0.35),
    band: RZ.herShade,
  },
  {
    name: 'VENUS',
    x: 500,
    y: -330,
    r: 20,
    body: RZ.lightSoft,
    band: mix(RZ.lightSoft, RZ.light, 0.4),
  },
  { name: 'MARS', x: 440, y: 470, r: 15, body: RZ.herShade, band: RZ.herCore },
  {
    name: 'SATURN',
    x: -480,
    y: 420,
    r: 34,
    body: mix(RZ.light, RZ.lightSoft, 0.4),
    band: mix(RZ.light, RZ.her, 0.3),
  },
];

function Space({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const pu = pxu(v);
  const tilt = tiltOf(s);
  // The Moon: there at first, fading on its word; back and away again at "how far"; the guide
  // with a face and a thread of light later.
  const fadeOut = s.has('moon-fade') ? 1 - s.thing('moon-fade', 0.9) : 1;
  const back = s.has('moon-back') ? s.since('moon-back') : -1;
  const backIn =
    back >= 0 ? smooth(clamp(back / 0.5)) * (1 - smooth(clamp((back - 1.1) / 0.8))) : 0;
  const orbiting = s.has('steady') && !s.has('moon-leave');
  const leaving = s.has('moon-leave') ? smooth(clamp(s.since('moon-leave') / 2.4)) : 0;
  const waving = s.has('wave');
  const oa = t * 1.3;
  const face = orbiting || s.has('moon-leave') || waving ? 1 : s.thing('face', 0.5);
  const moonOn =
    orbiting || s.has('moon-leave') || waving
      ? 1
      : s.has('face')
        ? 1
        : s.has('moon-back')
          ? backIn
          : s.has('moon') || s.has('moon-fade')
            ? fadeOut
            : 0;
  const slide = s.has('moon-back') ? 60 * (1 - backIn) : 0;
  let [mx, my] = [MOON.x + slide, MOON.y + slide * 0.6];
  let moonR = MOON.r;
  if (orbiting) [mx, my] = [190 * Math.cos(oa), 55 * Math.sin(oa) - 10];
  if (s.has('moon-leave')) [mx, my] = [lerp(150, 760, leaving), lerp(60, -560, leaving)];
  if (waving) {
    const d = s.since('wave');
    [mx, my] = [230 + 14 * d, -230 - 14 * d];
    moonR = 40;
  }
  const behind = orbiting && Math.sin(oa) < 0;
  const two = s.has('two');
  const side = s.has('side');
  const tip: Pt = [Math.sin(tilt * DEG) * R * 1.45, -Math.cos(tilt * DEG) * R * 1.45];
  const bottom: Pt = [-tip[0], -tip[1]];
  const tugs = s.thing('tugs', 0.6);
  const fans = s.thing('fans', 0.6);
  const upright = s.thing('upright', 0.5);
  const ghost = s.thing('ghost', 0.6);
  const label = s.thing('tilt-label', 0.4);
  const stand = s.has('stand') ? s.thing('stand', 0.6) * (1 - s.thing('unstand', 0.7)) : 0;
  const alive = s.thing('alive', 0.8);
  const countOn =
    two || waving || alive > 0 ? 0 : s.has('fans') || s.has('stand') || s.has('tugs') ? 0.85 : 1;
  const yearsN = s.has('years') ? Math.round(41000 * smooth(clamp(s.since('years') / 1.2))) : -1;
  const eonsN = s.has('eons') ? Math.round(100 * smooth(clamp(s.since('eons') / 1.2))) : -1;
  const hot = clamp((Math.abs(tilt) - 30) / 55);
  return (
    <g>
      <RZDeep t={t} light={[v.W * 0.05, v.H * 0.35]} strength={0.3} seed={6} />
      {hot > 0 && s.has('swing') && (
        <rect width={v.W} height={v.H} fill={RZ.her} opacity={0.2 * hot} />
      )}
      {/* far stars, still */}
      {Array.from({ length: 70 }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 3301) * v.W}
          cy={rnd(i, 3302) * v.H}
          r={(0.8 + 1.8 * rnd(i, 3303)) * pu}
          fill={RZ.lightSoft}
          opacity={0.25 + 0.45 * rnd(i, 3304) * (0.75 + 0.25 * Math.sin(t * 1.5 + i))}
        />
      ))}
      <g transform={worldOf(v)}>
        {/* the Sun's light from the far left */}
        <CoverLight cx={-900} cy={-60} r={1300} colour={RZ.light} strength={0.25} />
        {/* the other planets, far off, and their pull on the axis */}
        {tugs > 0 &&
          PLANETS.map((p, i) => {
            const end = i % 2 ? bottom : tip;
            const wob = 6 * Math.sin(t * 3 + i);
            return (
              <g key={p.name} opacity={tugs}>
                <path
                  d={`M ${p.x} ${p.y} Q ${(p.x + end[0]) / 2 + wob * 4} ${(p.y + end[1]) / 2 - wob * 4} ${end[0]} ${end[1]}`}
                  stroke={p.body}
                  strokeWidth={3}
                  strokeDasharray="10 12"
                  strokeDashoffset={-t * 40}
                  fill="none"
                  opacity={0.7}
                />
                <Toned
                  d={ell(p.x, p.y, p.r, p.r)}
                  fill={p.body}
                  shade={mix(p.body, RZ.deep, 0.45)}
                  light={mix(p.body, '#FFFFFF', 0.4)}
                  size={p.r * 2}
                />
                {p.name === 'SATURN' && (
                  <path
                    d={ell(p.x, p.y, p.r * 1.8, p.r * 0.45)}
                    stroke={p.band}
                    strokeWidth={4}
                    fill="none"
                    opacity={0.8}
                  />
                )}
                {p.name === 'JUPITER' && (
                  <path
                    d={`M ${p.x - p.r * 0.9} ${p.y - 8} Q ${p.x} ${p.y - 2} ${p.x + p.r * 0.9} ${p.y - 8}`}
                    stroke={p.band}
                    strokeWidth={6}
                    fill="none"
                    opacity={0.6}
                  />
                )}
              </g>
            );
          })}
        {/* the two answers: a wide fan and a narrow one, opening from the axis */}
        {fans > 0 && (
          <g opacity={fans * (0.85 + 0.15 * Math.sin(s.since('fans') * 4))}>
            {[
              { a0: 0, a1: 85, c: WIDE_FAN, o: 0.22, r: 210 },
              { a0: 12, a1: 38, c: NARROW_FAN, o: 0.4, r: 230 },
            ].map((f, i) => {
              const r = f.r * smooth(fans);
              const p0: Pt = [Math.sin(f.a0 * DEG) * r, -Math.cos(f.a0 * DEG) * r];
              const p1: Pt = [Math.sin(f.a1 * DEG) * r, -Math.cos(f.a1 * DEG) * r];
              return (
                <path
                  key={i}
                  d={`M 0 0 L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]} Z`}
                  fill={f.c}
                  opacity={f.o}
                />
              );
            })}
          </g>
        )}
        {/* upright, a quarter turn, and the Earth lying on its side, faint */}
        {upright > 0 && (
          <g opacity={upright}>
            <line
              x1={0}
              y1={-R * 1.7}
              x2={0}
              y2={R * 1.7}
              stroke={RZ.lightSoft}
              strokeWidth={3}
              strokeDasharray="8 10"
              opacity={0.7}
            />
            <path
              d={`M 0 ${-R * 1.25} A ${R * 1.25} ${R * 1.25} 0 0 1 ${Math.sin(23 * DEG) * R * 1.25} ${-Math.cos(23 * DEG) * R * 1.25}`}
              stroke={RZ.light}
              strokeWidth={7}
              fill="none"
            />
          </g>
        )}
        {ghost > 0 && (
          <g opacity={ghost * 0.9}>
            <path
              d={`M 0 ${-R * 1.25} A ${R * 1.25} ${R * 1.25} 0 0 1 ${R * 1.25} 0`}
              stroke={RZ.lightSoft}
              strokeWidth={3}
              strokeDasharray="6 8"
              fill="none"
            />
            <line
              x1={-R * 1.6}
              y1={0}
              x2={R * 1.6}
              y2={0}
              stroke={RZ.lightSoft}
              strokeWidth={3}
              strokeDasharray="8 10"
              opacity={0.8}
            />
          </g>
        )}
        {/* a classroom globe's stand: a half ring along the axis, a post and a foot */}
        {stand > 0 && (
          <g opacity={stand}>
            <g transform={`rotate(${tilt})`}>
              <path
                d={`M ${-6} ${-R * 1.12} A ${R * 1.12} ${R * 1.12} 0 0 0 ${-6} ${R * 1.12}`}
                stroke={mix(RZ.light, RZ.her, 0.3)}
                strokeWidth={11}
                fill="none"
                transform="scale(-1 1)"
              />
            </g>
            <path
              d={`M ${-8} ${R * 1.1} L ${8} ${R * 1.1} L ${8} ${R * 1.65} L ${-8} ${R * 1.65} Z`}
              fill={mix(RZ.light, RZ.her, 0.45)}
            />
            <Toned
              d={ell(0, R * 1.72, R * 0.62, R * 0.13)}
              fill={RZ.far}
              shade={RZ.farShade}
              light={RZ.haze}
              size={R}
            />
          </g>
        )}
        {/* the Sun, near, when the Earth lies on its side toward it; the pole facing it glows */}
        {side && (
          <g>
            <CoverLight cx={-430} cy={-30} r={700} colour={RZ.light} strength={0.8} />
            <circle cx={-430} cy={-30} r={150} fill={RZ.light} />
            <circle cx={-430} cy={-30} r={115} fill={RZ.lightSoft} />
          </g>
        )}
        {/* NASA's narrower answer */}
        {s.has('nasa-range') && (
          <path
            d={`M 0 0 L ${Math.sin(12 * DEG) * 230} ${-Math.cos(12 * DEG) * 230} A 230 230 0 0 1 ${Math.sin(38 * DEG) * 230} ${-Math.cos(38 * DEG) * 230} Z`}
            fill={NARROW_FAN}
            opacity={0.45 * s.thing('nasa-range', 0.5)}
          />
        )}
        {behind && <Moon x={mx} y={my} r={moonR} face={face} t={t} />}
        {/* the thread of light from the Moon that holds the axis */}
        {face > 0 && !s.has('moon-leave') && !waving && !behind && (
          <line
            x1={mx}
            y1={my}
            x2={(mx / Math.hypot(mx, my)) * R * 1.04}
            y2={(my / Math.hypot(mx, my)) * R * 1.04}
            stroke={RZ.lightSoft}
            strokeWidth={2.5}
            opacity={0.8 * face}
          />
        )}
        {s.has('spin-top') && (
          <SpinTop x={-128} y={78} size={52} tilt={23} t={t} o={s.thing('spin-top', 0.4)} />
        )}
        {two ? (
          <g>
            <Earth x={-115} y={0} r={88} tilt={50 + 30 * Math.sin(t * 1.3)} t={t} />
            <Earth x={115} y={0} r={88} tilt={25 + 8 * Math.sin(t * 1.3 + 1)} t={t + 3} />
          </g>
        ) : (
          <Earth x={0} y={0} r={R} tilt={tilt} t={t} lightFrom={side ? -1 : -1} />
        )}
        {alive > 0 && (
          <g opacity={alive}>
            <CoverLight
              cx={0}
              cy={0}
              r={R * 2.3}
              colour={RZ.green}
              strength={0.75 + 0.2 * Math.sin(t * 2.4)}
            />
            <CoverSoft amount={R * 0.06}>
              <circle
                r={R * 1.07}
                fill="none"
                stroke={RZ.greenLight}
                strokeWidth={R * 0.07}
                opacity={0.75 + 0.2 * Math.sin(t * 2.4)}
              />
            </CoverSoft>
            {Array.from({ length: 80 }, (_, i) => {
              const an = rnd(i, 3401) * Math.PI * 2;
              const rr = R * Math.sqrt(rnd(i, 3402)) * 0.92;
              return (
                <circle
                  key={i}
                  cx={Math.cos(an) * rr}
                  cy={Math.sin(an) * rr}
                  r={2.2 + 2.2 * rnd(i, 3403)}
                  fill={i % 3 ? RZ.greenLight : RZ.lightSoft}
                  opacity={0.5 + 0.5 * Math.sin(t * 3 + i)}
                />
              );
            })}
            {[0, 1, 2].map((i) => {
              const an = t * 0.9 + (i * Math.PI * 2) / 3;
              return (
                <Bird
                  key={i}
                  x={Math.cos(an) * R * 1.35}
                  y={Math.sin(an) * R * 0.5 - R * 0.2}
                  size={0.1}
                  t={t + i}
                  flying
                  flip={Math.sin(an) > 0}
                />
              );
            })}
          </g>
        )}
        {side && (
          <CoverLight
            cx={tip[0] * 0.75}
            cy={tip[1] * 0.75}
            r={90}
            colour={RZ.light}
            strength={0.7}
          />
        )}
        {moonOn > 0 && !behind && (
          <g opacity={moonOn * (1 - 0.4 * leaving)}>
            <Moon x={mx} y={my} r={moonR} face={face} t={t} wave={waving ? 1 : 0} />
          </g>
        )}
      </g>
      {/* the counter by the top of the axis */}
      <Count
        v={v}
        x={tip[0] - 78}
        y={tip[1] + 14}
        text={`${Math.round(Math.abs(tilt))}°`}
        size={v.cam.w > 600 ? 70 : 110}
        o={countOn}
      />
      {label > 0 && (
        <Count v={v} x={30} y={-R * 1.42} text="TILT" size={54} colour={RZ.lightSoft} o={label} />
      )}
      {ghost > 0 && (
        <Count
          v={v}
          x={R * 1.25}
          y={-R * 0.12}
          text="ON ITS SIDE"
          size={40}
          colour={RZ.lightSoft}
          o={ghost}
        />
      )}
      {fans > 0 && (
        <Count v={v} x={R * 1.45} y={-R * 0.75} text="?" size={120} colour="#FFFFFF" o={fans} />
      )}
      {yearsN >= 0 && (
        <Count v={v} x={0} y={-300} text={yearsN.toLocaleString('en-US')} size={90} sub="YEARS" />
      )}
      {eonsN >= 0 && <Count v={v} x={0} y={-300} text={`${eonsN} MILLION`} size={84} sub="YEARS" />}
      {two && (
        <g>
          <Count v={v} x={-115} y={140} text="0° TO 85°" size={46} colour={RZ.light} />
          <Count v={v} x={115} y={140} text="12° TO 38°" size={46} colour={RZ.him} />
        </g>
      )}
      <RZMotes t={t} n={14} seed={13} colour={RZ.lightSoft} />
    </g>
  );
}

// ---- the Sun and the year -----------------------------------------------------------------------

function Orbit({ v, s }: { v: View; s: S }) {
  const t = s.t;
  // Round the Sun from the left (summer for your half: the top leans toward it) to the right
  // (winter: the same lean now points away).
  const run = s.has('winter') ? clamp(s.since('winter') / 1.3) : 0;
  const ang = Math.PI * (1 - smooth(run));
  const ex = Math.cos(ang) * 215;
  const ey = Math.sin(ang) * 80;
  const summer = s.thing('summer', 0.4) * (1 - smooth(clamp((run - 0.35) / 0.2)));
  const winter = s.thing('winter', 0.4);
  const lightFrom = ex < 0 ? 1 : -1;
  return (
    <g>
      <RZDeep t={t} light={[v.W / 2, v.H * 0.42]} strength={0.25} seed={8} />
      <g transform={worldOf(v)}>
        <path
          d={ell(0, 0, 215, 80)}
          stroke={RZ.lightSoft}
          strokeWidth={2.5}
          strokeDasharray="10 12"
          fill="none"
          opacity={0.55}
        />
        <CoverLight cx={0} cy={0} r={420} colour={RZ.light} strength={0.6} />
        <circle r={70} fill={RZ.light} />
        <circle r={52} fill={RZ.lightSoft} />
        <Earth x={ex} y={ey} r={78} tilt={23} t={t} lightFrom={lightFrom} />
        {/* your half: the top half, ringed */}
        <g transform={`translate(${ex} ${ey}) rotate(23)`}>
          <line
            x1={-64}
            y1={0}
            x2={64}
            y2={0}
            stroke={RZ.lightSoft}
            strokeWidth={2}
            strokeDasharray="5 6"
            opacity={0.8}
          />
        </g>
      </g>
      <Count v={v} x={-200} y={-120} text="SUMMER" size={60} o={summer} />
      <Count
        v={v}
        x={200}
        y={-120}
        text="WINTER"
        size={60}
        colour={RZ.him}
        o={winter * smooth(run)}
      />
      <RZMotes t={t} n={12} seed={17} colour={RZ.lightSoft} />
    </g>
  );
}

// ---- 1993: the computer ---------------------------------------------------------------------------

function Screen({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const year = s.thing('year', 0.3);
  const cols = 9;
  return (
    <g>
      <rect width={v.W} height={v.H} fill={RZ.deep} />
      <g transform={worldOf(v)}>
        <Toned
          d={`M -170 -300 h 340 a 18 18 0 0 1 18 18 v 560 a 18 18 0 0 1 -18 18 h -340 a 18 18 0 0 1 -18 -18 v -560 a 18 18 0 0 1 18 -18 Z`}
          fill={RZ.far}
          shade={RZ.farShade}
          light={RZ.haze}
          size={400}
        />
        <rect x={-156} y={-286} width={312} height={548} rx={10} fill={RZ.ink} />
        <defs>
          <clipPath id={`${id}s`}>
            <rect x={-156} y={-286} width={312} height={548} rx={10} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}s)`}>
          {Array.from({ length: cols }, (_, c) => (
            <g key={c}>
              {Array.from({ length: 34 }, (_, r) => {
                const y = -300 + ((r * 18 + t * (40 + 25 * rnd(c, 3401))) % 620);
                return (
                  <text
                    key={r}
                    x={-140 + c * 34}
                    y={y}
                    fontFamily="monospace"
                    fontSize={12}
                    fill={RZ.haze}
                    opacity={0.25 + 0.45 * rnd(c * 40 + r, 3402)}
                  >
                    {Math.floor(rnd(c * 40 + r + Math.floor(t * 3), 3403) * 90 + 10)}.
                    {Math.floor(rnd(r, c) * 9)}
                  </text>
                );
              })}
            </g>
          ))}
          <Earth x={90} y={-200} r={42} tilt={23 + 9 * Math.sin(t * 1.4)} t={t} />
        </g>
      </g>
      <Count v={v} x={0} y={40} text="1993" size={190} o={v.cam.w > 300 ? year : 0} />
      <Count
        v={v}
        x={70}
        y={-80}
        text="NO MOON"
        size={60}
        colour={RZ.lightSoft}
        o={v.cam.w > 300 ? 0 : year}
      />
      <Count
        v={v}
        x={0}
        y={92}
        text="AN EARTH WITH NO MOON"
        size={44}
        colour={RZ.lightSoft}
        o={v.cam.w > 300 ? year : 0}
      />
    </g>
  );
}

// ---- part 1, rebuilt (Biku, 2026-11-19: "it seems like an image turned to video ... way too
// unimmersive"): every line its own place, drawn in the frame's own pixels (1080 by 1920, the
// stop 'identity' shows it whole), with something near the camera, depth and light. -------------

const PW = 1080;
const PH = 1920;
/** A stop that shows a place drawn in frame pixels: its middle at (x, y), w wide. */
const framed = (place: Place, x: number, y: number, w: number) => ({
  place,
  cam: { x, y: y + (PH * 0.42 - PH / 2) * (w / PW), w },
});

function Stars2({ n, seed, t, dx = 0 }: { n: number; seed: number; t: number; dx?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={(((rnd(i, 4001 + seed) * PW + dx) % PW) + PW) % PW}
          cy={rnd(i, 4002 + seed) * PH}
          r={0.8 + 4.4 * rnd(i, 4003 + seed) ** 3}
          fill={RZ.lightSoft}
          opacity={0.25 + 0.5 * rnd(i, 4004 + seed) * (0.8 + 0.2 * Math.sin(t * 1.3 + i))}
        />
      ))}
    </g>
  );
}

function Words({
  v,
  x,
  y,
  size,
  text,
  colour = '#FFFFFF',
  o = 1,
  weight = 800,
}: {
  v: View;
  x: number;
  y: number;
  size: number;
  text: string;
  colour?: string;
  o?: number;
  weight?: number;
}) {
  if (o <= 0) return null;
  const [px, py] = v.P(x, y);
  const pu = pxu(v);
  return (
    <text
      x={px}
      y={py}
      textAnchor="middle"
      fontFamily={font}
      fontWeight={weight}
      fontSize={size * pu * v.k}
      fill={colour}
      stroke={RZ.ink}
      strokeWidth={size * pu * v.k * 0.13}
      paintOrder="stroke"
      strokeLinejoin="round"
      opacity={o}
    >
      {text}
    </text>
  );
}

/** l01: the Moon close in front of us; the Earth behind. On its word the Moon drifts off past
 * the camera, and the Earth begins to wobble. */
function Opening({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const tilt = tiltOf(s);
  const off = s.has('moon-fade') ? smooth(clamp(s.since('moon-fade') / 1.4)) : 0;
  const little = s.thing('little', 0.5);
  const lot = s.thing('lot', 0.5);
  const which = s.thing('which', 0.5);
  const fan = (a0: number, a1: number, r: number, c: string, o: number) => {
    const p0: Pt = [500 + Math.sin(a0 * DEG) * r, 800 - Math.cos(a0 * DEG) * r];
    const p1: Pt = [500 + Math.sin(a1 * DEG) * r, 800 - Math.cos(a1 * DEG) * r];
    return (
      <path
        d={`M 500 800 L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]} Z`}
        fill={c}
        opacity={o}
      />
    );
  };
  const beat = which > 0 ? 0.5 + 0.5 * Math.sin(t * 4) : 0.5;
  return (
    <g>
      <RZDeep t={t} light={[60, 700]} strength={0.4} seed={21} />
      <g transform={worldOf(v)}>
        <Stars2 n={110} seed={1} t={t} />
        <CoverLight cx={-120} cy={760} r={900} colour={RZ.light} strength={0.45} />
        {lot > 0 &&
          fan(0, 85 * smooth(lot), 520, WIDE_FAN, 0.3 * lot * (which > 0 ? 0.5 + beat : 1))}
        {little > 0 &&
          fan(
            12,
            12 + 26 * smooth(little),
            600,
            NARROW_FAN,
            0.45 * little * (which > 0 ? 1.5 - beat : 1),
          )}
        <Earth x={500} y={800} r={300} tilt={tilt} t={t} />
        {off < 1 && (
          <g opacity={1 - off * off}>
            <Moon
              x={930 + 420 * off}
              y={1580 + 380 * off}
              r={360 * (1 + 0.8 * off)}
              face={0}
              t={t}
            />
          </g>
        )}
        <CoverSoft amount={10}>
          {Array.from({ length: 6 }, (_, i) => (
            <circle
              key={i}
              cx={80 + rnd(i, 4101) * 920 + 30 * Math.sin(t * 0.4 + i)}
              cy={1100 + rnd(i, 4102) * 800 - 20 * t}
              r={10 + 14 * rnd(i, 4103)}
              fill={RZ.lightSoft}
              opacity={0.25}
            />
          ))}
        </CoverSoft>
      </g>
      <Words v={v} x={290} y={1230} size={120} text={`${Math.round(tilt)}°`} colour={RZ.light} />
      <Words v={v} x={730} y={210} size={52} text="A LITTLE" colour={RZ.him} o={little} />
      <Words v={v} x={900} y={590} size={52} text="A LOT" colour={RZ.light} o={lot} />
      <Words v={v} x={780} y={1300} size={220} text="?" o={which} />
    </g>
  );
}

/** A screen on the wall: an Earth wobbling wide or gently, and its range. */
function WallScreen({
  x,
  y,
  w,
  h,
  wide,
  t,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  wide: boolean;
  t: number;
}) {
  const cx = x + w / 2;
  const cy = y + h * 0.6;
  const r = h * 0.22;
  const fan = (a0: number, a1: number, rr: number, c: string, o: number) => {
    const p0 = [cx + Math.sin(a0 * DEG) * rr, cy - Math.cos(a0 * DEG) * rr];
    const p1 = [cx + Math.sin(a1 * DEG) * rr, cy - Math.cos(a1 * DEG) * rr];
    return (
      <path
        d={`M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]} Z`}
        fill={c}
        opacity={o}
      />
    );
  };
  const tilt = wide ? 42 + 40 * Math.sin(t * 1.6) : 25 + 12 * Math.sin(t * 1.6);
  return (
    <g>
      <CoverLight cx={cx} cy={cy} r={w * 0.9} colour={wide ? RZ.light : RZ.him} strength={0.35} />
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={14} fill={RZ.ink} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill={mix(RZ.deep, RZ.mid, 0.5)} />
      {wide ? fan(0, 85, r * 2.3, RZ.light, 0.35) : fan(12, 38, r * 2.3, RZ.him, 0.55)}
      <Earth x={cx} y={cy} r={r} tilt={tilt} t={t} />
    </g>
  );
}

/** l02 and l03: two scientists, each under a screen with their answer. */
function Lab({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const best = s.has('best');
  return (
    <g>
      <g transform={worldOf(v)}>
        <RZRoom t={t} floorY={PH * 0.74} />
        <WallScreen x={50} y={330} w={460} h={380} wide t={t} />
        <WallScreen x={570} y={330} w={460} h={380} wide={false} t={t} />
        <RZPerson
          look={PEOPLE.woman}
          pose={best ? { ...POSES.stand, headTurn: -30 } : POSES.point}
          yaw={38}
          mood={best ? 'smile' : 'focus'}
          gaze={best ? [-1, 0] : [1.2, 0]}
          blink={Math.max(0, 1 - Math.abs(((t * 0.31) % 1) - 0.5) / 0.03)}
          t={t}
          x={290}
          ground={1800}
          s={1.12}
        />
        <RZPerson
          look={PEOPLE.man}
          pose={best ? { ...POSES.stand, headTurn: 30 } : { ...POSES.stand, nod: 4 }}
          yaw={-36}
          mood={best ? 'smile' : 'worry'}
          gaze={[best ? 1 : -1, 0]}
          t={t + 2}
          x={800}
          ground={1810}
          s={1.1}
        />
        <CoverSoft amount={16}>
          <path
            d={`M -40 ${PH + 40} L -40 1660 Q 260 1620 520 1700 L 560 ${PH + 40} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={20} seed={3} />
      </g>
      <Words v={v} x={280} y={400} size={44} text="0° TO 85°" colour={RZ.light} />
      <Words v={v} x={800} y={400} size={44} text="12° TO 38°" colour={RZ.him} />
    </g>
  );
}

/** A spinning top, leaning like the Earth, its stripes turning. */
function SpinTop({
  x,
  y,
  size,
  tilt,
  t,
  o,
}: {
  x: number;
  y: number;
  size: number;
  tilt: number;
  t: number;
  o: number;
}) {
  const id = uid();
  const body = `M 0 ${size} L ${-size * 0.62} ${-size * 0.05} Q 0 ${-size * 0.42} ${size * 0.62} ${-size * 0.05} Z`;
  return (
    <g opacity={o}>
      <ellipse
        cx={x}
        cy={y + size * 1.02}
        rx={size * 0.5}
        ry={size * 0.09}
        fill={RZ.deep}
        opacity={0.5}
      />
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <defs>
          <clipPath id={`${id}c`}>
            <path d={body} />
          </clipPath>
        </defs>
        <Toned d={body} fill={RZ.her} shade={RZ.herShade} light={RZ.herLight} size={size * 1.4} />
        <g clipPath={`url(#${id}c)`}>
          {Array.from({ length: 6 }, (_, i) => {
            const p = (((i / 6 + t * 1.6) % 1) - 0.5) * 2;
            return (
              <rect
                key={i}
                x={p * size * 0.7 - size * 0.06}
                y={-size}
                width={size * 0.12}
                height={size * 2.2}
                fill={RZ.lightSoft}
                opacity={0.5 * (1 - Math.abs(p))}
              />
            );
          })}
        </g>
        <rect
          x={-size * 0.05}
          y={-size * 0.62}
          width={size * 0.1}
          height={size * 0.3}
          rx={size * 0.04}
          fill={RZ.herCore}
        />
      </g>
    </g>
  );
}

/** l05: down to the ground; one tree through summer, autumn and winter as the Sun sinks. */
function Seasons({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const u = s.has('seasons') ? clamp(s.since('seasons') / 1.7) : 0;
  const autumn = smooth(clamp(u * 2));
  const winter = smooth(clamp(u * 2 - 1));
  const sunY = lerp(330, 760, smooth(u));
  const leaf = mix(mix(RZ.green, RZ.her, autumn), RZ.far, winter);
  const ground = mix(mix(RZ.greenShade, RZ.herShade, autumn * 0.6), RZ.guard, winter);
  const name = u < 0.33 ? 'SUMMER' : u < 0.7 ? 'AUTUMN' : 'WINTER';
  return (
    <g>
      <g transform={worldOf(v)}>
        <rect width={PW} height={PH} fill={mix(RZ.bgTop, RZ.far, 0.3 * (1 - winter))} />
        <CoverLight cx={300} cy={sunY} r={900} colour={RZ.light} strength={0.55 - 0.25 * winter} />
        <circle cx={300} cy={sunY} r={70} fill={RZ.light} />
        <CoverSoft amount={6}>
          <path
            d={`M -20 1240 Q 300 1120 620 1200 Q 900 1260 1100 1170 L 1100 ${PH} L -20 ${PH} Z`}
            fill={mix(RZ.far, ground, 0.4)}
          />
        </CoverSoft>
        <path d={`M -20 1380 Q 400 1300 1100 1360 L 1100 ${PH} L -20 ${PH} Z`} fill={ground} />
        {/* the tree */}
        <path
          d="M 600 1370 L 590 1000 Q 560 930 520 900 L 540 890 Q 590 930 610 980 Q 640 900 700 870 L 710 885 Q 650 930 630 1010 L 640 1370 Z"
          fill={mix(RZ.herCore, RZ.deep, 0.3)}
        />
        {[
          [-120, -10, 130],
          [60, -60, 150],
          [10, -170, 140],
          [160, 40, 110],
          [-60, 70, 120],
        ].map(([dx, dy, r], i) => (
          <circle
            key={i}
            cx={610 + (dx as number)}
            cy={880 + (dy as number)}
            r={(r as number) * (1 - 0.85 * winter)}
            fill={i % 2 ? leaf : mix(leaf, RZ.light, 0.15)}
            opacity={1 - winter * 0.6}
          />
        ))}
        {/* leaves falling in autumn, snow in winter */}
        {Array.from({ length: 24 }, (_, i) => {
          const fall = ((t * (80 + 40 * rnd(i, 4301)) + rnd(i, 4302) * 900) % 900) + 700;
          const x = 300 + rnd(i, 4303) * 700 + 30 * Math.sin(t * 2 + i);
          const snow = winter > 0.3;
          const o = snow ? winter : autumn * (1 - winter);
          return o > 0 ? (
            <circle
              key={i}
              cx={x}
              cy={fall}
              r={snow ? 6 : 9}
              fill={snow ? '#FFFFFF' : RZ.her}
              opacity={o * 0.85}
            />
          ) : null;
        })}
        <CoverSoft amount={18}>
          <path
            d={`M -60 ${PH + 60} Q -10 1500 280 1560 Q 120 1700 200 ${PH + 60} Z`}
            fill={mix(RZ.ink, ground, 0.3)}
          />
        </CoverSoft>
      </g>
      <Words
        v={v}
        x={540}
        y={420}
        size={100}
        text={name}
        colour={winter > 0.5 ? RZ.him : RZ.light}
        o={s.thing('seasons', 0.3)}
      />
    </g>
  );
}

/** l06: beside the Earth on its way round the Sun. The Earth stays near the camera, leaning the
 * same way all year; the Sun moves across behind it, so the top half leans toward the Sun
 * (summer) and then away from it (winter); the light and the ice change with it. */
function Year({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const early = s.has('summer') ? 0.18 * clamp(s.since('summer') / 3) : 0;
  const late = s.has('winter') ? smooth(clamp(s.since('winter') / 1.3)) : 0;
  const u = clamp(early + (1 - early) * late);
  const sun = {
    x: lerp(260, 840, u),
    y: 600 - 90 * Math.sin(u * Math.PI),
    r: 130 - 30 * Math.sin(u * Math.PI),
  };
  const earth = { x: 540, y: 1180, r: 240 };
  const dx = (sun.x - earth.x) / 600;
  const dy = (sun.y - earth.y) / 600;
  return (
    <g>
      <g transform={worldOf(v)}>
        <RZDeep t={t} light={[sun.x, sun.y]} strength={0.5} seed={31} />
        <Stars2 n={90} seed={2} t={t} dx={-300 * u} />
        <path
          d={ell(560, 760, 600, 200)}
          stroke={RZ.lightSoft}
          strokeWidth={4}
          strokeDasharray="14 16"
          strokeDashoffset={-t * 30}
          fill="none"
          opacity={0.4}
          transform="rotate(-6 560 760)"
        />
        <CoverLight cx={sun.x} cy={sun.y} r={900} colour={RZ.light} strength={0.7} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2 + t * 0.15;
          return (
            <path
              key={i}
              d={`M ${sun.x + Math.cos(a) * sun.r * 1.15} ${sun.y + Math.sin(a) * sun.r * 1.15} L ${sun.x + Math.cos(a) * sun.r * 2} ${sun.y + Math.sin(a) * sun.r * 2}`}
              stroke={RZ.light}
              strokeWidth={10}
              strokeLinecap="round"
              opacity={0.35}
            />
          );
        })}
        <circle cx={sun.x} cy={sun.y} r={sun.r} fill={RZ.light} />
        <circle cx={sun.x} cy={sun.y} r={sun.r * 0.78} fill={RZ.lightSoft} />
        <path
          d={`M ${earth.x + 560} ${earth.y + 60} Q ${earth.x + 380} ${earth.y + 110} ${earth.x + 230} ${earth.y + 70}`}
          stroke={RZ.him}
          strokeWidth={60}
          strokeLinecap="round"
          fill="none"
          opacity={0.14}
        />
        <Earth
          x={earth.x}
          y={earth.y}
          r={earth.r}
          tilt={-23}
          t={t}
          lightFrom={clamp(dx * 1.6, -1, 1)}
          lightY={clamp(dy * 1.2, -1, 1)}
          ice={1 + 0.9 * u}
        />
        <CoverSoft amount={12}>
          {Array.from({ length: 8 }, (_, i) => (
            <circle
              key={i}
              cx={(((rnd(i, 4201) * PW - 500 * u) % PW) + PW) % PW}
              cy={1300 + rnd(i, 4202) * 600}
              r={8 + 16 * rnd(i, 4203)}
              fill={RZ.lightSoft}
              opacity={0.22}
            />
          ))}
        </CoverSoft>
      </g>
      <Words
        v={v}
        x={540}
        y={850}
        size={84}
        text="SUMMER"
        colour={RZ.light}
        o={s.thing('summer', 0.3) * (1 - smooth(clamp(u * 2.2 - 0.5)))}
      />
      <Words
        v={v}
        x={540}
        y={850}
        size={84}
        text="WINTER"
        colour={RZ.him}
        o={smooth(clamp(u * 2.2 - 1.1))}
      />
      <Words
        v={v}
        x={540}
        y={898}
        size={34}
        text="FOR YOUR HALF"
        colour={RZ.lightSoft}
        weight={700}
        o={s.thing('summer', 0.3)}
      />
    </g>
  );
}

/** l07 and l08: a classroom globe on a desk; then the stand falls away and the Earth floats up
 * and out. */
function Classroom({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const go = s.has('unstand') ? clamp(s.since('unstand') / 1.8) : 0;
  const lift = go * go;
  const g = { x: 540, y: 1000 - 1150 * lift, r: 190 * (1 - 0.35 * lift) };
  const tilt = 23 + (go > 0 ? 6 * Math.sin(t * 7) * go : 0);
  const brass = mix(RZ.light, RZ.her, 0.3);
  const fall = 260 * smooth(clamp(go * 1.5));
  return (
    <g>
      <g transform={worldOf(v)}>
        <RZRoom t={t} floorY={PH * 0.7} />
        <CoverSoft amount={3}>
          <rect
            x={150}
            y={330}
            width={780}
            height={420}
            rx={12}
            fill={mix(RZ.ink, RZ.green, 0.18)}
            stroke={RZ.far}
            strokeWidth={14}
          />
          <g stroke={RZ.lightSoft} strokeWidth={4} fill="none" opacity={0.7}>
            <circle cx={360} cy={540} r={90} />
            <line x1={330} y1={420} x2={390} y2={660} />
          </g>
          <text
            x={640}
            y={560}
            fontFamily={font}
            fontWeight={700}
            fontSize={90}
            fill={RZ.lightSoft}
            opacity={0.7}
          >
            23°
          </text>
        </CoverSoft>
        <Toned
          d="M 60 1290 L 1020 1290 L 1060 1400 L 20 1400 Z"
          fill={mix(RZ.her, RZ.farShade, 0.55)}
          shade={mix(RZ.herShade, RZ.deep, 0.5)}
          light={mix(RZ.herLight, RZ.far, 0.4)}
          size={600}
        />
        <rect x={20} y={1400} width={1040} height={70} fill={mix(RZ.herCore, RZ.deep, 0.4)} />
        <rect x={130} y={1210} width={190} height={34} rx={4} fill={RZ.him} />
        <rect x={145} y={1176} width={170} height={34} rx={4} fill={RZ.her} />
        <rect x={160} y={1246} width={200} height={44} rx={4} fill={RZ.green} />
        <g opacity={1 - smooth(clamp(go * 1.4))} transform={`translate(0 ${fall})`}>
          <ellipse cx={540} cy={1292} rx={150} ry={22} fill={RZ.deep} opacity={0.45} />
          <g transform={`translate(540 1000) rotate(23)`}>
            <path
              d={`M 6 ${-190 * 1.12} A ${190 * 1.12} ${190 * 1.12} 0 0 1 6 ${190 * 1.12}`}
              stroke={brass}
              strokeWidth={16}
              fill="none"
            />
            <circle cx={0} cy={-190 * 1.12} r={10} fill={brass} />
          </g>
          <path d={`M 528 1205 L 552 1205 L 554 1270 L 526 1270 Z`} fill={brass} />
          <Toned
            d={ell(540, 1275, 120, 22)}
            fill={RZ.far}
            shade={RZ.farShade}
            light={RZ.haze}
            size={240}
          />
        </g>
        <Earth x={g.x} y={g.y} r={g.r} tilt={tilt} t={t} axis={0.4 + 0.6 * go} />
        <RZNear side="right" colour={mix(RZ.ink, RZ.far, 0.3)} />
        <RZMotes t={t} n={22} seed={5} />
      </g>
    </g>
  );
}

/** l10: 1993. A scientist at an old computer in a dim office, its glow on their face; a wall
 * calendar says 1993; close on the screen, an Earth with no Moon. */
function Office({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  const scr = { x: 650, y: 930, w: 280, h: 230 };
  return (
    <g>
      <g transform={worldOf(v)}>
        <rect width={PW} height={PH} fill={mix(RZ.bgLow, RZ.deep, 0.4)} />
        <rect x={0} y={1330} width={PW} height={PH - 1330} fill={RZ.floorShade} />
        {/* the calendar */}
        <CoverSoft amount={2}>
          <rect x={110} y={330} width={280} height={340} rx={10} fill={RZ.lightSoft} />
          <rect x={110} y={330} width={280} height={90} rx={10} fill={RZ.her} />
          <text
            x={250}
            y={395}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={58}
            fill="#FFFFFF"
          >
            1993
          </text>
          {Array.from({ length: 20 }, (_, i) => (
            <rect
              key={i}
              x={135 + (i % 5) * 48}
              y={445 + Math.floor(i / 5) * 52}
              width={34}
              height={34}
              rx={4}
              fill={RZ.farShade}
              opacity={0.35}
            />
          ))}
        </CoverSoft>
        {/* the desk lamp's warm pool */}
        <CoverLight cx={250} cy={1150} r={500} colour={RZ.light} strength={0.3} />
        {/* the desk and the old computer */}
        <Toned
          d="M 380 1240 L 1080 1240 L 1080 1330 L 380 1330 Z"
          fill={mix(RZ.her, RZ.farShade, 0.6)}
          shade={mix(RZ.herShade, RZ.deep, 0.55)}
          light={mix(RZ.herLight, RZ.far, 0.5)}
          size={500}
        />
        <Toned
          d="M 600 880 L 980 880 L 1000 1220 L 580 1220 Z"
          fill={mix(RZ.lightSoft, RZ.far, 0.55)}
          shade={mix(RZ.far, RZ.deep, 0.3)}
          light={RZ.lightSoft}
          size={400}
        />
        <rect x={scr.x} y={scr.y} width={scr.w} height={scr.h} rx={18} fill={RZ.ink} />
        <defs>
          <clipPath id={`${id}s`}>
            <rect x={scr.x} y={scr.y} width={scr.w} height={scr.h} rx={18} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}s)`}>
          {Array.from({ length: 7 }, (_, c) =>
            Array.from({ length: 16 }, (_, r) => (
              <text
                key={`${c}-${r}`}
                x={scr.x + 10 + c * 40}
                y={scr.y + ((r * 16 + t * (30 + 20 * rnd(c, 3401))) % 260)}
                fontFamily="monospace"
                fontSize={12}
                fill={RZ.haze}
                opacity={0.2 + 0.4 * rnd(c * 40 + r, 3402)}
              >
                {Math.floor(rnd(c * 40 + r + Math.floor(t * 3), 3403) * 90 + 10)}.
                {Math.floor(rnd(r, c) * 9)}
              </text>
            )),
          )}
          <Earth
            x={scr.x + scr.w / 2}
            y={scr.y + scr.h / 2 + 10}
            r={62}
            tilt={23 + 25 * Math.sin(t * 1.3)}
            t={t}
          />
          <text
            x={scr.x + scr.w / 2}
            y={scr.y + 34}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={24}
            fill={RZ.lightSoft}
          >
            NO MOON
          </text>
        </g>
        <CoverLight
          cx={scr.x + scr.w / 2}
          cy={scr.y + scr.h / 2}
          r={520}
          colour={RZ.haze}
          strength={0.35}
        />
        {/* the scientist, seated, the screen's glow on their face */}
        <rect x={170} y={1556} width={230} height={28} rx={10} fill={RZ.far} />
        <rect x={180} y={1584} width={18} height={136} fill={RZ.farShade} />
        <rect x={372} y={1584} width={18} height={136} fill={RZ.farShade} />
        <rect x={150} y={1190} width={34} height={394} rx={12} fill={RZ.far} />
        <RZPerson
          look={PEOPLE.son}
          pose={POSES.sit}
          yaw={62}
          mood="focus"
          gaze={[1.5, 0]}
          t={t}
          x={300}
          ground={1720}
          s={1.0}
        />
        <CoverSoft amount={16}>
          <path
            d={`M ${PW + 60} ${PH + 60} Q ${PW - 40} 1560 ${PW * 0.7} 1640 Q ${PW * 0.85} 1760 ${PW * 0.78} ${PH + 60} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={16} seed={7} />
      </g>
    </g>
  );
}

// ---- part 2's places ----------------------------------------------------------------------------

/** l16: the pole under a blazing midsummer Sun, its ice melting; below it the equator, dim. */
function Poles({ v, s }: { v: View; s: S }) {
  const id = uid();
  const t = s.t;
  return (
    <g>
      <g transform={worldOf(v)}>
        <defs>
          <clipPath id={`${id}a`}>
            <rect x={0} y={0} width={PW} height={958} />
          </clipPath>
          <clipPath id={`${id}b`}>
            <rect x={0} y={962} width={PW} height={PH - 962} />
          </clipPath>
        </defs>
        {/* the pole: a white-gold sky, the Sun high and huge, ice melting into blue pools */}
        <g clipPath={`url(#${id}a)`}>
          <rect width={PW} height={960} fill={mix(RZ.lightSoft, RZ.haze, 0.35)} />
          <CoverLight cx={540} cy={240} r={900} colour={RZ.light} strength={0.9} />
          <circle cx={540} cy={240} r={160 + 6 * Math.sin(t * 3)} fill="#FFFFFF" opacity={0.95} />
          <path
            d="M -20 700 Q 200 640 420 690 Q 700 740 1100 660 L 1100 960 L -20 960 Z"
            fill={RZ.guard}
          />
          <path
            d="M -20 800 Q 300 760 600 810 Q 850 850 1100 790 L 1100 960 L -20 960 Z"
            fill={RZ.guardShade}
          />
          {[
            [200, 770, 90],
            [600, 840, 130],
            [900, 760, 70],
          ].map(([x, y, w], i) => (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={(w as number) * (1 + 0.1 * Math.sin(t * 2 + i))}
              ry={16}
              fill={RZ.him}
              opacity={0.8}
            />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <circle
              key={i}
              cx={120 + i * 95}
              cy={680 + ((t * 120 + i * 37) % 120)}
              r={5}
              fill={RZ.him}
              opacity={0.7}
            />
          ))}
        </g>
        {/* the equator: a dim teal sky, the Sun low and small, palms in shadow */}
        <g clipPath={`url(#${id}b)`}>
          <rect y={960} width={PW} height={PH - 960} fill={mix(RZ.bgLow, RZ.deep, 0.3)} />
          <CoverLight cx={930} cy={1330} r={420} colour={RZ.light} strength={0.25} />
          <circle cx={930} cy={1330} r={46} fill={RZ.light} opacity={0.7} />
          <path
            d={`M -20 1440 Q 300 1400 600 1450 Q 900 1490 1100 1430 L 1100 ${PH} L -20 ${PH} Z`}
            fill={mix(RZ.greenCore, RZ.deep, 0.4)}
          />
          {[
            [160, 1450, 1],
            [380, 1470, 0.8],
            [760, 1460, 0.9],
          ].map(([x, y, k], i) => {
            const kk = k as number;
            const sway = 6 * Math.sin(t * 1.4 + i);
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${kk})`}>
                <path
                  d={`M -8 0 Q ${sway} -150 ${10 + sway} -300 L ${22 + sway} -300 Q ${8 + sway} -150 8 0 Z`}
                  fill={mix(RZ.herCore, RZ.deep, 0.4)}
                />
                {[-150, -100, -40, 20, 70].map((a, j) => (
                  <path
                    key={j}
                    d={`M ${16 + sway} -300 Q ${16 + sway + Math.cos((a * Math.PI) / 180) * 70} ${-300 + Math.sin((a * Math.PI) / 180) * 70 - 20} ${16 + sway + Math.cos((a * Math.PI) / 180) * 130} ${-300 + Math.sin((a * Math.PI) / 180) * 130 + 20}`}
                    stroke={mix(RZ.greenShade, RZ.deep, 0.35)}
                    strokeWidth={22}
                    strokeLinecap="round"
                    fill="none"
                  />
                ))}
              </g>
            );
          })}
        </g>
        <rect x={0} y={956} width={PW} height={8} fill={RZ.ink} />
        <RZMotes t={t} n={14} seed={11} />
      </g>
      <Words v={v} x={250} y={130} size={56} text="THE POLE" colour={RZ.ink} o={1} />
      <Words v={v} x={250} y={185} size={40} text="MORE SUN" colour={RZ.light} o={1} />
      <Words v={v} x={280} y={1060} size={56} text="THE EQUATOR" colour="#FFFFFF" o={1} />
      <Words v={v} x={280} y={1115} size={40} text="LESS SUN" colour={RZ.him} o={1} />
    </g>
  );
}

/** l17: a NASA team under a big screen; the wide fan folds into a narrow one. */
function Nasa({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const shrink = s.has('shrink') ? smooth(clamp(s.since('shrink') / 1.0)) : 0;
  const a0 = lerp(0, 12, shrink);
  const a1 = lerp(85, 38, shrink);
  const cx = 540;
  const cy = 600;
  const rr = 230;
  const p0 = [cx + Math.sin(a0 * DEG) * rr, cy - Math.cos(a0 * DEG) * rr];
  const p1 = [cx + Math.sin(a1 * DEG) * rr, cy - Math.cos(a1 * DEG) * rr];
  const tilt = (a0 + a1) / 2 + ((a1 - a0) / 2) * Math.sin(t * 1.6);
  return (
    <g>
      <g transform={worldOf(v)}>
        <RZRoom t={t} floorY={PH * 0.74} />
        <CoverLight
          cx={cx}
          cy={cy}
          r={700}
          colour={shrink > 0.5 ? RZ.him : RZ.light}
          strength={0.4}
        />
        <rect x={170} y={300} width={740} height={500} rx={16} fill={RZ.ink} />
        <rect x={184} y={314} width={712} height={472} rx={10} fill={mix(RZ.deep, RZ.mid, 0.5)} />
        <path
          d={`M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]} Z`}
          fill={mix(RZ.light, RZ.him, shrink)}
          opacity={0.4}
        />
        <Earth x={cx} y={cy} r={95} tilt={tilt} t={t} />
        <text
          x={540}
          y={270}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={64}
          letterSpacing={10}
          fill={RZ.lightSoft}
          opacity={0.85}
        >
          NASA
        </text>
        <RZPerson
          look={PEOPLE.woman}
          pose={{ ...POSES.stand, nod: -10 }}
          yaw={48}
          mood="wonder"
          gaze={[1, -1.5]}
          t={t}
          x={200}
          ground={1810}
          s={1.0}
        />
        <RZPerson
          look={PEOPLE.son}
          pose={{ ...POSES.point, nod: -8 }}
          yaw={-30}
          mood="focus"
          gaze={[0, -1.5]}
          t={t + 1}
          x={560}
          ground={1830}
          s={1.02}
        />
        <RZPerson
          look={PEOPLE.grandmother}
          pose={{ ...POSES.stand, nod: -10 }}
          yaw={-50}
          mood="calm"
          gaze={[-1, -1.5]}
          t={t + 2}
          x={900}
          ground={1800}
          s={0.98}
        />
        <CoverSoft amount={16}>
          <path
            d={`M -40 ${PH + 40} L -40 1700 Q 300 1660 560 1740 L 600 ${PH + 40} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={18} seed={19} />
      </g>
      <Words
        v={v}
        x={540}
        y={860}
        size={60}
        text={`${Math.round(a0)}° TO ${Math.round(a1)}°`}
        colour={shrink > 0.5 ? RZ.him : RZ.light}
      />
    </g>
  );
}

/** l19: a person at the start of a glowing path that runs to the horizon: a lifetime is one
 * bright step; the far end is a hundred thousand years away. */
function Path({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const far = s.thing('far-end', 0.5);
  const hz = 880;
  const at = (u: number) => {
    // u = 0 at our feet, 1 at the horizon, in perspective
    const y = hz + ((PH - hz) * (1 / (1 + 6 * u) - 1 / 7)) / (1 - 1 / 7);
    const half = 260 * ((y - hz) / (PH - hz)) + 4;
    return { y, half };
  };
  const near = at(0);
  const step = at(0.03);
  return (
    <g>
      <g transform={worldOf(v)}>
        <RZDeep t={t} light={[540, hz]} strength={0.35} seed={41} />
        <Stars2 n={120} seed={5} t={t} />
        <CoverLight cx={540} cy={hz} r={600} colour={RZ.light} strength={0.3} />
        <rect x={0} y={hz} width={PW} height={PH - hz} fill={mix(RZ.deep, RZ.floor, 0.5)} />
        <path
          d={`M ${540 - near.half} ${near.y} L ${540 + near.half} ${near.y} L 544 ${hz} L 536 ${hz} Z`}
          fill={RZ.light}
          opacity={0.22}
        />
        {Array.from({ length: 26 }, (_, i) => {
          const u = ((i + ((t * 0.25) % 1)) / 26) ** 1.2;
          const p = at(u);
          return (
            <line
              key={i}
              x1={540 - p.half}
              y1={p.y}
              x2={540 + p.half}
              y2={p.y}
              stroke={RZ.lightSoft}
              strokeWidth={Math.max(1, 6 * (1 - u))}
              opacity={0.5}
            />
          );
        })}
        {/* one lifetime: the first bright step at our feet */}
        <path
          d={`M ${540 - near.half} ${near.y} L ${540 + near.half} ${near.y} L ${540 + step.half} ${step.y} L ${540 - step.half} ${step.y} Z`}
          fill={RZ.light}
          opacity={0.75}
        />
        <RZPerson
          look={PEOPLE.son}
          pose={POSES.stand}
          yaw={-35}
          mood="wonder"
          gaze={[0.5, -1]}
          t={t}
          x={330}
          ground={1840}
          s={0.85}
        />
        <CoverLight cx={540} cy={hz} r={120} colour={RZ.lightSoft} strength={0.7 * far} />
      </g>
      <Words v={v} x={790} y={1800} size={44} text="ONE LIFETIME" colour={RZ.light} />
      <Words v={v} x={540} y={hz - 40} size={58} text="100,000 YEARS" colour="#FFFFFF" o={far} />
    </g>
  );
}

// ---- part 3's places (2026-11-20): you under the year's clock, the bird that leaves on time,
// last year's birds behind it, the wave of the seasons that life rides, a wheat field. ----------

/** Seconds since a thing came, or, when it is kept from an earlier shot, since this shot began
 * plus `carry` (so a movement goes on across the cut instead of jumping to its end). */
const runOf = (s: S, name: JourneyThing, carry = 0) =>
  s.since(name) > 1e8 ? s.local / s.fps + carry : s.since(name);

type BirdFace = 'calm' | 'smug' | 'wink' | 'wonder';
const BIRD_BACK = mix(RZ.himShade, RZ.himCore, 0.45);
const BIRD_BODY =
  'M 78 -23 L 62 -30 Q 58 -46 40 -46 Q 22 -45 12 -32 Q -14 -22 -44 -10 L -100 -26 L -64 -2 L -98 14 L -42 6 Q -4 22 30 14 Q 52 6 60 -12 L 76 -20 Z';

/**
 * The bird of part 3, who is also the Copycat (it does what it did last year): a swallow seen
 * from the side, facing right (`flip` for left), a dark blue back, a pale belly, a coral throat.
 * About 180 units long at size 1. Perched with its wings folded, or flying with them beating.
 */
function Bird({
  x,
  y,
  size,
  t,
  flying = false,
  face = 'calm',
  flip = false,
  o = 1,
  ghost = false,
  talk = 0,
}: {
  x: number;
  y: number;
  size: number;
  t: number;
  flying?: boolean;
  face?: BirdFace;
  flip?: boolean;
  o?: number;
  ghost?: boolean;
  talk?: number;
}) {
  if (o <= 0) return null;
  const up = flying ? Math.sin(t * 9) : 0;
  const wing = (fill: string) =>
    `M 20 -26 Q 2 ${-26 - 72 * up} -42 ${-24 - 118 * up} Q -22 ${-22 - 52 * up} -18 -14 Z`;
  const pale = RZ.lightSoft;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      {flying && (
        <path
          d={wing('')}
          transform="translate(8 -6) scale(0.9)"
          fill={ghost ? pale : RZ.himCore}
          opacity={ghost ? 0.5 : 1}
        />
      )}
      {!flying && !ghost && (
        <g stroke={RZ.herCore} strokeWidth={3.5} strokeLinecap="round">
          <line x1={2} y1={14} x2={-4} y2={30} />
          <line x1={14} y1={12} x2={12} y2={30} />
        </g>
      )}
      {ghost ? (
        <path d={BIRD_BODY} fill={pale} opacity={0.75} />
      ) : (
        <g>
          <Toned d={BIRD_BODY} fill={BIRD_BACK} shade={RZ.himCore} light={RZ.him} size={200} />
          <path d="M -36 4 Q -2 20 30 12 Q 50 5 56 -8 Q 30 -2 -36 4 Z" fill={RZ.guard} />
          <path d={ell(50, -14, 11, 10)} fill={RZ.her} />
          {/* the beak, its lower half opening when it talks */}
          <path d="M 60 -31 L 82 -25 L 61 -24 Z" fill={RZ.herCore} />
          <path
            d="M 61 -24 L 80 -23 L 60 -18 Z"
            fill={RZ.herCore}
            transform={`rotate(${16 * talk} 61 -24)`}
          />
          {/* the eye */}
          {face === 'wink' ? (
            <path
              d="M 40 -34 Q 46 -29 52 -34"
              stroke={RZ.ink}
              strokeWidth={3}
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <g>
              <circle cx={46} cy={-34} r={face === 'wonder' ? 6.5 : 5.2} fill={RZ.ink} />
              <circle cx={47.8} cy={-36} r={1.8} fill="#FFFFFF" />
              {face === 'smug' && (
                <path d="M 39 -35 Q 46 -44 53 -35 Q 46 -38 39 -35 Z" fill={BIRD_BACK} />
              )}
            </g>
          )}
          {face === 'wonder' && (
            <path
              d="M 39 -46 Q 46 -51 53 -47"
              stroke={RZ.ink}
              strokeWidth={2.6}
              strokeLinecap="round"
              fill="none"
            />
          )}
          {face === 'smug' || face === 'wink' ? (
            <path
              d="M 57 -15 Q 61 -11 65 -13"
              stroke={RZ.ink}
              strokeWidth={2.2}
              strokeLinecap="round"
              fill="none"
            />
          ) : null}
        </g>
      )}
      {flying ? (
        <path d={wing('')} fill={ghost ? pale : BIRD_BACK} opacity={ghost ? 0.8 : 1} />
      ) : (
        !ghost && <path d="M 24 -27 Q -10 -30 -72 -8 Q -20 -6 18 -12 Z" fill={RZ.himCore} />
      )}
    </g>
  );
}

const SEASON = [
  { name: 'SUMMER', colour: RZ.light },
  { name: 'AUTUMN', colour: RZ.her },
  { name: 'WINTER', colour: RZ.guard },
  { name: 'SPRING', colour: RZ.green },
];

/** A colour through the year: q = 0 summer, 1 autumn, 2 winter, 3 spring, 4 summer again. */
function yearColour(q: number, keys: string[]): string {
  const w = ((q % 4) + 4) % 4;
  const i = Math.floor(w);
  return mix(keys[i] as string, keys[(i + 1) % 4] as string, smooth(w - i));
}

/** l21: you on a hill at dusk; above you the year as a clock, four seasons round a ring and
 * the Sun its hand; the tree beside you turns with it. */
function Clock({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const on = s.thing('clock', 0.8);
  const a = -150 + (s.has('clock') ? 130 * Math.max(0, runOf(s, 'clock', 1)) : 0);
  const q = (a + 90) / 90; // 0 at the top (summer), clockwise
  const leaf = yearColour(q, [RZ.green, RZ.her, RZ.far, RZ.greenLight]);
  const bare = clamp(1 - Math.abs((((q % 4) + 4) % 4) - 2) / 0.8);
  const snow = bare;
  const [cx, cy, rr] = [540, 640, 330];
  const sun: Pt = [cx + Math.cos(a * DEG) * rr, cy + Math.sin(a * DEG) * rr];
  return (
    <g>
      <RZDeep t={t} light={v.P(540, 1300)} strength={0.35} seed={51} />
      <g transform={worldOf(v)}>
        <Stars2 n={90} seed={9} t={t} />
        <CoverLight cx={540} cy={1420} r={900} colour={RZ.her} strength={0.35} />
        <path
          d={`M -60 1380 Q 260 1300 560 1350 Q 860 1400 1140 1320 L 1140 ${PH + 60} L -60 ${PH + 60} Z`}
          fill={RZ.farShade}
        />
        {/* the year's clock */}
        {on > 0 && (
          <g opacity={on} transform={`translate(${cx} ${cy}) scale(${0.85 + 0.15 * smooth(on)})`}>
            <circle r={rr} fill={RZ.deep} opacity={0.35} />
            {SEASON.map((se, i) => {
              const a0 = (-135 + 90 * i + 4) * DEG;
              const a1 = (-45 + 90 * i - 4) * DEG;
              return (
                <path
                  key={se.name}
                  d={`M ${Math.cos(a0) * rr} ${Math.sin(a0) * rr} A ${rr} ${rr} 0 0 1 ${Math.cos(a1) * rr} ${Math.sin(a1) * rr}`}
                  stroke={se.colour}
                  strokeWidth={40}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.9}
                />
              );
            })}
            <line
              x1={0}
              y1={0}
              x2={sun[0] - cx}
              y2={sun[1] - cy}
              stroke={RZ.lightSoft}
              strokeWidth={7}
              strokeLinecap="round"
            />
            <circle r={16} fill={RZ.lightSoft} />
            <CoverLight
              cx={sun[0] - cx}
              cy={sun[1] - cy}
              r={180}
              colour={RZ.light}
              strength={0.8}
            />
            <circle cx={sun[0] - cx} cy={sun[1] - cy} r={46} fill={RZ.light} />
            <circle cx={sun[0] - cx} cy={sun[1] - cy} r={32} fill={RZ.lightSoft} />
          </g>
        )}
        {/* the hill, its grass going white in winter */}
        <path
          d={`M -60 1600 Q 300 1470 640 1520 Q 900 1560 1140 1500 L 1140 ${PH + 60} L -60 ${PH + 60} Z`}
          fill={mix(mix(RZ.greenCore, RZ.deep, 0.45), RZ.guardCore, snow * on)}
        />
        {/* the tree beside you */}
        <path
          d="M 812 1535 L 806 1330 Q 770 1280 735 1262 L 748 1250 Q 790 1272 818 1305 Q 840 1255 885 1235 L 893 1248 Q 850 1280 836 1335 L 846 1535 Z"
          fill={mix(RZ.herCore, RZ.deep, 0.35)}
        />
        {[
          [-80, -10, 95],
          [50, -50, 110],
          [0, -140, 100],
          [110, 30, 80],
          [-40, 60, 85],
        ].map(([dx, dy, r], i) => (
          <circle
            key={i}
            cx={822 + (dx as number)}
            cy={1235 + (dy as number)}
            r={(r as number) * (1 - 0.8 * bare * on)}
            fill={i % 2 ? leaf : mix(leaf, RZ.light, 0.18)}
            opacity={1 - 0.5 * bare * on}
          />
        ))}
        <RZPerson
          look={PEOPLE.son}
          pose={{ ...POSES.stand, nod: -14 }}
          yaw={22}
          mood="wonder"
          gaze={[0.6, -1.6]}
          t={t}
          x={400}
          ground={1580}
          s={0.95}
        />
        <CoverSoft amount={20}>
          <path
            d={`M 1140 ${PH + 60} L 1140 1620 Q 900 1660 700 1760 Q 640 1840 620 ${PH + 60} Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={16} seed={23} />
      </g>
      {on > 0 &&
        SEASON.map((se, i) => {
          const m = (-90 + 90 * i) * DEG;
          return (
            <Words
              key={se.name}
              v={v}
              x={cx + Math.cos(m) * 240}
              y={cy + Math.sin(m) * 240 + 14}
              size={40}
              text={se.name}
              colour={se.colour}
              o={on}
            />
          );
        })}
    </g>
  );
}

const TREES = Array.from({ length: 10 }, (_, i) => ({
  x: -60 + i * 130 + rnd(i, 5101) * 50,
  y: 1090 + rnd(i, 5102) * 50,
  r: 80 + rnd(i, 5103) * 50,
  c: i % 3,
}));
const TREE_COLOURS = [
  mix(RZ.her, RZ.deep, 0.4),
  mix(mix(RZ.light, RZ.herShade, 0.5), RZ.deep, 0.4),
  mix(RZ.greenShade, RZ.deep, 0.5),
];

/**
 * l22, l25 and l26: the edge of an autumn wood at evening, a branch close to us with the bird on
 * it. `leave`: it lifts off and flies away; `shorter`: the Sun sinks, the hours of daylight count
 * down; `same`: an Earth with no tilt, the Sun going over at the same height every day, each
 * day's bar the same length; `wonder`: the bird looks one way and the other.
 */
function Forest({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const shorter = s.has('shorter') ? smooth(clamp(runOf(s, 'shorter', 2) / 1.8)) : 0;
  const same = s.has('same');
  const sameT = same ? Math.max(0, runOf(s, 'same', 1.2)) : 0;
  const sp = (sameT * 0.85) % 1;
  const sunX = same ? 120 + 840 * sp : 800;
  const sunY = same ? 1170 - 640 * Math.sin(Math.PI * sp) : lerp(880, 1070, shorter);
  const days = same ? (s.since('same') > 1e8 ? 5 : Math.min(5, Math.floor(sameT * 0.85) + 1)) : 0;
  const daylight = clamp((1200 - sunY) / 420);
  const leave = s.has('leave') ? clamp(runOf(s, 'leave', 0.7) / 4.2) : -1;
  const wonder = s.thing('wonder', 0.4);
  let bird = { x: 600, y: 1160, size: 1.25, flying: false };
  if (leave >= 0) {
    const u = smooth(leave);
    const lift = clamp(leave * 6);
    bird = {
      x: (1 - u) ** 2 * 600 + 2 * u * (1 - u) * 500 + u * u * 170,
      y: (1 - u) ** 2 * 1160 + 2 * u * (1 - u) * 760 + u * u * 300 - 20 * lift,
      size: lerp(1.25, 0.32, u),
      flying: lift > 0.2,
    };
  }
  const flip = wonder > 0 ? Math.floor(t / 0.8) % 2 === 0 : true;
  return (
    <g>
      <g transform={worldOf(v)}>
        <rect
          x={-200}
          y={-200}
          width={PW + 400}
          height={1500}
          fill={mix(RZ.bgLow, mix(RZ.far, RZ.her, 0.35), 0.35 + 0.65 * daylight)}
        />
        <Stars2 n={60} seed={17} t={t} />
        <CoverLight cx={sunX} cy={sunY} r={1000} colour={RZ.her} strength={0.35 + 0.3 * daylight} />
        <CoverLight cx={sunX} cy={sunY} r={360} colour={RZ.light} strength={0.7} />
        <circle cx={sunX} cy={sunY} r={64} fill={RZ.light} />
        <circle cx={sunX} cy={sunY} r={46} fill={RZ.lightSoft} />
        {/* a flock already on its way, far off */}
        {leave >= 0 &&
          [0, 1, 2, 3, 4].map((i) => (
            <Bird
              key={i}
              x={420 - ((t * 25) % 300) - Math.abs(i - 2) * 34}
              y={520 + Math.abs(i - 2) * 26 + i * 4}
              size={0.16}
              t={t + i * 0.3}
              flying
              flip
              o={0.8}
            />
          ))}
        <path
          d={`M -200 1110 Q 200 1040 520 1080 Q 820 1110 1280 1050 L 1280 1300 L -200 1300 Z`}
          fill={mix(RZ.far, RZ.deep, 0.35)}
        />
        {TREES.map((tr, i) => (
          <g key={i}>
            <rect
              x={tr.x - 9}
              y={tr.y}
              width={18}
              height={130}
              fill={mix(RZ.herCore, RZ.deep, 0.5)}
            />
            <circle cx={tr.x} cy={tr.y} r={tr.r} fill={TREE_COLOURS[tr.c]} />
            <circle
              cx={tr.x - tr.r * 0.3}
              cy={tr.y - tr.r * 0.3}
              r={tr.r * 0.55}
              fill={mix(TREE_COLOURS[tr.c] as string, RZ.light, 0.15 * daylight)}
            />
          </g>
        ))}
        <rect
          x={-200}
          y={1200}
          width={PW + 400}
          height={900}
          fill={mix(RZ.herCore, RZ.deep, 0.6)}
        />
        {/* falling leaves */}
        {Array.from({ length: 14 }, (_, i) => {
          const fall = ((t * (60 + 30 * rnd(i, 5201)) + rnd(i, 5202) * 900) % 900) + 500;
          return (
            <path
              key={i}
              d={ell(80 + rnd(i, 5203) * 920 + 40 * Math.sin(t * 1.6 + i), fall, 9, 5)}
              transform={`rotate(${t * 90 + i * 40} ${80 + rnd(i, 5203) * 920} ${fall})`}
              fill={i % 2 ? RZ.her : mix(RZ.light, RZ.her, 0.4)}
              opacity={0.75}
            />
          );
        })}
        {/* the branch close to us */}
        <path
          d="M 1180 1180 Q 780 1186 340 1204 Q 330 1212 344 1214 Q 780 1228 1180 1262 Z"
          fill={mix(RZ.herCore, RZ.deep, 0.25)}
        />
        <path
          d="M 760 1196 Q 700 1150 640 1140 Q 700 1170 744 1206 Z"
          fill={mix(RZ.herCore, RZ.deep, 0.25)}
        />
        <path d={ell(640, 1138, 26, 12)} fill={RZ.her} transform="rotate(-20 640 1138)" />
        <path
          d={ell(420, 1196, 22, 10)}
          fill={mix(RZ.light, RZ.her, 0.4)}
          transform="rotate(25 420 1196)"
        />
        <Bird
          x={bird.x}
          y={bird.y}
          size={bird.size}
          t={t}
          flying={bird.flying}
          flip={flip}
          face={wonder > 0 ? 'wonder' : 'calm'}
        />
        <CoverSoft amount={22}>
          <g fill={mix(RZ.herCore, RZ.ink, 0.5)}>
            <path d={ell(1040, 60, 200, 120)} />
            <path d={ell(880, -20, 160, 110)} />
            <path d={`M -80 ${PH + 80} Q -40 1640 230 1600 Q 120 1760 180 ${PH + 80} Z`} />
          </g>
        </CoverSoft>
        <RZMotes t={t} n={14} seed={29} />
      </g>
      {s.has('shorter') && (
        <g>
          <Words
            v={v}
            x={300}
            y={460}
            size={120}
            text={`${Math.round(lerp(13, 11, shorter))} HOURS`}
            colour={RZ.light}
            o={s.thing('shorter', 0.4)}
          />
          <Words v={v} x={300} y={520} size={40} text="OF DAYLIGHT" o={s.thing('shorter', 0.4)} />
        </g>
      )}
      {Array.from({ length: days }, (_, i) => (
        <g key={i}>
          <Words v={v} x={160 + i * 190} y={290} size={40} text="12 H" colour={RZ.lightSoft} />
        </g>
      ))}
      {days > 0 && (
        <g transform={worldOf(v)}>
          {Array.from({ length: days }, (_, i) => (
            <rect
              key={i}
              x={95 + i * 190}
              y={312}
              width={130}
              height={24}
              rx={12}
              fill={RZ.light}
            />
          ))}
        </g>
      )}
      {wonder > 0 && <Words v={v} x={bird.x} y={bird.y - 120} size={110} text="?" o={wonder} />}
    </g>
  );
}

/** Where last year's birds fly, behind this one, each a little farther back. */
const GHOSTS = [
  [-280, 70, 0.92],
  [-500, 140, 0.8],
  [-690, 200, 0.7],
  [-860, 255, 0.62],
  [-1010, 305, 0.55],
];

/**
 * l23, l24 and the start of l30: the bird flying south over the hills at dusk, the camera flying
 * with it. `ghosts`: last year's bird, pale, in the same place behind it; `rhythm`: the years
 * before that too, glowing one after another like a beat; `wink`: close on the bird (the
 * Copycat) as it talks, a wink on its last word.
 */
function Flight({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const ghosts = s.thing('ghosts', 0.6);
  const rh = s.has('rhythm') ? runOf(s, 'rhythm', 3) : -1;
  const talking = s.has('wink');
  const sinceWink = s.since('wink');
  const face: BirdFace = !talking ? 'calm' : sinceWink > 0 && sinceWink < 0.8 ? 'wink' : 'smug';
  const talk = talking && sinceWink < 0 ? Math.max(0, Math.sin(s.t * 15)) : 0;
  const [bx, by] = [640, 860 + 14 * Math.sin(t * 2.2)];
  const hills = (
    speed: number,
    y: number,
    amp: number,
    period: number,
    fill: string,
    seed: number,
  ) => {
    const off = -((t * speed) % period);
    const pts: string[] = [];
    for (let x = -700; x <= 1900; x += 40) {
      const xx = x - off;
      pts.push(
        `${x} ${y - amp * (0.6 * Math.sin(xx / (period / 6.283)) + 0.4 * Math.sin(xx / 97 + seed))}`,
      );
    }
    return <path d={`M -700 ${PH + 100} L ${pts.join(' L ')} L 1900 ${PH + 100} Z`} fill={fill} />;
  };
  return (
    <g>
      <RZDeep t={t} light={v.P(980, 1240)} strength={0.4} seed={33} />
      <g transform={worldOf(v)}>
        <rect
          x={-700}
          y={-400}
          width={2600}
          height={1800}
          fill={mix(RZ.far, RZ.her, 0.22)}
          opacity={0.55}
        />
        <Stars2 n={50} seed={21} t={t} />
        <CoverLight cx={980} cy={1240} r={1200} colour={RZ.her} strength={0.45} />
        <CoverLight cx={980} cy={1240} r={380} colour={RZ.light} strength={0.8} />
        <circle cx={980} cy={1240} r={80} fill={RZ.light} />
        {/* far clouds, slow */}
        {Array.from({ length: 6 }, (_, i) => {
          const x = ((((rnd(i, 5301) * 2400 - t * 30) % 2400) + 2400) % 2400) - 700;
          return (
            <path
              key={i}
              d={ell(x, 380 + rnd(i, 5302) * 500, 120 + 80 * rnd(i, 5303), 20)}
              fill={RZ.herLight}
              opacity={0.3}
            />
          );
        })}
        {hills(40, 1330, 50, 900, mix(RZ.far, RZ.deep, 0.3), 1)}
        {hills(110, 1500, 70, 700, mix(RZ.farShade, RZ.deep, 0.55), 2)}
        {/* last year's birds behind it */}
        {GHOSTS.map(([dx, dy, k], i) => {
          const o = i === 0 ? ghosts : rh >= 0 ? clamp((rh - (i - 1) * 0.3) / 0.4) : 0;
          if (o <= 0) return null;
          const beat = rh >= 0 ? Math.max(0, 1 - ((t * 1.4 - i * 0.22) % 1) / 0.3) : 0;
          return (
            <g key={i}>
              {beat > 0 && (
                <CoverLight
                  cx={bx + (dx as number)}
                  cy={by + (dy as number) - 20}
                  r={150 * (k as number)}
                  colour={RZ.lightSoft}
                  strength={0.5 * beat * o}
                />
              )}
              <Bird
                x={bx + (dx as number)}
                y={by + (dy as number)}
                size={1.6 * (k as number)}
                t={t}
                flying
                ghost
                o={o * (0.45 + 0.35 * beat)}
              />
            </g>
          );
        })}
        <Bird x={bx} y={by} size={1.6} t={t} flying face={face} talk={talk} />
        {/* near clouds rushing past */}
        <CoverSoft amount={26}>
          {Array.from({ length: 3 }, (_, i) => {
            const x = ((((rnd(i, 5401) * 3000 - t * 420) % 3000) + 3000) % 3000) - 900;
            return (
              <path
                key={i}
                d={ell(x, 1650 + rnd(i, 5402) * 250, 340, 90)}
                fill={RZ.herLight}
                opacity={0.35}
              />
            );
          })}
        </CoverSoft>
        <RZMotes t={t} n={12} seed={31} />
      </g>
      {!talking && (
        <g>
          <Words v={v} x={bx} y={by - 150} size={44} text="THIS YEAR" colour={RZ.him} />
          <Words
            v={v}
            x={bx - 280}
            y={by + 70 - 130}
            size={40}
            text="LAST YEAR"
            colour={RZ.lightSoft}
            o={ghosts}
          />
        </g>
      )}
    </g>
  );
}

/**
 * l27 to l29: the seasons as a wave of daylight running across the night, long days at its
 * crests, short at its troughs; a bird lifts off at the same point of every year. `slow`: the
 * wave's height changes, but slowly, and the birds keep time; `gens`: pulled far back, the wave
 * goes on and on and the generations are counted.
 */
function Rhythm({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const L = 300;
  const cy = 1000;
  const scroll = t * 110;
  const slowOn = s.thing('slow', 1.2);
  const amp = (x: number) => 170 + slowOn * 95 * Math.sin((x + scroll) / 420 + 1.2);
  const yOf = (x: number) => cy - amp(x) * Math.sin((2 * Math.PI * (x + scroll)) / L);
  const pts: string[] = [];
  for (let x = -1100; x <= 2200; x += 8) pts.push(`${x} ${yOf(x).toFixed(1)}`);
  const line = `M ${pts.join(' L ')}`;
  const k0 = Math.floor((-1100 + scroll) / L) - 1;
  const years = Array.from({ length: 13 }, (_, i) => k0 + i);
  const gens = s.has('gens') ? Math.round(5000 * smooth(clamp(runOf(s, 'gens', 3) / 2.2))) : -1;
  return (
    <g>
      <RZDeep t={t} light={v.P(540, 1500)} strength={0.3} seed={61} />
      <g transform={worldOf(v)}>
        <Stars2 n={100} seed={13} t={t} />
        <path d={`${line} L 2200 1700 L -1100 1700 Z`} fill={RZ.light} opacity={0.08} />
        <CoverSoft amount={10}>
          <path d={line} stroke={RZ.light} strokeWidth={26} fill="none" opacity={0.35} />
        </CoverSoft>
        <path d={line} stroke={RZ.lightSoft} strokeWidth={9} fill="none" strokeLinejoin="round" />
        {years.map((k) => {
          const xs = (k + 0.25) * L - scroll;
          const xw = (k + 0.75) * L - scroll;
          const xl = (k + 0.4) * L - scroll;
          return (
            <g key={k}>
              <circle cx={xs} cy={yOf(xs) - 34} r={16} fill={RZ.light} />
              <path d={ell(xw, yOf(xw) + 32, 9, 9)} fill={RZ.guard} />
              <Bird x={xl + 26} y={yOf(xl) - 46} size={0.36} t={t + k * 0.37} flying o={1} />
            </g>
          );
        })}
        <path
          d={`M -1100 1560 Q -500 1500 0 1540 Q 540 1580 1100 1520 Q 1700 1480 2200 1540 L 2200 3000 L -1100 3000 Z`}
          fill={mix(RZ.farShade, RZ.deep, 0.6)}
        />
        <CoverSoft amount={22}>
          <path
            d={`M -1100 2600 L -1100 1760 Q -300 1700 300 1800 Q 700 1860 1100 1780 Q 1700 1720 2200 1800 L 2200 2600 Z`}
            fill={RZ.ink}
          />
        </CoverSoft>
        <RZMotes t={t} n={14} seed={37} />
      </g>
      <Words v={v} x={280} y={cy - 300} size={36} text="LONG DAYS" colour={RZ.light} />
      <Words v={v} x={280} y={cy + 320} size={36} text="SHORT DAYS" colour={RZ.guard} />
      {gens >= 0 && (
        <Count
          v={v}
          x={540}
          y={540}
          text={gens.toLocaleString('en-US')}
          size={110}
          sub="GENERATIONS"
          o={s.thing('gens', 0.4)}
        />
      )}
    </g>
  );
}

/** Rows of wheat in perspective, from the far edge of the field to our feet. */
const WHEAT = Array.from({ length: 16 }, (_, j) => {
  const u = (j / 15) ** 1.7;
  const y = 1060 + (PH + 80 - 1060) * u;
  const n = Math.round(30 - 18 * u);
  return { y, h: 40 + 340 * u, w: 2 + 9 * u, n, j };
});

/** l30: a wheat field at evening, the farmer in it, the bird going over; `grain`: a wave of
 * light runs through the ripe heads. */
function Crops({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const grain = s.has('grain') ? runOf(s, 'grain', 1) : -1;
  const birdX = 1000 - (((s.local / s.fps) * 230) % 1500);
  const row = (r: (typeof WHEAT)[number]) =>
    Array.from({ length: r.n }, (_, i) => {
      const x = -60 + ((i + (r.j % 2) * 0.5) / r.n) * 1200 + 14 * rnd(i, 5500 + r.j);
      const wave = Math.sin(t * 1.8 - x * 0.006 + r.y * 0.004);
      const lean = 7 * wave;
      const glow = grain >= 0 ? Math.max(0, 1 - Math.abs(x - (-100 + grain * 700)) / 260) : 0;
      const head = mix(mix(RZ.light, RZ.herShade, 0.35), RZ.lightSoft, glow);
      const tip: Pt = [x + Math.sin(lean * DEG) * r.h, r.y - Math.cos(lean * DEG) * r.h];
      return (
        <g key={i}>
          <line
            x1={x}
            y1={r.y}
            x2={tip[0]}
            y2={tip[1]}
            stroke={mix(RZ.herShade, RZ.deep, 0.3)}
            strokeWidth={r.w * 0.6}
          />
          <path
            d={ell(tip[0], tip[1] - r.h * 0.06, r.w * 1.5, r.h * 0.11)}
            transform={`rotate(${lean} ${tip[0]} ${tip[1]})`}
            fill={head}
          />
        </g>
      );
    });
  return (
    <g>
      <g transform={worldOf(v)}>
        <rect x={-200} y={-300} width={PW + 400} height={1400} fill={mix(RZ.far, RZ.her, 0.3)} />
        <CoverLight cx={230} cy={900} r={1200} colour={RZ.light} strength={0.6} />
        <circle cx={230} cy={900} r={90} fill={RZ.lightSoft} />
        {Array.from({ length: 5 }, (_, i) => (
          <path
            key={i}
            d={ell(
              ((rnd(i, 5601) * 1400 - t * 20) % 1400) + 100,
              250 + rnd(i, 5602) * 450,
              150,
              22,
            )}
            fill={RZ.herLight}
            opacity={0.35}
          />
        ))}
        <Bird x={birdX} y={560 + 30 * Math.sin(t * 2)} size={0.75} t={t} flying flip />
        <path
          d={`M -200 1080 Q 300 1020 640 1050 Q 900 1070 1280 1020 L 1280 1120 L -200 1120 Z`}
          fill={mix(RZ.far, RZ.deep, 0.3)}
        />
        <rect
          x={-200}
          y={1060}
          width={PW + 400}
          height={1000}
          fill={mix(RZ.light, RZ.herShade, 0.55)}
        />
        {WHEAT.filter((r) => r.y < 1380).map((r) => (
          <g key={r.j}>{row(r)}</g>
        ))}
        <RZPerson
          look={PEOPLE.woman}
          pose={POSES.hold}
          yaw={-30}
          mood="calm"
          gaze={[-1, 0.4]}
          t={t}
          x={700}
          ground={1500}
          s={0.62}
        />
        {WHEAT.filter((r) => r.y >= 1380 && r.y < 1850).map((r) => (
          <g key={r.j}>{row(r)}</g>
        ))}
        <CoverSoft amount={16}>
          {WHEAT.filter((r) => r.y >= 1850).map((r) => (
            <g key={r.j}>{row(r)}</g>
          ))}
        </CoverSoft>
        <RZMotes t={t} n={16} seed={43} colour={RZ.lightSoft} />
      </g>
    </g>
  );
}

// ---- the journey ----------------------------------------------------------------------------------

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
    case 'space':
      return <Space v={v} s={s} />;
    case 'orbit':
      return <Orbit v={v} s={s} />;
    case 'screen':
      return <Screen v={v} s={s} />;
    case 'open':
      return <Opening v={v} s={s} />;
    case 'lab':
      return <Lab v={v} s={s} />;
    case 'seasons':
      return <Seasons v={v} s={s} />;
    case 'year':
      return <Year v={v} s={s} />;
    case 'classroom':
      return <Classroom v={v} s={s} />;
    case 'office':
      return <Office v={v} s={s} />;
    case 'poles':
      return <Poles v={v} s={s} />;
    case 'nasa':
      return <Nasa v={v} s={s} />;
    case 'path':
      return <Path v={v} s={s} />;
    case 'clock':
      return <Clock v={v} s={s} />;
    case 'forest':
      return <Forest v={v} s={s} />;
    case 'flight':
      return <Flight v={v} s={s} />;
    case 'rhythm':
      return <Rhythm v={v} s={s} />;
    case 'crops':
      return <Crops v={v} s={s} />;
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

export function MoonPicture({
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
    x: c.x + c.w * 0.012 * h,
    w: c.w * (1 - 0.09 * h),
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
    // Into another place through a round door, opening on the Earth.
    const into = smooth(clamp(u / 0.55));
    const open = smooth(clamp((u - 0.35) / 0.65) ** 0.8);
    const va = viewOf(a.cam, W, Ht);
    // The door opens on the Earth in space; in a place drawn in frame pixels, at its middle.
    const spot: Pt =
      a.place === 'space' || a.place === 'orbit' || a.place === 'screen'
        ? va.P(0, 0)
        : [W / 2, Ht * 0.45];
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

export { Bird as MoonBird, Earth as MoonEarth, Moon as MoonBody };
