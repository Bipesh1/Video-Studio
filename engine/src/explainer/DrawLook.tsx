import type { JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverLight, CoverRim, CoverSoft } from './BiteCover';
import { viewOf } from './Journey';
import type { View } from './Journey';
import {
  MOTHER,
  MOTHER_GUARD,
  MOTHER_GUEST_SPOTS,
  MOTHER_HER,
  MOTHER_HIM,
  MOTHER_MUM_SIZE,
  MOTHER_MUM_X,
  MOTHER_SAINT,
  MOTHER_SON_SIZE,
  MOTHER_SON_X,
  MotherCap,
  MotherFigure,
  MotherKitchenBack,
  MotherListBoard,
  MotherNode,
  MOTHER_LIST,
  MOTHER_POST,
  MotherInside,
  MotherKitchen,
  MotherWomb,
  MotherWombInside,
  motherFrontShape,
  motherSideShape,
} from './MotherWorld';
import type { MotherS } from './MotherWorld';
import { Amoeba } from './SoilWorld';
import type { Tones } from './SoilWorld';

/**
 * The drawing look test of 2026-11-17. Biku: "can we improve more on drawings taking feedbacks
 * from kurzgesagt ... it shouldn't be the same drawing style as kurzgesagt but I believe we need
 * to improve in drawings". Three subjects from "Your Mother Is Still Inside You", three looks:
 *
 * - A: as the Short was made (bodies of identical cells everywhere, dim painted rooms).
 * - B: clean and bold: bright colour fields, big subjects, solid shaded bodies with simple faces,
 *   cells only where they matter (her cells glowing in him), a blurred thing near the camera.
 * - C: cinematic depth: the glowing-cell bodies kept, with faces, closer, one strong light and a
 *   blurred foreground.
 *
 * Subjects: 1 the mother and her son in the kitchen; 2 her cell (the Saint) inside him; 3 the
 * mother pregnant, her belly opened on the baby.
 */
const C = MOTHER;
const L = tokens.drawLook;
const W = 1080;
const H = 1920;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Look = 'a' | 'b' | 'c' | 'd';

const still = (on: string[]): MotherS => ({
  t: 0.6,
  local: 300,
  fps: 30,
  thing: (n: JourneyThing) => (on.includes(n) ? 1 : 0),
  since: (n: JourneyThing) => (on.includes(n) ? 99 : -1e9),
  has: (n: JourneyThing) => on.includes(n),
  word: (n: JourneyThing) => (on.includes(n) ? 1 : 0),
});

// ---- a solid body with one light: a lit rim upper left, a shade rim lower right -----------------

function FlatBody({
  v,
  x,
  shape,
  tones,
  size = 1,
  guests,
  seed,
  children,
}: {
  v: View;
  x: number;
  shape: string[];
  tones: Tones;
  size?: number;
  guests?: Tones;
  seed: number;
  children?: ReactNode;
}) {
  const id = uid();
  const [px, py] = v.P(x, 0);
  const k = v.k * size;
  const parts = (fill: string, dx = 0, dy = 0) => (
    <g transform={`translate(${px + dx * k} ${py + dy * k}) scale(${k})`}>
      {shape.map((d, i) => (
        <path key={i} d={d} fill={fill} />
      ))}
    </g>
  );
  // A faint grain of big, uneven cells: the body is made of cells, but the eye is not asked to
  // read every one.
  const grain: ReactNode[] = [];
  for (let i = 0; i < 70; i++) {
    const lx = -24 + rnd(i, seed) * 48;
    const ly = -178 + rnd(i, seed + 1) * 176;
    const r = (2.2 + 2.6 * rnd(i, seed + 2)) * k;
    grain.push(
      <circle key={i} cx={px + lx * k} cy={py + ly * k} r={r} fill={tones.shade} opacity={0.13} />,
    );
  }
  const lit = guests
    ? MOTHER_GUEST_SPOTS.slice(0, 9).map(([gx, gy], j) => {
        const sx = px + gx * k;
        const sy = py + gy * k;
        const r = 2.3 * k;
        return (
          <g key={j}>
            <circle cx={sx} cy={sy} r={r * 2.6} fill={guests.light} opacity={0.35} />
            <circle cx={sx} cy={sy} r={r} fill={guests.body} />
            <circle cx={sx - r * 0.3} cy={sy - r * 0.32} r={r * 0.38} fill={guests.light} />
          </g>
        );
      })
    : null;
  return (
    <g>
      <defs>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          {parts('#fff')}
        </mask>
        <mask id={`${id}s`} maskUnits="userSpaceOnUse" x={0} y={0} width={v.W} height={v.H}>
          <rect width={v.W} height={v.H} fill="#fff" />
          {parts('#000', -2.4, -1.5)}
        </mask>
      </defs>
      <g mask={`url(#${id}m)`}>
        <rect width={v.W} height={v.H} fill={tones.light} />
        {parts(tones.body, 1.2, 1.2)}
        <g mask={`url(#${id}s)`}>
          <rect width={v.W} height={v.H} fill={tones.shade} />
        </g>
        {grain}
        {lit}
        {children}
      </g>
    </g>
  );
}

