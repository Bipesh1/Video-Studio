import type { Graphic, JOURNEY_STOPS, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import tokens from '../../../styles/dilemma/tokens.json';
import youCard from '../../../characters/you.json';
import saintCard from '../../../characters/saint.json';
import { MASK_SHOW, lighten, mix } from '../tokens';
import { cloth } from '../wardrobe/cloth';
import { identityHair, skinColors } from '../wardrobe/identity';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { HEADLINE_FONT } from './ThumbParts';
import { clamp, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';

/**
 * The forest floor at the size of a cell, for Rule Zero's "The Cells That Volunteer to Die"
 * (2026-11-08). One world the camera travels through, in the channel's look (tones of each colour,
 * no outlines, a soft glow; the far part painted in watercolour, `npm run paint -- --world=soil`):
 *
 * - `leaf`: a fingertip resting on a wet leaf on the forest floor (millimetres).
 * - `floor`: the soil from above (micrometres). Lone amoebae feed among bacteria round the point
 *   where, once the food runs out, they stream together and become a slug.
 * - `side`: the soil from the side (micrometres): the slug grows its tower, a stalk of cells that
 *   die gold and a sack of seeds at the top; a second tower of two families stands beside it.
 *
 * The three players are amoebae you can tell apart: the Copycat in his small orange beanie, the
 * Saint in her round glasses with a grey bun, the Cheat with his moustache and sly brows. Every
 * thing arrives on the word that names it. Sources in the run's script.json.
 */

const C = tokens.soil;
type Journey = Extract<Graphic, { kind: 'journey' }>;
type SoilStop = (typeof JOURNEY_STOPS)['soil'][number];
type Place = 'leaf' | 'floor' | 'side' | 'lab' | 'body' | 'skin';
type Who = 'copycat' | 'saint' | 'cheat';

type S = {
  t: number;
  local: number;
  fps: number;
  thing: (name: JourneyThing, seconds?: number) => number;
  since: (name: JourneyThing) => number;
  has: (name: JourneyThing) => boolean;
  /** How far open a player's mouth is now: they speak this shot's line from inside the world. */
  talk: (who: Who) => number;
};

const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

// ---- where things are -------------------------------------------------------------------------

/** On the floor: the point the crowd streams to, and where the Copycat feeds before it. */
const CENTRE = { x: 0, y: 0 };
const COPY = { x: 430, y: 160 };
/** At the side: the first tower, and the tower of two families. */
const TOWER_X = 0;
const MIXED_X = 3000;
/** The wild forest floor, beyond the two towers: towers of one family each. */
const WILD_X = 6000;
const STALK_H = 1600;
const SORUS_R = 220;

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const k = tall ? 1 : 1.9;
  const at = (place: Place, x: number, y: number, w: number) => ({
    place,
    cam: { x, y, w: w * k },
  });
  switch (stop as SoilStop) {
    case 'leaf':
      return at('leaf', 0, 2, 70);
    case 'field':
      return at('floor', COPY.x * 0.6, 60, 1100);
    case 'feed':
      return at('floor', COPY.x, COPY.y + 10, 120);
    case 'streams':
      return at('floor', 0, 30, 1250);
    case 'tower':
      return at('side', TOWER_X, -800, 1800);
    case 'stalk':
      // The ground high enough that the Saint at the foot of the stalk sits clear of the captions.
      return at('side', TOWER_X + 12, -18, 150);
    case 'top':
      return at('side', TOWER_X + 140, -STALK_H - 120, 950);
    case 'mixed':
      return at('side', MIXED_X, -800, 1800);
    case 'ride':
      return at('side', MIXED_X + 12, -30, 170);
    case 'mixed-top':
      return at('side', MIXED_X + 20, -STALK_H - 150, 560);
    case 'lab':
      return at('lab', 0, -95, 320);
    case 'wild':
      return at('side', WILD_X + 3400, -760, 3300);
    case 'body':
      return at('body', 0, -100, 300);
    case 'skin':
      return at('skin', 0, 0, 260);
    case 'lab-near':
      return at('lab', 40, -90, 220);
    case 'wild-near':
      return at('side', WILD_X + 2900, -1050, 2300);
    case 'crown':
      // The opening: the sack and the gold stalk under the big words, the foot below the frame.
      return at('side', TOWER_X, -1400, 1300);
    case 'body-near':
      return at('body', 0, -112, 200);
    default:
      return at('floor', 0, 0, 2300);
  }
}

type Leg = { stop: JourneyStop; start: number; frames: number };

function flightFrames(from: JourneyStop, to: JourneyStop, fps: number, tall: boolean): number {
  if (from === to) return 0;
  const a = stopOf(from, tall);
  const b = stopOf(to, tall);
  if (a.place !== b.place) return Math.round(fps * 1.25);
  return Math.round(fps * clamp(0.7 + 0.13 * zoomPath(a.cam, b.cam).S, 0.8, 2.4));
}

// ---- shapes ------------------------------------------------------------------------------------

type Pt = [number, number];

/** A closed smooth path through points (each corner rounded through its neighbours' midpoints). */
export function smoothPath(pts: Pt[]): string {
  const n = pts.length;
  let d = '';
  pts.forEach((p, k) => {
    const q = pts[(k + 1) % n] as Pt;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    d += k
      ? ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
      : `M ${mx.toFixed(1)} ${my.toFixed(1)}`;
  });
  const p0 = pts[0] as Pt;
  const p1 = pts[1] as Pt;
  return `${d} Q ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${((p0[0] + p1[0]) / 2).toFixed(1)} ${((p0[1] + p1[1]) / 2).toFixed(1)} Z`;
}

/**
 * The outline of an amoeba in screen pixels: a soft body that pushes out a few blunt arms, long
 * in the way it is going (`dir`, radians) when it crawls.
 */
function amoebaOutline(
  cx: number,
  cy: number,
  R: number,
  i: number,
  t: number,
  dir: number,
  stretch: number,
) {
  const n = 14;
  const pts: Pt[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const w =
      1 +
      0.16 * Math.sin(3 * a + t * 0.9 + i * 1.3) +
      0.08 * Math.sin(5 * a - t * 1.4 + i * 2.1) +
      0.05 * Math.sin(2 * a + t * 0.5 + i);
    const along = Math.cos(a - dir);
    const s = 1 + (stretch - 1) * Math.max(0, along) * 0.9 + (stretch - 1) * 0.2;
    const across = 1 / Math.sqrt(stretch);
    const lx = Math.cos(a - dir) * R * w * s;
    const ly = Math.sin(a - dir) * R * w * across;
    pts.push([
      cx + lx * Math.cos(dir) - ly * Math.sin(dir),
      cy + lx * Math.sin(dir) + ly * Math.cos(dir),
    ]);
  }
  return smoothPath(pts);
}

/** The colours of one cell: lilac, gold as it dies into the stalk, or red for a cheat. */
export type Tones = { body: string; shade: string; light: string; core: string };
export const LILAC: Tones = {
  body: C.amoeba,
  shade: C.amoebaShade,
  light: C.amoebaLight,
  core: C.amoebaCore,
};
export const RED: Tones = {
  body: C.cheat,
  shade: C.cheatShade,
  light: C.cheatLight,
  core: C.amoebaCore,
};
export const GOLD: Tones = {
  body: C.stalk,
  shade: C.stalkShade,
  light: C.stalkLight,
  core: C.stalkWall,
};
export const tonesMix = (a: Tones, b: Tones, u: number): Tones =>
  u <= 0
    ? a
    : u >= 1
      ? b
      : {
          body: mix(a.body, b.body, u),
          shade: mix(a.shade, b.shade, u),
          light: mix(a.light, b.light, u),
          core: mix(a.core, b.core, u),
        };

/**
 * One amoeba, drawn in screen pixels at (cx, cy), radius R: in three tones of its colour with its
 * nucleus and a few grains; a face and the player's own mark when it is one of the three.
 */
export function Amoeba({
  cx,
  cy,
  R,
  i,
  t,
  dir = 0,
  stretch = 1,
  tones = LILAC,
  who,
  mood,
  wink = 0,
  talk = 0,
  glow = 0,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  R: number;
  i: number;
  t: number;
  dir?: number;
  stretch?: number;
  tones?: Tones;
  who?: Who;
  mood?: 'calm' | 'happy' | 'sly';
  wink?: number;
  talk?: number;
  glow?: number;
  opacity?: number;
}) {
  const id = uid();
  if (R < 0.6) return null;
  if (R < 5)
    return (
      <g opacity={opacity}>
        {glow > 0 && <circle cx={cx} cy={cy} r={R * 2.2} fill={C.pulse} opacity={0.35 * glow} />}
        <ellipse
          cx={cx}
          cy={cy}
          rx={R * Math.sqrt(stretch)}
          ry={R / Math.sqrt(stretch)}
          transform={`rotate(${(dir * 180) / Math.PI} ${cx} ${cy})`}
          fill={tones.body}
        />
      </g>
    );
  const d = amoebaOutline(cx, cy, R, i, t, dir, stretch);
  const lx = -R * 0.16;
  const ly = -R * 0.2;
  const nx = cx + R * 0.12 * Math.cos(dir + Math.PI);
  const ny = cy + R * 0.12 * Math.sin(dir + Math.PI) + R * 0.08;
  return (
    <g opacity={opacity}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={R * 0.12} />
        </filter>
      </defs>
      {glow > 0 && (
        <circle
          cx={cx}
          cy={cy}
          r={R * 1.9}
          fill={C.pulse}
          opacity={0.4 * glow}
          filter={`url(#${id}s)`}
        />
      )}
      <path d={d} fill={tones.shade} />
      <g clipPath={`url(#${id}c)`}>
        <g filter={`url(#${id}s)`}>
          <path d={d} fill={tones.light} transform={`translate(${lx * 1.4} ${ly * 1.4})`} />
          <path d={d} fill={tones.body} transform={`translate(${lx * 0.75} ${ly * 0.75})`} />
        </g>
        {/* grains and a water bubble inside the cell */}
        {[0, 1, 2, 3].map((k) => (
          <circle
            key={k}
            cx={cx + (rnd(i, k) - 0.5) * R * 1.1}
            cy={cy + (rnd(i, k + 7) - 0.3) * R * 0.9}
            r={R * (0.05 + 0.03 * rnd(i, k + 3))}
            fill={C.amoebaGrain}
            opacity={0.55}
          />
        ))}
        <circle
          cx={cx - R * 0.42}
          cy={cy + R * 0.25}
          r={R * 0.13}
          fill={tones.light}
          opacity={0.7}
        />
      </g>
      {!who && (
        <g>
          <circle cx={nx} cy={ny} r={R * 0.28} fill={tones.core} opacity={0.85} />
          <circle
            cx={nx - R * 0.05}
            cy={ny - R * 0.04}
            r={R * 0.1}
            fill={mix(tones.core, C.face, 0.25)}
          />
        </g>
      )}
      {who && R >= 14 && (
        <Player
          talk={talk}
          cx={cx}
          cy={cy}
          R={R}
          who={who}
          mood={mood ?? 'calm'}
          t={t}
          wink={wink}
          i={i}
        />
      )}
    </g>
  );
}

/** A player's face and mark on an amoeba (screen pixels). */
function Player({
  cx,
  cy,
  R,
  who,
  mood,
  t,
  wink,
  i,
  talk = 0,
}: {
  cx: number;
  cy: number;
  R: number;
  who: Who;
  mood: 'calm' | 'happy' | 'sly';
  t: number;
  wink: number;
  i: number;
  talk?: number;
}) {
  const ey = cy - R * 0.18;
  const e = R * 0.15;
  const blink = Math.sin(t * 1.3 + i) > 0.985 ? 0.15 : 1;
  const ink = C.face;
  const lw = Math.max(1.2, R * 0.055);
  const eyes = [-1, 1].map((sd) => {
    const ex = cx + sd * R * 0.26;
    const shut = (sd === 1 ? wink : 0) > 0.5 || mood === 'happy';
    return shut ? (
      <path
        key={sd}
        d={`M ${ex - e} ${ey + (mood === 'happy' ? e * 0.25 : 0)} Q ${ex} ${ey - (mood === 'happy' ? e * 0.9 : -e * 0.5)} ${ex + e} ${ey + (mood === 'happy' ? e * 0.25 : 0)}`}
        stroke={ink}
        strokeWidth={lw}
        fill="none"
        strokeLinecap="round"
      />
    ) : (
      <g key={sd}>
        <ellipse cx={ex} cy={ey} rx={e} ry={e * 1.15 * blink} fill={C.eye} />
        <circle
          cx={ex + (mood === 'sly' ? e * 0.38 : e * 0.12)}
          cy={ey + e * 0.18}
          r={e * 0.55 * blink}
          fill={ink}
        />
        <circle
          cx={ex + (mood === 'sly' ? e * 0.2 : -e * 0.08)}
          cy={ey - e * 0.1}
          r={e * 0.18 * blink}
          fill={C.eye}
        />
      </g>
    );
  });
  const mouth =
    mood === 'sly'
      ? `M ${cx - R * 0.2} ${cy + R * 0.2} Q ${cx + R * 0.02} ${cy + R * 0.3} ${cx + R * 0.24} ${cy + R * 0.13}`
      : mood === 'happy'
        ? `M ${cx - R * 0.18} ${cy + R * 0.14} Q ${cx} ${cy + R * 0.34} ${cx + R * 0.18} ${cy + R * 0.14}`
        : `M ${cx - R * 0.12} ${cy + R * 0.2} Q ${cx} ${cy + R * 0.25} ${cx + R * 0.12} ${cy + R * 0.2}`;
  const hat = cloth('orange');
  return (
    <g>
      {eyes}
      {talk > 0.08 ? (
        <ellipse
          cx={cx + (mood === 'sly' ? R * 0.03 : 0)}
          cy={cy + R * 0.22}
          rx={R * 0.13}
          ry={R * 0.03 + R * 0.12 * talk}
          fill={ink}
        />
      ) : (
        <path d={mouth} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />
      )}
      {who === 'cheat' && (
        <g>
          {/* sly brows, low at the middle */}
          {[-1, 1].map((sd) => (
            <path
              key={sd}
              d={`M ${cx + sd * R * 0.46} ${ey - e * 1.55} L ${cx + sd * R * 0.12} ${ey - e * 1.05}`}
              stroke={ink}
              strokeWidth={lw * 1.3}
              strokeLinecap="round"
            />
          ))}
          {/* the moustache */}
          <path
            d={`M ${cx - R * 0.26} ${cy + R * 0.12} Q ${cx - R * 0.14} ${cy + R * 0.0} ${cx} ${cy + R * 0.08} Q ${cx + R * 0.14} ${cy + R * 0.0} ${cx + R * 0.26} ${cy + R * 0.12} Q ${cx} ${cy + R * 0.16} ${cx - R * 0.26} ${cy + R * 0.12} Z`}
            fill={ink}
          />
        </g>
      )}
      {who === 'saint' && (
        <g>
          {/* her grey bun, and the round glasses she is known by */}
          <circle cx={cx + R * 0.05} cy={cy - R * 0.98} r={R * 0.24} fill={saintHair.shadow} />
          <circle cx={cx + R * 0.0} cy={cy - R * 1.02} r={R * 0.12} fill={saintHair.fill} />
          {[-1, 1].map((sd) => (
            <circle
              key={sd}
              cx={cx + sd * R * 0.26}
              cy={ey}
              r={e * 1.75}
              fill={C.eye}
              fillOpacity={0.12}
              stroke={ink}
              strokeWidth={lw}
            />
          ))}
          <path
            d={`M ${cx - R * 0.26 + e * 1.75} ${ey} Q ${cx} ${ey - e * 0.6} ${cx + R * 0.26 - e * 1.75} ${ey}`}
            stroke={ink}
            strokeWidth={lw}
            fill="none"
          />
          <path
            d={`M ${cx - R * 0.26 - e} ${ey - e * 0.9} Q ${cx - R * 0.26 - e * 0.6} ${ey - e * 1.4} ${cx - R * 0.26} ${ey - e * 1.5}`}
            stroke={C.eye}
            strokeWidth={lw * 0.8}
            fill="none"
            strokeLinecap="round"
            opacity={0.8}
          />
        </g>
      )}
      {who === 'copycat' && (
        <g>
          {/* his small orange beanie, ribbed band and a bobble */}
          <path
            d={`M ${cx - R * 0.72} ${cy - R * 0.62} Q ${cx - R * 0.62} ${cy - R * 1.32} ${cx} ${cy - R * 1.36} Q ${cx + R * 0.62} ${cy - R * 1.32} ${cx + R * 0.72} ${cy - R * 0.62} Z`}
            fill={hat.fill}
          />
          <path
            d={`M ${cx + R * 0.1} ${cy - R * 1.3} Q ${cx + R * 0.6} ${cy - R * 1.2} ${cx + R * 0.72} ${cy - R * 0.62} L ${cx + R * 0.4} ${cy - R * 0.6} Z`}
            fill={hat.shadow}
            opacity={0.6}
          />
          <rect
            x={cx - R * 0.78}
            y={cy - R * 0.72}
            width={R * 1.56}
            height={R * 0.22}
            rx={R * 0.1}
            fill={hat.shadow}
          />
          {[-0.5, -0.25, 0, 0.25, 0.5].map((u) => (
            <line
              key={u}
              x1={cx + u * R * 1.4}
              y1={cy - R * 0.7}
              x2={cx + u * R * 1.4}
              y2={cy - R * 0.53}
              stroke={mix(hat.shadow, C.face, 0.2)}
              strokeWidth={lw * 0.6}
            />
          ))}
          <circle cx={cx} cy={cy - R * 1.42} r={R * 0.14} fill={lighten(hat.fill, 0.15)} />
        </g>
      )}
    </g>
  );
}

/** A rod of a bacterium (screen pixels). */
function Rod({
  cx,
  cy,
  L,
  a,
  opacity = 1,
}: {
  cx: number;
  cy: number;
  L: number;
  a: number;
  opacity?: number;
}) {
  if (L < 1) return null;
  const w = L * 0.36;
  return (
    <g transform={`rotate(${a} ${cx} ${cy})`} opacity={opacity}>
      <rect x={cx - L / 2} y={cy - w / 2} width={L} height={w} rx={w / 2} fill={C.bacteriaShade} />
      <rect
        x={cx - L / 2 + w * 0.12}
        y={cy - w / 2 + w * 0.08}
        width={L - w * 0.3}
        height={w * 0.62}
        rx={w * 0.31}
        fill={C.bacteria}
      />
      {L > 12 && (
        <rect
          x={cx - L / 2 + w * 0.4}
          y={cy - w / 2 + w * 0.16}
          width={L * 0.4}
          height={w * 0.16}
          rx={w * 0.08}
          fill={C.bacteriaLight}
          opacity={0.8}
        />
      )}
    </g>
  );
}

/** A small label written as it is said: a dark pill and a line to the thing (screen pixels). */
export function Label({
  x,
  y,
  tx,
  ty,
  text,
  show,
  pu,
  colours = { label: C.label, text: C.labelText },
}: {
  x: number;
  y: number;
  tx: number;
  ty: number;
  text: string;
  show: number;
  pu: number;
  /** The pill and its writing (a world with its own palette passes them). */
  colours?: { label: string; text: string };
}) {
  if (show <= 0) return null;
  const size = 30 * pu;
  const w = text.length * size * 0.62 + 34 * pu;
  const h = size * 1.6;
  const lx = clamp(tx, 60 * pu + w / 2, 1080 * pu - 60 * pu - w / 2);
  const o = smooth(show);
  return (
    <g opacity={o}>
      <line
        x1={x}
        y1={y}
        x2={lx}
        y2={ty + h / 2}
        stroke={colours.text}
        strokeWidth={3 * pu}
        opacity={0.8}
      />
      <circle cx={x} cy={y} r={6 * pu} fill={colours.text} />
      <g transform={`translate(${lx} ${ty}) scale(${0.85 + 0.15 * o})`}>
        <rect
          x={-w / 2}
          y={-h / 2}
          width={w}
          height={h}
          rx={h / 2}
          fill={colours.label}
          opacity={0.88}
        />
        <text
          x={0}
          y={size * 0.36}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={size}
          letterSpacing={2 * pu}
          fill={colours.text}
        >
          {text}
        </text>
      </g>
    </g>
  );
}

/** The far soil, painted once in watercolour, drifting a little with the camera. */
function PaintedSoil({ v, depth = 1 }: { v: View; depth?: number }) {
  const dx = (-(v.cam.x / 3000) * 90 - Math.log(v.cam.w / 500) * 30) * depth;
  const dy = -(v.cam.y / 3000) * 60 * depth;
  return (
    <foreignObject x={dx - 60} y={dy - 80} width={v.W + 120} height={v.H + 160} opacity={0.9}>
      <Img
        src={staticFile('textures/dilemma-soil-back.png')}
        style={{ width: '100%', height: '100%' }}
      />
    </foreignObject>
  );
}

/** Daylight through the film of water from the upper left: a soft warm glow and two faint beams. */
export function SoilLight({ v }: { v: View }) {
  const id = uid();
  return (
    <g style={{ mixBlendMode: 'screen' }} pointerEvents="none">
      <defs>
        <radialGradient id={`${id}r`} cx="0.15" cy="0.08" r="0.9">
          <stop offset="0" stopColor={C.light} stopOpacity={0.32} />
          <stop offset="0.5" stopColor={C.waterLight} stopOpacity={0.08} />
          <stop offset="1" stopColor={C.deep} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.light} stopOpacity={0.16} />
          <stop offset="1" stopColor={C.light} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}r)`} />
      <path
        d={`M ${v.W * 0.05} 0 L ${v.W * 0.22} 0 L ${v.W * 0.75} ${v.H} L ${v.W * 0.5} ${v.H} Z`}
        fill={`url(#${id}b)`}
      />
      <path
        d={`M ${v.W * 0.32} 0 L ${v.W * 0.4} 0 L ${v.W * 1.0} ${v.H * 0.85} L ${v.W * 0.88} ${v.H * 0.9} Z`}
        fill={`url(#${id}b)`}
        opacity={0.7}
      />
    </g>
  );
}

