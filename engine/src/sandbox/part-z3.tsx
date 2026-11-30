import { Img, staticFile, useCurrentFrame } from 'remotion';
import copycatCard from '../../../characters/copycat.json';
import words from '../../../runs/2026-11-08-cells-test/words.json';
import tokens from '../../../styles/dilemma/tokens.json';
import { Blended } from '../explainer/Blend';
import { clamp, outBack, smooth } from '../explainer/Journey';
import { EXPRESSIONS, faceAtStrength } from '../face/expressions';
import { VIEWER_FONT } from '../overlays/text';
import { Character } from '../rig/Character';
import { blinkAt, withLife } from '../rig/life';
import { resolvePose } from '../rig/pose';
import { stand } from '../rig/poses';
import { FinishContext, HatchContext, TonedContext, useHatch } from '../rig/tone';
import { lighten, mix } from '../tokens';
import { outfitFrom } from '../wardrobe/garments';
import type { Clothes } from '../wardrobe/garments';
import type { Identity } from '../wardrobe/types';
import { HatchPattern } from './brushTex';

/**
 * The look test of the channel's new direction (2026-11-08). Biku chose "the hidden rules that
 * shape everything alive", "with kurzgesagt level with a short test". The opening of "Cancer Is
 * a Cell That Cheats": the Copycat stands alone; the camera goes through his chest into a city of
 * cells, about thirty trillion of them; one cell divides when told, one dies when asked; then one
 * cell turns red and will not stop copying itself. Built to the hand-made checks of
 * knowledge/playbooks/kurzgesagt-study.md: one light from the upper left, detail only on the
 * cells the story is about, moves in beats, a camera that goes to what is said and rests.
 * Colours: styles/dilemma/tokens.json. Voice and word times: runs/2026-11-08-cells-test/.
 */

const FPS = 30;
const C = tokens.cells;
const font = `${VIEWER_FONT}, Arial, sans-serif`;

type Word = { line: string; w: string; t: number; e: number };
const WORDS = words.words as Word[];
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const when = (line: string, word: string): number =>
  WORDS.find((x) => x.line === line && bare(x.w).startsWith(word))?.t ??
  WORDS.find((x) => x.line === line)?.t ??
  0;
const T_THIRTY = when('c1', 'thirty');
const T_CELLS = when('c1', 'cells');
const C2 = when('c2', 'each');
const T_DIVIDE = when('c2', 'divide');
const T_DIE = when('c2', 'die');
const C3 = when('c3', 'every');
const T_ONE = when('c3', 'one');
const T_STOPS = when('c3', 'stops');
export const CELLS_TEST_SECONDS = Math.ceil(words.seconds + 1);

const rnd = (i: number, j = 0) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- the city of cells: rows of cells, a little uneven, as tissue is

type Cell = {
  i: number;
  x: number;
  y: number;
  r: number;
  rot: number;
  stretch: number;
  tint: number;
};
const GAP = 150;
const CELLS: Cell[] = [];
for (let row = -11; row <= 11; row++)
  for (let col = -9; col <= 9; col++) {
    const i = CELLS.length;
    CELLS.push({
      i,
      x: col * GAP + (row % 2 ? GAP / 2 : 0) + (rnd(i, 1) - 0.5) * 60,
      y: row * GAP * 0.88 + (rnd(i, 2) - 0.5) * 50,
      r: 50 + rnd(i, 3) * 30,
      rot: rnd(i, 4) * 180,
      stretch: 0.82 + rnd(i, 5) * 0.3,
      tint: rnd(i, 6),
    });
  }
/** A blood vessel crossing the tissue, the blood flowing along it. */
const VESSEL = { x0: -1400, y0: 640, x1: 1400, y1: 300, w: 230 };
const vesselY = (x: number) =>
  VESSEL.y0 + ((x - VESSEL.x0) / (VESSEL.x1 - VESSEL.x0)) * (VESSEL.y1 - VESSEL.y0);
const inVessel = (c: { x: number; y: number }) => Math.abs(c.y - vesselY(c.x)) < VESSEL.w * 0.62;
const nearest = (x: number, y: number) =>
  CELLS.reduce((best, c) =>
    Math.hypot(c.x - x, c.y - y) < Math.hypot(best.x - x, best.y - y) ? c : best,
  );