/** A simple face on a front-facing head (head centre at (0, -157) in body units). */
function FaceFront({
  v,
  x,
  size,
  tones,
  gaze,
  brows = true,
  eyeY = -157.6,
}: {
  v: View;
  x: number;
  size: number;
  tones: Tones;
  gaze: [number, number];
  brows?: boolean;
  eyeY?: number;
}) {
  const [px, py] = v.P(x, 0);
  const k = v.k * size;
  return (
    <g transform={`translate(${px} ${py}) scale(${k})`}>
      {[-1, 1].map((s) => {
        const cx = s * 3.5;
        return (
          <g key={s}>
            <ellipse cx={cx} cy={eyeY} rx={2.1} ry={2.5} fill={L.eyeWhite} />
            <circle cx={cx + gaze[0]} cy={eyeY + gaze[1]} r={1.25} fill={L.eyeDark} />
            <circle cx={cx + gaze[0] - 0.45} cy={eyeY + gaze[1] - 0.5} r={0.42} fill={L.eyeWhite} />
            {brows && (
              <path
                d={`M ${cx - 1.9} ${eyeY - 3.4} Q ${cx} ${eyeY - 4.5} ${cx + 1.9} ${eyeY - 3.5}`}
                stroke={tones.core}
                strokeWidth={0.75}
                strokeLinecap="round"
                fill="none"
              />
            )}
          </g>
        );
      })}
      <circle cx={-5.4} cy={-153.4} r={1.4} fill={tones.light} opacity={0.55} />
      <circle cx={5.4} cy={-153.4} r={1.4} fill={tones.light} opacity={0.55} />
      <path
        d="M -2 -152 Q 0 -150.3 2 -152"
        stroke={tones.core}
        strokeWidth={0.7}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

/** A face in profile, looking right and down at her belly. */
function FaceSide({ v, x, tones }: { v: View; x: number; tones: Tones }) {
  const [px, py] = v.P(x, 0);
  return (
    <g transform={`translate(${px} ${py}) scale(${v.k})`}>
      <ellipse cx={5.3} cy={-158} rx={1.5} ry={2.1} fill={L.eyeWhite} />
      <circle cx={5.9} cy={-157.3} r={1.05} fill={L.eyeDark} />
      <path
        d="M 3.6 -161.4 Q 5.3 -162.4 7 -161.3"
        stroke={tones.core}
        strokeWidth={0.7}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 6.3 -151.8 Q 7.5 -150.7 8.6 -152"
        stroke={tones.core}
        strokeWidth={0.7}
        strokeLinecap="round"
        fill="none"
      />
      <circle cx={4.6} cy={-153.6} r={1.4} fill={tones.light} opacity={0.5} />
    </g>
  );
}

/** A big leaf right in front of the camera, soft with nearness. */
function NearLeaf({
  x,
  y,
  s,
  lean,
  fill,
}: {
  x: number;
  y: number;
  s: number;
  lean: number;
  fill: string;
}) {
  const tip = [x + lean * s * 0.5, y - s] as const;
  return (
    <CoverSoft amount={14}>
      <path
        d={`M ${x} ${y} Q ${x - s * 0.3 + lean * s * 0.2} ${y - s * 0.55} ${tip[0]} ${tip[1]} Q ${x + s * 0.32 + lean * s * 0.3} ${y - s * 0.45} ${x} ${y} Z`}
        fill={fill}
      />
    </CoverSoft>
  );
}

// ---- subject 1: the kitchen ----------------------------------------------------------------------

function KitchenFlat() {
  const v = viewOf({ x: 0, y: -138, w: 150 }, W, H);
  const vb = viewOf({ x: 0, y: (v.cam.y + 22) / 0.8, w: v.cam.w / 0.8 }, W, H);
  const P = vb.P;
  const [, base] = P(0, 0);
  const [lx, ly] = v.P(0, -206);
  return (
    <g>
      <rect width={W} height={H} fill={L.wall} />
      <CoverLight cx={W * 0.5} cy={H * 0.32} r={900} colour={L.wallLight} strength={0.7} />
      {/* the window between them, dusk outside */}
      <g>
        <rect
          x={P(-34, 0)[0]}
          y={P(0, -212)[1]}
          width={70 * vb.k}
          height={96 * vb.k}
          rx={3 * vb.k}
          fill={L.frame}
        />
        <defs>
          <linearGradient id="dlw" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={L.window} />
            <stop offset="1" stopColor={L.windowLow} />
          </linearGradient>
        </defs>
        <rect
          x={P(-30, 0)[0]}
          y={P(0, -208)[1]}
          width={62 * vb.k}
          height={88 * vb.k}
          fill="url(#dlw)"
        />
        <circle cx={P(16, -190)[0]} cy={P(16, -190)[1]} r={5 * vb.k} fill={L.frame} />
        <rect
          x={P(0, 0)[0]}
          y={P(0, -208)[1]}
          width={2.4 * vb.k}
          height={88 * vb.k}
          fill={L.frame}
        />
      </g>
      {/* the counter and cupboards, a few big shapes */}
      <rect x={0} y={P(0, -94)[1]} width={W} height={base - P(0, -94)[1]} fill={L.cabinet} />
      {[-150, -110, -70, 50, 90, 130].map((cx) => (
        <rect
          key={cx}
          x={P(cx + 3, 0)[0]}
          y={P(0, -82)[1]}
          width={34 * vb.k}
          height={74 * vb.k}
          rx={1.5 * vb.k}
          fill={L.cabinetShade}
          opacity={0.5}
        />
      ))}
      <rect x={0} y={P(0, -100)[1]} width={W} height={7 * vb.k} fill={L.counter} />
      <rect x={0} y={P(0, -94)[1]} width={W} height={2 * vb.k} fill={L.counterShade} />
      <rect x={0} y={base} width={W} height={H - base} fill={L.floor} />
      <rect x={0} y={base} width={W} height={10 * vb.k} fill={L.floorShade} />
      {/* the lamp */}
      <line x1={lx} y1={0} x2={lx} y2={ly} stroke={C.cord} strokeWidth={8} />
      <CoverLight cx={lx} cy={ly + 40} r={420} colour={C.lampGlow} strength={0.5} />
      <path
        d={`M ${lx - 90} ${ly + 40} Q ${lx - 80} ${ly - 30} ${lx} ${ly - 34} Q ${lx + 80} ${ly - 30} ${lx + 90} ${ly + 40} Z`}
        fill={C.lamp}
      />
      <path
        d={`M ${lx + 20} ${ly - 30} Q ${lx + 80} ${ly - 26} ${lx + 90} ${ly + 40} L ${lx + 40} ${ly + 40} Z`}
        fill={C.lampShade}
      />
      <ellipse cx={lx} cy={ly + 42} rx={50} ry={12} fill={C.lampGlow} />
      <FlatBody
        v={v}
        x={MOTHER_MUM_X + 6}
        shape={motherFrontShape(true)}
        tones={MOTHER_HER}
        size={MOTHER_MUM_SIZE}
        guests={MOTHER_HIM}
        seed={11}
      />
      <FaceFront
        v={v}
        x={MOTHER_MUM_X + 6}
        size={MOTHER_MUM_SIZE}
        tones={MOTHER_HER}
        gaze={[0.75, 0.15]}
      />
      <FlatBody
        v={v}
        x={MOTHER_SON_X - 6}
        shape={motherFrontShape(false)}
        tones={MOTHER_HIM}
        size={MOTHER_SON_SIZE}
        guests={MOTHER_HER}
        seed={23}
      />
      <MotherCap v={v} x={MOTHER_SON_X - 6} size={MOTHER_SON_SIZE} />
      <FaceFront
        v={v}
        x={MOTHER_SON_X - 6}
        size={MOTHER_SON_SIZE}
        tones={MOTHER_HIM}
        gaze={[-0.75, 0.2]}
        brows={false}
        eyeY={-156.4}
      />
      <NearLeaf x={-40} y={H + 40} s={720} lean={0.5} fill={L.leafShade} />
      <NearLeaf x={60} y={H + 60} s={560} lean={0.9} fill={L.leaf} />
    </g>
  );
}

function KitchenDepth() {
  const s = still(['her-cells', 'his-cells']);
  const v = viewOf({ x: 0, y: -138, w: 150 }, W, H);
  return (
    <g>
      <MotherKitchen v={v} s={s} />
      <FaceFront
        v={v}
        x={MOTHER_MUM_X}
        size={MOTHER_MUM_SIZE}
        tones={MOTHER_HER}
        gaze={[0.75, 0.15]}
      />
      <FaceFront
        v={v}
        x={MOTHER_SON_X}
        size={MOTHER_SON_SIZE}
        tones={MOTHER_HIM}
        gaze={[-0.75, 0.2]}
        brows={false}
        eyeY={-156.4}
      />
      <CoverLight cx={W * 0.5} cy={H * 0.3} r={800} colour={C.lampGlow} strength={0.25} />
      <NearLeaf x={-40} y={H + 40} s={720} lean={0.5} fill={C.plantShade} />
      <NearLeaf x={60} y={H + 60} s={560} lean={0.9} fill={C.plant} />
    </g>
  );
}

// ---- subject 2: her cell inside him ---------------------------------------------------------------

function InsideFlat() {
  const id = uid();
  // Three depths: small pale cells far off, crisp cells around her, huge soft ones near the camera.
  const far = Array.from({ length: 60 }, (_, i) => ({
    x: rnd(i, 961) * W,
    y: rnd(i, 962) * H,
    r: 26 + rnd(i, 963) * 22,
    i,
  }));
  const mid = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2 + rnd(i, 971);
    const d = 330 + rnd(i, 972) * 420;
    return {
      x: W * 0.5 + Math.cos(a) * d * 0.8,
      y: H * 0.45 + Math.sin(a) * d,
      r: 62 + rnd(i, 973) * 38,
      i,
    };
  });
  const hers = new Set([3, 11, 17]);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx="0.4" cy="0.35" r="0.85">
          <stop offset="0" stopColor={L.insideTop} />
          <stop offset="1" stopColor={L.insideLow} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      <CoverSoft amount={5}>
        {far.map((c) => (
          <g key={c.i} opacity={0.6}>
            <circle cx={c.x} cy={c.y} r={c.r} fill={L.farCell} />
            <circle
              cx={c.x + c.r * 0.15}
              cy={c.y + c.r * 0.1}
              r={c.r * 0.35}
              fill={L.farCellCore}
            />
          </g>
        ))}
      </CoverSoft>
      {mid.map((c) => {
        const t: Tones = hers.has(c.i) ? MOTHER_HER : MOTHER_HIM;
        return (
          <g key={c.i}>
            {hers.has(c.i) && (
              <circle cx={c.x} cy={c.y} r={c.r * 1.6} fill={C.herLight} opacity={0.25} />
            )}
            <circle cx={c.x + 6} cy={c.y + 8} r={c.r} fill={t.shade} />
            <circle cx={c.x - 4} cy={c.y - 5} r={c.r * 0.94} fill={t.body} />
            <circle
              cx={c.x - c.r * 0.35}
              cy={c.y - c.r * 0.38}
              r={c.r * 0.22}
              fill={t.light}
              opacity={0.8}
            />
            <circle
              cx={c.x + c.r * 0.15}
              cy={c.y + c.r * 0.12}
              r={c.r * 0.3}
              fill={t.core}
              opacity={0.85}
            />
          </g>
        );
      })}
      <Amoeba
        cx={W * 0.82}
        cy={H * 0.22}
        R={70}
        i={60}
        t={0.4}
        tones={MOTHER_GUARD}
        dir={2.6}
        stretch={1.15}
      />
      <Amoeba
        cx={W * 0.16}
        cy={H * 0.66}
        R={64}
        i={61}
        t={0.9}
        tones={MOTHER_GUARD}
        dir={-0.4}
        stretch={1.15}
      />
      <CoverLight cx={W * 0.5} cy={H * 0.43} r={420} colour={C.herLight} strength={0.55} />
      <Amoeba
        cx={W * 0.5}
        cy={H * 0.43}
        R={190}
        i={3}
        t={0.5}
        tones={MOTHER_HER}
        who="saint"
        mood="calm"
      />
      <CoverSoft amount={22}>
        <circle cx={-40} cy={H * 0.12} r={260} fill={mix(MOTHER_HIM.shade, MOTHER_HIM.core, 0.4)} />
        <circle
          cx={W + 30}
          cy={H * 0.88}
          r={300}
          fill={mix(MOTHER_HIM.shade, MOTHER_HIM.core, 0.4)}
        />
        <circle
          cx={W * 0.12}
          cy={H + 60}
          r={220}
          fill={mix(MOTHER_HIM.body, MOTHER_HIM.shade, 0.5)}
        />
      </CoverSoft>
    </g>
  );
}