// ---- the floor: the soil from above --------------------------------------------------------------

/** Where each lone amoeba feeds, and its place in the streams once the pulse calls. */
const LONE = Array.from({ length: 70 }, (_, i) => {
  const a = rnd(i, 1) * Math.PI * 2;
  const r = 140 + rnd(i, 2) * 1050;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, r: 7.5 + rnd(i, 3) * 2.5 };
});
const BRANCHES = 9;
const PER_BRANCH = 44;
/** A point on a stream: branch b at distance rho from the centre. */
function streamAt(b: number, rho: number): Pt {
  const th = (b / BRANCHES) * Math.PI * 2 + 0.3 + 0.24 * Math.sin(rho / 260 + b * 1.7);
  return [CENTRE.x + Math.cos(th) * rho, CENTRE.y + Math.sin(th) * rho];
}
const BACTERIA = Array.from({ length: 240 }, (_, i) => {
  const near = i < 120;
  const a = rnd(i, 11) * Math.PI * 2;
  const r = near ? rnd(i, 12) * 95 : 60 + rnd(i, 12) * 1100;
  return {
    x: (near ? COPY.x : 0) + Math.cos(a) * r,
    y: (near ? COPY.y : 0) + Math.sin(a) * r,
    a: rnd(i, 13) * 180,
    L: 2.2 + rnd(i, 14) * 1.4,
  };
});
const GRAINS = Array.from({ length: 34 }, (_, i) => {
  const a = rnd(i, 21) * Math.PI * 2;
  const r = 1250 + rnd(i, 22) * 1600;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 1.2, r: 120 + rnd(i, 23) * 260 };
});

