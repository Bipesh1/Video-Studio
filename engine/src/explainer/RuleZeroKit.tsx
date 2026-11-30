import { useId } from 'react';
import type { ReactNode } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { Label } from './SoilWorld';
import type { Tones } from './SoilWorld';
import { DemoCells, DemoWindow } from './StoryDemo';

/**
 * Rule Zero's one world, Deep sea glow (Biku picked it 2026-11-17: "the second row seems good";
 * in Kurzgesagt "it has its own world, a theme, like an attractive colour and drawing style").
 * Every Rule Zero world builds from these pieces and colours, so a frame is ours at a glance:
 * deep teal dark behind, warm gold light, coral for her or the other one, sky blue for you.
 *
 * The pieces, all in three planes of depth (far soft, middle sharp, near blurred) and with
 * subtle life (Biku: "the liveness should be subtle, it blends into the story"):
 * - RZDeep: open deep water-dark with far glows; RZRoom: an indoor place in the same colours.
 * - RZMotes: slow specks of light drifting, never busy.
 * - RZNear: a blurred near shape at a frame edge.
 * - RZCells: cells at the size of cells (look B2), with guards and a stranger in the world's tones.
 * - RZWindow, RZLabel, RZBadge: the window into a body, a label, the numbered rule.
 * - RZDive: the camera from a person into their cells and back (see the function).
 */
export const RZ = tokens.ruleZero;
const W = 1080;
const H = 1920;
const R_FULL = Math.hypot(W, H) / 2;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Pt = [number, number];

const tones = (body: string, shade: string, light: string, core: string): Tones => ({
  body,
  shade,
  light,
  core,
});
/** You, the viewer, and anything that is "yours": sky blue. */
export const RZ_YOU = tones(RZ.him, RZ.himShade, RZ.himLight, RZ.himCore);
/** Her, or the other one in the story: coral. */
export const RZ_HER = tones(RZ.her, RZ.herShade, RZ.herLight, RZ.herCore);
export const RZ_GUARD = tones(RZ.guard, RZ.guardShade, RZ.guardLight, RZ.guardCore);
export const RZ_STRANGER = tones(RZ.stranger, RZ.strangerShade, RZ.strangerLight, RZ.strangerCore);
/** Living green (plants, a third party), when the story needs one more side. */
export const RZ_GREEN = tones(RZ.green, RZ.greenShade, RZ.greenLight, RZ.greenCore);
export const RZ_WRAP = { fill: RZ.wrap, shade: RZ.wrapShade, light: RZ.wrapLight };
export const RZ_LABEL = { label: RZ.label, text: RZ.labelText };

/** The open deep: a gradient from teal to near black, far glows drifting, a pool of light. */
export function RZDeep({
  t,
  light = [W * 0.3, H * 0.28],
  strength = 0.4,
  seed = 1,
}: {
  t: number;
  light?: Pt;
  strength?: number;
  seed?: number;
}) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.bgTop} />
          <stop offset="0.6" stopColor={RZ.bgLow} />
          <stop offset="1" stopColor={RZ.deep} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      <CoverSoft amount={16}>
        {Array.from({ length: 10 }, (_, i) => (
          <circle
            key={i}
            cx={rnd(i, 1401 + seed) * W + 14 * Math.sin(t * 0.15 + i)}
            cy={rnd(i, 1402 + seed) * H * 0.85 + 10 * Math.cos(t * 0.12 + i)}
            r={40 + 70 * rnd(i, 1403 + seed)}
            fill={i % 3 ? RZ.far : RZ.haze}
            opacity={i % 3 ? 0.35 : 0.12}
          />
        ))}
      </CoverSoft>
      <CoverLight cx={light[0]} cy={light[1]} r={1000} colour={RZ.light} strength={strength} />
    </g>
  );
}

/**
 * Inside a home, in the world's colours: a far wall, a window glowing gold, a doorway and a shelf
 * soft with distance, the floor. `wall` lifts or lowers where the floor meets the wall.
 */