function InsideDepth() {
  const v = viewOf({ x: MOTHER_SAINT.x - 6, y: MOTHER_SAINT.y + 4, w: 150 }, W, H);
  return (
    <g>
      <MotherInside v={v} s={still([])} />
      <CoverLight cx={W * 0.22} cy={H * 0.12} r={900} colour={C.light} strength={0.25} />
      <CoverSoft amount={22}>
        <circle cx={-40} cy={H * 0.14} r={240} fill={MOTHER_HIM.core} />
        <circle cx={W + 30} cy={H * 0.86} r={280} fill={MOTHER_HIM.core} />
      </CoverSoft>
    </g>
  );
}

// ---- subject 3: the mother pregnant ----------------------------------------------------------------

function WombFlat() {
  const id = uid();
  const v = viewOf({ x: 6, y: -120, w: 92 }, W, H);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={L.wombBg} />
          <stop offset="1" stopColor={L.wombBgLow} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      <CoverLight cx={W * 0.62} cy={H * 0.48} r={700} colour={C.lampGlow} strength={0.45} />
      <FlatBody v={v} x={0} shape={motherSideShape(1)} tones={MOTHER_HER} seed={11} />
      <FaceSide v={v} x={0} tones={MOTHER_HER} />
      <MotherWombInside v={v} s={still(['placenta', 'food'])} />
      <NearLeaf x={W + 40} y={H + 40} s={760} lean={-0.6} fill={L.leafShade} />
    </g>
  );
}