function Floor({ v, s }: { v: View; s: S }) {
  const pu = Math.min(v.W, v.H) / 1080;
  const k = v.k;
  const t = s.t;
  // The streams: from scattered feeding to one crowd, on "crawl" in the opening or "follow".
  const p = smooth(Math.max(s.thing('streams', 1.8), s.thing('follow', 2.2)));
  const slug = s.thing('slug', 1.3);
  // The food runs out over the second before the pulse.
  const hungry = s.has('pulse') ? clamp((s.since('pulse') + 1.3) / 1.3) : p;
  const pulseT = s.has('pulse') ? s.since('pulse') : -1;
  const [ccx, ccy] = v.P(CENTRE.x, CENTRE.y);
  const fid = uid();
  const grains = GRAINS.map((g, i) => {
    const [gx, gy] = v.P(g.x, g.y);
    const R = g.r * k;
    if (gx < -R - 50 || gx > v.W + R + 50 || gy < -R - 50 || gy > v.H + R + 50) return null;
    const d = amoebaOutline(gx, gy, R, i + 50, 0, rnd(i, 24) * 6, 1.2);
    return (
      <g key={`g${i}`}>
        <path d={d} fill={C.deep} opacity={0.5} transform={`translate(${R * 0.1} ${R * 0.14})`} />
        <path d={d} fill={C.grainShade} />
        <g clipPath={`url(#${fid}g${i})`}>
          <path
            d={d}
            fill={C.grain}
            filter={`url(#${fid}gb)`}
            transform={`translate(${-R * 0.1} ${-R * 0.12})`}
          />
          <ellipse
            cx={gx - R * 0.35}
            cy={gy - R * 0.4}
            rx={R * 0.35}
            ry={R * 0.22}
            fill={C.grainLight}
            opacity={0.35}
            filter={`url(#${fid}gb)`}
          />
        </g>
        <defs>
          <clipPath id={`${fid}g${i}`}>
            <path d={d} />
          </clipPath>
        </defs>
      </g>
    );
  });
  // The bacteria: rods everywhere the amoebae feed, gone when the food runs out. The Copycat
  // swallows the one nearest him on "amoeba".
  const eat = s.thing('amoeba', 1.6);
  const rods = BACTERIA.map((b, i) => {
    let x = b.x;
    let y = b.y;
    let o = 1 - hungry;
    if (i === 0) {
      x = COPY.x + 26 - 24 * eat;
      y = COPY.y - 8 + 6 * eat;
      o *= 1 - clamp((eat - 0.85) / 0.15);
    }
    x += 1.2 * Math.sin(t * 0.8 + i);
    y += 1.2 * Math.cos(t * 0.7 + i * 1.3);
    const [px, py] = v.P(x, y);
    if (px < -40 || px > v.W + 40 || py < -40 || py > v.H + 40 || o <= 0) return null;
    return (
      <Rod
        key={`b${i}`}
        cx={px}
        cy={py}
        L={b.L * k}
        a={b.a + 20 * Math.sin(t * 0.3 + i)}
        opacity={o}
      />
    );
  });
  // The lone amoebae and, once the pulse calls, the streams.
  const crowd: ReactNode[] = [];
  for (let b = 0; b < BRANCHES; b++) {
    for (let j = 0; j < PER_BRANCH; j++) {
      const id = b * PER_BRANCH + j;
      const lone = LONE[id % LONE.length] as { x: number; y: number; r: number };
      // Each feeds at its own place, scattered over the soil (never in little clumps).
      const sa = rnd(id, 31) * Math.PI * 2;
      const sr = 120 + Math.sqrt(rnd(id, 32)) * 1150;
      const sx = Math.cos(sa) * sr + 6 * Math.sin(t * 0.4 + id);
      const sy = Math.sin(sa) * sr + 6 * Math.cos(t * 0.35 + id);
      const q = (j / PER_BRANCH + t * 0.018 + rnd(b, 33) * 0.1) % 1;
      const rho = 70 + (1 - q) * 1000;
      const [tx, ty] = streamAt(b, rho);
      const [ax, ay] = streamAt(b, rho - 20);
      const x = sx + (tx - sx) * p;
      const y = sy + (ty - sy) * p;
      // Taken into the slug's mound as they arrive.
      const gone = p > 0 ? clamp((140 + 120 * slug - rho) / 60) * p : 0;
      const [px, py] = v.P(x, y);
      const R = (lone.r + 0.5 + 4.5 * p) * k;
      if (px < -30 || px > v.W + 30 || py < -30 || py > v.H + 30) continue;
      const dir = p > 0.3 ? Math.atan2(ay - ty, ax - tx) : rnd(id, 34) * 6.28;
      // In the pulse's wave, each lights up gold as the ring reaches it.
      const dist = Math.hypot(x - COPY.x, y - COPY.y);
      const wave = pulseT > 0 ? Math.max(0, 1 - Math.abs(pulseT * 140 - dist) / 40) : 0;
      crowd.push(
        <Amoeba
          key={`a${id}`}
          cx={px}
          cy={py}
          R={R}
          i={id}
          t={t}
          dir={dir}
          stretch={1 + 0.7 * p}
          glow={wave}
          opacity={1 - gone}
        />,
      );
    }
  }
  // The Copycat: feeding near his rods, then following the cell ahead of him into the stream.
  const follow = s.thing('follow', 3.5);
  const fq = clamp(follow);
  const [fx, fy] = streamAt(0, 70 + 1000 * (1 - (PER_BRANCH - 2) / PER_BRANCH) + 80);
  const cx0 = COPY.x + 3 * Math.sin(t * 0.5);
  const cy0 = COPY.y + 2 * Math.cos(t * 0.6);
  const copyX = cx0 + (fx - cx0) * smooth(fq) * 0.55;
  const copyY = cy0 + (fy - cy0) * smooth(fq) * 0.55;
  const [cpx, cpy] = v.P(copyX, copyY);
  const copyDir = fq > 0.05 ? Math.atan2(fy - cy0, fx - cx0) : -0.3 + 0.3 * Math.sin(t * 0.4);
  // The slug's mound and the slug crawling off.
  const mound = p > 0.5 ? clamp((p - 0.5) / 0.5) : 0;
  const slugLen = 520 * smooth(slug);
  const slugGo = Math.max(0, s.since('slug')) * 30;
  const slugCx = CENTRE.x + slugLen * 0.4 + (slug >= 1 ? slugGo : 0);
  const ring = (n: number) => {
    if (pulseT <= 0) return null;
    const r = (pulseT * 140 + n * 55) % 260;
    const [px, py] = v.P(COPY.x, COPY.y);
    return (
      <circle
        key={`r${n}`}
        cx={px}
        cy={py}
        r={r * k}
        fill="none"
        stroke={C.pulse}
        strokeWidth={Math.max(2 * pu, 3.2 * k)}
        opacity={0.75 * (1 - r / 260) * clamp(pulseT / 0.3)}
      />
    );
  };
  const amoebaLabel = s.thing('amoeba', 0.4);
  const bactLabel = s.thing('bacteria', 0.4);
  const slugLabel = s.thing('slug', 0.4) * (slug > 0.4 ? 1 : 0);
  const [bx, by] = v.P(COPY.x + 30, COPY.y + 34);
  const [sxl, syl] = v.P(slugCx, CENTRE.y);
  return (
    <g>
      <defs>
        <filter id={`${fid}gb`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={Math.max(2, 18 * k)} />
        </filter>
        <filter id={`${fid}glow`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={Math.max(4, 80 * k)} />
        </filter>
      </defs>
      <rect width={v.W} height={v.H} fill={C.deep} />
      <PaintedSoil v={v} />
      {grains}
      {rods}
      {crowd}
      {mound > 0 && (
        <g>
          <ellipse
            cx={ccx}
            cy={ccy}
            rx={(130 + 40 * mound) * k}
            ry={(110 + 30 * mound) * k}
            fill={C.amoeba}
            opacity={0.9 * mound * (1 - slug)}
          />
          <ellipse
            cx={ccx - 30 * k}
            cy={ccy - 30 * k}
            rx={80 * mound * k}
            ry={50 * mound * k}
            fill={C.amoebaLight}
            opacity={0.5 * mound * (1 - slug)}
          />
          {slug > 0 && (
            <SlugTop
              v={v}
              x={slugCx}
              y={CENTRE.y}
              len={Math.max(200, slugLen + 200)}
              t={t}
              u={slug}
            />
          )}
          {slug <= 0 && (
            <ellipse
              cx={ccx}
              cy={ccy}
              rx={110 * mound * k}
              ry={95 * mound * k}
              fill={C.amoeba}
              opacity={0.9}
            />
          )}
        </g>
      )}
      {[0, 1, 2, 3, 4].map(ring)}
      {p > 0 && (
        <g>
          {/* the call at the middle of the crowd: a warm glow and its rings going out */}
          <circle
            cx={ccx}
            cy={ccy}
            r={260 * k}
            fill={C.pulse}
            opacity={0.18 * p}
            filter={`url(#${fid}glow)`}
          />
          {[0, 1, 2].map((n) => {
            const rr = ((t * 260 + n * 330) % 1000) * k;
            return (
              <circle
                key={`c${n}`}
                cx={ccx}
                cy={ccy}
                r={rr}
                fill="none"
                stroke={C.pulse}
                strokeWidth={Math.max(2 * pu, 5 * k)}
                opacity={0.4 * p * (1 - rr / (1000 * k))}
              />
            );
          })}
        </g>
      )}
      <SoilLight v={v} />
      <Amoeba
        cx={cpx}
        cy={cpy}
        R={10.5 * k}
        i={7}
        t={t}
        dir={copyDir}
        stretch={1 + 0.4 * fq}
        who="copycat"
        mood="calm"
        glow={pulseT > 0 ? Math.max(0, 1 - pulseT / 1.2) : 0}
      />
      <Label
        x={cpx}
        y={cpy - 12 * k}
        tx={cpx - 120 * pu}
        ty={cpy - 26 * k - 70 * pu}
        text="AMOEBA"
        show={amoebaLabel}
        pu={pu}
      />
      <Label
        x={bx}
        y={by}
        tx={bx + 60 * pu}
        ty={by + 120 * pu}
        text="BACTERIA"
        show={bactLabel * (1 - hungry)}
        pu={pu}
      />
      <Label x={sxl} y={syl} tx={sxl} ty={syl + 200 * pu} text="SLUG" show={slugLabel} pu={pu} />
      {s.has('pulse') && (
        <Label
          x={cpx + 30 * pu}
          y={cpy - 40 * pu}
          tx={cpx + 150 * pu}
          ty={cpy - 360 * pu}
          text="CHEMICAL PULSE"
          show={s.thing('pulse', 0.4)}
          pu={pu}
        />
      )}
    </g>
  );
}

/** The slug from above: a long soft body of cells, its slime trail behind it. */
function SlugTop({
  v,
  x,
  y,
  len,
  t,
  u,
}: {
  v: View;
  x: number;
  y: number;
  len: number;
  t: number;
  u: number;
}) {
  const k = v.k;
  const [px, py] = v.P(x, y);
  const L = len * k;
  const Wd = 70 * k * (0.8 + 0.2 * u);
  const wob = Math.sin(t * 1.4) * 0.04;
  const d = `M ${px - L / 2} ${py} Q ${px - L / 2} ${py - Wd} ${px - L * 0.1} ${py - Wd * (1 + wob)} L ${px + L * 0.35} ${py - Wd * 0.8} Q ${px + L / 2 + Wd * 0.6} ${py - Wd * 0.3} ${px + L / 2 + Wd * 0.4} ${py} Q ${px + L / 2 + Wd * 0.6} ${py + Wd * 0.3} ${px + L * 0.35} ${py + Wd * 0.8} L ${px - L * 0.1} ${py + Wd * (1 - wob)} Q ${px - L / 2} ${py + Wd} ${px - L / 2} ${py} Z`;
  return (
    <g opacity={u}>
      <path
        d={`M ${px - L * 1.4} ${py} L ${px - L / 2} ${py}`}
        stroke={C.slime}
        strokeWidth={Wd * 1.4}
        strokeLinecap="round"
        opacity={0.18}
      />
      <path d={d} fill={C.amoebaShade} />
      <path
        d={d}
        fill={C.amoeba}
        transform={`translate(${-Wd * 0.08} ${-Wd * 0.12})`}
        opacity={0.95}
      />
      {Array.from({ length: 40 }, (_, i) => (
        <circle
          key={i}
          cx={px - L / 2 + rnd(i, 41) * L}
          cy={py + (rnd(i, 42) - 0.5) * Wd * 1.3}
          r={Math.max(0.6, 5 * k)}
          fill={C.amoebaLight}
          opacity={0.45}
        />
      ))}
      <ellipse
        cx={px - L * 0.05}
        cy={py - Wd * 0.5}
        rx={L * 0.32}
        ry={Wd * 0.16}
        fill={C.amoebaLight}
        opacity={0.5}
      />
    </g>
  );
}

// ---- the side: the soil from the side, and the towers -------------------------------------------

/** How far a tower has grown, from a slug lying down (0) to the stalk and its sack at full height (1). */
function Tower({
  v,
  s,
  x,
  grow,
  gold,
  seeds,
  family,
  tint,
}: {
  v: View;
  s: S;
  x: number;
  grow: number;
  gold: number;
  seeds: number;
  /** 0: one family; 1: two families, the cheats red. */
  family: number;
  /** A family's own colour in its sack (the wild towers). */
  tint?: string;
}) {
  const id = uid();
  const k = v.k;
  const g = clamp(grow);
  const lie = clamp(g / 0.25);
  const rise = smooth(clamp((g - 0.25) / 0.75));
  const h = STALK_H * rise;
  const [bx, by] = v.P(x, 0);
  const sw0 = 62 * k;
  const sw1 = 38 * k;
  const top = by - h * k;
  const stalkTones = tonesMix(LILAC, GOLD, gold);
  const sorusR = (150 + 70 * rise) * k;
  // The slug lying down, drawing itself up into a mound, then the stalk.
  const slugL = (600 * (1 - lie) + 200 * lie) * k;
  const slugH = (60 * (1 - lie) + 150 * lie) * k * (1 - rise);
  // The cells of the stalk, stacked in the tube: each a dead cell, its walls thick and its
  // inside one big pale bubble, seen when the camera is close.
  const bricks: ReactNode[] = [];
  if (k > 1.2 && h > 0) {
    const bh = 17 * k;
    const rows = Math.ceil((h * k) / bh);
    for (let r = 0; r < rows; r++) {
      const yy = by - (r + 0.5) * bh;
      if (yy < -bh || yy > v.H + bh) continue;
      const u = clamp((by - yy) / Math.max(1, h * k));
      const wHere = sw0 + (sw1 - sw0) * u;
      const n = 3;
      const w = wHere / (n - 0.5);
      for (let c = -1; c < n; c++) {
        const xx = bx - wHere / 2 + w * (c + 0.5) + ((r % 2) * w) / 2;
        const redBrick = family > 0 && rnd(r * 3 + c + 9, 61) < 0.12 * family;
        const tn = redBrick ? tonesMix(RED, GOLD, gold * 0.6) : stalkTones;
        const jw = w * (0.94 + 0.08 * rnd(r, c + 62));
        bricks.push(
          <g key={`${r}-${c}`}>
            <rect
              x={xx - jw / 2}
              y={yy - bh / 2}
              width={jw}
              height={bh}
              rx={bh * 0.32}
              fill={tn.shade}
            />
            <rect
              x={xx - jw / 2 + bh * 0.08}
              y={yy - bh / 2 + bh * 0.07}
              width={jw - bh * 0.16}
              height={bh * 0.84}
              rx={bh * 0.28}
              fill={tn.body}
            />
            <rect
              x={xx - jw / 2 + bh * 0.16}
              y={yy - bh / 2 + bh * 0.16}
              width={jw - bh * 0.34}
              height={bh * 0.6}
              rx={bh * 0.24}
              fill={tn.light}
              opacity={0.45}
            />
          </g>,
        );
      }
    }
  }
  // The seeds: the sack full of them, and on "seeds" blowing away up and to the right.
  const spores: ReactNode[] = [];
  const cheatShare = family > 0 ? 0.62 : 0;
  if (rise > 0.85) {
    const [sx, sy] = [bx, top - sorusR * 0.55];
    for (let i = 0; i < 70; i++) {
      const a = rnd(i, 71) * Math.PI * 2;
      const rr = Math.sqrt(rnd(i, 72)) * sorusR * 0.8;
      const fly = seeds > 0 ? Math.max(0, s.since('seeds') - rnd(i, 73) * 1.2) : 0;
      const ox = Math.cos(a) * rr + fly * (90 + 60 * rnd(i, 74)) * k * 1.4;
      const oy =
        Math.sin(a) * rr - fly * (50 + 40 * rnd(i, 75)) * k * 1.4 + Math.sin(fly * 2 + i) * 8 * k;
      const red = rnd(i, 76) < cheatShare;
      const sr = Math.max(0.8, 9 * k);
      spores.push(
        <ellipse
          key={i}
          cx={sx + ox}
          cy={sy + oy}
          rx={sr * 1.3}
          ry={sr}
          fill={red ? mix(C.cheatLight, C.spore, 0.3) : C.spore}
          opacity={(fly > 0 ? 1 - clamp(fly / 4) : 1) * 0.95}
          transform={`rotate(${rnd(i, 77) * 180} ${sx + ox} ${sy + oy})`}
        />,
      );
    }
  }
  // In the wide views a tower sways a little in the damp air, never quite still.
  const sway = k < 1.5 ? 1.4 * Math.sin(s.t * 0.9 + x * 0.003) : 0;
  const stalkPath = `M ${bx - sw0 / 2} ${by} L ${bx - sw1 / 2} ${top} L ${bx + sw1 / 2} ${top} L ${bx + sw0 / 2} ${by} Z`;
  return (
    <g transform={sway ? `rotate(${sway} ${bx} ${by})` : undefined}>
      <defs>
        <filter id={`${id}g`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={Math.max(2, sorusR * 0.25)} />
        </filter>
      </defs>
      {/* the slug, then the mound */}
      {rise < 1 && (
        <g opacity={1 - clamp((rise - 0.6) / 0.4)}>
          <ellipse
            cx={bx + (1 - lie) * 120 * k}
            cy={by - slugH * 0.45}
            rx={slugL / 2}
            ry={slugH * 0.55 + 2}
            fill={C.amoebaShade}
          />
          <ellipse
            cx={bx + (1 - lie) * 120 * k - slugL * 0.06}
            cy={by - slugH * 0.55}
            rx={slugL * 0.44}
            ry={slugH * 0.42 + 1}
            fill={C.amoeba}
          />
        </g>
      )}
      {h > 0 && (
        <g>
          {/* the foot of the stalk, a small disc of cells on the soil */}
          <ellipse cx={bx} cy={by - 4 * k} rx={60 * k} ry={12 * k} fill={stalkTones.shade} />
          <ellipse cx={bx - 6 * k} cy={by - 8 * k} rx={50 * k} ry={8 * k} fill={stalkTones.body} />
          <path d={stalkPath} fill={stalkTones.shade} />
          <path
            d={stalkPath}
            fill={stalkTones.body}
            transform={`translate(${-sw1 * 0.18} 0) scale(1)`}
            opacity={0.9}
          />
          <defs>
            <clipPath id={`${id}s`}>
              <path d={stalkPath} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}s)`}>{bricks}</g>
          <path
            d={`M ${bx - sw0 * 0.3} ${by} L ${bx - sw1 * 0.3} ${top}`}
            stroke={stalkTones.light}
            strokeWidth={Math.max(1, sw1 * 0.12)}
            opacity={0.55}
          />
          {/* the sack at the top: a glow, then the sack of seeds */}
          <circle
            cx={bx}
            cy={top - sorusR * 0.55}
            r={sorusR * 1.3}
            fill={mix(C.pulse, C.sorus, 0.5)}
            opacity={0.25 * rise}
            filter={`url(#${id}g)`}
          />
          <circle
            cx={bx}
            cy={top - sorusR * 0.55}
            r={sorusR * (seeds > 0 ? 1 - 0.25 * clamp(s.since('seeds') / 2) : 1)}
            fill={
              tonesMix(
                LILAC,
                tint
                  ? {
                      body: mix(C.sorus, tint, 0.55),
                      shade: mix(C.sorusShade, tint, 0.6),
                      light: C.spore,
                      core: C.sorusShade,
                    }
                  : { body: C.sorus, shade: C.sorusShade, light: C.spore, core: C.sorusShade },
                gold,
              ).shade
            }
          />
          <circle
            cx={bx - sorusR * 0.12}
            cy={top - sorusR * 0.68}
            r={sorusR * 0.86 * (seeds > 0 ? 1 - 0.25 * clamp(s.since('seeds') / 2) : 1)}
            fill={
              tonesMix(
                LILAC,
                tint
                  ? {
                      body: mix(C.sorus, tint, 0.55),
                      shade: mix(C.sorusShade, tint, 0.6),
                      light: C.spore,
                      core: C.sorusShade,
                    }
                  : { body: C.sorus, shade: C.sorusShade, light: C.spore, core: C.sorusShade },
                gold,
              ).body
            }
          />
          {family > 0 && (
            <path
              d={`M ${bx - sorusR * 0.8} ${top - sorusR * 0.2} A ${sorusR} ${sorusR} 0 0 0 ${bx + sorusR * 0.9} ${top - sorusR * 0.35} Z`}
              fill={C.cheat}
              opacity={0.45 * family}
            />
          )}
          <ellipse
            cx={bx - sorusR * 0.4}
            cy={top - sorusR * 1.05}
            rx={sorusR * 0.3}
            ry={sorusR * 0.15}
            fill={C.spore}
            opacity={0.6}
          />
        </g>
      )}
      {spores}
    </g>
  );
}

const STONES = Array.from({ length: 60 }, (_, i) => ({
  x: -3000 + rnd(i, 81) * 9000,
  y: 60 + rnd(i, 82) * 900,
  r: 40 + rnd(i, 83) * 160,
}));

function Side({ v, s }: { v: View; s: S }) {
  const pu = Math.min(v.W, v.H) / 1080;
  const k = v.k;
  const t = s.t;
  const [, gy] = v.P(0, 0);
  const grow = Math.max(s.thing('rise', 1.6), s.thing('tower', 1.5));
  // In the opening one cell in five turns gold as the tower rises; later on "dies".
  const gold = Math.max(
    s.has('rise') ? clamp((s.since('rise') - 0.9) / 0.8) : 0,
    s.thing('dies', 1.4),
  );
  const seeds = s.thing('seeds', 0.4);
  const mixed = s.thing('mixed', 1.0);
  const share = s.thing('share', 1.4);
  // The Saint at the foot of the stalk; the Cheat climbing past her.
  const saint = s.thing('saint', 0.5);
  const cheatT = s.has('cheat') ? s.since('cheat') : s.has('ride') ? s.since('ride') : -1;
  const ride = s.has('ride');
  const stones = STONES.map((st, i) => {
    const [px, py] = v.P(st.x, st.y);
    const R = st.r * k;
    if (px < -R || px > v.W + R || py < -R || py > v.H + R) return null;
    const d = amoebaOutline(px, py, R, i + 90, 0, rnd(i, 84) * 6, 1.3);
    return (
      <g key={i}>
        <path d={d} fill={C.grainShade} />
        <path d={d} fill={C.grain} transform={`translate(${-R * 0.06} ${-R * 0.08})`} />
      </g>
    );
  });
  // Floating specks in the damp air, slow.
  const specks = Array.from({ length: 30 }, (_, i) => {
    const x = ((rnd(i, 91) * v.W + t * 8 * (0.5 + rnd(i, 92))) % (v.W + 40)) - 20;
    const y = ((rnd(i, 93) * gy * 0.95 - t * 5) % Math.max(1, gy)) + 0;
    return (
      <circle
        key={i}
        cx={x}
        cy={y}
        r={(1.5 + rnd(i, 94) * 2.5) * pu}
        fill={C.waterLight}
        opacity={0.25}
      />
    );
  });
  // Where the Saint sits: the first brick of the stalk, at its foot.
  const saintAt = (x: number) => v.P(x - 6, -12);
  const [stx, sty] = saintAt(TOWER_X);
  const [mtx, mty] = saintAt(MIXED_X);
  const cheatClimb = (x: number) => {
    const u = clamp(cheatT / 3.2);
    const yy = 20 - 200 * smooth(u);
    return v.P(x + 24, yy);
  };
  const [ccx, ccy] = cheatClimb(ride ? MIXED_X : TOWER_X);
  const showTower = (x: number) => x >= v.cam.x - v.cam.w * 1.2 && x <= v.cam.x + v.cam.w * 1.2;
  const [px1] = v.P(TOWER_X, 0);
  const [px2] = v.P(MIXED_X, 0);
  return (
    <g>
      <rect width={v.W} height={v.H} fill={C.deep} />
      <PaintedSoil v={v} depth={0.6} />
      {specks}
      {/* the soil under the surface */}
      <rect x={0} y={gy} width={v.W} height={Math.max(0, v.H - gy)} fill={C.mid} />
      {stones}
      <rect x={0} y={gy - 3 * pu} width={v.W} height={6 * pu + 2 * k} fill={C.low} />
      {showTower(TOWER_X) && (
        <Tower
          v={v}
          s={s}
          x={TOWER_X}
          grow={s.has('rise') || s.has('tower') ? grow : 1}
          gold={gold}
          seeds={seeds}
          family={0}
        />
      )}
      {showTower(MIXED_X) && (
        <Tower v={v} s={s} x={MIXED_X} grow={1} gold={1} seeds={0} family={mixed} />
      )}
      {/* the wild: towers of one family each, every one its own colour; one of ten mixed */}
      {WILD.map((w, i) =>
        showTower(w.x) ? (
          <Tower
            key={`w${i}`}
            v={v}
            s={s}
            x={w.x}
            grow={1}
            gold={1}
            seeds={0}
            family={w.mixed ? 1 : 0}
            tint={w.tint}
          />
        ) : null,
      )}
      {s.has('smug') && <Smug v={v} s={s} />}
      {s.has('nine') && (
        <Banner v={v} text="9 IN 10: ONE FAMILY" show={s.thing('nine', 0.4)} y={0.16} />
      )}
      {/* the Saint, the bottom cell of each stalk */}
      {k > 2 && (
        <g>
          <Amoeba
            cx={stx}
            cy={sty}
            R={15 * k}
            i={3}
            t={t}
            tones={GOLD}
            who="saint"
            mood={saint > 0 ? 'happy' : 'calm'}
            talk={s.talk('saint')}
          />
          {showTower(MIXED_X) && (
            <Amoeba cx={mtx} cy={mty} R={15 * k} i={4} t={t} tones={GOLD} who="saint" mood="calm" />
          )}
        </g>
      )}
      {cheatT > 0 && k > 2 && (
        <Amoeba
          cx={ccx}
          cy={ccy}
          R={10.5 * k}
          i={9}
          t={t}
          tones={RED}
          who="cheat"
          mood="sly"
          dir={-Math.PI / 2}
          stretch={1.2}
          wink={ride && cheatT > 1.4 && cheatT < 2.6 ? 1 : 0}
          talk={s.talk('cheat')}
        />
      )}
      <SoilLight v={v} />
      {/* the labels */}
      <Label
        x={px1 + 18 * k}
        y={gy - STALK_H * 0.75 * k}
        tx={px1 + 300 * pu}
        ty={gy - STALK_H * 0.75 * k - 80 * pu}
        text="1 IN 5 CELLS"
        show={Math.max(s.thing('one-in-five', 0.4), s.thing('percent', 0.4))}
        pu={pu}
      />
      <Label
        x={px1 + 70 * pu}
        y={gy - STALK_H * k - SORUS_R * k}
        tx={px1 + 260 * pu}
        ty={gy - STALK_H * k - SORUS_R * k + 200 * pu}
        text="SPORES"
        show={seeds}
        pu={pu}
      />
      <Label
        x={px2}
        y={gy - STALK_H * 0.35 * k}
        tx={px2 - 250 * pu}
        ty={gy - STALK_H * 0.35 * k + 120 * pu}
        text="TWO FAMILIES"
        show={mixed}
        pu={pu}
      />
      {share > 0 && <ShareBar x={px2 + 120 * pu} y={gy - STALK_H * k * 0.55} pu={pu} u={share} />}
    </g>
  );
}

/** Beside the sack of two families: the cheats' seeds filling past their fair share. */
function ShareBar({ x, y, pu, u }: { x: number; y: number; pu: number; u: number }) {
  const w = 300 * pu;
  const h = 34 * pu;
  const fair = 0.5;
  const got = 0.5 + 0.28 * smooth(clamp((u - 0.3) / 0.7));
  return (
    <g opacity={smooth(clamp(u / 0.3))}>
      <rect
        x={x - 14 * pu}
        y={y - 70 * pu}
        width={w + 28 * pu}
        height={150 * pu}
        rx={18 * pu}
        fill={C.label}
        opacity={0.85}
      />
      <text
        x={x}
        y={y - 30 * pu}
        fontFamily={font}
        fontWeight={800}
        fontSize={26 * pu}
        letterSpacing={2 * pu}
        fill={C.labelText}
      >
        CHEATS' SEEDS
      </text>
      <rect x={x} y={y - 6 * pu} width={w} height={h} rx={h / 2} fill={C.low} />
      <rect x={x} y={y - 6 * pu} width={w * got} height={h} rx={h / 2} fill={C.cheat} />
      <line
        x1={x + w * fair}
        y1={y - 16 * pu}
        x2={x + w * fair}
        y2={y + h + 4 * pu}
        stroke={C.labelText}
        strokeWidth={4 * pu}
      />
      <text
        x={x + w * fair}
        y={y + h + 34 * pu}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={700}
        fontSize={22 * pu}
        fill={C.labelText}
      >
        FAIR SHARE
      </text>
    </g>
  );
}

const FAMILIES = [C.famA, C.famB, C.famC, C.famD, C.famE];
const WILD = Array.from({ length: 10 }, (_, i) => ({
  x: WILD_X + i * 980 + (rnd(i, 111) - 0.5) * 300,
  tint: FAMILIES[i % FAMILIES.length] as string,
  mixed: i === 4,
}));

/** The Cheat sitting on top of the sack of two families, pleased with himself. */
function Smug({ v, s }: { v: View; s: S }) {
  const k = v.k;
  const bob = Math.sin(s.t * 2.2) * 3 * k;
  const [cx, cy] = v.P(MIXED_X + 14, -STALK_H - SORUS_R * 1.55 - 45);
  const u = s.thing('smug', 0.5);
  return (
    <Amoeba
      cx={cx}
      cy={cy + bob + (1 - u) * 40 * k}
      R={52 * k}
      i={9}
      t={s.t}
      tones={RED}
      who="cheat"
      mood="sly"
      opacity={u}
    />
  );
}

/** A label for the whole picture, centred near the top of the middle (screen pixels). */
export function Banner({
  v,
  text,
  show,
  y = 0.2,
}: {
  v: View;
  text: string;
  show: number;
  y?: number;
}) {
  const pu = Math.min(v.W, v.H) / 1080;
  if (show <= 0) return null;
  const size = 34 * pu;
  const w = text.length * size * 0.62 + 44 * pu;
  const h = size * 1.7;
  const o = smooth(show);
  return (
    <g opacity={o} transform={`translate(${v.W / 2} ${v.H * y}) scale(${0.85 + 0.15 * o})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={C.label} opacity={0.88} />
      <text
        x={0}
        y={size * 0.36}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={size}
        letterSpacing={2 * pu}
        fill={C.labelText}
      >
        {text}
      </text>
    </g>
  );
}

// ---- the lab of 2011: dishes of mixed families, kept for generations ---------------------------

const DISHES = [-112, 0, 112];

function Lab({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = Math.min(v.W, v.H) / 1080;
  const k = v.k;
  const [, gy] = v.P(0, 0);
  const spread = s.has('spread') ? clamp(s.since('spread') / 1.2) : 0;
  const fell = s.has('fell') ? s.since('fell') : -1;
  const dishes = DISHES.map((dx, di) => {
    const [cx, cy] = v.P(dx, 0);
    const rx = 48 * k;
    const ry = 11 * k;
    const hgt = 14 * k;
    const red = clamp(spread * 1.6 - di * 0.25);
    const towers = Array.from({ length: 5 }, (_, i) => {
      const tx = cx + (i - 2) * 16 * k + (rnd(i + di * 5, 121) - 0.5) * 6 * k;
      const ty = cy - hgt * 0.65 + (i % 2) * 3 * k;
      const H = (22 + rnd(i + di * 5, 122) * 10) * k;
      const lean =
        fell > 0 ? clamp((fell - di * 0.25 - rnd(i, 123) * 0.4) / 0.6) * (i % 2 ? 1 : -1) * 75 : 0;
      const isRed = rnd(i + di * 5, 124) < red * 0.85;
      const head = isRed ? C.cheat : C.famA;
      return (
        <g key={i} transform={`rotate(${lean} ${tx} ${ty})`}>
          <line
            x1={tx}
            y1={ty}
            x2={tx}
            y2={ty - H}
            stroke={C.stalk}
            strokeWidth={2.2 * k}
            strokeLinecap="round"
          />
          <circle cx={tx} cy={ty - H - 3 * k} r={4.6 * k} fill={mix(head, C.sorus, 0.25)} />
          <circle
            cx={tx - 1.4 * k}
            cy={ty - H - 4.4 * k}
            r={1.6 * k}
            fill={C.spore}
            opacity={0.7}
          />
        </g>
      );
    });
    return (
      <g key={di}>
        {/* the dish: glass, a layer of jelly to feed on, the towers standing in it */}
        <ellipse
          cx={cx}
          cy={cy + 2 * k}
          rx={rx * 1.05}
          ry={ry * 1.1}
          fill={C.labWallLow}
          opacity={0.5}
        />
        <path
          d={`M ${cx - rx} ${cy - hgt} L ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} L ${cx + rx} ${cy - hgt}`}
          fill={C.glass}
          opacity={0.35}
        />
        <path
          d={`M ${cx - rx * 0.97} ${cy - hgt * 0.5} L ${cx - rx * 0.97} ${cy} A ${rx * 0.97} ${ry} 0 0 0 ${cx + rx * 0.97} ${cy} L ${cx + rx * 0.97} ${cy - hgt * 0.5} Z`}
          fill={mix(C.agar, C.cheat, 0.25 * red)}
        />
        <ellipse
          cx={cx}
          cy={cy - hgt * 0.5}
          rx={rx * 0.97}
          ry={ry * 0.95}
          fill={mix(C.agarShade, C.cheat, 0.25 * red)}
        />
        {towers}
        <ellipse
          cx={cx}
          cy={cy - hgt}
          rx={rx}
          ry={ry}
          fill="none"
          stroke={C.glassLine}
          strokeWidth={2.5 * pu}
          opacity={0.8}
        />
        <path
          d={`M ${cx - rx} ${cy - hgt} L ${cx - rx} ${cy}`}
          stroke={C.glassLine}
          strokeWidth={2.5 * pu}
          opacity={0.6}
        />
        <path
          d={`M ${cx + rx} ${cy - hgt} L ${cx + rx} ${cy}`}
          stroke={C.glassLine}
          strokeWidth={2.5 * pu}
          opacity={0.6}
        />
        <path
          d={`M ${cx - rx * 0.6} ${cy - hgt * 0.8} Q ${cx - rx * 0.75} ${cy - hgt * 0.2} ${cx - rx * 0.62} ${cy + ry * 0.4}`}
          stroke={C.glassLine}
          strokeWidth={4 * pu}
          fill="none"
          opacity={0.45}
        />
      </g>
    );
  });
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.labWall} />
          <stop offset="1" stopColor={C.labWallLow} />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.benchShade} />
          <stop offset="1" stopColor={C.labWallLow} />
        </linearGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}w)`} />
      {/* the bench, lit from the front, darker toward the bottom */}
      <rect x={0} y={gy} width={v.W} height={Math.max(0, v.H - gy)} fill={`url(#${id}b)`} />
      <rect x={0} y={gy} width={v.W} height={10 * pu} fill={C.bench} />
      {dishes}
      <SoilLight v={v} />
      <Banner v={v} text="LAB, 2011" show={s.thing('dishes', 0.4)} y={0.16} />
      <Banner v={v} text="FAMILIES MIXED" show={s.thing('spread', 0.4)} y={0.23} />
    </g>
  );
}

// ---- your body: thirty trillion cells, against the stars ---------------------------------------

/** A standing person, in centimetres, feet at 0, drawn in the mask's white (shows) colour. */
function bodyShapes(v: View): ReactNode {
  const k = v.k;
  const show = MASK_SHOW;
  const limb = (x1: number, y1: number, x2: number, y2: number, w: number, key: string) => {
    const [a, b] = v.P(x1, y1);
    const [c, d] = v.P(x2, y2);
    return (
      <line
        key={key}
        x1={a}
        y1={b}
        x2={c}
        y2={d}
        stroke={show}
        strokeWidth={w * k}
        strokeLinecap="round"
      />
    );
  };
  const [hx, hy] = v.P(0, -160);
  const [tx, ty] = v.P(-19, -146);
  return (
    <g>
      <circle cx={hx} cy={hy} r={11.5 * k} fill={show} />
      {limb(0, -150, 0, -140, 9, 'neck')}
      <rect x={tx} y={ty} width={38 * k} height={64 * k} rx={14 * k} fill={show} />
      {limb(-12, -86, -10, -4, 13, 'leg-l')}
      {limb(12, -86, 10, -4, 13, 'leg-r')}
      {limb(-22, -140, -30, -78, 9, 'arm-l')}
      {limb(22, -140, 30, -78, 9, 'arm-r')}
    </g>
  );
}

function Body({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = Math.min(v.W, v.H) / 1080;
  const k = v.k;
  const t = s.t;
  const appear = s.thing('body', 0.8);
  const goldU = s.thing('gold-body', 1.6);
  const germ = s.thing('germ', 0.6);
  // The cells: small round cells filling the body's shape, each its own shade.
  const cells: ReactNode[] = [];
  const step = 4.2;
  for (let y = -172; y < 0; y += step) {
    for (let x = -36; x <= 36; x += step) {
      const i = Math.round((x + 40) * 100 + (y + 180));
      const row = Math.round(y / step);
      const [px, py] = v.P(x + ((row % 2) * step) / 2, y);
      const r = step * 0.42 * k * (0.85 + 0.3 * rnd(i, 131));
      const g = clamp(goldU * 1.3 - rnd(i, 132) * 0.3);
      cells.push(
        <circle
          key={i}
          cx={px}
          cy={py}
          r={r}
          fill={mix(
            mix(C.amoeba, C.amoebaLight, rnd(i, 133) * 0.5),
            mix(C.stalk, C.stalkLight, rnd(i, 133) * 0.5),
            g,
          )}
          opacity={0.85 + 0.15 * Math.sin(t * 2 + i)}
        />,
      );
    }
  }
  const starsU = s.thing('stars', 1.2);
  const stars = Array.from({ length: 140 }, (_, i) => (
    <circle
      key={i}
      cx={rnd(i, 141) * v.W}
      cy={rnd(i, 142) * v.H}
      r={(0.8 + rnd(i, 143) * 2.2) * pu}
      fill={C.star}
      opacity={
        (0.3 + 0.7 * rnd(i, 144)) * (0.6 + 0.4 * Math.sin(t * (1 + rnd(i, 145)) + i)) * starsU
      }
    />
  ));
  const [gx, gy] = v.P(0, -92);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}sp`} cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor={C.spaceLow} />
          <stop offset="1" stopColor={C.space} />
        </radialGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          {bodyShapes(v)}
        </mask>
        <filter id={`${id}gl`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={14 * pu} />
        </filter>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}sp)`} />
      <ellipse
        cx={v.W * 0.7}
        cy={v.H * 0.2}
        rx={v.W * 0.5}
        ry={v.H * 0.12}
        fill={C.nebula}
        opacity={0.35 * starsU}
        filter={`url(#${id}gl)`}
        transform={`rotate(-25 ${v.W * 0.7} ${v.H * 0.2})`}
      />
      {stars}
      <g opacity={appear}>
        <g filter={`url(#${id}gl)`} opacity={0.6}>
          <g mask={`url(#${id}m)`}>
            <rect width={v.W} height={v.H} fill={mix(C.amoeba, C.stalk, goldU)} />
          </g>
        </g>
        <g mask={`url(#${id}m)`}>
          <rect width={v.W} height={v.H} fill={mix(C.amoebaShade, C.stalkShade, goldU)} />
          {cells}
        </g>
      </g>
      {germ > 0 && (
        <g>
          <circle
            cx={gx}
            cy={gy}
            r={9 * k}
            fill={C.amoebaLight}
            opacity={0.7 * germ}
            filter={`url(#${id}gl)`}
          />
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <circle
                key={i}
                cx={gx + Math.cos(a) * 3.2 * k}
                cy={gy + Math.sin(a) * 2.4 * k}
                r={1.8 * k}
                fill={C.amoebaLight}
                opacity={germ}
              />
            );
          })}
        </g>
      )}
      <Banner v={v} text="30 TRILLION CELLS" show={s.thing('count', 0.4)} y={0.14} />
      <Banner v={v} text="MORE THAN OUR GALAXY'S STARS" show={starsU} y={0.2} />
      {germ > 0 && (
        <Label
          x={gx}
          y={gy}
          tx={gx + 250 * pu}
          ty={gy + 150 * pu}
          text="EGG OR SPERM CELLS"
          show={germ}
          pu={pu}
        />
      )}
    </g>
  );
}

