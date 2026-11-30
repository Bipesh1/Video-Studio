import { useId } from 'react';
import type { ReactNode } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { cloth } from '../wardrobe/cloth';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { viewOf } from './Journey';
import { MOTHER, MotherKitchenBack } from './MotherWorld';
import { smoothPath } from './SoilWorld';

/**
 * The face look test of 2026-11-17. Biku: "I want with real faces, try faces". The mother and
 * her son as people with real faces, three ways:
 *
 * 1. Warm and round: a soft round face, big eyes with a brown iris, a small rounded nose, blush.
 * 2. True to life: real proportions, almond eyes with lids and a crease, a nose bridge and
 *    nostrils, two-tone lips, shade under the cheekbones and in the eye sockets, hair in locks.
 * 3. Bold planes: the face split into a lit side and a shaded side, hair in angular blocks.
 *
 * Each on the mother (smiling), on her son in his green cap (amazed), and on the two together
 * in the kitchen, in the three planes of depth Biku chose. Her clothes are orange, his blue.
 */
const C = MOTHER;
const F = tokens.faces;
const L = tokens.drawLook;
const W = 1080;
const H = 1920;
const CAP = cloth('forest');
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Style = 1 | 2 | 3;
type Mood = 'smile' | 'wonder';
type Who = 'mum' | 'son';
type Pt = [number, number];
type Tones4 = { body: string; shade: string; light: string; core: string };