function WombDepth() {
  const v = viewOf({ x: 6, y: -120, w: 92 }, W, H);
  return (
    <g>
      <MotherWomb v={v} s={still(['placenta', 'food'])} />
      <FaceSide v={v} x={0} tones={MOTHER_HER} />
      <CoverLight cx={W * 0.62} cy={H * 0.48} r={700} colour={C.lampGlow} strength={0.3} />
      <NearLeaf x={W + 40} y={H + 40} s={760} lean={-0.6} fill={C.plantShade} />
    </g>
  );
}

/** The mother and her son as bodies of glowing cells, her cells lit in him and his in her. */
function Pair({ v }: { v: View }) {
  return (
    <g>
      <MotherFigure
        v={v}
        x={MOTHER_MUM_X}
        tones={MOTHER_HER}
        shape={motherFrontShape(true)}
        size={MOTHER_MUM_SIZE}
        t={0.5}
        seed={11}
        guests={{ tones: MOTHER_HIM, u: 1 }}
      />
      <MotherFigure
        v={v}
        x={MOTHER_SON_X}
        tones={MOTHER_HIM}
        shape={motherFrontShape(false)}
        size={MOTHER_SON_SIZE}
        t={0.5}
        seed={23}
        guests={{ tones: MOTHER_HER, u: 1 }}
      />
      <MotherCap v={v} x={MOTHER_SON_X} size={MOTHER_SON_SIZE} />
    </g>
  );
}