// ---- your skin, close: its cells gold, the Saint among them ------------------------------------

function Skin({ v, s }: { v: View; s: S }) {
  const k = v.k;
  const t = s.t;
  const pu = Math.min(v.W, v.H) / 1080;
  const cells: ReactNode[] = [];
  const size = 30;
  for (let row = -12; row <= 12; row++) {
    for (let col = -8; col <= 8; col++) {
      if (row === 1 && col === 0) continue;
      const x = col * size + (row % 2 ? size / 2 : 0) + (rnd(row * 31 + col, 151) - 0.5) * 6;
      const y = row * size * 0.86 + (rnd(row * 31 + col, 152) - 0.5) * 6;
      const [px, py] = v.P(x, y);
      if (px < -60 || px > v.W + 60 || py < -60 || py > v.H + 60) continue;
      const R = size * 0.52 * k;
      const pts: Pt[] = Array.from({ length: 6 }, (_, j) => {
        const a = (j / 6) * Math.PI * 2 + Math.PI / 6;
        const w = 1 + 0.06 * Math.sin(j * 2.3 + row + col);
        return [px + Math.cos(a) * R * w, py + Math.sin(a) * R * w];
      });
      const d = smoothPath(pts);
      cells.push(
        <g key={`${row}-${col}`}>
          <path d={d} fill={C.stalkShade} />
          <path
            d={d}
            fill={C.stalk}
            transform={`translate(${-R * 0.06} ${-R * 0.08})`}
            opacity={0.95}
          />
          <circle
            cx={px + R * 0.12}
            cy={py + R * 0.08}
            r={R * 0.24}
            fill={C.stalkWall}
            opacity={0.6}
          />
          <ellipse
            cx={px - R * 0.32}
            cy={py - R * 0.34}
            rx={R * 0.22}
            ry={R * 0.12}
            fill={C.stalkLight}
            opacity={0.6}
          />
        </g>,
      );
    }
  }
  const [sx, sy] = v.P(size / 2, size * 0.86);
  const wave = s.thing('wave', 0.6);
  return (
    <g>
      <rect width={v.W} height={v.H} fill={C.stalkWall} />
      {cells}
      <Amoeba
        cx={sx}
        cy={sy - Math.abs(Math.sin(t * 5)) * 8 * pu * wave}
        R={size * 1.05 * k}
        i={3}
        t={t}
        tones={GOLD}
        who="saint"
        mood={wave > 0 ? 'happy' : 'calm'}
      />
      <SoilLight v={v} />
    </g>
  );
}

