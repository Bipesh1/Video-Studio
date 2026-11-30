import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { MoonEarth } from './MoonWorld';
import { RZ } from './RuleZeroKit';
import { ShipBody, type ShipLook } from './JupiterShip';

/** The ship design every scene draws unless it asks for another. */
export const SHIP_LOOK: ShipLook | 0 = 1;

/**
 * Key frames for "What If You Fell Into Jupiter?" part 1 (runs/2026-11-27-falling-into-jupiter,
 * treatment.md), wide 1920 by 1080, one second each:
 *
 * 0. "...you would drop through thunderstorms, an ocean of liquid metal, and a rain unlike
 *    anything on Earth, and you would never land": Jupiter cut open, a tiny ship falling into it.
 * 1. "Right now, you are floating in the dark... cannot melt, break or be crushed": your ship
 *    close, Jupiter beyond it in the sunlight.
 * 2. "It looks like a wall... You could line up eleven Earths across it": through the window.
 * 3. "Your ship's alarms start... invisible radiation": red light, sparks on the glass, the gauge.
 */
const W = 1920;
const H = 1080;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

/** Jupiter's colours, from the palette's creams, golds, corals and rusts. */
export const JC = {
  cream: mix(RZ.lightSoft, RZ.guard, 0.2),
  pale: mix(RZ.lightSoft, RZ.light, 0.3),
  tan: mix(mix(RZ.light, RZ.herShade, 0.45), RZ.stranger, 0.15),
  coral: mix(mix(RZ.her, RZ.lightSoft, 0.45), RZ.stranger, 0.1),
  rust: mix(mix(RZ.herShade, RZ.herCore, 0.55), RZ.stranger, 0.2),
  brown: mix(RZ.herCore, RZ.stranger, 0.4),
  spot: mix(RZ.her, RZ.herShade, 0.5),
};
/** The belts and zones from the north pole to the south: where each starts (-1 to 1), its colour. */
export const BANDS: [number, string][] = [
  [-1.02, JC.brown],
  [-0.84, JC.tan],
  [-0.7, JC.cream],
  [-0.56, JC.rust],
  [-0.46, JC.pale],
  [-0.33, JC.coral],
  [-0.2, JC.cream],
  [0.06, JC.rust],
  [0.2, JC.pale],
  [0.3, JC.tan],
  [0.42, JC.cream],
  [0.56, JC.rust],
  [0.66, JC.tan],
  [0.8, JC.brown],
];

export function Stars({ n = 220, seed = 1 }: { n?: number; seed?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 4401 + seed) * W}
          cy={rnd(i, 4402 + seed) * H}
          r={0.6 + 2.2 * rnd(i, 4403 + seed) ** 4}
          fill={RZ.lightSoft}
          opacity={0.2 + 0.7 * rnd(i, 4404 + seed)}
        />
      ))}
    </g>
  );
}

/** Jupiter seen from its side, the Sun on the left: belts and zones with wavy edges, white
 * ovals, the Great Red Spot, shaded round, a thin bright rim. `t` turns it slowly. */