// ---- D: depth, the way B2 was built (Biku, 2026-11-17: "B2 ... looks way good. I need more
// depths in drawing"). Every picture in three planes: far things small, pale and soft in haze;
// the subject sharp and lit in the middle; big soft things right in front of the camera. Plus
// light you can see between the planes (a beam, dust, out-of-focus lights).

/** Out-of-focus lights: soft discs of light at different sizes. */
function Bokeh({
  n,
  seed,
  colour,
  y0,
  y1,
  big,
}: {
  n: number;
  seed: number;
  colour: string;
  y0: number;
  y1: number;
  big: number;
}) {
  return (
    <CoverSoft amount={6}>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, seed) * W}
          cy={y0 + rnd(i, seed + 1) * (y1 - y0)}
          r={big * (0.4 + 0.6 * rnd(i, seed + 2))}
          fill={colour}
          opacity={0.18 + 0.22 * rnd(i, seed + 3)}
        />
      ))}
    </CoverSoft>
  );
}

/** Dust floating in a beam of light: small sharp specks near the subject, a few soft big ones. */
function Dust({
  cx,
  cy,
  w,
  h,
  seed,
}: {
  cx: number;
  cy: number;
  w: number;
  h: number;
  seed: number;
}) {
  return (
    <g>
      {Array.from({ length: 40 }, (_, i) => (
        <circle
          key={i}
          cx={cx + (rnd(i, seed) - 0.5) * w}
          cy={cy + (rnd(i, seed + 1) - 0.5) * h}
          r={1.5 + 3 * rnd(i, seed + 2)}
          fill={L.dust}
          opacity={0.25 + 0.5 * rnd(i, seed + 3)}
        />
      ))}
    </g>
  );
}

/** A beam of light from (x0, y0) widening down to (x1, y1), soft-edged. */
function Beam({
  x0,
  y0,
  x1,
  y1,
  w0,
  w1,
  colour,
  strength,
}: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  w0: number;
  w1: number;
  colour: string;
  strength: number;
}) {
  const id = uid();
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <defs>
        <linearGradient
          id={`${id}b`}
          x1={x0}
          y1={y0}
          x2={x1}
          y2={y1}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={colour} stopOpacity={strength} />
          <stop offset="1" stopColor={colour} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CoverSoft amount={18}>
        <path
          d={`M ${x0 - w0} ${y0} L ${x1 - w1} ${y1} L ${x1 + w1} ${y1} L ${x0 + w0} ${y0} Z`}
          fill={`url(#${id}b)`}
        />
      </CoverSoft>
    </g>
  );
}