/** Beside the fingertip on the leaf: one tiny tower, the size of a grain of sand. */
function TinyTower({ v, s }: { v: View; s: S }) {
  const k = v.k;
  const u = s.thing('tiny', 0.8);
  if (u <= 0) return null;
  const [bx, by] = v.P(-9, 7.5);
  const H = 6 * k * u;
  return (
    <g>
      <circle cx={bx} cy={by - H} r={3.2 * k} fill={C.pulse} opacity={0.3 * u} />
      <circle cx={bx} cy={by - H} r={1.8 * k} fill={C.pulseLight} opacity={0.35 * u} />
      <line
        x1={bx}
        y1={by}
        x2={bx}
        y2={by - H}
        stroke={C.stalk}
        strokeWidth={0.28 * k}
        strokeLinecap="round"
      />
      <circle cx={bx} cy={by - H - 0.35 * k} r={0.8 * k * u} fill={C.sorus} />
    </g>
  );
}

// ---- the leaf: a fingertip on a wet leaf --------------------------------------------------------

/** The Saint's grey hair, from her own card. */
const saintHair = identityHair(saintCard.identity as Parameters<typeof identityHair>[0]);

const youSkin = skinColors(
  (youCard as { identity?: { skinTone?: number } }).identity?.skinTone ?? 3,
);