const DIVIDER = nearest(-260, -90);
const DYING = nearest(250, -250);
const CHEAT = nearest(20, 110);

/** A soft cell outline: a circle with a slow, uneven wobble. */
function blob(x: number, y: number, r: number, i: number, t: number, rough = 0.06): string {
  const n = 10;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2;
    const w = 1 + rough * Math.sin(k * 2.1 + i) + 0.025 * Math.sin(t * 1.3 + k + i);
    return [x + Math.cos(a) * r * w, y + Math.sin(a) * r * w * 0.94] as const;
  });
  let d = '';
  pts.forEach((p, k) => {
    const q = pts[(k + 1) % n] ?? p;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    d += k
      ? ` Q ${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`
      : `M ${mx.toFixed(1)} ${my.toFixed(1)}`;
  });
  const p0 = pts[0] ?? [x, y];
  const p1 = pts[1] ?? p0;
  return `${d} Q ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${((p0[0] + p1[0]) / 2).toFixed(1)} ${((p0[1] + p1[1]) / 2).toFixed(1)} Z`;
}

/** One cell in three tones of its colour, lit from the upper left, with its nucleus. */
export function CellShape({
  x,
  y,
  r,
  i,
  t,
  colour = C.cell,
  shadeC = C.cellShade,
  light = C.cellLight,
  rough = 0.06,
  opacity = 1,
  rot = 0,
  stretch = 1,
}: {
  x: number;
  y: number;
  r: number;
  i: number;
  t: number;
  colour?: string;
  shadeC?: string;
  light?: string;
  rough?: number;
  opacity?: number;
  rot?: number;
  stretch?: number;
}) {
  const id = `cl-${i}`;
  const hatch = useHatch();
  const body = blob(x, y, r, i, t, rough);
  return (
    <g
      opacity={opacity}
      transform={`rotate(${rot} ${x} ${y}) translate(${x} ${y}) scale(${stretch} ${1 / stretch}) translate(${-x} ${-y}) rotate(${-rot} ${x} ${y})`}
    >
      <defs>
        <clipPath id={id}>
          <path d={body} />
        </clipPath>
      </defs>
      <path
        d={body}
        fill={C.membrane}
        transform={`translate(${-r * 0.03} ${-r * 0.03}) scale(1)`}
        opacity={0.35}
      />
      <path d={body} fill={colour} />
      <g clipPath={`url(#${id})`}>
        <circle cx={x + r * 0.42} cy={y + r * 0.46} r={r * 1.05} fill={shadeC} opacity={0.75} />
        {hatch && (
          <circle
            cx={x + r * 0.42}
            cy={y + r * 0.46}
            r={r * 1.05}
            fill={`url(#${hatch})`}
            style={{ mixBlendMode: 'multiply' }}
          />
        )}
        <circle cx={x + r * 0.2} cy={y + r * 0.2} r={r * 0.95} fill={colour} />
        <ellipse
          cx={x - r * 0.38}
          cy={y - r * 0.42}
          rx={r * 0.28}
          ry={r * 0.14}
          fill={light}
          opacity={0.8}
          transform={`rotate(-35 ${x - r * 0.38} ${y - r * 0.42})`}
        />
      </g>
      <ellipse
        cx={x + r * 0.12}
        cy={y + r * 0.08}
        rx={r * 0.36}
        ry={r * 0.32}
        fill={mix(C.nucleus, colour, 0.15)}
      />
      <circle cx={x + r * 0.2} cy={y + r * 0.04} r={r * 0.1} fill={C.nucleolus} />
      {[0, 1, 2].map((k) => (
        <circle
          key={k}
          cx={x - r * (0.45 - k * 0.12) + r * 0.6 * rnd(i, k + 7) * 0}
          cy={y + r * (0.35 - k * 0.3) * (k % 2 ? -1 : 1)}
          r={r * 0.06}
          fill={C.organelle}
          opacity={0.6}
        />
      ))}
    </g>
  );
}