/** A city at dusk through the window: two rows of blocks, the far one paler, lit windows. */
function City({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const blocks = (row: number, colour: string, top: number, seed: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const bw = w / 7;
      const bx = x - bw + i * bw * 1.02 + rnd(i, seed) * 8;
      const bh = h * (top + 0.25 * rnd(i, seed + 1));
      const by = y + h - bh;
      return (
        <g key={`${row}${i}`}>
          <rect x={bx} y={by} width={bw * 0.92} height={bh} fill={colour} />
          {Array.from({ length: 6 }, (_, j) =>
            rnd(i * 6 + j, seed + 2) > 0.55 ? (
              <rect
                key={j}
                x={bx + bw * (0.18 + 0.4 * (j % 2))}
                y={by + 10 + Math.floor(j / 2) * bh * 0.22}
                width={bw * 0.18}
                height={bh * 0.08}
                fill={L.cityLight}
                opacity={row ? 0.9 : 0.55}
              />
            ) : null,
          )}
        </g>
      );
    });
  return (
    <g>
      {blocks(0, L.cityFar, 0.45, 981)}
      {blocks(1, L.cityNear, 0.25, 991)}
    </g>
  );
}

function KitchenDeep() {
  const v = viewOf({ x: 0, y: -126, w: 160 }, W, H);
  const vb = viewOf({ x: 0, y: (v.cam.y + 22) / 0.8, w: v.cam.w / 0.8 }, W, H);
  const [bx, by] = vb.P(0, 0);
  const [wx0, wy0] = vb.P(-30, -201);
  const [lx, ly] = v.P(0, -206);
  const [, gy] = v.P(0, 0);
  return (
    <g>
      {/* far: the wall, the window on a city at dusk, the cupboards; soft, in haze */}
      <CoverSoft amount={4}>
        <rect width={W} height={H} fill={L.wallShade} />
        <g transform={`translate(${bx} ${by}) scale(${vb.k})`}>
          <MotherKitchenBack t={0.4} />
        </g>
        <g>
          <defs>
            <clipPath id="dkwin">
              <rect x={wx0} y={wy0} width={64 * vb.k} height={84 * vb.k} />
            </clipPath>
          </defs>
          <g clipPath="url(#dkwin)">
            <City x={wx0} y={wy0 + 30 * vb.k} w={64 * vb.k} h={54 * vb.k} />
          </g>
        </g>
        <rect x={0} y={by} width={W} height={H - by} fill={L.floor} />
      </CoverSoft>
      <rect width={W} height={H} fill={L.haze} opacity={0.22} />
      <CoverLight cx={W * 0.5} cy={H * 0.36} r={760} colour={L.haze} strength={0.45} />
      {/* the lamp's beam falling on the pair, with dust in it */}
      <Beam
        x0={lx}
        y0={ly + 30}
        x1={lx}
        y1={gy}
        w0={70}
        w1={460}
        colour={C.lampGlow}
        strength={0.55}
      />
      <line x1={lx} y1={0} x2={lx} y2={ly} stroke={C.cord} strokeWidth={8} />
      <path
        d={`M ${lx - 90} ${ly + 40} Q ${lx - 80} ${ly - 30} ${lx} ${ly - 34} Q ${lx + 80} ${ly - 30} ${lx + 90} ${ly + 40} Z`}
        fill={C.lamp}
      />
      <path
        d={`M ${lx + 20} ${ly - 30} Q ${lx + 80} ${ly - 26} ${lx + 90} ${ly + 40} L ${lx + 40} ${ly + 40} Z`}
        fill={C.lampShade}
      />
      <ellipse cx={lx} cy={ly + 42} rx={52} ry={12} fill={C.lampGlow} />
      <Dust cx={lx} cy={(ly + gy) / 2} w={520} h={700} seed={41} />
      {/* middle: the two of them, sharp, standing on the floor with their shadows */}
      <ellipse
        cx={v.P(MOTHER_MUM_X, 0)[0]}
        cy={gy}
        rx={150}
        ry={26}
        fill={L.floorShade}
        opacity={0.75}
      />
      <ellipse
        cx={v.P(MOTHER_SON_X, 0)[0]}
        cy={gy}
        rx={160}
        ry={28}
        fill={L.floorShade}
        opacity={0.75}
      />
      <Pair v={v} />
      <FaceFront
        v={v}
        x={MOTHER_MUM_X}
        size={MOTHER_MUM_SIZE}
        tones={MOTHER_HER}
        gaze={[0.75, 0.15]}
      />
      <FaceFront
        v={v}
        x={MOTHER_SON_X}
        size={MOTHER_SON_SIZE}
        tones={MOTHER_HIM}
        gaze={[-0.75, 0.2]}
        brows={false}
        eyeY={-156.4}
      />
      {/* near: the edge of the kitchen table with a mug and a bowl, and leaves, all soft */}
      <CoverSoft amount={16}>
        <rect x={-40} y={H * 0.76} width={W + 80} height={H * 0.3} rx={30} fill={L.table} />
        <rect x={-40} y={H * 0.76} width={W + 80} height={30} rx={15} fill={L.tableLight} />
        <rect x={W * 0.7} y={H * 0.76 - 170} width={140} height={175} rx={26} fill={L.mug} />
        <path
          d={`M ${W * 0.04} ${H * 0.76 + 6} Q ${W * 0.18} ${H * 0.76 + 120} ${W * 0.32} ${H * 0.76 + 6} Z`}
          fill={L.mug}
        />
        <circle cx={W * 0.12} cy={H * 0.76 - 22} r={58} fill={C.fruit} />
        <circle cx={W * 0.23} cy={H * 0.76 - 30} r={56} fill={C.kettle} />
      </CoverSoft>
      <NearLeaf x={W + 60} y={-80} s={-620} lean={0.4} fill={L.leafShade} />
      <Bokeh n={10} seed={51} colour={C.lampGlow} y0={H * 0.05} y1={H * 0.4} big={70} />
    </g>
  );
}