export function RZRoom({ t, floorY = H * 0.74 }: { t: number; floorY?: number }) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.bgTop} />
          <stop offset="1" stopColor={RZ.bgLow} />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.floor} />
          <stop offset="1" stopColor={RZ.deep} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}w)`} />
      <CoverSoft amount={10}>
        {/* the window, its frame, the gold of the evening outside */}
        <rect x={90} y={floorY - 1020} width={360} height={560} rx={18} fill={RZ.window} />
        <rect x={90} y={floorY - 600} width={360} height={140} fill={RZ.light} opacity={0.6} />
        <rect x={258} y={floorY - 1020} width={24} height={560} fill={RZ.far} />
        <rect x={90} y={floorY - 760} width={360} height={22} fill={RZ.far} />
        <rect x={70} y={floorY - 470} width={400} height={34} rx={8} fill={RZ.far} />
        {/* a doorway and a shelf further in */}
        <rect x={720} y={floorY - 1120} width={260} height={1120} rx={10} fill={RZ.mid} />
        <rect x={600} y={floorY - 820} width={100} height={18} fill={RZ.far} opacity={0.8} />
        <rect x={612} y={floorY - 880} width={30} height={60} rx={6} fill={RZ.farShade} />
        <circle cx={668} cy={floorY - 846} r={26} fill={RZ.farShade} />
      </CoverSoft>
      <rect x={0} y={floorY} width={W} height={H - floorY} fill={`url(#${id}f)`} />
      <rect x={0} y={floorY} width={W} height={8} fill={RZ.farShade} opacity={0.8} />
      {/* the window's light lying on the floor */}
      <CoverSoft amount={30}>
        <path
          d={`M 90 ${floorY + 10} L 450 ${floorY + 10} L 700 ${floorY + 330} L 140 ${floorY + 330} Z`}
          fill={RZ.light}
          opacity={0.13}
        />
      </CoverSoft>
      <CoverLight
        cx={270}
        cy={floorY - 740}
        r={1100}
        colour={RZ.light}
        strength={0.42 + 0.02 * Math.sin(t * 0.7)}
      />
    </g>
  );
}

/** Slow specks of light: dust in a room, plankton in the deep. Subtle, never busy. */
export function RZMotes({
  t,
  n = 26,
  seed = 1,
  colour = RZ.mote,
  near = false,
}: {
  t: number;
  n?: number;
  seed?: number;
  colour?: string;
  near?: boolean;
}) {
  const motes = Array.from({ length: n }, (_, i) => {
    const sp = 6 + 10 * rnd(i, 1501 + seed);
    const x = (rnd(i, 1502 + seed) * W + 18 * Math.sin(t * 0.25 + i * 1.7)) % W;
    const y = (((rnd(i, 1503 + seed) * H - t * sp) % H) + H) % H;
    const r = near ? 6 + 9 * rnd(i, 1504 + seed) : 1.6 + 2.4 * rnd(i, 1504 + seed);
    const tw = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1);
    return { x, y, r, o: (near ? 0.12 : 0.25) + (near ? 0.1 : 0.3) * tw, i };
  });
  const body = motes.map((m) => (
    <circle key={m.i} cx={m.x} cy={m.y} r={m.r} fill={colour} opacity={m.o} />
  ));
  return near ? <CoverSoft amount={6}>{body}</CoverSoft> : <g>{body}</g>;
}

/** A blurred near shape at the bottom-left or bottom-right edge: the near plane. */
export function RZNear({
  side = 'left',
  colour = RZ.ink,
}: {
  side?: 'left' | 'right';
  colour?: string;
}) {
  const d = `M ${-60} ${H + 60} Q ${-20} ${H * 0.7} ${W * 0.22} ${H * 0.62} Q ${W * 0.06} ${H * 0.82} ${W * 0.12} ${H + 60} Z`;
  return (
    <CoverSoft amount={18}>
      <path
        d={d}
        fill={colour}
        transform={side === 'right' ? `translate(${W} 0) scale(-1 1)` : undefined}
      />
    </CoverSoft>
  );
}

/** Cells at the size of cells (look B2): yours blue, hers coral among them, the guards on rounds. */
export function RZCells({
  t,
  main = RZ_YOU,
  guest = RZ_HER,
  stranger = -1,
  push = 0,
}: {
  t: number;
  main?: Tones;
  guest?: Tones;
  /** Seconds since a stranger came in (negative: none). */
  stranger?: number;
  push?: number;
}) {
  return (
    <g>
      <DemoCells
        t={t}
        main={main}
        guest={guest}
        bgTop={RZ.cellsTop}
        bgLow={RZ.cellsLow}
        stranger={stranger}
        push={push}
        guard={RZ_GUARD}
        strangerTones={RZ_STRANGER}
      />
      <RZMotes t={t} n={18} seed={7} colour={RZ.lightSoft} />
    </g>
  );
}

/** A round window into a body at (x, y), radius r, opening with `open` (0 to 1). */
export function RZWindow({
  x,
  y,
  r,
  open,
  children,
}: {
  x: number;
  y: number;
  r: number;
  open: number;
  children: ReactNode;
}) {
  return (
    <DemoWindow x={x} y={y} r={r} open={open} fill={RZ.cellsLow} ring={RZ.glow}>
      {children}
    </DemoWindow>
  );
}