export function Jupiter({
  cx,
  cy,
  r,
  t,
  spot = true,
}: {
  cx: number;
  cy: number;
  r: number;
  t: number;
  spot?: boolean;
}) {
  const id = uid();
  const edge = (y0: number, k: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 48; i++) {
      const x = cx - r * 1.05 + (i / 48) * r * 2.1;
      const u = (x - cx) / r;
      const y =
        cy +
        r *
          (y0 +
            0.06 * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - Math.abs(y0)) +
            0.014 * Math.sin(u * 9 + k * 1.7 + t * 0.6) +
            0.008 * Math.sin(u * 23 + k * 3.1 - t * 0.4));
      pts.push(`${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };
  // the planet turns: a storm at longitude L sits at sin(L) across the face, squeezed by cos(L)
  const SPIN = 0.05;
  const glon = 0.35 + SPIN * t;
  const gsq = Math.cos(glon);
  const gx = cx + r * 0.95 * Math.sin(glon);
  const gy = cy + r * 0.3;
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <radialGradient id={`${id}s`} cx="0.36" cy="0.38" r="0.72">
          <stop offset="0" stopColor={RZ.deep} stopOpacity={0} />
          <stop offset="0.5" stopColor={RZ.deep} stopOpacity={0.08} />
          <stop offset="0.85" stopColor={RZ.deep} stopOpacity={0.45} />
          <stop offset="1" stopColor={RZ.deep} stopOpacity={0.92} />
        </radialGradient>
        <radialGradient id={`${id}h`}>
          <stop offset="0" stopColor={RZ.lightSoft} stopOpacity={0.22} />
          <stop offset="1" stopColor={RZ.lightSoft} stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.4" stopColor={RZ.deep} stopOpacity={0} />
          <stop offset="1" stopColor={RZ.deep} stopOpacity={0.72} />
        </linearGradient>
      </defs>
      <CoverLight cx={cx} cy={cy} r={r * 1.35} colour={RZ.light} strength={0.25} />
      <g clipPath={`url(#${id}c)`}>
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={JC.brown} />
        <g>
          {BANDS.map(([y0, colour], k) => (
            <path
              key={k}
              d={`${edge(y0, k)} L ${cx + r * 1.05} ${cy + r * 1.1} L ${cx - r * 1.05} ${cy + r * 1.1} Z`}
              fill={colour}
              stroke={colour}
              strokeWidth={r * 0.018}
              strokeOpacity={0.5}
            />
          ))}
        </g>
        {Array.from({ length: 40 }, (_, i) => (
          <path
            key={`f${i}`}
            d={edge(-0.95 + 1.9 * rnd(i, 4415), i + 20)}
            stroke={i % 3 ? JC.cream : JC.rust}
            strokeWidth={r * (0.002 + 0.004 * rnd(i, 4416))}
            fill="none"
            opacity={0.18}
          />
        ))}
        {/* soft streaks and swirls along the belts */}
        <CoverSoft amount={r * 0.006}>
          {BANDS.slice(1).map(([y0], k) => (
            <path
              key={k}
              d={edge(y0 + 0.02, k + 5)}
              stroke={k % 2 ? JC.cream : JC.rust}
              strokeWidth={r * 0.012}
              fill="none"
              opacity={0.35}
            />
          ))}
          {Array.from({ length: 16 }, (_, i) => {
            const band = BANDS[1 + (i % (BANDS.length - 2))]![0];
            const lon = -1.4 + 2.8 * rnd(i, 4411) + SPIN * t;
            const sq = Math.cos(lon);
            if (sq <= 0.05) return null;
            const x = cx + r * 0.97 * Math.sin(lon);
            const y = cy + r * (band + 0.01);
            return (
              <ellipse
                key={i}
                cx={x}
                cy={y}
                rx={r * (0.03 + 0.03 * rnd(i, 4412)) * sq}
                ry={r * 0.016}
                fill={JC.cream}
                opacity={0.8}
              />
            );
          })}
        </CoverSoft>
        {spot && gsq > 0.05 && (
          <g transform={`translate(${gx} ${gy}) scale(${gsq} 1) translate(${-gx} ${-gy})`}>
            <ellipse cx={gx} cy={gy} rx={r * 0.21} ry={r * 0.12} fill={JC.cream} opacity={0.75} />
            <ellipse cx={gx} cy={gy} rx={r * 0.17} ry={r * 0.095} fill={JC.spot} />
            <ellipse
              cx={gx - r * 0.01}
              cy={gy - r * 0.005}
              rx={r * 0.1}
              ry={r * 0.055}
              fill={JC.coral}
              opacity={0.7}
            />
            <path
              d={`M ${gx - r * 0.12} ${gy} Q ${gx} ${gy - r * 0.08} ${gx + r * 0.12} ${gy}`}
              stroke={JC.rust}
              strokeWidth={r * 0.008}
              fill="none"
              opacity={0.6}
            />
          </g>
        )}
        <circle cx={cx - r * 0.45} cy={cy - r * 0.35} r={r * 0.9} fill={`url(#${id}h)`} />
        <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={`url(#${id}n)`} />
        <circle cx={cx} cy={cy} r={r} fill={`url(#${id}s)`} />
      </g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={RZ.lightSoft}
        strokeWidth={r * 0.006}
        opacity={0.35}
      />
    </g>
  );
}

/** Your ship, nose to the right: a sturdy capsule, a sky-blue stripe, a lit window, its engine
 * glowing blue while it is on, a shimmer running over the hull when `shine` > 0. */
export function Ship({
  x,
  y,
  s,
  rot = 0,
  engine = 0,
  shine = 0,
  t = 0,
  look = SHIP_LOOK,
}: {
  x: number;
  y: number;
  s: number;
  rot?: number;
  engine?: number;
  shine?: number;
  t?: number;
  /** The redrawn designs (JupiterShip.tsx); 0 the first simple capsule. */
  look?: ShipLook | 0;
}) {
  const id = uid();
  if (look)
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        {engine > 0 && <Flame t={t} on={engine} />}
        <ShipBody look={look} rot={rot} engine={engine} shine={shine} />
      </g>
    );
  const body = 'M -150 -58 L 70 -58 Q 150 -58 172 0 Q 150 58 70 58 L -150 58 Q -178 0 -150 -58 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}b`}>
          <path d={body} />
        </clipPath>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.guardLight} />
          <stop offset="0.45" stopColor={RZ.guard} />
          <stop offset="1" stopColor={RZ.guardShade} />
        </linearGradient>
      </defs>
      {engine > 0 && <Flame t={t} on={engine} />}
      <path d="M -120 -58 L -170 -112 L -92 -112 L -40 -58 Z" fill={RZ.himShade} />
      <path d="M -120 58 L -170 112 L -92 112 L -40 58 Z" fill={RZ.himCore} />
      <path d="M -178 -30 L -200 -38 L -200 38 L -178 30 Z" fill={RZ.ink} />
      <path d={body} fill={`url(#${id}h)`} />
      <g clipPath={`url(#${id}b)`}>
        <rect x={-70} y={-70} width={34} height={140} fill={RZ.him} />
        <rect x={-150} y={20} width={330} height={40} fill={RZ.guardShade} opacity={0.5} />
        {shine > 0 && (
          <rect
            x={-260 + 520 * shine}
            y={-80}
            width={50}
            height={160}
            fill={RZ.guardLight}
            opacity={0.8 * Math.sin(Math.PI * shine)}
            transform="skewX(-20)"
          />
        )}
      </g>
      <path d="M 52 -40 L 104 -40 Q 132 -36 140 -6 L 52 -6 Z" fill={RZ.lightSoft} />
      <CoverLight cx={96} cy={-22} r={90} colour={RZ.light} strength={0.6} />
      {[-110, -10].map((rx) => (
        <circle key={rx} cx={rx} cy={-30} r={7} fill={RZ.guardShade} />
      ))}
      <path d={body} fill="none" stroke={RZ.himCore} strokeWidth={4} opacity={0.5} />
    </g>
  );
}