function NodeDeep() {
  const id = uid();
  const v = viewOf({ x: MOTHER_LIST.x - 40, y: MOTHER_LIST.y + 22, w: 190 }, W, H);
  const s = still(['guards', 'writing', 'write-her']);
  const far = Array.from({ length: 70 }, (_, i) => ({
    x: rnd(i, 1001) * W,
    y: rnd(i, 1002) * H,
    r: 18 + rnd(i, 1003) * 18,
    i,
  }));
  const mid = Array.from({ length: 14 }, (_, i) => ({
    x: rnd(i, 1011) * W,
    y: rnd(i, 1012) * H,
    r: 40 + rnd(i, 1013) * 30,
    i,
  }));
  const [gx, gy] = v.P(MOTHER_POST.x, MOTHER_POST.y);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx="0.55" cy="0.4" r="0.85">
          <stop offset="0" stopColor={L.nodeTop} />
          <stop offset="1" stopColor={L.nodeLow} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      {/* far: small pale cells and threads of the gland, soft */}
      <CoverSoft amount={6}>
        {far.map((c) => (
          <g key={c.i} opacity={0.5}>
            <circle cx={c.x} cy={c.y} r={c.r} fill={L.nodeFar} />
            <circle cx={c.x + c.r * 0.15} cy={c.y + c.r * 0.1} r={c.r * 0.35} fill={L.nodeLow} />
          </g>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <path
            key={i}
            d={`M ${rnd(i, 1021) * W} ${rnd(i, 1022) * H} q ${200 * rnd(i, 1023) - 100} 160 ${300 * rnd(i, 1024) - 150} 340`}
            stroke={L.fibre}
            strokeWidth={10}
            fill="none"
            opacity={0.35}
            strokeLinecap="round"
          />
        ))}
      </CoverSoft>
      {/* middle: his cells passing, crisp, of many sizes */}
      {mid.map((c) => (
        <g key={c.i}>
          <circle cx={c.x + 5} cy={c.y + 7} r={c.r} fill={C.himShade} />
          <circle cx={c.x - 3} cy={c.y - 4} r={c.r * 0.94} fill={C.him} />
          <circle
            cx={c.x - c.r * 0.35}
            cy={c.y - c.r * 0.38}
            r={c.r * 0.22}
            fill={C.himLight}
            opacity={0.8}
          />
          <circle
            cx={c.x + c.r * 0.15}
            cy={c.y + c.r * 0.12}
            r={c.r * 0.3}
            fill={C.himCore}
            opacity={0.85}
          />
        </g>
      ))}
      <CoverLight cx={W * 0.62} cy={H * 0.36} r={620} colour={L.haze} strength={0.35} />
      <Amoeba
        cx={gx}
        cy={gy}
        R={27 * v.k}
        i={104}
        t={0.5}
        tones={MOTHER_GUARD}
        dir={0}
        stretch={1.05}
      />
      <MotherListBoard v={v} s={s} />
      <CoverLight
        cx={v.P(14, 52)[0]}
        cy={v.P(14, 52)[1]}
        r={260}
        colour={C.herLight}
        strength={0.5}
      />
      <Amoeba
        cx={v.P(14, 52)[0]}
        cy={v.P(14, 52)[1]}
        R={22 * v.k}
        i={3}
        t={0.5}
        tones={MOTHER_HER}
        who="saint"
        mood="calm"
      />
      {/* near: huge soft cells and a thread of the gland right in front of the camera */}
      <CoverSoft amount={22}>
        <circle cx={W + 40} cy={H * 0.1} r={260} fill={L.nodeLow} />
        <circle cx={-60} cy={H * 0.8} r={300} fill={mix(C.him, L.nodeLow, 0.5)} />
        <path
          d={`M ${-40} ${H * 0.25} Q ${W * 0.3} ${H * 0.4} ${W * 0.1} ${H + 40}`}
          stroke={L.fibre}
          strokeWidth={46}
          fill="none"
          opacity={0.6}
        />
      </CoverSoft>
      <Bokeh n={9} seed={61} colour={L.fibre} y0={0} y1={H} big={60} />
    </g>
  );
}

