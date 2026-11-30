import { useId } from 'react';
import type { ReactNode } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { CoverSoft } from './BiteCover';
import { FaceToned as Toned } from './FaceLook';
import { RZ } from './RuleZeroKit';

/**
 * A Rule Zero person, full body, true to life (face style 2, picked by Biku 2026-11-17), seen from
 * the front, three-quarter or side from one model, so every angle is the same person.
 *
 * Units: the head as in the face test (its middle at 0, the chin at +50, about 107 tall), the
 * person 7.5 heads tall, the ground at +750 for an adult. The body is a few rings (shoulders,
 * chest, waist, hips), each with a width and a depth, turned by `yaw` and seen from the side: so
 * the bust, the back and the seat show in profile and the shoulders in front, from one set of
 * numbers. Arms and legs are three-dimensional bones (swing forward, spread out, bend) projected
 * the same way. Light from the upper left, three tones a shape, as in the worlds.
 */
const F = tokens.faces;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Pt = [number, number];
type V3 = [number, number, number];
const DEG = Math.PI / 180;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

export type Tones3 = { fill: string; shade: string; light: string };
export type Mood = 'calm' | 'smile' | 'wonder' | 'worry' | 'sad' | 'fear' | 'focus';
export type Hair = 'bun' | 'short' | 'long' | 'bald';
export type Top = 'cardigan' | 'shirt' | 'tee' | 'coat';
export type Bottom = 'trousers' | 'skirt';

export type Look = {
  sex: 'f' | 'm';
  age: 'child' | 'adult' | 'old';
  skin: Tones3;
  hair: Hair;
  hairTone: Tones3;
  top: Top;
  topTone: Tones3;
  under?: string;
  bottom: Bottom;
  bottomTone: Tones3;
  shoes: string;
  beard?: boolean;
  glasses?: boolean;
  earrings?: boolean;
  /** A veil over the crown, falling behind to the shoulders (the 1300s). */
  hood?: Tones3;
  /** The skirt reaches the ankles (a long dress). */
  long?: boolean;
};

/** One limb: swing forward (degrees), spread out from the body, bend at the elbow or knee. */
export type Limb = { swing: number; spread: number; bend: number; across?: number };
export type Pose = {
  /** Torso lean forward, degrees (negative leans back). */
  lean: number;
  /** Head tip forward (down) in degrees, and turn beyond the body's yaw. */
  nod: number;
  headTurn: number;
  /** The near arm and leg (toward the camera when turned) and the far ones. */
  armNear: Limb;
  armFar: Limb;
  legNear: Limb;
  legFar: Limb;
  /** Hands: open, a loose fist, or pointing. */
  handNear?: 'open' | 'fist' | 'point';
  handFar?: 'open' | 'fist' | 'point';
};

const L = (swing: number, spread: number, bend: number, across = 0): Limb => ({
  swing,
  spread,
  bend,
  across,
});

/** The poses a story asks for most. `walk(p)` is one step at phase p (0 to 1). */
export const POSES = {
  stand: {
    lean: 0,
    nod: 0,
    headTurn: 0,
    armNear: L(2, 7, 10),
    armFar: L(-2, 6, 8),
    legNear: L(0, 3, 0),
    legFar: L(0, 3, 0),
  },
  point: {
    lean: 2,
    nod: -2,
    headTurn: 0,
    armNear: L(70, 12, 8),
    armFar: L(-2, 6, 12),
    legNear: L(4, 3, 2),
    legFar: L(-6, 3, 4),
    handNear: 'point',
  },
  hold: {
    lean: -4,
    nod: 20,
    headTurn: 0,
    armNear: L(12, 10, 80, 72),
    armFar: L(10, 12, 84, 66),
    legNear: L(0, 3, 0),
    legFar: L(0, 4, 0),
  },
  sit: {
    lean: 4,
    nod: 4,
    headTurn: 0,
    armNear: L(14, 8, 46, 30),
    armFar: L(12, 8, 50, 30),
    legNear: L(88, 5, 92),
    legFar: L(86, 6, 88),
  },
  wonder: {
    lean: -5,
    nod: -16,
    headTurn: 0,
    armNear: L(10, 10, 14),
    armFar: L(4, 8, 10),
    legNear: L(0, 3, 0),
    legFar: L(0, 3, 0),
  },
  afraid: {
    lean: -9,
    nod: 4,
    headTurn: 0,
    armNear: L(52, 4, 70),
    armFar: L(40, 2, 80),
    legNear: L(10, 4, 8),
    legFar: L(-16, 4, 10),
    handNear: 'open',
    handFar: 'open',
  },
} satisfies Record<string, Pose>;

export function walk(p: number): Pose {
  const s = Math.sin(p * Math.PI * 2);
  const c = Math.cos(p * Math.PI * 2);
  return {
    lean: 3,
    nod: 0,
    headTurn: 0,
    armNear: L(-20 * s, 6, 14 + 10 * Math.max(0, -s)),
    armFar: L(20 * s, 6, 14 + 10 * Math.max(0, s)),
    legNear: L(24 * s, 2, 6 + 30 * Math.max(0, c)),
    legFar: L(-24 * s, 2, 6 + 30 * Math.max(0, -c)),
  };
}

// ---- the people a story needs (skin, hair and clothes from the tokens) ---------------------------

const SKIN = { fill: F.skin, shade: F.skinShade, light: F.skinLight };
const SKIN_OLD = { fill: F.oldSkin, shade: F.oldSkinShade, light: mix(F.oldSkin, F.under, 0.3) };
const SKIN_DEEP = {
  fill: mix(F.skinShade, F.skinDeep, 0.35),
  shade: mix(F.skinDeep, F.hairShade, 0.25),
  light: F.skinShade,
};
const SKIN_FAIR = {
  fill: mix(F.skinLight, F.under, 0.35),
  shade: F.skinLight,
  light: mix(F.under, F.skinLight, 0.3),
};
const HAIR = { fill: F.hair, shade: F.hairShade, light: F.hairLight };
const HAIR_DARK = { fill: F.hairShade, shade: mix(F.hairShade, RZ.deep, 0.5), light: F.hair };
const GREY = { fill: F.grey, shade: mix(F.grey, F.hairShade, 0.35), light: F.under };
const t3 = (fill: string, shade: string, light: string): Tones3 => ({ fill, shade, light });
const HER_T = t3(RZ.her, RZ.herShade, RZ.herLight);
const YOU_T = t3(RZ.him, RZ.himShade, RZ.himLight);
const DARK_T = t3(RZ.far, RZ.farShade, mix(RZ.far, RZ.haze, 0.3));
const GOLD_T = t3(RZ.light, mix(RZ.light, RZ.herShade, 0.4), RZ.lightSoft);
const GREEN_T = t3(RZ.green, RZ.greenShade, RZ.greenLight);
const MIDNIGHT = t3(RZ.mid, RZ.ink, RZ.farShade);