/** The rocket's fire out of the engine at the back (the ship's own units, nose to the right):
 * a long orange flame with a gold body and a white-hot core, flickering. */
function Flame({ t, on }: { t: number; on: number }) {
  const f = (k: number) => 1 + 0.12 * Math.sin(t * 31 + k) + 0.08 * Math.sin(t * 53 + k * 2);
  const tongue = (len: number, half: number, k: number) =>
    `M -196 ${-half} Q ${-196 - len * 0.45} ${-half * 1.25 * f(k + 1)} ${-196 - len * f(k)} 0 Q ${-196 - len * 0.45} ${half * 1.25 * f(k + 2)} -196 ${half} Z`;
  return (
    <g opacity={on}>
      <CoverLight cx={-300} cy={0} r={300} colour={RZ.her} strength={0.75} />
      <CoverLight cx={-240} cy={0} r={170} colour={RZ.light} strength={0.9} />
      <path d={tongue(330, 34, 0)} fill={RZ.herShade} opacity={0.85} />
      <path d={tongue(250, 28, 3)} fill={RZ.her} />
      <path d={tongue(170, 21, 6)} fill={RZ.light} />
      <path d={tongue(90, 13, 9)} fill={RZ.guardLight} />
    </g>
  );
}

/** The cockpit around the view: a dark frame, one wide window, a dashboard with screens. The
 * gauge reads `gauge`; `alarm` lights the lamps and washes the cockpit red. */