/** A shape in three tones, lit from the upper left (as in the worlds). */
function Toned({
  d,
  fill,
  shade,
  light,
  size,
  fillRule,
}: {
  d: string;
  fill: string;
  shade: string;
  light: string;
  size: number;
  /** 'evenodd' cuts holes where the path crosses itself (a hood's face opening). */
  fillRule?: 'evenodd' | 'nonzero';
}) {
  const id = uid();
  return (
    <g fillRule={fillRule}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={d} clipRule={fillRule} />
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
const poly = (pts: Pt[]) => `M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`;

// ---- the head, in units round its middle: about 80 wide, the chin at +50 ----------------------

function faceShape(style: Style): string {
  if (style === 1)
    return smoothPath([
      [-40, -20],
      [-39, 10],
      [-30, 34],
      [-14, 47],
      [0, 50],
      [14, 47],
      [30, 34],
      [39, 10],
      [40, -20],
      [34, -44],
      [0, -56],
      [-34, -44],
    ]);
  if (style === 2)
    return smoothPath([
      [-35, -22],
      [-34, 6],
      [-29, 26],
      [-18, 40],
      [-7, 48],
      [0, 50],
      [7, 48],
      [18, 40],
      [29, 26],
      [34, 6],
      [35, -22],
      [30, -46],
      [0, -57],
      [-30, -46],
    ]);
  return poly([
    [-37, -26],
    [-36, 8],
    [-26, 34],
    [-9, 49],
    [9, 49],
    [26, 34],
    [36, 8],
    [37, -26],
    [28, -50],
    [0, -58],
    [-28, -50],
  ]);
}

function Eyes({
  style,
  mood,
  gaze,
  lashes,
  blink = 0,
}: {
  style: Style;
  mood: Mood;
  gaze: Pt;
  lashes: boolean;
  /** 0 open, 1 shut. */
  blink?: number;
}) {
  const id = uid();
  const wide = mood === 'wonder';
  const sx = style === 1 ? 16 : 17;
  const y = style === 1 ? 4 : 1;
  return (
    <g>
      {[-1, 1].map((s) => {
        const cx = s * sx;
        const rx = style === 1 ? 9.5 : 9;
        const ry = (style === 1 ? (wide ? 9.5 : 7.5) : wide ? 6.5 : 4.8) * (1 - 0.88 * blink);
        const almond =
          style === 1
            ? ell(cx, y, rx, ry)
            : `M ${cx - rx} ${y + 0.5} Q ${cx - 2} ${y - ry * 1.5} ${cx + rx} ${y - 0.5} Q ${cx + 1} ${y + ry * 1.1} ${cx - rx} ${y + 0.5} Z`;
        const ir = style === 1 ? (wide ? 5.6 : 6.2) : wide ? 3.9 : 4.4;
        const ix = cx + gaze[0];
        const iy = y + gaze[1] + (style === 1 ? 0.5 : 0.3);
        // A smile lifts the lower lid: a skin-coloured arc over the bottom of the eye.
        const lift = mood === 'smile' ? (style === 1 ? 4 : 2.6) : 0;
        return (
          <g key={s}>
            <defs>
              <clipPath id={`${id}${s}`}>
                <path d={almond} />
              </clipPath>
            </defs>
            {style === 3 ? (
              <g>
                <path d={almond} fill={F.lid} />
                <circle cx={ix + 1.5} cy={iy - 1.5} r={1.4} fill={F.eyeWhite} />
              </g>
            ) : (
              <g>
                <path d={almond} fill={F.eyeWhite} />
                <g clipPath={`url(#${id}${s})`}>
                  <circle cx={ix} cy={iy} r={ir} fill={F.iris} />
                  <circle
                    cx={ix + ir * 0.2}
                    cy={iy + ir * 0.25}
                    r={ir * 0.6}
                    fill={F.irisLight}
                    opacity={0.5}
                  />
                  <circle cx={ix} cy={iy} r={ir * 0.48} fill={F.pupil} />
                  <circle cx={ix - ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.28} fill={F.eyeWhite} />
                  {/* the shadow of the upper lid on the eyeball */}
                  <path
                    d={`M ${cx - rx} ${y - ry} H ${cx + rx} V ${y - ry * 0.45} Q ${cx} ${y - ry * 0.95} ${cx - rx} ${y - ry * 0.45} Z`}
                    fill={F.skinShade}
                    opacity={0.35}
                  />
                  {lift > 0 && (
                    <path
                      d={`M ${cx - rx - 2} ${y + ry + 2} Q ${cx} ${y + ry - lift * 1.6} ${cx + rx + 2} ${y + ry + 2} Z`}
                      fill={F.skinLight}
                    />
                  )}
                </g>
                {/* the upper lid line, darker and thicker */}
                <path
                  d={
                    style === 1
                      ? `M ${cx - rx - 0.5} ${y - 0.5} Q ${cx} ${y - ry * 1.42} ${cx + rx + 0.5} ${y - 0.5}`
                      : `M ${cx - rx - 0.5} ${y + 0.6} Q ${cx - 2} ${y - ry * 1.55} ${cx + rx + 0.5} ${y - 0.6}`
                  }
                  stroke={F.lid}
                  strokeWidth={style === 1 ? 2.2 : 1.8}
                  strokeLinecap="round"
                  fill="none"
                />
                {lashes && (
                  <path
                    d={`M ${cx + s * (rx - 0.5)} ${y - 0.8 * (s > 0 ? 1 : 0.3)} l ${s * 3} ${-2.6}`}
                    stroke={F.lid}
                    strokeWidth={1.6}
                    strokeLinecap="round"
                  />
                )}
                {style === 2 && (
                  <path
                    d={`M ${cx - rx + 1.5} ${y - ry - 2.2} Q ${cx - 1} ${y - ry * 2.1} ${cx + rx - 1} ${y - ry - 1.6}`}
                    stroke={F.skinShade}
                    strokeWidth={1}
                    strokeLinecap="round"
                    fill="none"
                    opacity={0.8}
                  />
                )}
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

function Brows({ style, mood, colour }: { style: Style; mood: Mood; colour: string }) {
  const up = mood === 'wonder' ? -5 : 0;
  const y = (style === 1 ? -11 : -12) + up;
  return (
    <g>
      {[-1, 1].map((s) => {
        const a = s * 7;
        const b = s * 25;
        const arch = mood === 'wonder' ? -5 : -2.5;
        if (style === 3)
          return (
            <path
              key={s}
              d={poly([
                [a, y + 1],
                [s * 17, y - 3 + arch * 0.5],
                [b, y + 1.5],
                [b, y + 4],
                [s * 17, y + 0.5 + arch * 0.4],
                [a, y + 4],
              ])}
              fill={colour}
            />
          );
        if (style === 2)
          return (
            <path
              key={s}
              d={`M ${a} ${y + 1.6} Q ${s * 15} ${y - 2.5 + arch} ${b} ${y + 1.2} Q ${s * 15} ${y + 0.2 + arch} ${a} ${y + 3.6} Z`}
              fill={colour}
            />
          );
        return (
          <path
            key={s}
            d={`M ${a} ${y + 1} Q ${s * 16} ${y - 3 + arch} ${b} ${y + 1}`}
            stroke={colour}
            strokeWidth={4.6}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
    </g>
  );
}

function Nose({ style }: { style: Style }) {
  if (style === 1)
    return (
      <g>
        <path d={ell(1, 17, 6.5, 4.6)} fill={F.skinShade} opacity={0.55} />
        <path
          d="M -4.5 19 Q 0 23 4.5 19"
          stroke={F.skinDeep}
          strokeWidth={1.6}
          strokeLinecap="round"
          fill="none"
        />
        <circle cx={-1.5} cy={14.5} r={2} fill={F.skinLight} opacity={0.9} />
      </g>
    );
  if (style === 2)
    return (
      <g>
        <path d="M 2 -6 Q 6 6 7 17 Q 3 15 1 12 Z" fill={F.skinShade} opacity={0.6} />
        <path
          d="M -6.5 18.5 Q -7 22 -3 22.5 Q 0 24 3 22.5 Q 7 22 6.5 18.5"
          stroke={F.skinDeep}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
        />
        <path d={ell(-3.4, 20.8, 1.6, 1)} fill={F.skinDeep} />
        <path d={ell(3.4, 20.8, 1.6, 1)} fill={F.skinDeep} />
        <circle cx={-0.8} cy={16.5} r={1.8} fill={F.skinLight} />
      </g>
    );
  return (
    <path
      d={poly([
        [1, -6],
        [9, 20],
        [1, 21],
      ])}
      fill={F.skinShade}
    />
  );
}

function Mouth({ style, mood }: { style: Style; mood: Mood }) {
  const y = style === 1 ? 31 : 32;
  if (mood === 'wonder')
    return (
      <g>
        <path d={ell(0, y + 1, style === 1 ? 6 : 5, style === 1 ? 7 : 6)} fill={F.lips} />
        <path
          d={ell(0, y + 1.5, style === 1 ? 4.2 : 3.4, style === 1 ? 5.2 : 4.4)}
          fill={F.mouth}
        />
      </g>
    );
  if (style === 1)
    return (
      <g>
        <path
          d={`M -12 ${y - 2} Q 0 ${y + 14} 12 ${y - 2} Q 0 ${y + 2} -12 ${y - 2} Z`}
          fill={F.mouth}
        />
        <path
          d={`M -10 ${y - 1} Q 0 ${y + 2.6} 10 ${y - 1} L 9 ${y + 1.6} Q 0 ${y + 4.4} -9 ${y + 1.6} Z`}
          fill={F.teeth}
        />
        <path
          d={`M -6 ${y + 8.5} Q 0 ${y + 11} 6 ${y + 8.5} Q 0 ${y + 10} -6 ${y + 8.5} Z`}
          fill={F.lips}
        />
      </g>
    );
  if (style === 2)
    return (
      <g>
        <path
          d={`M -11 ${y - 1} Q -5 ${y - 3.5} 0 ${y - 2} Q 5 ${y - 3.5} 11 ${y - 1} Q 5 ${y + 0.6} 0 ${y + 0.4} Q -5 ${y + 0.6} -11 ${y - 1} Z`}
          fill={F.lips}
        />
        <path
          d={`M -11 ${y - 1} Q 0 ${y + 1.8} 11 ${y - 1} Q 6 ${y + 6} 0 ${y + 6.2} Q -6 ${y + 6} -11 ${y - 1} Z`}
          fill={F.lipsLight}
        />
        <path
          d={`M -12 ${y - 1.6} Q 0 ${y + 2.4} 12 ${y - 1.6}`}
          stroke={F.mouth}
          strokeWidth={1.1}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );
  return (
    <path
      d={`M -12 ${y - 3} L 12 ${y - 3} Q 8 ${y + 8} 0 ${y + 8} Q -8 ${y + 8} -12 ${y - 3} Z`}
      fill={F.mouth}
    />
  );
}

/** The hair behind the head (drawn first) and over it (drawn after the face). */
function Hair({ who, style, part }: { who: Who; style: Style; part: 'back' | 'front' }) {
  const t = { fill: F.hair, shade: F.hairShade, light: F.hairLight };
  if (who === 'son') {
    // Short hair, mostly under his cap: the sides above the ears.
    if (part === 'back') return <path d={ell(0, -10, 41, 46)} fill={F.hairShade} />;
    return (
      <g>
        <path d={`M -38 -26 Q -40 -4 -34 6 L -31 -18 Z`} fill={F.hair} />
        <path d={`M 38 -26 Q 40 -4 34 6 L 31 -18 Z`} fill={F.hair} />
      </g>
    );
  }
  if (part === 'back')
    return (
      <g>
        {style === 3 ? (
          <path
            d={poly([
              [-46, -10],
              [-40, -52],
              [0, -66],
              [40, -52],
              [46, -10],
              [36, 22],
              [-36, 22],
            ])}
            fill={F.hairShade}
          />
        ) : (
          <path d={ell(0, -14, 47, 52)} fill={F.hairShade} />
        )}
        {/* the bun on top */}
        {style === 3 ? (
          <path
            d={poly([
              [-20, -62],
              [-12, -84],
              [12, -84],
              [20, -62],
            ])}
            fill={F.hair}
          />
        ) : (
          <Toned d={ell(0, -70, 21, 18)} fill={t.fill} shade={t.shade} light={t.light} size={20} />
        )}
      </g>
    );
  // Over the forehead: hair swept back from a parting, a grey streak in it.
  if (style === 3)
    return (
      <g>
        <path
          d={poly([
            [-40, -20],
            [-34, -52],
            [-4, -60],
            [-6, -36],
            [-30, -30],
          ])}
          fill={F.hair}
        />
        <path
          d={poly([
            [40, -20],
            [34, -52],
            [-2, -60],
            [6, -38],
            [32, -30],
          ])}
          fill={F.hairShade}
        />
        <path
          d={poly([
            [-18, -56],
            [-12, -58],
            [-20, -36],
            [-24, -36],
          ])}
          fill={F.grey}
        />
      </g>
    );
  const front = smoothPath([
    [-42, -12],
    [-41, -40],
    [-24, -58],
    [-2, -60],
    [22, -58],
    [40, -42],
    [42, -14],
    [36, -26],
    [20, -42],
    [4, -46],
    [-6, -40],
    [-22, -36],
    [-36, -26],
  ]);
  return (
    <g>
      <Toned d={front} fill={t.fill} shade={t.shade} light={t.light} size={30} />
      <path
        d="M -20 -54 Q -28 -44 -36 -24"
        stroke={F.grey}
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
      {style === 2 &&
        [
          'M -4 -56 Q -16 -50 -30 -32',
          'M 6 -55 Q 22 -50 34 -32',
          'M 14 -56 Q 28 -48 38 -26',
          'M -12 -55 Q -26 -46 -38 -22',
        ].map((d, i) => (
          <path
            key={i}
            d={d}
            stroke={i % 2 ? F.hairLight : F.hairShade}
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
            opacity={0.8}
          />
        ))}
    </g>
  );
}

/** His green cap: a dome over the head and a brim toward us, its shadow on his forehead. */
function CapOn() {
  return (
    <g>
      <path d="M -40 -22 Q -36 -6 0 -6 Q 36 -6 40 -22 Z" fill={F.skinShade} opacity={0.55} />
      <Toned
        d="M -43 -22 Q -44 -66 0 -68 Q 44 -66 43 -22 Q 0 -30 -43 -22 Z"
        fill={CAP.fill}
        shade={CAP.shadow}
        light={mix(CAP.fill, C.light, 0.35)}
        size={40}
      />
      <path d="M -6 -66 L 6 -66 L 4 -30 L -4 -30 Z" fill={CAP.shadow} opacity={0.35} />
      <path d={ell(0, -21, 50, 10)} fill={CAP.shadow} />
      <path d={ell(0, -23, 47, 7)} fill={CAP.fill} />
      <circle cx={0} cy={-68} r={3.5} fill={CAP.shadow} />
    </g>
  );
}

/** Shoulders and clothes: her orange cardigan over a pale top, his blue shirt with a collar. */
function Clothes({ who, outfit }: { who: Who; outfit?: Tones4 }) {
  const o: Tones4 =
    outfit ??
    (who === 'mum'
      ? { body: C.her, shade: C.herShade, light: C.herLight, core: C.herCore }
      : { body: C.him, shade: C.himShade, light: C.himLight, core: C.himCore });
  const shoulders = 'M -112 420 L -108 150 Q -102 88 -44 72 L 44 72 Q 102 88 108 150 L 112 420 Z';
  if (who === 'mum')
    return (
      <g>
        <path d="M -30 70 L 30 70 L 0 122 Z" fill={F.under} />
        <Toned d={shoulders} fill={o.body} shade={o.shade} light={o.light} size={60} />
        <path d="M -30 72 L 0 126 L 30 72 L 20 72 L 0 110 L -20 72 Z" fill={F.under} />
        <path d="M -22 72 L 0 114 L 22 72" stroke={o.shade} strokeWidth={5} fill="none" />
        <path d="M 0 126 L 0 420" stroke={o.shade} strokeWidth={4} />
        {[140, 170, 200].map((y) => (
          <circle key={y} cx={0} cy={y} r={3.2} fill={o.shade} />
        ))}
      </g>
    );
  return (
    <g>
      <Toned d={shoulders} fill={o.body} shade={o.shade} light={o.light} size={60} />
      <path d="M -26 70 L 0 98 L 26 70 L 30 86 L 0 110 L -30 86 Z" fill={o.light} />
      <path d="M -24 72 L 0 96 L 24 72 Z" fill={F.skinShade} />
      <path d="M 0 98 L 0 420" stroke={o.shade} strokeWidth={3} />
      {[124, 152, 180].map((y) => (
        <circle key={y} cx={0} cy={y} r={2.8} fill={o.core} />
      ))}
    </g>
  );
}

/** One person, head and shoulders, at (x, y) (the middle of the head), `s` pixels a unit. */
function Person({
  who,
  style,
  mood,
  gaze,
  x,
  y,
  s,
  blink = 0,
  outfit,
}: {
  who: Who;
  style: Style;
  mood: Mood;
  gaze: Pt;
  x: number;
  y: number;
  s: number;
  blink?: number;
  /** Clothes in another palette (the Rule Zero look test); left out, her orange and his blue. */
  outfit?: Tones4;
}) {
  const id = uid();
  const face = faceShape(style);
  const browColour = who === 'mum' ? F.hairShade : F.hair;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Hair who={who} style={style} part="back" />
      {/* the neck, shaded under the chin */}
      <path d="M -15 30 L -16 78 Q 0 86 16 78 L 15 30 Z" fill={F.skinShade} />
      <path d="M -15 44 Q 0 60 15 44 L 15 54 Q 0 66 -15 54 Z" fill={F.skinDeep} opacity={0.45} />
      <Clothes who={who} outfit={outfit} />
      {/* the ears */}
      {[-1, 1].map((k) => (
        <g key={k}>
          <path
            d={ell(k * (style === 2 ? 34 : 38), 6, 7, 11)}
            fill={k > 0 ? F.skinShade : F.skin}
          />
          <path d={ell(k * (style === 2 ? 35 : 39), 6, 3.2, 6)} fill={F.skinDeep} opacity={0.4} />
          {who === 'mum' && (
            <circle cx={k * (style === 2 ? 35 : 39)} cy={19} r={2.6} fill={F.gold} />
          )}
        </g>
      ))}
      {/* the face: three tones, or two planes */}
      {style === 3 ? (
        <g>
          <defs>
            <clipPath id={`${id}f`}>
              <path d={face} />
            </clipPath>
          </defs>
          <path d={face} fill={F.skinLight} />
          <g clipPath={`url(#${id}f)`}>
            <path
              d={poly([
                [6, -70],
                [60, -70],
                [60, 60],
                [4, 60],
                [10, 22],
                [2, 8],
                [8, -20],
              ])}
              fill={F.skin}
            />
            <path
              d={poly([
                [22, -70],
                [60, -70],
                [60, 60],
                [14, 60],
                [26, 20],
              ])}
              fill={F.skinShade}
            />
          </g>
        </g>
      ) : (
        <Toned
          d={face}
          fill={F.skin}
          shade={F.skinShade}
          light={F.skinLight}
          size={style === 1 ? 46 : 40}
        />
      )}
      {/* soft shading and blush, kept inside the face */}
      <defs>
        <clipPath id={`${id}k`}>
          <path d={face} />
        </clipPath>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3.2} />
        </filter>
      </defs>
      <g clipPath={`url(#${id}k)`}>
        <g filter={`url(#${id}s)`}>
          {style === 2 && (
            <g opacity={0.45}>
              <path d={ell(-17, -2, 12, 8)} fill={F.skinShade} opacity={0.6} />
              <path d={ell(17, -2, 12, 8)} fill={F.skinShade} opacity={0.75} />
              <path d="M 16 14 Q 30 20 28 38 Q 22 28 12 25 Z" fill={F.skinShade} />
              <path
                d="M -16 14 Q -30 20 -28 36 Q -22 28 -12 25 Z"
                fill={F.skinShade}
                opacity={0.6}
              />
            </g>
          )}
          {style !== 3 && (
            <g>
              <circle cx={-23} cy={20} r={style === 1 ? 8.5 : 7} fill={F.blush} opacity={0.4} />
              <circle cx={23} cy={20} r={style === 1 ? 8.5 : 7} fill={F.blush} opacity={0.4} />
            </g>
          )}
        </g>
      </g>
      <Eyes style={style} mood={mood} gaze={gaze} lashes={who === 'mum'} blink={blink} />
      <Brows style={style} mood={mood} colour={browColour} />
      <Nose style={style} />
      <Mouth style={style} mood={mood} />
      {style === 2 && (
        <path
          d="M -3 44 Q 0 46 3 44"
          stroke={F.skinShade}
          strokeWidth={1.2}
          fill="none"
          opacity={0.7}
        />
      )}
      {who === 'son' && <Hair who="son" style={style} part="front" />}
      {who === 'son' ? <CapOn /> : <Hair who="mum" style={style} part="front" />}
    </g>
  );
}

// ---- the scene: the kitchen behind, in three planes ----------------------------------------------

function Behind({ blur }: { blur: number }) {
  const v = viewOf({ x: 0, y: -140, w: 230 }, W, H);
  const vb = viewOf({ x: 0, y: (v.cam.y + 22) / 0.8, w: v.cam.w / 0.8 }, W, H);
  const [bx, by] = vb.P(0, 0);
  return (
    <g>
      <CoverSoft amount={blur}>
        <rect width={W} height={H} fill={L.wallShade} />
        <g transform={`translate(${bx} ${by}) scale(${vb.k})`}>
          <MotherKitchenBack t={0.4} />
        </g>
        <rect x={0} y={by} width={W} height={H - by} fill={L.floor} />
      </CoverSoft>
      <rect width={W} height={H} fill={L.haze} opacity={0.25} />
      <CoverLight cx={W * 0.45} cy={H * 0.28} r={800} colour={C.lampGlow} strength={0.45} />
      <CoverSoft amount={6}>
        {Array.from({ length: 9 }, (_, i) => (
          <circle
            key={i}
            cx={rnd(i, 1101) * W}
            cy={H * 0.04 + rnd(i, 1102) * H * 0.4}
            r={30 + 40 * rnd(i, 1103)}
            fill={C.lampGlow}
            opacity={0.2 + 0.2 * rnd(i, 1104)}
          />
        ))}
      </CoverSoft>
    </g>
  );
}

function Near({ children }: { children?: ReactNode }) {
  return (
    <CoverSoft amount={18}>
      <path
        d={`M ${-60} ${H + 60} Q ${-20} ${H * 0.7} ${W * 0.22} ${H * 0.62} Q ${W * 0.06} ${H * 0.82} ${W * 0.12} ${H + 60} Z`}
        fill={L.leafShade}
      />
      {children}
    </CoverSoft>
  );
}

export { Behind as FaceBehind, Near as FaceNear, Person as FacePerson, Toned as FaceToned };

export function FaceLook({ style, shot }: { style: Style; shot: 1 | 2 | 3 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={C.face} />
        <Behind blur={shot === 3 ? 7 : 10} />
        {shot === 1 && (
          <Person
            who="mum"
            style={style}
            mood="smile"
            gaze={[1.5, 0.4]}
            x={W * 0.5}
            y={H * 0.4}
            s={6.2}
          />
        )}
        {shot === 2 && (
          <Person
            who="son"
            style={style}
            mood="wonder"
            gaze={[0, 0]}
            x={W * 0.5}
            y={H * 0.42}
            s={6.2}
          />
        )}
        {shot === 3 && (
          <g>
            <Person
              who="mum"
              style={style}
              mood="smile"
              gaze={[2.4, 0.2]}
              x={W * 0.3}
              y={H * 0.5}
              s={3.4}
            />
            <Person
              who="son"
              style={style}
              mood="smile"
              gaze={[-2.4, 0.2]}
              x={W * 0.72}
              y={H * 0.46}
              s={3.6}
            />
          </g>
        )}
        <Near />
      </g>
    </TonedContext.Provider>
  );
}