export const PEOPLE = {
  /** The mother: hair in a bun, a coral cardigan. */
  mother: {
    sex: 'f',
    age: 'adult',
    skin: SKIN,
    hair: 'bun',
    hairTone: HAIR,
    top: 'cardigan',
    topTone: HER_T,
    under: F.under,
    bottom: 'trousers',
    bottomTone: MIDNIGHT,
    shoes: RZ.ink,
    earrings: true,
  },
  /** Her son, grown: short hair, a sky-blue shirt. */
  son: {
    sex: 'm',
    age: 'adult',
    skin: SKIN,
    hair: 'short',
    hairTone: HAIR,
    top: 'shirt',
    topTone: YOU_T,
    bottom: 'trousers',
    bottomTone: DARK_T,
    shoes: RZ.ink,
  },
  child: {
    sex: 'f',
    age: 'child',
    skin: SKIN_FAIR,
    hair: 'long',
    hairTone: t3(F.hairLight, F.hair, mix(F.hairLight, F.gold, 0.4)),
    top: 'tee',
    topTone: GOLD_T,
    bottom: 'skirt',
    bottomTone: YOU_T,
    shoes: RZ.her,
  },
  grandmother: {
    sex: 'f',
    age: 'old',
    skin: SKIN_OLD,
    hair: 'bun',
    hairTone: GREY,
    top: 'cardigan',
    topTone: GREEN_T,
    under: F.under,
    bottom: 'skirt',
    bottomTone: MIDNIGHT,
    shoes: RZ.ink,
    glasses: true,
    earrings: true,
  },
  man: {
    sex: 'm',
    age: 'adult',
    skin: SKIN_DEEP,
    hair: 'short',
    hairTone: HAIR_DARK,
    top: 'coat',
    topTone: GOLD_T,
    under: F.under,
    bottom: 'trousers',
    bottomTone: MIDNIGHT,
    shoes: RZ.ink,
    beard: true,
  },
  woman: {
    sex: 'f',
    age: 'adult',
    skin: SKIN_DEEP,
    hair: 'long',
    hairTone: HAIR_DARK,
    top: 'tee',
    topTone: GREEN_T,
    bottom: 'trousers',
    bottomTone: YOU_T,
    shoes: RZ.ink,
    earrings: true,
  },
} satisfies Record<string, Look>;

// ---- drawing helpers -------------------------------------------------------------------------