/** A label on a thing, in the world's colours. */
export function RZLabel(props: {
  x: number;
  y: number;
  tx: number;
  ty: number;
  text: string;
  show: number;
}) {
  return <Label {...props} pu={1} colours={RZ_LABEL} />;
}

/** The numbered rule, the channel collects them: "RULE 3". */
export function RZBadge({
  n,
  x = W / 2,
  y = H * 0.16,
  show = 1,
}: {
  n: number;
  x?: number;
  y?: number;
  show?: number;
}) {
  if (show <= 0) return null;
  const o = smooth(show);
  return (
    <g transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * o})`} opacity={o}>
      <rect x={-210} y={-62} width={420} height={124} rx={62} fill={RZ.ink} opacity={0.9} />
      <rect
        x={-210}
        y={-62}
        width={420}
        height={124}
        rx={62}
        fill="none"
        stroke={RZ.light}
        strokeWidth={4}
        opacity={0.6}
      />
      <text
        x={0}
        y={22}
        textAnchor="middle"
        fontFamily="Fredoka, Arial, sans-serif"
        fontWeight={800}
        fontSize={72}
        letterSpacing={6}
        fill={RZ.light}
      >
        RULE {n}
      </text>
    </g>
  );
}

/**
 * The camera goes from a person into their cells and back: "show what the story asks", one smooth
 * move, no cut (Biku, 2026-11-17). A window opens on the body at `lens` (in the outside scene's
 * own pixels), the camera pushes into it until the cells fill the frame, and later, if `outAt` is
 * given, pulls back out to where it started.
 *
 * - `outside(view)`: the outside scene; wrap its layers in the `view(depth)` transform it is given
 *   (depth 1 for the person, about 0.5 for the far plane, 1.4 for the near plane) so the planes
 *   move at their own speeds.
 * - `inside`: the cells, drawn full frame (an RZCells).
 * - `t`: seconds; the window opens at `openAt`, the push starts at `inAt` and takes `dur`.
 */
export function RZDive({
  t,
  lens,
  start = [W / 2, H / 2],
  startZoom = 1,
  openAt,
  inAt,
  dur = 1.3,
  outAt,
  outside,
  inside,
}: {
  t: number;
  lens: { x: number; y: number; r: number };
  start?: Pt;
  startZoom?: number;
  openAt: number;
  inAt: number;
  dur?: number;
  outAt?: number;
  /** The second argument is the camera itself, for anything placed in screen pixels. */
  outside: (view: (depth: number) => string, cam: { f: Pt; z: number }) => ReactNode;
  inside: ReactNode;
}) {
  // How far into the move: 0 outside, 1 the window fills the frame. Out again after outAt.
  const goIn = smooth(clamp((t - inAt) / dur));
  const goOut = outAt === undefined ? 0 : smooth(clamp((t - outAt) / dur));
  const u = goIn * (1 - goOut);
  const zEnd = R_FULL / lens.r;
  const z = startZoom * Math.pow(zEnd / startZoom, u);
  // The camera's eye leads toward the window a little ahead of the zoom, so it never drifts off.
  const lead = Math.min(1, u * 1.6);
  const f: Pt = [start[0] + (lens.x - start[0]) * lead, start[1] + (lens.y - start[1]) * lead];
  const view = (depth: number) => {
    const zz = 1 + (z - 1) * depth;
    return `translate(${W / 2} ${H / 2}) scale(${zz}) translate(${-f[0]} ${-f[1]})`;
  };
  const open =
    clamp((t - openAt) / 0.6) * (outAt === undefined ? 1 : 1 - clamp((t - outAt - dur) / 0.5));
  const lx = W / 2 + (lens.x - f[0]) * z;
  const ly = H / 2 + (lens.y - f[1]) * z;
  const full = u > 0.999;
  return (
    <g>
      {!full && outside(view, { f, z })}
      {!full ? (
        <RZWindow x={lx} y={ly} r={lens.r * z} open={open}>
          {inside}
        </RZWindow>
      ) : (
        inside
      )}
    </g>
  );
}

/** A soft glow round a thing that matters right now (a cell, a hand): breathing slowly. */
export function RZGlow({
  x,
  y,
  r,
  t,
  colour = RZ.light,
}: {
  x: number;
  y: number;
  r: number;
  t: number;
  colour?: string;
}) {
  return (
    <CoverLight cx={x} cy={y} r={r * (1 + 0.05 * Math.sin(t * 2))} colour={colour} strength={0.5} />
  );
}