export function Cockpit({
  gauge,
  alarm = 0,
  t,
}: {
  gauge: { label: string; value: string } | null;
  alarm?: number;
  t: number;
}) {
  const win = { x: 110, y: 64, w: W - 220, h: 760, r: 110 };
  const hole = `M ${win.x + win.r} ${win.y} L ${win.x + win.w - win.r} ${win.y} Q ${win.x + win.w} ${win.y} ${win.x + win.w} ${win.y + win.r} L ${win.x + win.w} ${win.y + win.h - win.r} Q ${win.x + win.w} ${win.y + win.h} ${win.x + win.w - win.r} ${win.y + win.h} L ${win.x + win.r} ${win.y + win.h} Q ${win.x} ${win.y + win.h} ${win.x} ${win.y + win.h - win.r} L ${win.x} ${win.y + win.r} Q ${win.x} ${win.y} ${win.x + win.r} ${win.y} Z`;
  const flash = alarm * (0.6 + 0.4 * Math.sin(t * 9));
  return (
    <g>
      {/* glare on the glass */}
      <path
        d={`M ${win.x + 300} ${win.y} L ${win.x + 420} ${win.y} L ${win.x + 120} ${win.y + win.h} L ${win.x} ${win.y + win.h} Z`}
        fill={RZ.guardLight}
        opacity={0.04}
      />
      <path
        d={`M ${win.x + 470} ${win.y} L ${win.x + 500} ${win.y} L ${win.x + 200} ${win.y + win.h} L ${win.x + 170} ${win.y + win.h} Z`}
        fill={RZ.guardLight}
        opacity={0.05}
      />
      {/* the frame */}
      <path
        d={`M 0 0 L ${W} 0 L ${W} ${H} L 0 ${H} Z ${hole}`}
        fill={mix(RZ.ink, RZ.deep, 0.4)}
        fillRule="evenodd"
      />
      <path d={hole} fill="none" stroke={mix(RZ.ink, RZ.far, 0.45)} strokeWidth={16} />
      {Array.from({ length: 18 }, (_, i) => (
        <circle
          key={i}
          cx={win.x + 60 + i * ((win.w - 120) / 17)}
          cy={win.y - 26}
          r={6}
          fill={mix(RZ.ink, RZ.far, 0.5)}
        />
      ))}
      {/* the dashboard */}
      <rect x={0} y={win.y + win.h + 26} width={W} height={H} fill={mix(RZ.ink, RZ.far, 0.18)} />
      <rect x={0} y={win.y + win.h + 26} width={W} height={6} fill={mix(RZ.ink, RZ.far, 0.5)} />
      {gauge && (
        <g>
          <rect
            x={1500}
            y={884}
            width={340}
            height={160}
            rx={18}
            fill={mix(RZ.deep, RZ.himCore, 0.45)}
          />
          <rect
            x={1500}
            y={884}
            width={340}
            height={160}
            rx={18}
            fill="none"
            stroke={RZ.himShade}
            strokeWidth={3}
            opacity={0.6}
          />
          <text
            x={1524}
            y={924}
            fontFamily={font}
            fontWeight={700}
            fontSize={20}
            fill={RZ.himLight}
            opacity={0.8}
          >
            {gauge.label}
          </text>
          <text x={1524} y={996} fontFamily={font} fontWeight={800} fontSize={48} fill={RZ.him}>
            {gauge.value}
          </text>
        </g>
      )}
      {/* the alarm lamps, at the left, clear of the captions */}
      {[190, 260, 330, 400].map((x, i) => (
        <g key={x}>
          <circle
            cx={x}
            cy={985}
            r={22}
            fill={alarm > 0 && i < 3 ? RZ.her : mix(RZ.ink, RZ.far, 0.45)}
          />
          {alarm > 0 && i < 3 && (
            <CoverLight cx={x} cy={985} r={90} colour={RZ.her} strength={0.9 * flash} />
          )}
        </g>
      ))}
      {alarm > 0 && (
        <g>
          <text
            x={160}
            y={935}
            fontFamily={font}
            fontWeight={800}
            fontSize={34}
            fill={RZ.her}
            opacity={flash}
          >
            RADIATION
          </text>
          <rect width={W} height={H} fill={RZ.her} opacity={0.1 * flash} />
          <CoverLight cx={W / 2} cy={0} r={W * 0.8} colour={RZ.her} strength={0.25 * flash} />
        </g>
      )}
    </g>
  );
}