/** A closed path through every point (Catmull-Rom), so a nose tip or a chin lands where it is put. */
function through(pts: Pt[], closed = true): string {
  const n = pts.length;
  const at = (i: number) => pts[closed ? (i + n) % n : clamp(i, 0, n - 1)] as Pt;
  let d = `M ${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;

/** A tapered tube through joints, round at both ends: an arm, a leg, a sleeve. */
function tube(pts: Pt[], widths: number[]): string {
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)] as Pt;
    const b = pts[Math.min(pts.length - 1, i + 1)] as Pt;
    let dx = b[0] - a[0];
    let dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    const w = widths[i] as number;
    left.push([p[0] - dy * w, p[1] + dx * w]);
    right.push([p[0] + dy * w, p[1] - dx * w]);
  });
  const end = pts[pts.length - 1] as Pt;
  const start = pts[0] as Pt;
  const we = widths[widths.length - 1] as number;
  const ws = widths[0] as number;
  const dirE = Math.atan2(
    end[1] - (pts[pts.length - 2] as Pt)[1],
    end[0] - (pts[pts.length - 2] as Pt)[0],
  );
  const dirS = Math.atan2(start[1] - (pts[1] as Pt)[1], start[0] - (pts[1] as Pt)[0]);
  const capE: Pt = [end[0] + Math.cos(dirE) * we * 0.9, end[1] + Math.sin(dirE) * we * 0.9];
  const capS: Pt = [start[0] + Math.cos(dirS) * ws * 0.6, start[1] + Math.sin(dirS) * ws * 0.6];
  return through([...left, capE, ...right.reverse(), capS]);
}

// ---- the model -------------------------------------------------------------------------------

type Ring = { y: number; w: number; d: number; z: number };
function rings(look: Look): Ring[] {
  if (look.sex === 'f')
    return [
      { y: 84, w: 19, d: 17, z: 0 },
      { y: 94, w: 44, d: 22, z: -4 },
      { y: 108, w: 70, d: 26, z: -6 },
      { y: 172, w: 64, d: 38, z: 6 },
      { y: 222, w: 56, d: 31, z: 1 },
      { y: 290, w: 51, d: 28, z: 0 },
      { y: 362, w: 72, d: 33, z: -5 },
      { y: 418, w: 74, d: 33, z: -9 },
    ];
  return [
    { y: 84, w: 21, d: 19, z: 0 },
    { y: 94, w: 50, d: 24, z: -4 },
    { y: 110, w: 79, d: 28, z: -6 },
    { y: 178, w: 71, d: 35, z: 3 },
    { y: 232, w: 64, d: 32, z: 2 },
    { y: 292, w: 59, d: 30, z: 2 },
    { y: 362, w: 63, d: 31, z: -2 },
    { y: 416, w: 65, d: 31, z: -5 },
  ];
}

type Frame = {
  yaw: number;
  sinY: number;
  cosY: number;
  /** Project a body point (x right, y down, z forward) to the drawing: [X, Y, depth]. */
  P: (p: V3) => [number, number, number];
};
function frameOf(yawDeg: number): Frame {
  const a = yawDeg * DEG;
  const s = Math.sin(a);
  const c = Math.cos(a);
  return {
    yaw: yawDeg,
    sinY: s,
    cosY: c,
    P: (p) => [p[0] * c + p[2] * s, p[1], p[2] * c - p[0] * s],
  };
}

/** A bone direction from swing (forward) and spread (outward, for the side `side`). */
function dirOf(swing: number, spread: number, side: number): V3 {
  const sw = swing * DEG;
  const sp = spread * DEG;
  return [side * Math.sin(sp), Math.cos(sp) * Math.cos(sw), Math.cos(sp) * Math.sin(sw)];
}
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

/** Lean the upper body forward round the hips (y = pivot). */
function leanAt(p: V3, lean: number, pivot: number): V3 {
  const a = lean * DEG;
  const dy = p[1] - pivot;
  return [p[0], pivot + dy * Math.cos(a), p[2] - dy * Math.sin(a)];
}

// ---- the head --------------------------------------------------------------------------------

// The head as one rounded shape, so the outline and the face turn together (Biku, 2026-11-18:
// "the side faces look weird ... the eyes and the face"; a flat outline blended toward a profile
// left the mouth and chin behind as the features turned). Each row across the head, from the
// crown (y -60) to under the chin (y 50): its half-width from the front, how far forward the
// middle of the face is, and how far back the skull is. Between the middle and the sides a row
// is a rounded box; the nose, lips and chin stand out of it in the middle.
const HEAD_ROWS: [number, number, number, number][] = [
  [-60, 0, -8, -8],
  [-57, 12, 3, -22],
  [-52, 22, 14, -33],
  [-44, 29, 24, -41],
  [-34, 33, 31, -46],
  [-22, 35, 34, -48],
  [-10, 35, 35, -48],
  [2, 35, 33, -45],
  [12, 34, 33, -40],
  [22, 32, 33, -32],
  [30, 28, 34, -23],
  [37, 24, 34, -14],
  [43, 18, 33, -5],
  [47, 12, 31, 5],
  [50, 3, 25, 13],
];
const ROUND_FRONT = 2.1;
const ROUND_BACK = 2.5;
const WIDEST = -6;
const table = (rows: Pt[], v: number) => {
  if (v <= (rows[0] as Pt)[0]) return (rows[0] as Pt)[1];
  for (let i = 1; i < rows.length; i++) {
    const p = rows[i - 1] as Pt;
    const q = rows[i] as Pt;
    if (v <= q[0]) return lerp(p[1], q[1], (v - p[0]) / (q[0] - p[0]));
  }
  return (rows[rows.length - 1] as Pt)[1];
};
function rowAt(y: number) {
  const k = (col: number) =>
    table(
      HEAD_ROWS.map((r) => [r[0], r[col] as number] as Pt),
      y,
    );
  return { w: k(1), zf: k(2), zb: k(3) };
}
const bell = (v: number, c: number, h: number) => Math.max(0, 1 - ((v - c) / h) ** 2);
const NOSE: Pt[] = [
  [-8, 0],
  [-2, 2],
  [4, 4.5],
  [10, 8],
  [14, 11.5],
  [16, 12],
  [18, 10.5],
  [20, 7],
  [22, 2],
  [23, 0],
];
const NOSE_W: Pt[] = [
  [-8, 4],
  [10, 5],
  [15, 6.5],
  [19, 9],
  [22, 9],
];
/** How far the nose, lips and chin stand out of the face at (x, y). */
function relief(x: number, y: number) {
  const nose = table(NOSE, y) * bell(x, 0, table(NOSE_W, y));
  const lips = (5 * bell(y, 29, 4) + 3.5 * bell(y, 35, 3.5)) * bell(x, 0, 13);
  const chin = 3 * bell(y, 45, 5) * bell(x, 0, 13);
  // The brow ridge over the eyes, the socket under it, the cheekbone: on a turned face these
  // give the far edge its shape (a bump, a dip, a bump), and the far eye sits inside it.
  const ax = Math.abs(x);
  const ridge = 2.5 * bell(y, -11, 6) * bell(ax, 16, 18);
  const socket = -2.5 * bell(y, 1, 6) * bell(ax, 17, 9);
  const cheek = 3 * bell(y, 11, 7) * bell(ax, 23, 13);
  return nose + lips + chin + ridge + socket + cheek;
}
/** The face's surface at a front-view point: how far forward it is. */
function surfaceZ(x: number, y: number, back = false) {
  const r = rowAt(y);
  const zm = clamp(WIDEST, r.zb + 1, r.zf - 1);
  const u = r.w < 0.5 ? 0 : Math.min(1, Math.abs(x) / r.w);
  const n = back ? ROUND_BACK : lerp(ROUND_FRONT + 0.5, ROUND_FRONT - 0.1, clamp((y - 4) / 22));
  const round = Math.pow(1 - Math.pow(u, n), 1 / n);
  return back ? zm - (zm - r.zb) * round : zm + (r.zf - zm) * round + relief(x, y);
}
/** The outline of the head turned by `a` (radians): the widest point of every row, both sides. */
function headOutline(a: number): Pt[] {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const right: Pt[] = [];
  const left: Pt[] = [];
  for (let y = -60; y <= 50.01; y += 2.5) {
    const w = rowAt(y).w;
    let lo = Infinity;
    let hi = -Infinity;
    for (let k = 0; k <= 32; k++) {
      const x = -w + (2 * w * k) / 32;
      for (const back of [false, true]) {
        const X = x * c + surfaceZ(x, y, back) * s;
        lo = Math.min(lo, X);
        hi = Math.max(hi, X);
      }
    }
    right.push([hi, y]);
    left.push([lo, y]);
  }
  return [...right, ...left.reverse()];
}

const MOODS: Record<
  Mood,
  {
    lift: number;
    inner: number;
    open: number;
    lid: number;
    smile: number;
    curve: number;
    mouth: number;
  }
> = {
  calm: { lift: 0, inner: 0, open: 1, lid: 0.1, smile: 0, curve: 0.25, mouth: 0 },
  smile: { lift: 1, inner: 0, open: 0.9, lid: 0.05, smile: 1.2, curve: 1.6, mouth: 0 },
  wonder: { lift: 6, inner: 1.5, open: 1.35, lid: 0, smile: 0, curve: 0, mouth: 0.6 },
  worry: { lift: 2.5, inner: 6.5, open: 1.1, lid: 0.05, smile: 0, curve: -0.8, mouth: 0 },
  sad: { lift: 0.5, inner: 6.5, open: 0.85, lid: 0.45, smile: 0, curve: -1.3, mouth: 0 },
  fear: { lift: 7, inner: 5, open: 1.5, lid: 0, smile: 0, curve: -0.8, mouth: 0.9 },
  focus: { lift: -1.5, inner: -2, open: 0.88, lid: 0.25, smile: 0, curve: -0.05, mouth: 0 },
};

function Head({
  look,
  yaw,
  mood,
  gaze,
  blink,
  part = 'all',
}: {
  look: Look;
  yaw: number;
  mood: Mood;
  gaze: Pt;
  blink: number;
  /** 'back' is long hair and a bun, drawn behind the body; 'front' is the rest. */
  part?: 'all' | 'back' | 'front';
}) {
  const id = uid();
  const a = clamp(yaw, -90, 90) * DEG;
  const sy = Math.sin(a);
  const dir = sy < 0 ? -1 : 1;
  const ca0 = Math.cos(a);
  const outline = headOutline(a);
  const face = through(outline);
  // A front-view point on the face (x0, y) turns with the head: where it lands, and how much of
  // it faces us (1 straight on, 0 at the edge). `inset` sinks it in (the eyes sit in sockets).
  const px = (x0: number, y = 1, inset = 0) => x0 * ca0 + (surfaceZ(x0, y) - inset) * sy;
  const vis = (x0: number, y = 1) => Math.max(-1, Math.min(1, px(x0 + 0.5, y) - px(x0 - 0.5, y)));
  const M = MOODS[mood];
  const skin = look.skin;
  const old = look.age === 'old';
  const kid = look.age === 'child';
  const isF = look.sex === 'f';

  // Eyes: almond shapes mapped point by point, so the far eye narrows as the head turns.
  const eye = (side: number) => {
    const cx0 = side * 16.5;
    const v = vis(cx0);
    // The far eye goes behind the nose before it can thin into a sliver.
    if (v < 0.3) return null;
    const rx = (kid ? 9.5 : 9) * 1;
    const ry = (kid ? 6 : 4.8) * M.open * (1 - 0.9 * blink);
    const y = 1;
    const mp = (x: number) => px(x, y, 1);
    const xl = mp(cx0 - rx);
    const xr = mp(cx0 + rx);
    const xm = mp(cx0);
    const lid = M.lid;
    const almond = `M ${xl} ${y + 0.5} Q ${mp(cx0 - 2)} ${y - ry * 1.5} ${xr} ${y - 0.5} Q ${mp(cx0 + 1)} ${y + ry * 1.1} ${xl} ${y + 0.5} Z`;
    const ir = (kid ? 4.8 : 4.4) * (M.open > 1.2 ? 0.9 : 1);
    const ix = xm + gaze[0] * v;
    const iy = y + gaze[1] + 0.3;
    const sq = Math.max(0.55, v);
    const cid = `${id}e${side}`;
    return (
      <g key={side}>
        <defs>
          <clipPath id={cid}>
            <path d={almond} />
          </clipPath>
        </defs>
        <path d={almond} fill={F.eyeWhite} />
        <g clipPath={`url(#${cid})`}>
          <g transform={`translate(${ix} ${iy}) scale(${sq} 1)`}>
            <circle r={ir} fill={F.iris} />
            <circle cx={ir * 0.2} cy={ir * 0.25} r={ir * 0.6} fill={F.irisLight} opacity={0.5} />
            <circle r={ir * 0.48} fill={F.pupil} />
            <circle cx={-ir * 0.35} cy={-ir * 0.4} r={ir * 0.28} fill={F.eyeWhite} />
          </g>
          {/* the upper lid's shadow, lower when tired or sad */}
          <path
            d={`M ${xl - 2} ${y - ry - 2} H ${xr + 2} V ${y - ry * (0.45 - lid * 1.2)} Q ${xm} ${y - ry * (0.95 - lid * 1.4)} ${xl - 2} ${y - ry * (0.45 - lid * 1.2)} Z`}
            fill={skin.shade}
            opacity={0.35 + lid * 0.9}
          />
          {M.smile > 0 && (
            <path
              d={`M ${xl - 2} ${y + ry + 2} Q ${xm} ${y + ry - 2.6 * 1.6 * M.smile} ${xr + 2} ${y + ry + 2} Z`}
              fill={skin.light}
            />
          )}
        </g>
        <path
          d={`M ${xl - 0.5} ${y + 0.6} Q ${mp(cx0 - 2)} ${y - ry * 1.55} ${xr + 0.5} ${y - 0.6}`}
          stroke={F.lid}
          strokeWidth={1.8}
          strokeLinecap="round"
          fill="none"
        />
        {isF && !kid && (
          <path
            d={`M ${side > 0 ? xr : xl} ${y - 0.5} l ${(side > 0 ? 3 : -3) * Math.max(0.3, v)} -2.6`}
            stroke={F.lid}
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        )}
        {/* the crease above the eye, and lines at its corner when old */}
        <path
          d={`M ${mp(cx0 - rx + 1.5)} ${y - ry - 2.2} Q ${mp(cx0 - 1)} ${y - ry * 2.1} ${mp(cx0 + rx - 1)} ${y - ry - 1.6}`}
          stroke={skin.shade}
          strokeWidth={1}
          strokeLinecap="round"
          fill="none"
          opacity={0.8}
        />
        {old && (
          <path
            d={`M ${mp(cx0 + side * (rx + 2))} ${y + 1} l ${side * 4 * v} -2 M ${mp(cx0 + side * (rx + 2))} ${y + 3} l ${side * 4 * v} 2 M ${mp(cx0 - 5)} ${y + ry + 3} Q ${xm} ${y + ry + 5} ${mp(cx0 + 5)} ${y + ry + 3}`}
            stroke={F.wrinkle}
            strokeWidth={0.9}
            fill="none"
            opacity={0.7}
          />
        )}
      </g>
    );
  };

  const brow = (side: number) => {
    const inner = side * 7;
    const outer = side * 25;
    // Hidden only once the middle of the brow has turned away (the far brow near profile).
    if (vis(side * 15, -12) < 0.2) return null;
    const yb = -12 - M.lift;
    const yi = yb + 1.6 - M.inner;
    const yo = yb + 1.2 + M.inner * 0.45;
    const arch = M.inner > 2 ? 0 : -2.5;
    const mid = side * 15;
    const bx = (x0: number) => px(x0, -12);
    const xo = vis(outer, -12) > 0.3 ? bx(outer) : bx(side * 19);
    return (
      <path
        key={side}
        d={`M ${bx(inner)} ${yi} Q ${bx(mid)} ${(yi + yo) / 2 - 3.5 + arch} ${xo} ${yo} Q ${bx(mid)} ${(yi + yo) / 2 - 1 + arch} ${bx(inner)} ${yi + 2.2} Z`}
        fill={
          look.hair === 'bald'
            ? skin.shade
            : old
              ? mix(look.hairTone.shade, F.grey, 0.4)
              : look.hairTone.shade
        }
      />
    );
  };

  // The ear on the near side; the far one hides behind the head once turned.
  const ear = (side: number, over: boolean) => {
    const angE = side * (Math.PI / 2) + a;
    const c = Math.cos(angE);
    if (c < -0.25) return null;
    if (over !== c > 0.3) return null;
    const ex = side * rowAt(6).w * ca0 - 9 * sy;
    const w = 3 + 5 * Math.max(0, c);
    return (
      <g key={side}>
        <path d={ell(ex, 6, w, 11)} fill={c > 0.4 ? skin.fill : skin.shade} />
        <path d={ell(ex, 6, w * 0.45, 6)} fill={F.skinDeep} opacity={0.35} />
        {look.earrings && <circle cx={ex} cy={19} r={2.6} fill={F.gold} />}
      </g>
    );
  };

  // The mouth, mapped round like the eyes; its corners curve with the mood.
  const my = 32;
  const mw = (kid ? 8 : 11) * (1 + 0.12 * M.smile);
  const mx = (x0: number) => px(x0, 31);
  const lc = mx(-mw);
  const rc = mx(mw);
  const mc = mx(0);
  const cv = M.curve * 3;
  // Each corner lifts by how much of it faces us, so a turned smile never curls into a hook.
  const cvl = cv * Math.max(0.2, vis(-mw, 31));
  const cvr = cv * Math.max(0.2, vis(mw, 31));
  const turned = Math.abs(sy) > 0.4;
  const ca = Math.max(0.35, Math.cos(a));
  const smileMouth = (
    <g>
      <path
        d={`M ${lc} ${my - 2 - cv} Q ${mc} ${my + 1} ${rc} ${my - 2 - cv} Q ${mc} ${my + 9} ${lc} ${my - 2 - cv} Z`}
        fill={F.mouth}
      />
      <path
        d={`M ${lc + 2 * ca} ${my - 1.5 - cv * 0.85} Q ${mc} ${my + 1.6} ${rc - 2 * ca} ${my - 1.5 - cv * 0.85} L ${rc - 3 * ca} ${my + 0.4 - cv * 0.5} Q ${mc} ${my + 4} ${lc + 3 * ca} ${my + 0.4 - cv * 0.5} Z`}
        fill={F.teeth}
      />
      <path
        d={`M ${mx(-mw * 0.55)} ${my + 7.4} Q ${mc} ${my + 10.5} ${mx(mw * 0.55)} ${my + 7.4} Q ${mc} ${my + 8.6} ${mx(-mw * 0.55)} ${my + 7.4} Z`}
        fill={F.lipsLight}
      />
    </g>
  );
  const mouth =
    M.smile > 0 && M.mouth === 0 && !turned ? (
      smileMouth
    ) : M.mouth > 0 ? (
      <g>
        <path
          d={ell(mc, my + 1.5, (4 + 2 * M.mouth) * Math.max(0.4, Math.cos(a)), 3 + 4 * M.mouth)}
          fill={F.lips}
        />
        <path
          d={ell(mc, my + 2, (2.8 + 1.6 * M.mouth) * Math.max(0.4, Math.cos(a)), 2 + 3.4 * M.mouth)}
          fill={F.mouth}
        />
      </g>
    ) : (
      <g>
        <path
          d={`M ${lc} ${my - 1 - cvl} Q ${mx(-mw / 2)} ${my - 3.5} ${mc} ${my - 2} Q ${mx(mw / 2)} ${my - 3.5} ${rc} ${my - 1 - cvr} Q ${mc} ${my + 0.6} ${lc} ${my - 1 - cvl} Z`}
          fill={F.lips}
        />
        <path
          d={`M ${lc} ${my - 1 - cvl} Q ${mc} ${my + 1.8 - cv * 0.3} ${rc} ${my - 1 - cvr} Q ${mx(mw * 0.55)} ${my + 6} ${mc} ${my + 6.2} Q ${mx(-mw * 0.55)} ${my + 6} ${lc} ${my - 1 - cvl} Z`}
          fill={F.lipsLight}
        />
        <path
          d={`M ${lc - 1} ${my - 1.6 - cvl} Q ${mc} ${my + 2.4 - cv * 0.4} ${rc + 1} ${my - 1.6 - cvr}`}
          stroke={F.mouth}
          strokeWidth={1.1}
          strokeLinecap="round"
          fill="none"
        />
      </g>
    );

  // The nose: its far edge as a soft line (where it stands against the cheek), a shadow beside
  // it, the nostrils and the tip catching the light; all from the same shape as the outline.
  const noseEdge: Pt[] = [];
  for (let y = 4; y <= 20; y += 2) {
    let best = -Infinity;
    const nw = table(NOSE_W, y);
    for (let k = -6; k <= 6; k++) {
      const X = (px((k / 6) * nw, y) - px(0, y)) * dir;
      best = Math.max(best, X);
    }
    noseEdge.push([px(0, y) + best * dir, y]);
  }
  const turnK = Math.abs(sy);
  const tipAt: Pt = [px(-0.8, 15), 15];
  const nose = (
    <g>
      <defs>
        <filter id={`${id}n`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={1.2} />
        </filter>
      </defs>
      {turnK < 0.25 ? (
        <path
          d={`M ${px(2, -6)} -6 Q ${px(6, 6)} 6 ${px(6, 17)} 17 Q ${px(3, 15)} 15 ${px(1, 12)} 12 Z`}
          fill={skin.shade}
          opacity={0.6}
        />
      ) : (
        <path
          d={`${through(noseEdge, false)} ${noseEdge
            .slice()
            .reverse()
            .map((p) => `L ${(p[0] + dir * (2 + 5 * turnK)).toFixed(1)} ${p[1]}`)
            .join(' ')} Z`}
          fill={skin.shade}
          opacity={0.35}
          filter={`url(#${id}n)`}
        />
      )}
      {turnK > 0.12 && (
        <path
          d={through(noseEdge.slice(1), false)}
          stroke={F.skinDeep}
          strokeWidth={1.3}
          strokeLinecap="round"
          fill="none"
          opacity={0.7}
        />
      )}
      <path
        d={`M ${px(-6.5, 18.5)} 18.5 Q ${px(-7, 22)} 22 ${px(-3, 22.5)} 22.5 Q ${px(0, 24)} 24 ${px(3, 22.5)} 22.5 Q ${px(7, 22)} 22 ${px(6.5, 18.5)} 18.5`}
        stroke={F.skinDeep}
        strokeWidth={1.3}
        strokeLinecap="round"
        fill="none"
        opacity={1 - 0.6 * turnK}
      />
      {[-3.4, 3.4].map((x0) =>
        vis(x0, 20.8) > 0.3 ? (
          <path
            key={x0}
            d={ell(px(x0, 20.8), 20.8, 1.6 * Math.max(0.5, vis(x0, 20.8)), 1)}
            fill={F.skinDeep}
          />
        ) : null,
      )}
      <circle
        cx={tipAt[0] - 1.5 * sy}
        cy={tipAt[1]}
        r={1.8 - 0.5 * turnK}
        fill={skin.light}
        opacity={0.9 - 0.3 * turnK}
      />
    </g>
  );

  // Hair: a cap over the head above a hairline that goes round the head with the turn.
  const hairline = (
    look.hair === 'short'
      ? [
          [0, -42],
          [18, -44],
          [34, -40],
          [50, -33],
          [62, -26],
          [72, -12],
          [82, -1],
          [88, -3],
          [96, -9],
          [106, -5],
          [118, 8],
          [130, 18],
          [180, 24],
        ]
      : [
          [0, -44],
          [18, -46],
          [36, -42],
          [50, -36],
          [64, -29],
          [78, -22],
          [90, -18],
          [100, -14],
          [110, 0],
          [122, 18],
          [180, 28],
        ]
  ) as Pt[];
  const lineAt = (deg: number) => {
    const u = Math.abs(((deg + 540) % 360) - 180);
    for (let i = 1; i < hairline.length; i++) {
      const p = hairline[i - 1] as Pt;
      const q = hairline[i] as Pt;
      if (u <= q[0]) return lerp(p[1], q[1], (u - p[0]) / (q[0] - p[0]));
    }
    return (hairline[hairline.length - 1] as Pt)[1];
  };
  const hl: Pt[] = [];
  for (let d = -180; d <= 180; d += 4) {
    const g = d * DEG + a;
    if (Math.cos(g) < -0.05) continue;
    // A point on the skull at angle d round the head, at the hairline's height there.
    const y = lineAt(d);
    const r = rowAt(y);
    const zm = clamp(WIDEST, r.zb + 1, r.zf - 1);
    const x = r.w * Math.sin(d * DEG) * 1.04;
    const cz = Math.cos(d * DEG);
    const z = zm + (cz >= 0 ? (r.zf - zm) * cz : (zm - r.zb) * cz) * 1.04;
    hl.push([x * ca0 + z * sy, y]);
  }
  hl.sort((p, q) => p[0] - q[0]);
  const hairClip = `M -80 -120 L 80 -120 L 80 ${(hl[hl.length - 1] as Pt)[1]} ${hl
    .slice()
    .reverse()
    .map((p) => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
    .join(' ')} L -80 ${(hl[0] as Pt)[1]} Z`;
  const vol = look.hair === 'short' ? 1.8 : 1.5;
  const hairCap = through(
    outline.map(
      ([x, y]) =>
        [x * (1.06 + 0.02 * vol) - 2 * sy, y < 0 ? y * (1.08 + 0.04 * vol) - 2 : y * 1.03] as Pt,
    ),
  );
  const ht = old ? GREY : look.hairTone;
  const bunX = -30 * sy;
  const back = (
    <g>
      {look.hair === 'bun' && (
        <Toned
          d={ell(bunX, -64 + 6 * Math.abs(sy), 20, 17)}
          fill={ht.fill}
          shade={ht.shade}
          light={ht.light}
          size={20}
        />
      )}
      {look.hair === 'long' && (
        <Toned
          d={through([
            [-42 - 8 * sy, -30],
            [-30 - 16 * sy, -64],
            [10 - 16 * sy, -66],
            [40 - 16 * sy, -36],
            [46 - 24 * sy, 20],
            [44 - 30 * sy, 74],
            [30 - 34 * sy, 92],
            [12 - 34 * sy, 80],
            [-14 - 34 * sy, 82],
            [-34 - 32 * sy, 92],
            [-48 - 26 * sy, 64],
            [-48 - 20 * sy, 10],
          ])}
          fill={ht.shade}
          shade={mix(ht.shade, RZ.deep, 0.35)}
          light={ht.fill}
          size={40}
        />
      )}
    </g>
  );
  const capId = `${id}h`;
  const front =
    look.hair === 'bald' ? null : (
      <g>
        <defs>
          <clipPath id={capId}>
            <path d={hairClip} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${capId})`}>
          <Toned d={hairCap} fill={ht.fill} shade={ht.shade} light={ht.light} size={30} />
          <defs>
            <clipPath id={`${capId}c`}>
              <path d={hairCap} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${capId}c)`}>
            {/* combed back from the hairline: a few soft strands, and a sheen where the light falls */}
            {(look.hair === 'short' ? [] : [-20, -7, 7, 20]).map((x0, i) =>
              vis(x0, -40) > 0.15 ? (
                <path
                  key={i}
                  d={`M ${px(x0, -40)} ${lineAt(Math.asin(clamp(x0 / 37, -1, 1)) / DEG) - 1} Q ${px(x0 * 0.7, -52) - 6 * sy} -58 ${px(x0 * 0.3, -56) - 16 * sy} -66`}
                  stroke={i % 2 ? ht.light : ht.shade}
                  strokeWidth={1.1}
                  strokeLinecap="round"
                  fill="none"
                  opacity={0.35}
                />
              ) : null,
            )}
            <path
              d={`M ${px(-22, -50) - 6 * sy} -50 Q ${px(-4, -56) - 8 * sy} -64 ${px(14, -54) - 10 * sy} -56`}
              stroke={ht.light}
              strokeWidth={3}
              strokeLinecap="round"
              fill="none"
              opacity={0.22}
            />
          </g>
        </g>
      </g>
    );

  const fid = `${id}f`;
  if (part === 'back') return back;
  return (
    <g>
      {part === 'all' && back}
      {ear(-1, false)}
      {ear(1, false)}
      <Toned d={face} fill={skin.fill} shade={skin.shade} light={skin.light} size={40} />
      <defs>
        <clipPath id={fid}>
          <path d={face} />
        </clipPath>
        <filter id={`${id}s`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={3.2} />
        </filter>
      </defs>
      <g clipPath={`url(#${fid})`}>
        <g filter={`url(#${id}s)`} opacity={0.45}>
          {vis(-17) > 0 && (
            <path d={ell(px(-17, -2), -2, 12 * vis(-17), 8)} fill={skin.shade} opacity={0.6} />
          )}
          {vis(17) > 0 && (
            <path d={ell(px(17, -2), -2, 12 * vis(17), 8)} fill={skin.shade} opacity={0.75} />
          )}
          {vis(22, 24) > 0.2 && (
            <path
              d={`M ${px(16, 14)} 14 Q ${px(30, 20)} 20 ${px(27, 36)} 36 Q ${px(22, 28)} 28 ${px(12, 25)} 25 Z`}
              fill={skin.shade}
            />
          )}
          {/* the far side of the face falls into shade as it turns away */}
          {Math.abs(sy) > 0.2 && (
            <path
              d={ell(px(-dir * 40, 4) - dir * 22, 4, 24, 60)}
              fill={skin.shade}
              opacity={Math.min(0.8, Math.abs(sy) * 0.9)}
            />
          )}
        </g>
        <g filter={`url(#${id}s)`}>
          {[-23, 23].map((x0) =>
            vis(x0) > 0.1 ? (
              <circle
                key={x0}
                cx={px(x0, 20)}
                cy={20}
                r={7 * Math.max(0.5, vis(x0))}
                fill={F.blush}
                opacity={0.32}
              />
            ) : null,
          )}
        </g>
        {old && (
          <path
            d={`M ${px(-14, 22)} 22 Q ${px(-16, 30)} 30 ${px(-13, 37)} 37 M ${px(14, 22)} 22 Q ${px(16, 30)} 30 ${px(13, 37)} 37 M ${px(-12, -24)} -24 Q ${px(0, -27)} -27 ${px(12, -24)} -24`}
            stroke={F.wrinkle}
            strokeWidth={1}
            fill="none"
            opacity={0.55}
          />
        )}
        {look.beard && (
          <path
            d={through(
              outline
                .filter((p) => p[1] > 14)
                .map(([x, y]) => [x * 1.02, y + 3] as Pt)
                .concat([
                  [px(-9, 39), 39],
                  [px(0, 41), 41],
                  [px(9, 39), 39],
                ]),
            )}
            fill={mix(look.hairTone.fill, look.skin.shade, 0.25)}
            opacity={0.7}
          />
        )}
      </g>
      <defs>
        <clipPath id={`${id}in`}>
          <path d={face} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}in)`}>
        {eye(-1)}
        {eye(1)}
        {brow(-1)}
        {brow(1)}
        {nose}
        {mouth}
      </g>
      {look.glasses && (
        <g stroke={RZ.ink} strokeWidth={1.6} fill={RZ.haze} fillOpacity={0.12}>
          {[-1, 1].map((side) =>
            vis(side * 16.5) > 0.12 ? (
              <path
                key={side}
                d={ell(px(side * 16.5, 1), 1, 11 * Math.max(0.35, vis(side * 16.5)), 8.5)}
              />
            ) : null,
          )}
          <path d={`M ${px(-6, 0)} 0 Q ${px(0, -3)} -3 ${px(6, 0)} 0`} fill="none" />
        </g>
      )}
      {front}
      {ear(-1, true)}
      {ear(1, true)}
    </g>
  );
}

// ---- hands and feet --------------------------------------------------------------------------

function Hand({
  at,
  dir,
  len,
  kind,
  skin,
}: {
  at: Pt;
  dir: number;
  len: number;
  kind: 'open' | 'fist' | 'point';
  skin: Tones3;
}) {
  const l = Math.max(0.45, len);
  const shape =
    kind === 'fist'
      ? through([
          [-2, -12],
          [20, -14],
          [32, -6],
          [32, 8],
          [20, 14],
          [-2, 12],
        ])
      : kind === 'point'
        ? through([
            [-2, -11],
            [26, -12],
            [36, -9],
            [66, -8],
            [68, -3],
            [38, 1],
            [32, 12],
            [10, 13],
            [-2, 11],
          ])
        : through([
            [-2, -11],
            [22, -12],
            [40, -9],
            [52, -3],
            [52, 4],
            [40, 9],
            [22, 12],
            [-2, 11],
          ]);
  return (
    <g transform={`translate(${at[0]} ${at[1]}) rotate(${dir}) scale(${l} 1)`}>
      <Toned d={shape} fill={skin.fill} shade={skin.shade} light={skin.light} size={18} />
      {/* the thumb, along the top of the hand */}
      <path
        d={through([
          [8, -8],
          [22, -15],
          [32, -16],
          [34, -11],
          [22, -7],
        ])}
        fill={skin.light}
        opacity={0.9}
      />
      {kind === 'open' && (
        <path
          d="M 30 -7 Q 33 0 30 8"
          stroke={skin.shade}
          strokeWidth={1.4}
          fill="none"
          opacity={0.7}
        />
      )}
    </g>
  );
}

function shoePath(cx: number, ground: number, half: number, toward: number): string {
  // A shoe from heel to toe; `half` is how long it looks (short from the front, long in profile).
  const h = Math.max(15, half);
  const heel = cx - toward * h * 0.55;
  const toe = cx + toward * h;
  return through([
    [heel, ground],
    [heel - toward * 2, ground - 16],
    [cx - toward * h * 0.25, ground - 24],
    [cx + toward * h * 0.35, ground - 16],
    [toe, ground - 8],
    [toe - toward * 2, ground],
  ]);
}

// ---- the person ------------------------------------------------------------------------------

export function RZPerson({
  look,
  pose = POSES.stand,
  yaw = 0,
  mood = 'calm',
  gaze = [0, 0],
  blink = 0,
  t = 0,
  x,
  ground,
  s,
  held,
  shadow = true,
}: {
  look: Look;
  pose?: Pose;
  /** 0 faces us, 45 three-quarter, 90 profile facing right; negative turns the other way. */
  yaw?: number;
  mood?: Mood;
  gaze?: Pt;
  blink?: number;
  /** Seconds, for breathing. */
  t?: number;
  /** Where the feet are, in pixels, and how many pixels a unit (a head is 107 units tall). */
  x: number;
  ground: number;
  s: number;
  /** Something held in the arms (a baby), drawn over the body and under the near hand. */
  held?: (hands: { near: Pt; far: Pt }) => ReactNode;
  shadow?: boolean;
}) {
  const fr = frameOf(yaw);
  const nearSide = yaw >= 0 ? -1 : 1;
  const kid = look.age === 'child';
  const old = look.age === 'old';
  const isF = look.sex === 'f';
  // A child: the same head on a smaller body (about 5 heads tall); an elder stoops a little.
  const bk = kid ? 0.62 : isF ? 1 : 1.04;
  /** A child is rounder: everything a little wider for the size. */
  const wk = kid ? 1.3 : 1;
  const hs = kid ? 1.45 : 1.16;
  const lean = pose.lean + (old ? 7 : 0);
  const breath = Math.sin(t * 1.7);
  const hem = look.top === 'coat' ? 480 : look.top === 'cardigan' ? 440 : 418;
  const R = rings(look).map((r) => ({ ...r, w: r.w * wk, d: r.d * wk }));
  if (hem > 418) {
    const last = R[R.length - 1] as Ring;
    R.push({ y: hem, w: last.w + 4, d: last.d + 4, z: last.z - 2 });
  }
  const hipY = 400;
  const thigh = isF ? 180 : 186;
  const shin = isF ? 162 : 168;
  const upper = isF ? 148 : 156;
  const fore = isF ? 128 : 134;
  const shoulderW = (R[2] as Ring).w - 16;
  const hipW = (isF ? 35 : 33) * wk;

  // The body in its own units (feet at y = hipY + legs), then scaled for a child.
  const body = (p: V3): V3 => leanAt(p, lean, hipY);
  const legs = { near: pose.legNear, far: pose.legFar };
  const legOf = (side: number, limb: Limb) => {
    const hip: V3 = [side * hipW, hipY, 0];
    const d1 = dirOf(limb.swing, limb.spread, side);
    const knee = add(hip, d1, thigh);
    const d2 = dirOf(limb.swing - limb.bend, limb.spread * 0.5, side);
    const ankle = add(knee, d2, shin);
    return { hip, knee, ankle };
  };
  const armOf = (side: number, limb: Limb) => {
    const sh = body([side * shoulderW, 120 + breath * 0.8, -4]);
    const d1 = dirOf(limb.swing, limb.spread, side);
    const elbow = add(sh, d1, upper);
    // The forearm bends forward from the upper arm, then turns in across the body by `across`.
    const f0 = dirOf(limb.swing + limb.bend, limb.spread * 0.5, side);
    const ac = (limb.across ?? 0) * DEG;
    const be = -side * ac;
    const d2: V3 = [
      f0[0] * Math.cos(be) + f0[2] * Math.sin(be),
      f0[1],
      -f0[0] * Math.sin(be) + f0[2] * Math.cos(be),
    ];
    const wrist = add(elbow, d2, fore);
    return { sh, elbow, wrist, d2 };
  };
  const legN = legOf(nearSide, legs.near);
  const legF = legOf(-nearSide, legs.far);
  const armN = armOf(nearSide, pose.armNear);
  const armF = armOf(-nearSide, pose.armFar);
  // Stand on the ground: the lowest ankle sits 14 above it.
  const footY = Math.max(legN.ankle[1], legF.ankle[1]) + 14;

  const P2 = (p: V3): Pt => {
    const q = fr.P(p);
    return [q[0], q[1]];
  };
  const D = (p: V3) => fr.P(p)[2];

  // The torso outline from the rings, turned and leaned.
  const torso = (top: number, bottom: number, grow = 0) => {
    const rs = R.filter((r) => r.y >= top - 1 && r.y <= bottom + 1);
    const right: Pt[] = [];
    const left: Pt[] = [];
    rs.forEach((r) => {
      const w = r.w + grow;
      const d = r.d + grow;
      const e = Math.hypot(w * fr.cosY, d * fr.sinY);
      const c = body([0, r.y, r.z]);
      const X = c[2] * fr.sinY;
      right.push([X + e, c[1]]);
      left.push([X - e, c[1]]);
    });
    return through([...right, ...left.reverse()]);
  };
  const frontAt = (y: number) => {
    // The middle of the chest at height y: the front of the ring there.
    let r0 = R[0] as Ring;
    let r1 = R[R.length - 1] as Ring;
    for (let i = 1; i < R.length; i++)
      if ((R[i] as Ring).y >= y) {
        r0 = R[i - 1] as Ring;
        r1 = R[i] as Ring;
        break;
      }
    const u = clamp((y - r0.y) / (r1.y - r0.y || 1));
    const z = lerp(r0.z + r0.d, r1.z + r1.d, u);
    return body([0, y, z]);
  };
  const T = look.topTone;
  const B = look.bottomTone;
  const skin = look.skin;

  const legDraw = (lg: ReturnType<typeof legOf>, side: number) => {
    const pts = [P2(lg.hip), P2(lg.knee), P2(lg.ankle)];
    const skirt = look.bottom === 'skirt';
    const toward = fr.sinY === 0 ? side * 0.001 : Math.sign(fr.sinY);
    const half = 34 * Math.abs(fr.sinY) + 6;
    const ank = pts[2] as Pt;
    const shoe = shoePath(
      ank[0] + 8 * fr.sinY,
      ank[1] + 14,
      half,
      Math.abs(fr.sinY) < 0.2 ? side : toward,
    );
    return (
      <g key={side}>
        {skirt ? (
          <Toned
            d={tube(pts, [24 * wk, 17 * wk, 10 * wk])}
            fill={skin.fill}
            shade={skin.shade}
            light={skin.light}
            size={30}
          />
        ) : (
          <Toned
            d={tube(pts, [(isF ? 28 : 29) * wk, 22 * wk, 17 * wk])}
            fill={B.fill}
            shade={B.shade}
            light={B.light}
            size={40}
          />
        )}
        <Toned
          d={shoe}
          fill={look.shoes}
          shade={mix(look.shoes, RZ.deep, 0.5)}
          light={mix(look.shoes, RZ.haze, 0.25)}
          size={14}
        />
      </g>
    );
  };
  const armDraw = (ar: ReturnType<typeof armOf>, side: number, kind: 'open' | 'fist' | 'point') => {
    const pts = [P2(ar.sh), P2(ar.elbow), P2(ar.wrist)];
    const short = look.top === 'tee';
    const w = P2(ar.wrist);
    const e = P2(ar.elbow);
    const dirDeg = (Math.atan2(w[1] - e[1], w[0] - e[0]) * 180) / Math.PI;
    const projLen = Math.hypot(w[0] - e[0], w[1] - e[1]) / fore;
    const sleeveEnd: Pt = [lerp(e[0], w[0], 0.92), lerp(e[1], w[1], 0.92)];
    const sh = pts[0] as Pt;
    return (
      <g key={side}>
        <Toned
          d={tube(pts, [15 * wk, 11 * wk, 8 * wk])}
          fill={skin.fill}
          shade={skin.shade}
          light={skin.light}
          size={22}
        />
        {short ? (
          <Toned
            d={tube([sh, [lerp(sh[0], e[0], 0.5), lerp(sh[1], e[1], 0.5)]], [19 * wk, 16 * wk])}
            fill={T.fill}
            shade={T.shade}
            light={T.light}
            size={26}
          />
        ) : (
          <Toned
            d={tube([sh, e, sleeveEnd], [19 * wk, 16 * wk, 13 * wk])}
            fill={T.fill}
            shade={T.shade}
            light={T.light}
            size={30}
          />
        )}
        <g transform={`translate(${w[0]} ${w[1]}) scale(${wk}) translate(${-w[0]} ${-w[1]})`}>
          <Hand at={w} dir={dirDeg} len={projLen} kind={kind} skin={skin} />
        </g>
      </g>
    );
  };

  // The head sits on the neck, leaned with the body and nodded on top.
  const neckTop = body([0, 66, 4]);
  const headC = (() => {
    const a = (lean + pose.nod) * DEG;
    const c = neckTop;
    // From the neck to the middle of the head, tipped forward by the nod.
    const up = 54 * hs;
    return [c[0], c[1] - up * Math.cos(a), c[2] + up * Math.sin(a)] as V3;
  })();
  const hc = P2(headC);
  const headYaw = yaw + pose.headTurn;
  const tilt =
    (pose.nod * 0.15 + lean * 0.1) * (Math.abs(fr.sinY) > 0.3 ? Math.sign(fr.sinY) : 0) * 2;

  // The neck: from under the chin to the collar.
  const nb = P2(body([0, 96, 0]));
  const nOff = -5 * fr.sinY;
  const nw = Math.hypot(15 * fr.cosY, 20 * fr.sinY);
  const nk = kid ? 0.8 : isF ? 1 : 1.18;
  const neck = `M ${hc[0] + nOff - nw * nk} ${hc[1] + 26 * hs} L ${nb[0] + nOff - nw * nk - 2} ${nb[1]} L ${nb[0] + nOff + nw * nk + 2} ${nb[1]} L ${hc[0] + nOff + nw * nk} ${hc[1] + 26 * hs} Z`;

  // The top: its body, its hem, its collar and buttons down the middle (when the front shows).
  const topShape = torso(84, hem, 5);
  const fC = fr.cosY;
  const mid = [140, 200, 260, 320, 380].map((y) => P2(frontAt(y)));
  const collar = (() => {
    const l = P2(body([-16, 90, 14]));
    const r = P2(body([16, 90, 14]));
    const v = P2(frontAt(look.top === 'shirt' ? 132 : 170));
    return { l, r, v };
  })();

  // Legs under the hem (the coat and cardigan reach the hips).
  const pelvis = torso(362, 418, -3);
  // A skirt from the waist past the knees, following the thighs (it lies on the lap when sitting).
  const skirtShape = (() => {
    const wt = Math.hypot(54 * wk * fr.cosY, 30 * wk * fr.sinY);
    const top = P2(body([0, 300, 0]));
    const hemOf = (lg: { knee: V3; ankle: V3; hip: V3 }) =>
      P2(
        add(
          lg.knee,
          [lg.ankle[0] - lg.knee[0], lg.ankle[1] - lg.knee[1], lg.ankle[2] - lg.knee[2]],
          kid ? 0.05 : look.long ? 0.9 : 0.25,
        ),
      );
    const a = hemOf(legN);
    const b = hemOf(legF);
    const flare = 34 * wk;
    const [l, r] = a[0] < b[0] ? [a, b] : [b, a];
    return through([
      [top[0] - wt, top[1]],
      [top[0] + wt, top[1]],
      [Math.max(r[0], top[0] + wt) + flare, r[1]],
      [(l[0] + r[0]) / 2, Math.max(l[1], r[1]) + 8],
      [Math.min(l[0], top[0] - wt) - flare, l[1]],
    ]);
  })();

  const nearArmBehind = D(armN.elbow) < -15;
  const farArmBehind = D(armF.elbow) < 10 || Math.abs(fr.sinY) > 0.3;
  const kindN = pose.handNear ?? 'open';
  const kindF = pose.handFar ?? 'open';
  const hands = { near: P2(armN.wrist), far: P2(armF.wrist) };

  const scale = s;
  const by = footY;
  return (
    <g transform={`translate(${x} ${ground}) scale(${scale}) scale(${bk}) translate(0 ${-by})`}>
      {shadow && (
        <CoverSoft amount={8}>
          <ellipse
            cx={0}
            cy={by - 4}
            rx={110 + 40 * Math.abs(fr.sinY)}
            ry={16}
            fill={RZ.deep}
            opacity={0.5}
          />
        </CoverSoft>
      )}
      <g transform={`translate(${hc[0]} ${hc[1]}) rotate(${tilt}) scale(${hs})`}>
        <Head look={look} yaw={headYaw} mood={mood} gaze={gaze} blink={blink} part="back" />
        {look.hood && <Veil tone={look.hood} yaw={headYaw} back />}
      </g>
      {farArmBehind && armDraw(armF, -nearSide, kindF)}
      {nearArmBehind && armDraw(armN, nearSide, kindN)}
      {D(legF.knee) <= D(legN.knee) ? (
        <g>
          {legDraw(legF, -nearSide)}
          {legDraw(legN, nearSide)}
        </g>
      ) : (
        <g>
          {legDraw(legN, nearSide)}
          {legDraw(legF, -nearSide)}
        </g>
      )}
      {look.bottom === 'trousers' ? (
        <Toned d={pelvis} fill={B.fill} shade={B.shade} light={B.light} size={60} />
      ) : (
        <Toned d={skirtShape} fill={B.fill} shade={B.shade} light={B.light} size={70} />
      )}
      <path d={neck} fill={skin.shade} />
      {/* the top */}
      <Toned d={topShape} fill={T.fill} shade={T.shade} light={T.light} size={80} />
      {/* the collar or neckline, and the line of buttons, while the front faces us */}
      {fC > 0.15 && (
        <g opacity={clamp(fC * 1.6)}>
          {look.under && (
            <path
              d={`M ${collar.l[0]} ${collar.l[1]} L ${collar.v[0]} ${collar.v[1]} L ${collar.r[0]} ${collar.r[1]} Z`}
              fill={look.under}
            />
          )}
          {look.top === 'shirt' ? (
            <path
              d={`M ${collar.l[0] - 8} ${collar.l[1] - 2} L ${collar.v[0]} ${collar.v[1]} L ${collar.r[0] + 8} ${collar.r[1] - 2} L ${collar.r[0] + 12} ${collar.r[1] + 14} L ${collar.v[0]} ${collar.v[1] + 10} L ${collar.l[0] - 12} ${collar.l[1] + 14} Z`}
              fill={T.light}
            />
          ) : look.top === 'tee' ? (
            <path
              d={`M ${collar.l[0] - 4} ${collar.l[1]} Q ${collar.v[0]} ${collar.l[1] + 26} ${collar.r[0] + 4} ${collar.r[1]}`}
              stroke={T.shade}
              strokeWidth={4}
              fill="none"
            />
          ) : (
            <path
              d={`M ${collar.l[0] - 6} ${collar.l[1]} L ${collar.v[0]} ${collar.v[1] + 6} L ${collar.r[0] + 6} ${collar.r[1]}`}
              stroke={T.shade}
              strokeWidth={6}
              fill="none"
            />
          )}
          {look.top !== 'tee' && (
            <g>
              <path
                d={`M ${collar.v[0]} ${collar.v[1] + 6} ${mid
                  .filter((p) => p[1] > collar.v[1])
                  .map((p) => `L ${p[0]} ${p[1]}`)
                  .join(' ')} L ${P2(frontAt(hem - 10))[0]} ${hem}`}
                stroke={T.shade}
                strokeWidth={3}
                fill="none"
              />
              {mid
                .filter((p) => p[1] > collar.v[1] + 10 && p[1] < hem - 20)
                .map((p, i) => (
                  <circle key={i} cx={p[0] + 4 * fr.cosY} cy={p[1]} r={3} fill={T.shade} />
                ))}
            </g>
          )}
        </g>
      )}
      {held && held(hands)}
      {!farArmBehind && armDraw(armF, -nearSide, kindF)}
      {!nearArmBehind && armDraw(armN, nearSide, kindN)}
      <g transform={`translate(${hc[0]} ${hc[1]}) rotate(${tilt}) scale(${hs})`}>
        <Head look={look} yaw={headYaw} mood={mood} gaze={gaze} blink={blink} part="front" />
        {look.hood && <Veil tone={look.hood} yaw={headYaw} back={false} />}
      </g>
    </g>
  );
}

/** A veil of the 1300s in head units: a cloth over the crown that falls behind the head to the
 * shoulders, the face, chin and neck open. `back` is the fall behind the head (drawn before the
 * body), the front is the band over the crown framing the hairline. It follows the head's turn. */
function Veil({ tone, yaw, back }: { tone: Tones3; yaw: number; back: boolean }) {
  const sy = Math.sin(yaw * DEG);
  const dx = -8 * sy;
  if (back) {
    return (
      <Toned
        d={through([
          [-52 + dx, -36],
          [-32 + dx, -74],
          [6 + dx, -82],
          [44 + dx, -70],
          [58 + dx, -30],
          [62 + dx, 30],
          [72 + 1.5 * dx, 100],
          [84 + 2 * dx, 150],
          [0 + 2 * dx, 166],
          [-84 + 2 * dx, 150],
          [-72 + 1.5 * dx, 100],
          [-62 + dx, 30],
        ])}
        fill={tone.shade}
        shade={mix(tone.shade, RZ.deep, 0.3)}
        light={tone.fill}
        size={50}
      />
    );
  }
  const fx = 22 * sy;
  const band = `M ${-54 + dx} -14 C ${-58 + dx} -66 ${-24 + dx} -86 ${4 + dx} -86 C ${34 + dx} -86 ${62 + dx} -66 ${56 + dx} -14 C ${48 + dx} -30 ${34 + fx} -48 ${fx} -50 C ${-34 + fx} -48 ${-48 + dx} -30 ${-54 + dx} -14 Z`;
  return (
    <g>
      <Toned d={band} fill={tone.fill} shade={tone.shade} light={tone.light} size={30} />
      <path
        d={`M ${-54 + dx} -14 C ${-48 + dx} -30 ${-34 + fx} -48 ${fx} -50 C ${34 + fx} -48 ${48 + dx} -30 ${56 + dx} -14`}
        fill="none"
        stroke={tone.shade}
        strokeWidth={3}
        opacity={0.7}
      />
    </g>
  );
}

export { Head as RZHead };