/** A small calm face, only on the cells the story is about. */
function Face({
  x,
  y,
  r,
  mood,
  t,
}: {
  x: number;
  y: number;
  r: number;
  mood: 'calm' | 'asleep' | 'sly';
  t: number;
}) {
  const blink = Math.sin(t * 1.7) > 0.985 ? 0.15 : 1;
  const ey = y - r * 0.38;
  const e = r * 0.1;
  return (
    <g>
      {mood === 'asleep'
        ? [-1, 1].map((s) => (
            <path
              key={s}
              d={`M ${x + s * r * 0.22 - e} ${ey} Q ${x + s * r * 0.22} ${ey + e * 0.9} ${x + s * r * 0.22 + e} ${ey}`}
              stroke={C.face}
              strokeWidth={r * 0.045}
              fill="none"
              strokeLinecap="round"
            />
          ))
        : [-1, 1].map((s) => (
            <g key={s}>
              <ellipse
                cx={x + s * r * 0.22}
                cy={ey}
                rx={e * 1.05}
                ry={e * 1.2 * blink}
                fill={C.eye}
              />
              <circle
                cx={x + s * r * 0.22 + (mood === 'sly' ? e * 0.35 : 0)}
                cy={ey + e * 0.15}
                r={e * 0.55 * blink}
                fill={C.face}
              />
            </g>
          ))}
      {mood === 'sly' ? (
        <g>
          <path
            d={`M ${x - r * 0.36} ${ey - e * 1.6} L ${x - r * 0.1} ${ey - e * 1.05}`}
            stroke={C.face}
            strokeWidth={r * 0.05}
            strokeLinecap="round"
          />
          <path
            d={`M ${x + r * 0.36} ${ey - e * 1.6} L ${x + r * 0.1} ${ey - e * 1.05}`}
            stroke={C.face}
            strokeWidth={r * 0.05}
            strokeLinecap="round"
          />
          <path
            d={`M ${x - r * 0.16} ${y - r * 0.12} Q ${x} ${y - r * 0.02} ${x + r * 0.2} ${y - r * 0.16}`}
            stroke={C.face}
            strokeWidth={r * 0.045}
            fill="none"
            strokeLinecap="round"
          />
        </g>
      ) : (
        <path
          d={`M ${x - r * 0.1} ${y - r * 0.13} Q ${x} ${y - r * 0.07} ${x + r * 0.1} ${y - r * 0.13}`}
          stroke={C.face}
          strokeWidth={r * 0.04}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

/** A small label pointing at a thing, written as it is said. */
function Label({
  x,
  y,
  text,
  shown,
  side = 1,
  cam,
}: {
  x: number;
  y: number;
  text: string;
  shown: number;
  side?: 1 | -1;
  cam: Shot;
}) {
  if (shown <= 0) return null;
  // Drawn at the picture's own size whatever the zoom, and kept inside the frame.
  const z = cam.z;
  const w = text.length * 19 + 40;
  const sx = 540 + (x - cam.x) * z + side * 150;
  const fit = Math.min(1040 - w / 2, Math.max(40 + w / 2, sx));
  const lx = cam.x + (fit - 540) / z;
  const ly = y - 150 / z;
  const k = (0.8 + 0.2 * outBack(clamp(shown))) / z;
  return (
    <g opacity={clamp(shown * 2)}>
      <path
        d={`M ${x + (side * 40) / z} ${y - 40 / z} L ${lx} ${ly + 24 / z}`}
        stroke={C.labelText}
        strokeWidth={4 / z}
        strokeLinecap="round"
        opacity={0.85}
      />
      <g transform={`translate(${lx} ${ly}) scale(${k})`}>
        <rect x={-w / 2} y={-26} width={w} height={48} rx={24} fill={C.label} opacity={0.88} />
        <text
          x={0}
          y={9}
          fontFamily={font}
          fontWeight={800}
          fontSize={28}
          letterSpacing={1.5}
          fill={C.labelText}
          textAnchor="middle"
        >
          {text}
        </text>
      </g>
    </g>
  );
}

// ---- the camera inside the body: it rests, glides to what is said, and rests

type Shot = { at: number; x: number; y: number; z: number };
const SHOTS: Shot[] = [
  { at: 0, x: 0, y: 40, z: 1.0 },
  { at: C2 - 0.2, x: -60, y: -30, z: 1.05 },
  { at: T_DIVIDE - 0.4, x: DIVIDER.x + 30, y: DIVIDER.y + 60, z: 2.5 },
  { at: T_DIE - 0.35, x: DYING.x, y: DYING.y + 60, z: 2.5 },
  { at: C3 - 0.3, x: CHEAT.x, y: CHEAT.y + 60, z: 1.0 },
  { at: T_STOPS - 0.1, x: CHEAT.x, y: CHEAT.y + 60, z: 1.7 },
];
function camera(t: number) {
  let cam = SHOTS[0] as Shot;
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i] as Shot;
    if (t < s.at) break;
    const u = smooth(clamp((t - s.at) / 0.8));
    cam = {
      at: s.at,
      x: cam.x + (s.x - cam.x) * u,
      y: cam.y + (s.y - cam.y) * u,
      z: cam.z + (s.z - cam.z) * u,
    };
  }
  return cam;
}

/** The cheating cell's copies: one, then two, four, eight, each a little later. */
function cheatCopies(t: number) {
  const out: { x: number; y: number; born: number }[] = [{ x: CHEAT.x, y: CHEAT.y, born: -1 }];
  const ring = [
    [1, 0],
    [-0.6, 0.85],
    [-0.5, -0.9],
    [0.55, 0.95],
    [0.6, -0.9],
    [-1.1, 0.05],
    [1.25, 0.9],
    [-1.2, -0.95],
  ] as const;
  ring.forEach(([dx, dy], k) => {
    const born = T_STOPS + 0.1 + k * 0.32;
    if (t > born) out.push({ x: CHEAT.x + dx * 118, y: CHEAT.y + dy * 112, born });
  });
  return out;
}

function CellWorld({ t, cam, painted = false }: { t: number; cam: Shot; painted?: boolean }) {
  const turned = clamp((t - T_ONE) / 0.7);
  const copies = cheatCopies(t);
  const spread = (copies.length - 1) / 8;
  // Neighbours pushed aside by the growing cluster.
  const push = (c: Cell) => {
    const d = Math.hypot(c.x - CHEAT.x, c.y - CHEAT.y);
    if (c === CHEAT || d > 420 || spread <= 0) return { x: c.x, y: c.y, s: 1 };
    const f = spread * 90 * (1 - d / 420);
    return {
      x: c.x + ((c.x - CHEAT.x) / d) * f,
      y: c.y + ((c.y - CHEAT.y) / d) * f,
      s: 1 - 0.25 * spread * (1 - d / 420),
    };
  };
  const divU = clamp((t - T_DIVIDE - 0.1) / 1.0);
  const dieU = clamp((t - T_DIE - 0.1) / 1.3);
  /** Faces only once the camera is close enough to read them. */
  const near = clamp((cam.z - 2.0) / 0.4);
  const halfW = 540 / cam.z + 200;
  const halfH = 960 / cam.z + 200;
  const seen = (x: number, y: number) => Math.abs(x - cam.x) < halfW && Math.abs(y - cam.y) < halfH;
  return (
    <g>
      <defs>
        <linearGradient id="cw-void" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.voidTop} />
          <stop offset="1" stopColor={C.voidLow} />
        </linearGradient>
        <radialGradient id="cw-glow">
          <stop offset="0" stopColor={C.cheatGlow} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.cheatGlow} stopOpacity={0} />
        </radialGradient>
      </defs>
      {!painted && <rect x={-3000} y={-3000} width={6000} height={6000} fill="url(#cw-void)" />}
      {/* far cells, paler, soft and slower than the near ones (painted instead in look 3) */}
      <filter id="cw-far" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation={9} />
      </filter>
      <g
        transform={`translate(${cam.x * 0.45} ${cam.y * 0.45})`}
        opacity={painted ? 0 : 0.4}
        filter="url(#cw-far)"
      >
        {Array.from({ length: 80 }, (_, i) => {
          const x = -1500 + rnd(i, 11) * 3000;
          const y = -2000 + rnd(i, 12) * 4000;
          const r = 80 + rnd(i, 13) * 70;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={C.farCell} />
              <circle
                cx={x + r * 0.15}
                cy={y + r * 0.1}
                r={r * 0.35}
                fill={mix(C.farCell, C.nucleus, 0.5)}
              />
            </g>
          );
        })}
      </g>
      {/* the blood vessel: its wall, its channel, the blood going by */}
      <path
        d={`M ${VESSEL.x0} ${VESSEL.y0} L ${VESSEL.x1} ${VESSEL.y1}`}
        stroke={mix(C.vesselWall, C.voidLow, 0.35)}
        strokeWidth={VESSEL.w + 30}
        strokeLinecap="round"
      />
      <path
        d={`M ${VESSEL.x0} ${VESSEL.y0} L ${VESSEL.x1} ${VESSEL.y1}`}
        stroke={C.vesselWall}
        strokeWidth={VESSEL.w}
        strokeLinecap="round"
      />
      <path
        d={`M ${VESSEL.x0} ${VESSEL.y0 + 18} L ${VESSEL.x1} ${VESSEL.y1 + 18}`}
        stroke={C.vesselLumen}
        strokeWidth={VESSEL.w * 0.72}
        strokeLinecap="round"
      />
      <path
        d={`M ${VESSEL.x0} ${VESSEL.y0 - 70} L ${VESSEL.x1} ${VESSEL.y1 - 70}`}
        stroke={lighten(C.vesselWall, 0.3)}
        strokeWidth={10}
        strokeLinecap="round"
        opacity={0.6}
      />
      {Array.from({ length: 34 }, (_, i) => {
        const along = ((rnd(i, 31) * 2800 + t * 160) % 2800) - 1400;
        const x = along;
        const y = vesselY(x) + 18 + (rnd(i, 32) - 0.5) * 90;
        const a = 25 + rnd(i, 33) * 40 + t * 30 * (rnd(i, 34) - 0.5);
        return (
          <g key={i} transform={`rotate(${a} ${x} ${y})`}>
            <ellipse cx={x} cy={y} rx={30} ry={22} fill={C.blood} />
            <ellipse cx={x + 4} cy={y + 4} rx={14} ry={9} fill={C.bloodShade} />
            <ellipse cx={x - 10} cy={y - 8} rx={9} ry={4} fill={C.bloodLight} opacity={0.8} />
          </g>
        );
      })}
      {CELLS.map((c) => {
        if (c === DIVIDER || c === DYING || c === CHEAT || inVessel(c)) return null;
        const p = push(c);
        if (!seen(p.x, p.y)) return null;
        return (
          <CellShape
            key={c.i}
            x={p.x}
            y={p.y}
            r={c.r * p.s}
            i={c.i}
            t={t}
            rot={c.rot}
            stretch={c.stretch}
            colour={mix(
              C.cell,
              c.tint > 0.5 ? C.cellLight : C.farCell,
              Math.abs(c.tint - 0.5) * 0.5,
            )}
          />
        );
      })}
      {/* the cell that divides when told: it stretches, pinches and becomes two */}
      {(() => {
        const c = DIVIDER;
        const off = c.r * 0.62 * smooth(divU);
        const r = c.r * (1 - 0.22 * smooth(divU));
        return (
          <g>
            {divU > 0 && divU < 1 && (
              <rect
                x={c.x - off}
                y={c.y - r * 0.5 * (1 - divU)}
                width={off * 2}
                height={r * (1 - divU)}
                fill={C.cell}
              />
            )}
            <CellShape x={c.x - off} y={c.y} r={r} i={c.i} t={t} />
            {divU > 0 && <CellShape x={c.x + off} y={c.y} r={r} i={c.i + 1000} t={t} />}
            {near <= 0 ? null : divU < 0.2 ? (
              <Face x={c.x} y={c.y} r={c.r} mood="calm" t={t} />
            ) : (
              <g>
                <Face x={c.x - off} y={c.y} r={r} mood="calm" t={t} />
                <Face x={c.x + off} y={c.y} r={r} mood="calm" t={t + 1.3} />
              </g>
            )}
          </g>
        );
      })()}
      {/* the cell that dies when asked: it shrinks, its eyes close, it breaks into small bubbles */}
      {(() => {
        const c = DYING;
        if (dieU >= 1) return null;
        const shrink = smooth(clamp(dieU / 0.6));
        const burst = clamp((dieU - 0.55) / 0.45);
        return (
          <g>
            {burst < 1 && (
              <g opacity={1 - burst}>
                <CellShape
                  x={c.x}
                  y={c.y}
                  r={c.r * (1 - 0.45 * shrink)}
                  i={c.i}
                  t={t}
                  rough={0.06 + 0.2 * shrink}
                />
                {near > 0 && (
                  <g opacity={near}>
                    <Face
                      x={c.x}
                      y={c.y}
                      r={c.r * (1 - 0.45 * shrink)}
                      mood={shrink > 0.3 ? 'asleep' : 'calm'}
                      t={t}
                    />
                  </g>
                )}
              </g>
            )}
            {burst > 0 &&
              Array.from({ length: 6 }, (_, k) => {
                const a = (k / 6) * Math.PI * 2 + 0.4;
                const d = 20 + 70 * burst;
                return (
                  <circle
                    key={k}
                    cx={c.x + Math.cos(a) * d}
                    cy={c.y + Math.sin(a) * d - 30 * burst}
                    r={12 * (1 - burst * 0.6)}
                    fill={C.cellLight}
                    opacity={1 - burst}
                  />
                );
              })}
          </g>
        );
      })()}
      {/* the cell that stops playing fair */}
      {turned > 0 && (
        <circle
          cx={CHEAT.x}
          cy={CHEAT.y}
          r={260 + 120 * spread}
          fill="url(#cw-glow)"
          opacity={turned}
        />
      )}
      {copies.map((cp, k) => {
        const grow = k === 0 ? 1 : outBack(clamp((t - cp.born) / 0.4));
        const col = mix(C.cell, C.cheat, k === 0 ? turned : 1);
        return (
          <g key={k}>
            <CellShape
              x={cp.x}
              y={cp.y}
              r={CHEAT.r * (k === 0 ? 1 + 0.08 * turned : 0.92) * grow}
              i={CHEAT.i + k * 37}
              t={t}
              colour={col}
              shadeC={mix(C.cellShade, C.cheatShade, k === 0 ? turned : 1)}
              light={mix(C.cellLight, C.cheatLight, k === 0 ? turned : 1)}
            />
          </g>
        );
      })}
      {(turned > 0 || near > 0) && (
        <g opacity={Math.max(turned, near)}>
          <Face
            x={CHEAT.x}
            y={CHEAT.y}
            r={CHEAT.r * (1 + 0.08 * turned)}
            mood={turned > 0.5 ? 'sly' : 'calm'}
            t={t}
          />
        </g>
      )}
      {/* drifting specks in the fluid between the cells */}
      {Array.from({ length: 50 }, (_, i) => {
        const x = -900 + rnd(i, 21) * 1800 + Math.sin(t * 0.4 + i) * 20;
        const y = -1300 + ((rnd(i, 22) * 2600 + t * 18) % 2600);
        return (
          <circle key={i} cx={x} cy={y} r={3 + rnd(i, 23) * 4} fill={C.particle} opacity={0.35} />
        );
      })}
      <Label
        x={DIVIDER.x}
        y={DIVIDER.y}
        text="DIVIDE WHEN TOLD"
        shown={clamp((t - T_DIVIDE) / 0.3) * (1 - clamp((t - T_DIE + 0.4) / 0.3))}
        side={-1}
        cam={cam}
      />
      <Label
        x={DYING.x}
        y={DYING.y}
        text="DIE WHEN ASKED"
        shown={clamp((t - T_DIE) / 0.3) * (1 - clamp((t - C3 + 0.2) / 0.3))}
        cam={cam}
      />
    </g>
  );
}