function WombDeep() {
  const v = viewOf({ x: 6, y: -120, w: 92 }, W, H);
  const vb = viewOf({ x: 60, y: -160, w: 420 }, W, H);
  const [bx, by] = vb.P(0, 0);
  return (
    <g>
      {/* far: the kitchen behind her, soft, the window bright */}
      <CoverSoft amount={9}>
        <rect width={W} height={H} fill={L.wallShade} />
        <g transform={`translate(${bx} ${by}) scale(${vb.k})`}>
          <MotherKitchenBack t={0.4} />
        </g>
        <rect x={0} y={by} width={W} height={H - by} fill={L.floor} />
      </CoverSoft>
      <rect width={W} height={H} fill={L.haze} opacity={0.25} />
      <Beam
        x0={W * 0.05}
        y0={H * 0.05}
        x1={W * 0.6}
        y1={H * 0.75}
        w0={120}
        w1={420}
        colour={L.haze}
        strength={0.6}
      />
      <Dust cx={W * 0.45} cy={H * 0.45} w={700} h={900} seed={71} />
      {/* middle: her, sharp, lit from behind */}
      <CoverRim colour={C.herLight} size={6}>
        <MotherFigure v={v} x={0} tones={MOTHER_HER} shape={motherSideShape(1)} t={0.5} seed={11} />
      </CoverRim>
      <FaceSide v={v} x={0} tones={MOTHER_HER} />
      <MotherWombInside v={v} s={still(['placenta', 'food'])} />
      {/* near: a curtain edge and leaves, soft */}
      <CoverSoft amount={20}>
        <path
          d={`M ${W - 60} -40 Q ${W - 140} ${H * 0.5} ${W - 40} ${H + 40} L ${W + 60} ${H + 40} L ${W + 60} -40 Z`}
          fill={C.herShade}
          opacity={0.9}
        />
      </CoverSoft>
      <NearLeaf x={-60} y={H + 60} s={780} lean={0.5} fill={L.leafShade} />
      <Bokeh n={8} seed={81} colour={L.haze} y0={0} y1={H * 0.5} big={80} />
    </g>
  );
}

// ---- A: as made ----------------------------------------------------------------------------------

function AsMade({ subject }: { subject: 1 | 2 | 3 | 4 }) {
  if (subject === 4)
    return (
      <MotherNode
        v={viewOf({ x: MOTHER_LIST.x - 40, y: MOTHER_LIST.y + 22, w: 190 }, W, H)}
        s={still(['guards', 'writing', 'write-her'])}
      />
    );
  if (subject === 1)
    return (
      <MotherKitchen
        v={viewOf({ x: 0, y: -120, w: 190 }, W, H)}
        s={still(['her-cells', 'his-cells'])}
      />
    );
  if (subject === 2)
    return (
      <MotherInside
        v={viewOf({ x: MOTHER_SAINT.x - 8, y: MOTHER_SAINT.y + 6, w: 170 }, W, H)}
        s={still([])}
      />
    );
  return <MotherWomb v={viewOf({ x: 4, y: -104, w: 125 }, W, H)} s={still(['placenta', 'food'])} />;
}

export function DrawLook({ look, subject }: { look: Look; subject: 1 | 2 | 3 | 4 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={C.face} />
        {look === 'a' ? (
          <AsMade subject={subject} />
        ) : look === 'd' ? (
          subject === 1 ? (
            <KitchenDeep />
          ) : subject === 2 ? (
            <NodeDeep />
          ) : (
            <WombDeep />
          )
        ) : look === 'b' ? (
          subject === 1 ? (
            <KitchenFlat />
          ) : subject === 2 ? (
            <InsideFlat />
          ) : (
            <WombFlat />
          )
        ) : subject === 1 ? (
          <KitchenDepth />
        ) : subject === 2 ? (
          <InsideDepth />
        ) : (
          <WombDepth />
        )}
      </g>
    </TonedContext.Provider>
  );
}