/** 0: Jupiter cut open like a fruit, a tiny ship falling down a dotted line into it. */
function Slice({ t }: { t: number }) {
  const id = uid();
  const [cx, cy, R] = [1060, 560, 420];
  const a0 = -95 * (Math.PI / 180);
  const a1 = -5 * (Math.PI / 180);
  const am = (a0 + a1) / 2;
  const wedge = `M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`;
  const along = (u: number): [number, number] => [
    cx + Math.cos(am) * R * u,
    cy + Math.sin(am) * R * u,
  ];
  const shipAt = along(1.55);
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Stars />
      <Jupiter cx={cx} cy={cy} r={R} t={t} />
      <defs>
        <clipPath id={`${id}w`}>
          <path d={wedge} />
        </clipPath>
        <radialGradient id={`${id}l`} cx={cx} cy={cy} r={R} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mix(RZ.light, RZ.herShade, 0.35)} />
          <stop offset="0.3" stopColor={mix(RZ.light, RZ.herCore, 0.5)} />
          <stop offset="0.5" stopColor={mix(RZ.guardShade, RZ.stranger, 0.35)} />
          <stop offset="0.7" stopColor={mix(RZ.guard, RZ.strangerLight, 0.4)} />
          <stop offset="0.84" stopColor={mix(RZ.guardShade, RZ.himShade, 0.35)} />
          <stop offset="0.86" stopColor={mix(RZ.himCore, RZ.deep, 0.45)} />
          <stop offset="0.95" stopColor={mix(RZ.himCore, RZ.far, 0.4)} />
          <stop offset="0.955" stopColor={JC.tan} />
          <stop offset="1" stopColor={JC.cream} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}w)`}>
        <circle cx={cx} cy={cy} r={R} fill={`url(#${id}l)`} />
        {/* the metal layer shimmering, helium drops falling through it */}
        <CoverLight cx={cx} cy={cy} r={R * 0.85} colour={RZ.guardLight} strength={0.3} />
        {Array.from({ length: 14 }, (_, i) => {
          const a = a0 + (a1 - a0) * (0.1 + 0.8 * rnd(i, 4421));
          const d = R * (0.56 + 0.26 * ((rnd(i, 4422) + t * 0.15) % 1));
          const x = cx + Math.cos(a) * d;
          const y = cy + Math.sin(a) * d;
          return (
            <path
              key={i}
              d={`M ${x} ${y - 9} Q ${x + 6} ${y + 2} ${x} ${y + 7} Q ${x - 6} ${y + 2} ${x} ${y - 9} Z`}
              fill={RZ.lightSoft}
              opacity={0.85}
            />
          );
        })}
        {/* the fuzzy middle: no edge */}
        <CoverSoft amount={30}>
          <circle
            cx={cx}
            cy={cy}
            r={R * 0.42}
            fill={mix(RZ.light, RZ.herCore, 0.5)}
            opacity={0.75}
          />
        </CoverSoft>
        <CoverLight cx={cx} cy={cy} r={R * 0.5} colour={RZ.light} strength={0.6} />
        {/* lightning in the thin cloud layer */}
        {[0.3, 0.62].map((u, i) => {
          const a = a0 + (a1 - a0) * u;
          const [x, y] = [cx + Math.cos(a) * R * 0.975, cy + Math.sin(a) * R * 0.975];
          return (
            <g key={i} opacity={0.5 + 0.5 * Math.sin(t * 11 + i * 2)}>
              <CoverLight cx={x} cy={y} r={60} colour={RZ.guardLight} strength={0.9} />
            </g>
          );
        })}
      </g>
      <path d={wedge} fill="none" stroke={RZ.lightSoft} strokeWidth={3} opacity={0.5} />
      {/* the fall: a dotted line that fades before it reaches anything */}
      <defs>
        <linearGradient
          id={`${id}f`}
          gradientUnits="userSpaceOnUse"
          x1={shipAt[0]}
          y1={shipAt[1]}
          x2={cx}
          y2={cy}
        >
          <stop offset="0" stopColor={RZ.lightSoft} stopOpacity={0.9} />
          <stop offset="0.8" stopColor={RZ.lightSoft} stopOpacity={0.5} />
          <stop offset="1" stopColor={RZ.lightSoft} stopOpacity={0} />
        </linearGradient>
      </defs>
      <line
        x1={shipAt[0]}
        y1={shipAt[1]}
        x2={cx + Math.cos(am) * 30}
        y2={cy + Math.sin(am) * 30}
        stroke={`url(#${id}f)`}
        strokeWidth={5}
        strokeDasharray="14 14"
      />
      <Ship x={shipAt[0]} y={shipAt[1]} s={0.22} rot={(am * 180) / Math.PI + 180} />
    </g>
  );
}