/**
 * What sits between the camera and the tissue: the light from the upper left, two or three
 * big soft cells close to the lens that slide past faster than the rest, and darker edges.
 */
function Near({ cam, t }: { cam: Shot; t: number }) {
  const near = [
    { x: -60, y: 260, r: 230 },
    { x: 1150, y: 1480, r: 300 },
    { x: 1000, y: 120, r: 170 },
  ];
  return (
    <g>
      <defs>
        <radialGradient id="cw-light" cx="0.15" cy="0.08" r="0.9">
          <stop offset="0" stopColor={C.light} stopOpacity={0.28} />
          <stop offset="0.5" stopColor={C.light} stopOpacity={0.06} />
          <stop offset="1" stopColor={C.light} stopOpacity={0} />
        </radialGradient>
        <radialGradient id="cw-edge" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor={C.voidTop} stopOpacity={0} />
          <stop offset="1" stopColor={C.voidTop} stopOpacity={0.65} />
        </radialGradient>
        <filter id="cw-near" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={16} />
        </filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#cw-light)" />
      <g filter="url(#cw-near)" opacity={0.6}>
        {near.map((n, i) => {
          const x = n.x - cam.x * 0.9 * 0.6 + Math.sin(t * 0.3 + i) * 10;
          const y = n.y - cam.y * 0.9 * 0.6;
          const r = n.r * (0.8 + 0.25 * cam.z);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={C.fore} />
              <circle
                cx={x + r * 0.15}
                cy={y + r * 0.1}
                r={r * 0.35}
                fill={mix(C.fore, C.nucleus, 0.4)}
              />
            </g>
          );
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#cw-edge)" />
    </g>
  );
}

/** The Copycat alone in the dark, before the camera goes in. */
function Outside({ t }: { t: number }) {
  const frame = Math.round(t * FPS);
  const k = copycatCard as unknown as { outfit: { clothes: Clothes }; identity: Identity };
  const head = 300;
  return (
    <g>
      <defs>
        <radialGradient id="cw-room" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor={lighten(C.voidLow, 0.12)} />
          <stop offset="1" stopColor={C.voidTop} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cw-room)" />
      <ellipse cx={560} cy={1608} rx={280} ry={26} fill={C.voidTop} opacity={0.7} />
      <Blended id="cw-copycat" u={2.2} light={C.membrane}>
        <Character
          x={540}
          groundY={1600}
          head={head}
          facing="right"
          pose={withLife(resolvePose(stand), frame, FPS, 4)}
          face={faceAtStrength(EXPRESSIONS.thinking, 0.25)}
          eyeStyle="round"
          turn={0.15}
          blink={blinkAt(frame, FPS, 4)}
          identity={k.identity}
          outfit={outfitFrom(k.outfit.clothes, 'cw-copycat')}
          lookAt={{ x: 0.1, y: 0.2 }}
        />
      </Blended>
    </g>
  );
}

function Captions({ t }: { t: number }) {
  const pages: Word[][] = [];
  for (const w of WORDS) {
    const page = pages.at(-1);
    if (
      !page ||
      page.length >= 3 ||
      page[0]?.line !== w.line ||
      /[,.?:]$/.test(page.at(-1)?.w ?? '')
    )
      pages.push([w]);
    else page.push(w);
  }
  const page = pages.filter((p) => (p[0]?.t ?? 0) - 0.05 <= t).at(-1);
  if (!page || t > (page.at(-1)?.e ?? 0) + 0.5) return null;
  return (
    <text
      x={540}
      y={1560}
      fontFamily={font}
      fontWeight={800}
      fontSize={64}
      textAnchor="middle"
      fill={C.labelText}
      stroke={C.label}
      strokeWidth={13}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {page.map((w, i) => (
        <tspan
          key={i}
          fill={
            /thirty|trillion|rules|divide|die|cancer|fair/.test(bare(w.w)) ? C.gold : C.labelText
          }
        >
          {`${i ? ' ' : ''}${w.w}`}
        </tspan>
      ))}
    </text>
  );
}

/**
 * A picture painted once with p5.brush (2026-11-08 look test, Biku: "alright lets see"), held
 * in the frame: the paper texture, or the far cells painted in watercolour. Painted by
 * .cache/brush-test/paint.html into engine/public/textures/.
 */
function Painted({
  file,
  opacity = 1,
  blend,
  dx = 0,
  dy = 0,
}: {
  file: string;
  opacity?: number;
  blend?: 'multiply';
  dx?: number;
  dy?: number;
}) {
  return (
    <foreignObject
      x={dx - 40}
      y={dy - 60}
      width={1160}
      height={2040}
      opacity={opacity}
      style={blend ? { mixBlendMode: blend } : undefined}
    >
      <Img
        src={staticFile(`textures/${file}`)}
        style={{ width: 1160, height: 2040, display: 'block' }}
      />
    </foreignObject>
  );
}

/** Look 1: as made. Look 2: a watercolour paper texture over it. Look 3: far cells painted in watercolour behind the sharp ones. Look 4: look 3 with pencil currents flowing through the fluid. Look 5: look 3 with pencil hatching in the shadows. */
export function CellsTest({
  look = tokens.worlds.background === 'painted' ? 3 : 1,
  atT,
}: {
  look?: 1 | 2 | 3 | 4 | 5;
  atT?: number;
}) {
  const current = useCurrentFrame();
  const frame = atT === undefined ? current : Math.round(atT * FPS);
  const t = frame / FPS;
  const cam = camera(t);
  // The lens: a circle on the chest that opens into the body, from "thirty" to just after "cells".
  const open = smooth(clamp((t - T_THIRTY + 0.1) / Math.max(0.8, T_CELLS - T_THIRTY + 0.5)));
  const r = 40 + 1500 * open ** 1.3;
  const zIn = cam.z * (1 + 1.4 * (1 - open));
  const count = clamp((t - T_THIRTY) / 0.4) * (1 - clamp((t - C2 - 0.6) / 0.4));
  return (
    <TonedContext.Provider value>
      <FinishContext.Provider value={tokens.figures.finish}>
        <HatchContext.Provider value={look === 5 ? 'p5-hatch-cells' : null}>
          <g>
            {look === 5 && <HatchPattern id="p5-hatch-cells" w={540} h={960} />}
            {open < 1 && <Outside t={t} />}
            <defs>
              <clipPath id="cw-lens">
                <circle cx={540} cy={1090} r={r} />
              </clipPath>
            </defs>
            {open > 0 && (
              <g clipPath="url(#cw-lens)">
                {look >= 3 && (
                  <Painted
                    file={look === 4 ? 'dilemma-cells-flow.png' : 'dilemma-cells-back.png'}
                    dx={-cam.x * 0.12}
                    dy={-cam.y * 0.12}
                  />
                )}
                <g
                  transform={`translate(540 ${960 + 130 * (1 - open)}) scale(${zIn}) translate(${-cam.x} ${-cam.y})`}
                >
                  <CellWorld t={t} cam={{ ...cam, z: zIn }} painted={look >= 3} />
                </g>
                <Near cam={cam} t={t} />
              </g>
            )}
            {open > 0 && open < 1 && (
              <circle
                cx={540}
                cy={1090}
                r={r}
                fill="none"
                stroke={C.membrane}
                strokeWidth={10 * (1 - open)}
              />
            )}
            {count > 0 && (
              <g
                transform={`translate(540 330) scale(${0.85 + 0.15 * outBack(count)})`}
                opacity={count}
              >
                <rect
                  x={-300}
                  y={-62}
                  width={600}
                  height={112}
                  rx={30}
                  fill={C.label}
                  opacity={0.85}
                />
                <text
                  x={0}
                  y={2}
                  fontFamily={font}
                  fontWeight={800}
                  fontSize={58}
                  fill={C.gold}
                  textAnchor="middle"
                >
                  ~30,000,000,000,000
                </text>
                <text
                  x={0}
                  y={38}
                  fontFamily={font}
                  fontWeight={800}
                  fontSize={26}
                  letterSpacing={2}
                  fill={C.labelText}
                  textAnchor="middle"
                >
                  CELLS IN YOUR BODY
                </text>
              </g>
            )}
            {look === 2 && <Painted file="dilemma-paper.png" opacity={0.85} blend="multiply" />}
            <Captions t={t} />
          </g>
        </HatchContext.Provider>
      </FinishContext.Provider>
    </TonedContext.Provider>
  );
}