function Leaf({ v, s }: { v: View; s: S }) {
  const id = uid();
  const pu = Math.min(v.W, v.H) / 1080;
  const k = v.k;
  const t = s.t;
  const [lx, ly] = v.P(0, 6);
  // The leaf: a long blade across the frame, its veins, dew on it.
  const L = 120 * k;
  const Wd = 34 * k;
  const blade = `M ${lx - L * 0.6} ${ly + Wd * 0.3} Q ${lx - L * 0.1} ${ly - Wd * 1.2} ${lx + L * 0.55} ${ly - Wd * 0.2} Q ${lx} ${ly + Wd * 1.4} ${lx - L * 0.6} ${ly + Wd * 0.3} Z`;
  const [fx, fy] = v.P(1.5, 1.5);
  const fingerW = 15 * k;
  const press = 1 + 0.02 * Math.sin(t * 1.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.forest} />
          <stop offset="1" stopColor={C.forestLow} />
        </linearGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={18 * pu} />
        </filter>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}bg)`} />
      {/* the forest floor far behind, out of focus: fallen leaves and light */}
      <g filter={`url(#${id}b)`}>
        {Array.from({ length: 16 }, (_, i) => (
          <ellipse
            key={i}
            cx={rnd(i, 101) * v.W}
            cy={v.H * (0.25 + rnd(i, 102) * 0.75)}
            rx={(80 + rnd(i, 103) * 160) * pu}
            ry={(30 + rnd(i, 104) * 60) * pu}
            fill={i % 3 ? C.litter : C.leafShade}
            opacity={0.6}
          />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <circle
            key={`l${i}`}
            cx={rnd(i, 105) * v.W}
            cy={rnd(i, 106) * v.H * 0.5}
            r={(20 + rnd(i, 107) * 50) * pu}
            fill={C.light}
            opacity={0.12}
          />
        ))}
      </g>
      <path d={blade} fill={C.leafShade} />
      <path d={blade} fill={C.leaf} transform={`translate(${-6 * pu} ${-8 * pu})`} />
      <path
        d={`M ${lx - L * 0.6} ${ly + Wd * 0.3} Q ${lx} ${ly - Wd * 0.05} ${lx + L * 0.55} ${ly - Wd * 0.2}`}
        stroke={C.vein}
        strokeWidth={4 * pu}
        fill="none"
        opacity={0.7}
      />
      {[-0.4, -0.2, 0, 0.2, 0.38].map((u) => (
        <path
          key={u}
          d={`M ${lx + L * u} ${ly - Wd * 0.05 + u * Wd * -0.1} q ${L * 0.08} ${-Wd * 0.45} ${L * 0.16} ${-Wd * 0.6}`}
          stroke={C.vein}
          strokeWidth={2.5 * pu}
          fill="none"
          opacity={0.5}
        />
      ))}
      {[
        [-30, 8, 3.2],
        [22, -2, 2.4],
        [40, 5, 1.6],
        [-8, 12, 1.4],
      ].map(([dx, dy, r], i) => {
        const [px, py] = v.P(dx as number, (dy as number) + 6);
        const R = (r as number) * k;
        return (
          <g key={i}>
            <ellipse
              cx={px}
              cy={py + R * 0.15}
              rx={R}
              ry={R * 0.8}
              fill={C.leafShade}
              opacity={0.6}
            />
            <ellipse cx={px} cy={py} rx={R} ry={R * 0.82} fill={C.dew} opacity={0.75} />
            <ellipse
              cx={px - R * 0.35}
              cy={py - R * 0.3}
              rx={R * 0.28}
              ry={R * 0.18}
              fill={C.dewLight}
              opacity={0.9}
            />
          </g>
        );
      })}
      {/* your fingertip, from the upper right, resting on the leaf: a dent of water round it */}
      <ellipse
        cx={fx}
        cy={fy + fingerW * 0.62}
        rx={fingerW * 0.9}
        ry={fingerW * 0.22}
        fill={C.leafShade}
        opacity={0.7}
      />
      <ellipse
        cx={fx}
        cy={fy + fingerW * 0.6}
        rx={fingerW * 0.75}
        ry={fingerW * 0.16}
        fill="none"
        stroke={C.dewLight}
        strokeWidth={2.5 * pu}
        opacity={0.6}
      />
      <g transform={`rotate(38 ${fx} ${fy}) translate(0 ${(press - 1) * 40})`}>
        <defs>
          <clipPath id={`${id}f`}>
            <rect
              x={fx - fingerW / 2}
              y={fy - fingerW * 5}
              width={fingerW}
              height={fingerW * 5.6}
              rx={fingerW / 2}
            />
          </clipPath>
          <filter id={`${id}fs`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={fingerW * 0.12} />
          </filter>
        </defs>
        <rect
          x={fx - fingerW / 2}
          y={fy - fingerW * 5}
          width={fingerW}
          height={fingerW * 5.6}
          rx={fingerW / 2}
          fill={youSkin.shadow}
        />
        <g clipPath={`url(#${id}f)`}>
          <rect
            x={fx - fingerW * 0.62}
            y={fy - fingerW * 5}
            width={fingerW * 0.9}
            height={fingerW * 5.6}
            rx={fingerW * 0.45}
            fill={youSkin.skin}
            filter={`url(#${id}fs)`}
          />
          <rect
            x={fx - fingerW * 0.36}
            y={fy - fingerW * 4.8}
            width={fingerW * 0.16}
            height={fingerW * 4.8}
            rx={fingerW * 0.08}
            fill={lighten(youSkin.skin, 0.25)}
            opacity={0.55}
            filter={`url(#${id}fs)`}
          />
          {/* the creases of the last joint */}
          {[0, 1].map((n) => (
            <path
              key={n}
              d={`M ${fx - fingerW * 0.45} ${fy - fingerW * (1.9 + n * 0.16)} q ${fingerW * 0.35} ${fingerW * 0.12} ${fingerW * 0.7} 0`}
              stroke={youSkin.shadow}
              strokeWidth={2.5 * pu}
              fill="none"
              opacity={0.8}
            />
          ))}
          {/* the nail, on the top of the finger near its tip */}
          <rect
            x={fx + fingerW * 0.12}
            y={fy - fingerW * 0.95}
            width={fingerW * 0.36}
            height={fingerW * 0.95}
            rx={fingerW * 0.17}
            fill={mix(youSkin.skin, C.dewLight, 0.45)}
          />
          <rect
            x={fx + fingerW * 0.16}
            y={fy - fingerW * 0.9}
            width={fingerW * 0.12}
            height={fingerW * 0.6}
            rx={fingerW * 0.06}
            fill={C.dewLight}
            opacity={0.6}
          />
        </g>
      </g>
      <TinyTower v={v} s={s} />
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
    case 'leaf':
      return <Leaf v={v} s={s} />;
    case 'floor':
      return <Floor v={v} s={s} />;
    case 'side':
      return <Side v={v} s={s} />;
    case 'lab':
      return <Lab v={v} s={s} />;
    case 'body':
      return <Body v={v} s={s} />;
    case 'skin':
      return <Skin v={v} s={s} />;
  }
}