/** 1: your ship close, Jupiter beyond it in the sunlight. */
function Floating({ t }: { t: number }) {
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Stars seed={7} />
      <CoverLight cx={-200} cy={400} r={1300} colour={RZ.light} strength={0.18} />
      <Jupiter cx={1480} cy={560} r={560} t={t} />
      <CoverLight cx={700} cy={560} r={380} colour={RZ.light} strength={0.2} />
      <Ship
        x={640}
        y={600}
        s={1.45}
        rot={-8 + 2 * Math.sin(t)}
        shine={(t * 0.6) % 1}
        engine={1}
        t={t}
      />
    </g>
  );
}

/** 2: through the window, Jupiter from edge to edge; eleven Earths across it. */
function Eleven({ t }: { t: number }) {
  const [cx, cy, r] = [960, 720, 820];
  const er = (2 * r) / 11.2 / 2;
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Stars seed={13} />
      <Jupiter cx={cx} cy={cy} r={r} t={t} />
      {Array.from({ length: 11 }, (_, i) => (
        <MoonEarth
          key={i}
          x={cx - r + er * 1.1 + i * er * 2.02}
          y={cy - 60}
          r={er}
          tilt={23}
          t={0.3 * i}
          axis={0}
        />
      ))}
      <Cockpit gauge={{ label: 'DISTANCE TO THE CLOUDS', value: '412,000 km' }} t={t} />
    </g>
  );
}

/** 3: the alarm: red light, faint rings of radiation, sparks pricking the glass. */
function Alarm({ t }: { t: number }) {
  const [cx, cy, r] = [900, 1500, 1350];
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Stars seed={19} />
      <Jupiter cx={cx} cy={cy} r={r} t={t} />
      {/* the belts of radiation: faint glowing rings around the planet */}
      <CoverSoft amount={10}>
        {[1.18, 1.32, 1.5].map((k, i) => (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={r * k * 1.4}
            ry={r * k * 0.55}
            fill="none"
            stroke={i % 2 ? RZ.haze : RZ.him}
            strokeWidth={22}
            opacity={0.22}
          />
        ))}
      </CoverSoft>
      {Array.from({ length: 22 }, (_, i) => {
        const x = 160 + rnd(i, 4431) * 1600;
        const y = 90 + rnd(i, 4432) * 700;
        const on = (t * 3 + rnd(i, 4433)) % 1 < 0.25 ? 1 : 0.25;
        return (
          <g key={i} opacity={on}>
            <CoverLight cx={x} cy={y} r={26} colour={RZ.himLight} strength={0.9} />
            <path
              d={`M ${x - 9} ${y - 9} L ${x + 9} ${y + 9} M ${x + 9} ${y - 9} L ${x - 9} ${y + 9}`}
              stroke={RZ.guardLight}
              strokeWidth={2}
            />
          </g>
        );
      })}
      <Cockpit gauge={{ label: 'DISTANCE TO THE CLOUDS', value: '388,000 km' }} alarm={1} t={t} />
    </g>
  );
}

export function JupiterKeyFrames() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const which = Math.floor(frame / fps);
  const t = frame / fps - which + 1;
  const scene: ReactNode =
    which === 0 ? (
      <Slice t={t} />
    ) : which === 1 ? (
      <Floating t={t} />
    ) : which === 2 ? (
      <Eleven t={t} />
    ) : (
      <Alarm t={t} />
    );
  return (
    <TonedContext.Provider value>
      <g>{scene}</g>
    </TonedContext.Provider>
  );
}