/** A place seen through a round door in the picture, a thin lit rim while it is small. */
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

export function SoilPicture({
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
  // While it rests, the camera drifts in a little, never quite still.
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
    // The speaker talks from the start of the shot until about a second before its end (the
    // pause after the line), the mouth opening and closing a few times a second.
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
  } else if (a.place === b.place) {
    picture = (
      <PlaceAt place={b.place} cam={zoomPath(a.cam, b.cam).at(smooth(u))} W={W} Ht={Ht} s={s} />
    );
  } else {
    // Into another place through a round door: the old picture closes in on the spot (the
    // fingertip on the leaf, the middle of the crowd), and the new one opens round it.
    const into = smooth(clamp(u / 0.55));
    const open = smooth(clamp((u - 0.35) / 0.65) ** 0.8);
    const ac = { ...a.cam, w: a.cam.w * (1 - 0.6 * into) };
    const bc = { ...b.cam, w: b.cam.w * (1 + 0.4 * (1 - open)) };
    const va = viewOf(a.cam, W, Ht);
    const spot: [number, number] = a.place === 'leaf' ? va.P(1.5, 1.5) : [W / 2, Ht * 0.42];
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

// ============================================================================================
// The thumbnail (2026-11-08, Biku: "yes now design the thumbnail"): a tall cover for the Short,
// never a frame of it (knowledge/playbooks/thumbnails.md): brighter than the video, one subject
// big, a few heavy words that say what the video is, the line that matters dark on gold. Rule
// Zero's first, so it sets the channel's style: its own lettering in its own colours. Three
// layouts, each round a different part of the story.

/** A world view for the cover, the same as the video's, at the cover's own camera. */
const coverView = (x: number, y: number, w: number) => viewOf({ x, y, w }, 1080, 1920);
/** Everything shown, nothing moving: the state of a finished tower. */
const COVER_S: S = {
  t: 1.3,
  local: 0,
  fps: 30,
  thing: () => 1,
  since: () => -1e9,
  has: () => false,
  talk: () => 0,
};

/** Heavy lines across the top, each fitted to the width; a gold line is dark on a gold box. */
export function CoverWords({
  lines,
  top,
  size,
}: {
  lines: readonly { text: string; gold?: boolean }[];
  top: number;
  size: number;
}) {
  const W = 1080;
  let y = top;
  return (
    <g>
      {lines.map((line, i) => {
        const fitted = Math.min(size, (W * 0.86) / (0.47 * Math.max(1, line.text.length)));
        const textW = fitted * 0.47 * line.text.length;
        const x = (W - textW) / 2;
        const pad = fitted * 0.14;
        const y0 = y;
        y += fitted * 1.06 + (line.gold ? pad * 2 : 0);
        return (
          <g key={i} transform={line.gold ? `rotate(-2 ${W / 2} ${y0 + fitted / 2})` : undefined}>
            {line.gold && (
              <rect
                x={x - pad * 1.4}
                y={y0 - pad * 0.4}
                width={textW + pad * 2.8}
                height={fitted * 1.04 + pad * 1.4}
                rx={pad * 0.6}
                fill={C.gold}
                stroke={C.face}
                strokeWidth={pad * 0.45}
              />
            )}
            <text
              x={W / 2}
              y={y0 + fitted * 0.93 + (line.gold ? pad * 0.3 : 0)}
              textAnchor="middle"
              fontFamily={`${HEADLINE_FONT}, Impact, sans-serif`}
              fontSize={fitted}
              fill={line.gold ? C.face : C.labelText}
              stroke={line.gold ? undefined : C.face}
              strokeWidth={line.gold ? undefined : fitted * 0.1}
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {line.text}
            </text>
          </g>
        );
      })}
    </g>
  );
}

/** A backdrop brighter than the video: a colour glowing out of a point, with soft rays. */
export function CoverBackdrop({
  cx,
  cy,
  inner,
  outer,
  rays,
}: {
  cx: number;
  cy: number;
  inner: string;
  outer: string;
  rays: string;
}) {
  const id = uid();
  const W = 1080;
  const H = 1920;
  return (
    <g>
      <defs>
        <radialGradient
          id={`${id}g`}
          cx={cx / W}
          cy={cy / H}
          r="0.85"
          gradientUnits="objectBoundingBox"
        >
          <stop offset="0" stopColor={inner} />
          <stop offset="0.45" stopColor={mix(inner, outer, 0.55)} />
          <stop offset="1" stopColor={outer} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      {Array.from({ length: 14 }, (_, i) => {
        const a0 = (i / 14) * Math.PI * 2;
        const a1 = a0 + Math.PI / 28;
        const R = 2400;
        return (
          <path
            key={i}
            d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R} ${cy + Math.sin(a0) * R} L ${cx + Math.cos(a1) * R} ${cy + Math.sin(a1) * R} Z`}
            fill={rays}
            opacity={0.13}
          />
        );
      })}
    </g>
  );
}

/** A soft white ring round a figure, so it stands off the backdrop like a sticker. */
export function CoverHalo({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const id = uid();
  return (
    <g>
      <defs>
        <filter id={`${id}h`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={r * 0.08} />
        </filter>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={C.light} opacity={0.55} filter={`url(#${id}h)`} />
    </g>
  );
}

export function SoilThumb({ option }: { option: 1 | 2 | 3 }) {
  const W = 1080;
  const H = 1920;
  if (option === 1) {
    // The tower huge: the sack glowing out of the middle, its stalk gold to the bottom, the
    // starving cells looking up at it, the Cheat sneaking up the stalk.
    const v = coverView(0, -1700, 800);
    const [sx, sy] = v.P(0, -STALK_H - SORUS_R * 0.55);
    return (
      <TonedContext.Provider value>
        <g>
          <CoverBackdrop cx={sx} cy={sy} inner={C.pulseLight} outer={C.mid} rays={C.light} />
          <Tower v={v} s={COVER_S} x={0} grow={1} gold={1} seeds={0} family={0} />
          {[
            [170, 1700, 120, -0.6, 21],
            [910, 1660, 105, 0.5, 22],
            [330, 1860, 95, -0.3, 23],
            [760, 1870, 110, 0.2, 24],
          ].map(([x, y, R, d, i]) => (
            <Amoeba
              key={i}
              cx={x as number}
              cy={y as number}
              R={R as number}
              i={i as number}
              t={0.4}
              dir={d as number}
              {...(i === 22 ? { who: 'copycat' as const, mood: 'calm' as const } : {})}
            />
          ))}
          <Amoeba
            cx={610}
            cy={1330}
            R={78}
            i={9}
            t={0.2}
            tones={RED}
            who="cheat"
            mood="sly"
            dir={-1.57}
            stretch={1.15}
          />
          <CoverWords
            lines={[{ text: 'THESE CELLS' }, { text: 'DIE FOR THE REST', gold: true }]}
            top={70}
            size={190}
          />
        </g>
      </TonedContext.Provider>
    );
  }
  if (option === 2) {
    // The Saint big: the gold cell at the foot of the stalk, holding it up, at peace; the cells
    // of the stalk behind her, the rest of the crowd small below, looking up.
    const v = coverView(12, -70, 230);
    return (
      <TonedContext.Provider value>
        <g>
          <CoverBackdrop
            cx={W / 2}
            cy={H * 0.52}
            inner={C.stalkLight}
            outer={C.amoebaCore}
            rays={C.light}
          />
          <Tower v={v} s={COVER_S} x={0} grow={1} gold={1} seeds={0} family={0} />
          <CoverHalo cx={W / 2} cy={H * 0.56} r={330} />
          <Amoeba
            cx={W / 2}
            cy={H * 0.57}
            R={270}
            i={3}
            t={0.3}
            tones={GOLD}
            who="saint"
            mood="happy"
          />
          {[
            [160, 1820, 70, 25],
            [330, 1880, 60, 26],
            [760, 1870, 66, 27],
            [930, 1810, 74, 28],
          ].map(([x, y, R, i]) => (
            <Amoeba
              key={i}
              cx={x as number}
              cy={y as number}
              R={R as number}
              i={i as number}
              t={0.6}
            />
          ))}
          <CoverWords
            lines={[{ text: '1 IN 5' }, { text: 'VOLUNTEER TO DIE', gold: true }]}
            top={80}
            size={230}
          />
        </g>
      </TonedContext.Provider>
    );
  }
  // 3. The two towers, cut on a slant: a family's tower standing in warm light; a mixed tower
  // toppling in the red, the Cheat on top of it, pleased with himself.
  const vl = coverView(463, -1841, 2000);
  const vr = coverView(-407, -1841, 2000);
  const [lx, ly] = vl.P(0, 0);
  const [rx, ry] = vr.P(0, 0);
  const id = 'thumb3';
  return (
    <TonedContext.Provider value>
      <g>
        <defs>
          <clipPath id={`${id}l`}>
            <path d={`M 0 0 L ${W * 0.62} 0 L ${W * 0.38} ${H} L 0 ${H} Z`} />
          </clipPath>
          <clipPath id={`${id}r`}>
            <path d={`M ${W * 0.62} 0 L ${W} 0 L ${W} ${H} L ${W * 0.38} ${H} Z`} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}l)`}>
          <CoverBackdrop
            cx={W * 0.3}
            cy={H * 0.5}
            inner={C.pulseLight}
            outer={C.mid}
            rays={C.light}
          />
          <rect x={0} y={ly} width={W} height={H - ly} fill={C.low} />
          <Tower v={vl} s={COVER_S} x={0} grow={1} gold={1} seeds={0} family={0} tint={C.famA} />
          {[
            [lx - 150, ly - 40, 60, 31],
            [lx - 40, ly - 30, 55, 32],
            [lx + 90, ly - 45, 62, 33],
          ].map(([x, y, R, i]) => (
            <Amoeba
              key={i}
              cx={x as number}
              cy={y as number}
              R={R as number}
              i={i as number}
              t={0.6}
            />
          ))}
        </g>
        <g clipPath={`url(#${id}r)`}>
          <CoverBackdrop
            cx={W * 0.75}
            cy={H * 0.5}
            inner={C.cheatLight}
            outer={C.cheatShade}
            rays={C.cheat}
          />
          <rect x={0} y={ry} width={W} height={H - ry} fill={mix(C.cheatShade, C.deep, 0.5)} />
          <g transform={`rotate(8 ${rx} ${ry})`}>
            <Tower v={vr} s={COVER_S} x={0} grow={1} gold={1} seeds={0} family={1} />
          </g>
        </g>
        <path d={`M ${W * 0.62} 0 L ${W * 0.38} ${H}`} stroke={C.light} strokeWidth={10} />
        <Amoeba
          cx={rx + 150}
          cy={ry - 1125}
          R={92}
          i={9}
          t={0.2}
          tones={RED}
          who="cheat"
          mood="sly"
        />
        <CoverWords
          lines={[{ text: 'WHO DIES' }, { text: 'WHO CHEATS?', gold: true }]}
          top={70}
          size={250}
        />
      </g>
    </TonedContext.Provider>
  );
}
