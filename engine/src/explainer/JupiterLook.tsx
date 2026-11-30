import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { JC, Jupiter, Ship, Stars } from './JupiterKeyFrames';
import { JupiterCockpit } from './JupiterCockpit';
import { RZ } from './RuleZeroKit';

/**
 * Look test 2 for "What If You Fell Into Jupiter?" (2026-11-28), after Biku found part 1 "not
 * good at all": the planet and rocket too big, bland ("only two things"), the storms and rain
 * unclear. Wide, one second each:
 *
 * 0. A real place: the rocket small, Jupiter with its faint rings and glowing auroras, its moons
 *    at different distances (Io with a volcano's plume, icy Europa, Ganymede, dark Callisto), the
 *    far Sun's glare, dust drifting past close to the camera.
 * 1. "thunderstorms": inside Jupiter's clouds, towering storm clouds and branching lightning,
 *    rain under them, a tiny ship between them for scale.
 * 2. "an ocean of liquid metal, and a rain": a glowing silver sea of metal, currents and sparks,
 *    drops of helium rain falling through it.
 * 3. The cockpit, busier: Io passing outside, the rings, more on the dashboard.
 */
const W = 1920;
const H = 1080;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

type MoonKind = 'io' | 'europa' | 'ganymede' | 'callisto';
/** One of Jupiter's big moons, lit from the left. */
export function Moon({
  x,
  y,
  r,
  kind,
  t = 0,
}: {
  x: number;
  y: number;
  r: number;
  kind: MoonKind;
  t?: number;
}) {
  const id = uid();
  const base =
    kind === 'io'
      ? mix(RZ.light, RZ.lightSoft, 0.25)
      : kind === 'europa'
        ? mix(RZ.lightSoft, RZ.guard, 0.5)
        : kind === 'ganymede'
          ? mix(RZ.stranger, RZ.herCore, 0.25)
          : mix(RZ.strangerShade, RZ.ink, 0.35);
  const spots =
    kind === 'io'
      ? [RZ.herShade, RZ.her, mix(RZ.ink, RZ.herCore, 0.4)]
      : kind === 'europa'
        ? [mix(RZ.herShade, RZ.lightSoft, 0.3)]
        : kind === 'ganymede'
          ? [mix(RZ.strangerLight, RZ.lightSoft, 0.4), mix(RZ.strangerShade, RZ.ink, 0.3)]
          : [RZ.strangerLight];
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
        <radialGradient id={`${id}s`} cx="0.3" cy="0.35" r="0.85">
          <stop offset="0.45" stopColor={RZ.deep} stopOpacity={0} />
          <stop offset="1" stopColor={RZ.deep} stopOpacity={0.85} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={base} />
      <g clipPath={`url(#${id}c)`}>
        {kind === 'europa'
          ? Array.from({ length: 7 }, (_, i) => (
              <path
                key={i}
                d={`M ${x - r + 2 * r * rnd(i, 6101)} ${y - r} Q ${x + r * (rnd(i, 6102) - 0.5)} ${y} ${x - r + 2 * r * rnd(i, 6103)} ${y + r}`}
                stroke={spots[0]}
                strokeWidth={r * 0.05}
                fill="none"
                opacity={0.7}
              />
            ))
          : Array.from({ length: kind === 'callisto' ? 22 : 10 }, (_, i) => (
              <circle
                key={i}
                cx={x + r * (2 * rnd(i, 6111) - 1)}
                cy={y + r * (2 * rnd(i, 6112) - 1)}
                r={
                  r *
                  (kind === 'callisto' ? 0.04 + 0.05 * rnd(i, 6113) : 0.08 + 0.14 * rnd(i, 6113))
                }
                fill={spots[i % spots.length]}
                opacity={0.75}
              />
            ))}
        <circle cx={x} cy={y} r={r} fill={`url(#${id}s)`} />
      </g>
      {kind === 'io' && (
        // a volcano's plume rising over the edge, glowing
        <g opacity={0.8 + 0.2 * Math.sin(t * 3)}>
          <CoverLight
            cx={x - r * 0.55}
            cy={y - r * 0.95}
            r={r * 1.1}
            colour={RZ.her}
            strength={0.6}
          />
          <path
            d={`M ${x - r * 0.75} ${y - r * 0.7} Q ${x - r * 0.55} ${y - r * 1.75} ${x - r * 0.35} ${y - r * 0.8}`}
            stroke={RZ.lightSoft}
            strokeWidth={r * 0.1}
            fill="none"
            opacity={0.6}
          />
        </g>
      )}
    </g>
  );
}

/** Jupiter's thin rings, drawn as a tilted ellipse: `half` 'back' (behind the planet) or 'front'. */
export function Rings({
  cx,
  cy,
  r,
  half,
}: {
  cx: number;
  cy: number;
  r: number;
  half: 'back' | 'front';
}) {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={id}>
          {half === 'back' ? (
            <rect x={cx - r * 3} y={cy - r * 3} width={r * 6} height={r * 3} />
          ) : (
            <rect x={cx - r * 3} y={cy} width={r * 6} height={r * 3} />
          )}
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`} transform={`rotate(-8 ${cx} ${cy})`}>
        {[1.55, 1.72, 1.8].map((k, i) => (
          <ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={r * k}
            ry={r * k * 0.13}
            fill="none"
            stroke={RZ.lightSoft}
            strokeWidth={r * (i === 1 ? 0.05 : 0.02)}
            opacity={i === 1 ? 0.1 : 0.05}
          />
        ))}
      </g>
    </g>
  );
}

/** Green-blue auroras glowing round Jupiter's poles. */
export function Auroras({ cx, cy, r, t }: { cx: number; cy: number; r: number; t: number }) {
  return (
    <g>
      {[-1, 1].map((k) => (
        <g key={k} opacity={0.7 + 0.3 * Math.sin(t * 1.3 + k)}>
          <CoverLight
            cx={cx - r * 0.05}
            cy={cy + k * r * 0.93}
            r={r * 0.5}
            colour={RZ.green}
            strength={0.55}
          />
          <CoverSoft amount={r * 0.03}>
            <ellipse
              cx={cx - r * 0.05}
              cy={cy + k * r * 0.9}
              rx={r * 0.38}
              ry={r * 0.08}
              fill="none"
              stroke={RZ.greenLight}
              strokeWidth={r * 0.035}
              opacity={0.75}
            />
          </CoverSoft>
        </g>
      ))}
    </g>
  );
}

/** Dust and ice drifting close past the camera, out of focus. */
export function Dust({ t, n = 14, seed = 1 }: { t: number; n?: number; seed?: number }) {
  return (
    <CoverSoft amount={10}>
      {Array.from({ length: n }, (_, i) => {
        const x =
          ((rnd(i, 6201 + seed) * W + t * (40 + 60 * rnd(i, 6202 + seed))) % (W + 200)) - 100;
        const y = rnd(i, 6203 + seed) * H;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={6 + 22 * rnd(i, 6204 + seed)}
            fill={RZ.lightSoft}
            opacity={0.12 + 0.15 * rnd(i, 6205 + seed)}
          />
        );
      })}
    </CoverSoft>
  );
}

export function Nebula() {
  return (
    <CoverSoft amount={90}>
      <ellipse
        cx={500}
        cy={260}
        rx={700}
        ry={180}
        fill={RZ.far}
        opacity={0.25}
        transform="rotate(-18 500 260)"
      />
      <ellipse
        cx={1500}
        cy={900}
        rx={600}
        ry={140}
        fill={RZ.himCore}
        opacity={0.25}
        transform="rotate(-12 1500 900)"
      />
    </CoverSoft>
  );
}

/** 0: the place. */
function Place({ t }: { t: number }) {
  const [cx, cy, r] = [1240, 500, 330];
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Nebula />
      <Stars n={320} />
      {/* the far Sun, its glare from the top left */}
      <CoverLight cx={-60} cy={80} r={900} colour={RZ.light} strength={0.35} />
      <path d="M -200 70 L 700 140" stroke={RZ.lightSoft} strokeWidth={3} opacity={0.12} />
      <Moon x={1720} y={170} r={16} kind="callisto" />
      <Rings cx={cx} cy={cy} r={r} half="back" />
      <Jupiter cx={cx} cy={cy} r={r} t={t * 6} />
      <Auroras cx={cx} cy={cy} r={r} t={t} />
      <Rings cx={cx} cy={cy} r={r} half="front" />
      <Moon x={760} y={330} r={30} kind="io" t={t} />
      <Moon x={1730} y={760} r={26} kind="europa" />
      <Moon x={300} y={560} r={62} kind="ganymede" />
      {/* the faint belts of radiation round the planet */}
      <CoverSoft amount={14}>
        <ellipse
          cx={cx}
          cy={cy}
          rx={r * 2.6}
          ry={r * 0.9}
          fill="none"
          stroke={RZ.him}
          strokeWidth={10}
          opacity={0.12}
          transform={`rotate(-8 ${cx} ${cy})`}
        />
      </CoverSoft>
      <Ship x={560} y={850} s={0.42} rot={-22} engine={1} t={t * 3} />
      <Dust t={t * 3} />
    </g>
  );
}

/** One towering storm cloud: a column of puffs, pale tops, dark heavy base. */
export function StormCloud({
  x,
  base,
  h,
  w,
  seed,
}: {
  x: number;
  base: number;
  h: number;
  w: number;
  seed: number;
}) {
  const id = uid();
  // a tall column that spreads into an anvil at the top
  const pts = Array.from({ length: 22 }, (_, i) => {
    const u = i / 21;
    const y = base - h * u;
    const half =
      w * (0.42 + 0.1 * Math.sin(u * 9 + seed) + (u > 0.78 ? (1.1 * (u - 0.78)) / 0.22 : 0));
    return { y, half, wob: 0.06 * w * Math.sin(u * 13 + seed * 0.7) };
  });
  const left = pts.map((p) => `${x - p.half + p.wob} ${p.y}`);
  const right = pts
    .slice()
    .reverse()
    .map((p) => `${x + p.half + p.wob} ${p.y}`);
  const top = pts[pts.length - 1]!;
  const shape = `M ${left.join(' L ')} Q ${x} ${top.y - w * 0.35} ${right.join(' L ')} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={mix(RZ.herCore, RZ.ink, 0.35)} />
          <stop offset="0.5" stopColor={mix(RZ.herCore, RZ.stranger, 0.45)} />
          <stop offset="0.85" stopColor={mix(RZ.lightSoft, RZ.stranger, 0.25)} />
          <stop offset="1" stopColor={RZ.lightSoft} />
        </linearGradient>
        <linearGradient
          id={`${id}h`}
          x1={x - w}
          y1="0"
          x2={x + w}
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={RZ.ink} stopOpacity={0} />
          <stop offset="0.45" stopColor={RZ.ink} stopOpacity={0.05} />
          <stop offset="1" stopColor={RZ.ink} stopOpacity={0.35} />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <path d={shape} />
        </clipPath>
      </defs>
      <CoverSoft amount={w * 0.05}>
        <path d={shape} fill={`url(#${id}g)`} />
      </CoverSoft>
      {/* the column's shading: lit from the left, darker to the right */}
      <g clipPath={`url(#${id}c)`}>
        <rect
          x={x - w * 2}
          y={base - h * 1.3}
          width={w * 4}
          height={h * 1.4}
          fill={`url(#${id}h)`}
        />
      </g>
    </g>
  );
}

/** A branching lightning bolt from (x, y) down `len`. */
export function Bolt({
  x,
  y,
  len,
  seed,
  o,
}: {
  x: number;
  y: number;
  len: number;
  seed: number;
  o: number;
}) {
  const pts: [number, number][] = [[x, y]];
  for (let i = 1; i <= 9; i++)
    pts.push([x + (rnd(i, seed) - 0.5) * len * 0.22 + i * len * 0.01, y + (i / 9) * len]);
  const d = pts.map(([px, py], i) => `${i ? 'L' : 'M'} ${px} ${py}`).join(' ');
  const b = pts[4]!;
  const branch = `M ${b[0]} ${b[1]} L ${b[0] + len * 0.12} ${b[1] + len * 0.15} L ${b[0] + len * 0.2} ${b[1] + len * 0.32}`;
  return (
    <g opacity={o}>
      <CoverLight cx={x} cy={y + len * 0.4} r={len * 0.8} colour={RZ.guardLight} strength={0.8} />
      <CoverSoft amount={6}>
        <path d={d} stroke={RZ.himLight} strokeWidth={16} fill="none" />
      </CoverSoft>
      <path d={d} stroke={RZ.guardLight} strokeWidth={5} fill="none" strokeLinejoin="round" />
      <path d={branch} stroke={RZ.guardLight} strokeWidth={3} fill="none" />
    </g>
  );
}

/** A towering storm cloud (2026-11-28, redrawn after Biku: "we can do better on the thunder
 * picture"): one solid shape (the union of many round billows, a column rising into a broad
 * cauliflower head and a flat anvil), shaded as a whole: light from the upper left, a dark heavy
 * base, and when lightning strikes inside it, the whole cloud glows from within. `flash` 0 to 1. */
export function StormTower({
  x,
  base,
  h,
  w,
  seed,
  flash = 0,
  haze = 0,
}: {
  x: number;
  base: number;
  h: number;
  w: number;
  seed: number;
  flash?: number;
  haze?: number;
}) {
  const id = uid();
  const puffs: { cx: number; cy: number; r: number }[] = [];
  // the column: billows stacked up, wider near the top
  for (let i = 0; i < 18; i++) {
    const u = i / 17;
    const spread = w * (0.5 + 0.15 * u);
    puffs.push({
      cx: x + (rnd(i, seed) - 0.5) * spread,
      cy: base - h * 0.78 * u,
      r: w * (0.2 + 0.12 * rnd(i, seed + 1) + 0.12 * u),
    });
  }
  // the base: a broad, flat-bottomed shelf of cloud
  for (let i = 0; i < 9; i++) {
    const u = i / 8 - 0.5;
    puffs.push({
      cx: x + u * w * 1.7,
      cy: base - w * 0.12 - w * 0.06 * Math.cos(u * 6),
      r: w * (0.22 + 0.06 * rnd(i, seed + 5)),
    });
  }
  // the head: a broad cauliflower of big billows
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.05 + 0.9 * (i / 11));
    puffs.push({
      cx: x + Math.cos(a) * w * 0.62,
      cy: base - h * 0.8 - Math.sin(a) * w * 0.32,
      r: w * (0.22 + 0.1 * rnd(i, seed + 2)),
    });
  }
  // the anvil: a flat top spreading out to one side
  const anvil = `M ${x - w * 0.9} ${base - h * 0.95} Q ${x} ${base - h * 1.12} ${x + w * 1.7} ${base - h * 0.98} Q ${x + w * 1.2} ${base - h * 0.9} ${x + w * 0.4} ${base - h * 0.88} Z`;
  const top = mix(RZ.lightSoft, RZ.guard, 0.3);
  const midTone = mix(mix(RZ.stranger, JC.tan, 0.35), RZ.herCore, 0.15);
  const low = mix(RZ.herCore, RZ.ink, 0.55);
  return (
    <g opacity={1 - 0.55 * haze}>
      <defs>
        <mask
          id={`${id}m`}
          maskUnits="userSpaceOnUse"
          x={x - w * 3}
          y={base - h * 1.5}
          width={w * 6}
          height={h * 1.8}
        >
          {puffs.map((p, i) => (
            <circle key={i} cx={p.cx} cy={p.cy} r={p.r} fill="#FFFFFF" />
          ))}
          <path d={anvil} fill="#FFFFFF" />
        </mask>
        <radialGradient
          id={`${id}f`}
          cx={x}
          cy={base - h * 0.55}
          r={h * 0.7}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={RZ.guardLight} stopOpacity={0.85} />
          <stop offset="0.5" stopColor={RZ.himLight} stopOpacity={0.4} />
          <stop offset="1" stopColor={RZ.himLight} stopOpacity={0} />
        </radialGradient>
        <linearGradient
          id={`${id}v`}
          x1="0"
          y1={base}
          x2="0"
          y2={base - h * 1.1}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={low} />
          <stop offset="0.35" stopColor={midTone} />
          <stop offset="0.8" stopColor={mix(top, midTone, 0.35)} />
          <stop offset="1" stopColor={top} />
        </linearGradient>
        <linearGradient
          id={`${id}h`}
          x1={x - w}
          y1="0"
          x2={x + w}
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={RZ.lightSoft} stopOpacity={0.25} />
          <stop offset="0.5" stopColor={RZ.lightSoft} stopOpacity={0} />
          <stop offset="1" stopColor={RZ.ink} stopOpacity={0.35} />
        </linearGradient>
      </defs>
      {/* every billow filled from the same shared gradients: they melt into one cloud */}
      {puffs.map((p, i) => (
        <circle key={`v${i}`} cx={p.cx} cy={p.cy} r={p.r} fill={`url(#${id}v)`} />
      ))}
      <path d={anvil} fill={`url(#${id}v)`} />
      {/* shading, the glow of lightning and the haze, over the cloud's outline as one */}
      <g mask={`url(#${id}m)`}>
        <rect
          x={x - w * 2}
          y={base - h * 1.3}
          width={w * 4}
          height={h * 1.4}
          fill={`url(#${id}h)`}
        />
        {flash > 0 && (
          <rect
            x={x - w * 2}
            y={base - h * 1.3}
            width={w * 4}
            height={h * 1.4}
            fill={`url(#${id}f)`}
            opacity={flash}
          />
        )}
        {haze > 0 && (
          <rect
            x={x - w * 2}
            y={base - h * 1.3}
            width={w * 4}
            height={h * 1.4}
            fill={mix(JC.tan, RZ.far, 0.45)}
            opacity={0.5 * haze}
          />
        )}
      </g>
    </g>
  );
}

/** A curtain of rain hanging under a storm: dark streaks fading toward the bottom. */
function RainCurtain({
  x,
  top,
  w,
  h,
  t,
  seed,
}: {
  x: number;
  top: number;
  w: number;
  h: number;
  t: number;
  seed: number;
}) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient
          id={`${id}r`}
          x1="0"
          y1={top}
          x2="0"
          y2={top + h}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={mix(RZ.herCore, RZ.ink, 0.4)} stopOpacity={0.55} />
          <stop offset="1" stopColor={mix(RZ.herCore, RZ.ink, 0.4)} stopOpacity={0} />
        </linearGradient>
      </defs>
      <CoverSoft amount={w * 0.12}>
        <ellipse
          cx={x - w * 0.1}
          cy={top + h * 0.4}
          rx={w * 0.45}
          ry={h * 0.45}
          fill={mix(RZ.herCore, RZ.stranger, 0.3)}
          opacity={0.3}
        />
      </CoverSoft>
      {Array.from({ length: Math.round(w / 5) }, (_, i) => {
        const sx = x - w / 2 + rnd(i, seed) * w;
        const y = top + ((rnd(i, seed + 1) * h + t * 900) % h);
        return (
          <line
            key={i}
            x1={sx}
            y1={y}
            x2={sx - 9}
            y2={y + 70}
            stroke={RZ.lightSoft}
            strokeWidth={2.2}
            opacity={0.45 * (1 - (y - top) / h)}
          />
        );
      })}
    </g>
  );
}

/** 1: inside Jupiter's clouds: storm towers at three depths, lightning, rain, a tiny ship. */
export function Storms({ t }: { t: number }) {
  const id = uid();
  // two bolts striking in turn; each lights its own cloud from inside
  const f1 = Math.max(0, Math.sin(t * 2.3)) ** 14;
  const f2 = Math.max(0, Math.sin(t * 2.3 + 2.4)) ** 14;
  const sky = Math.max(f1, f2);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.far, RZ.lightSoft, 0.3)} />
          <stop offset="0.5" stopColor={mix(JC.tan, RZ.far, 0.45)} />
          <stop offset="1" stopColor={mix(RZ.herCore, RZ.deep, 0.45)} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
      {/* a cloud deck far below, flat bands */}
      <CoverSoft amount={12}>
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            cx={960}
            cy={980 + i * 50}
            rx={1400}
            ry={60}
            fill={mix(JC.tan, RZ.herCore, 0.3 + 0.15 * i)}
            opacity={0.7}
          />
        ))}
      </CoverSoft>
      {/* far storms in the haze */}
      <StormTower x={210} base={880} h={560} w={170} seed={7101} haze={0.7} flash={0.3 * f2} />
      <StormTower x={1720} base={860} h={520} w={160} seed={7111} haze={0.7} />
      <StormTower x={1420} base={820} h={420} w={120} seed={7121} haze={0.8} />
      {/* the main storms */}
      <RainCurtain x={720} top={760} w={330} h={330} t={t} seed={7131} />
      <RainCurtain x={1250} top={800} w={280} h={290} t={t} seed={7141} />
      <StormTower x={720} base={780} h={680} w={270} seed={7151} flash={f1} />
      <StormTower x={1250} base={820} h={600} w={235} seed={7161} flash={f2} />
      {/* the bolts, from cloud to cloud and down */}
      <Bolt x={790} y={470} len={460} seed={7171} o={f1} />
      <Bolt x={1200} y={520} len={360} seed={7181} o={f2} />
      {/* the whole sky flashes */}
      <rect width={W} height={H} fill={RZ.guardLight} opacity={0.14 * sky} />
      {/* your tiny ship, falling between them */}
      <Ship x={985} y={300 + 30 * Math.sin(t * 0.5)} s={0.16} rot={100} engine={0} />
      {/* cloud passing close to the camera, out of focus */}
      <CoverSoft amount={40}>
        <ellipse
          cx={-80 + ((t * 60) % 400)}
          cy={1060}
          rx={520}
          ry={170}
          fill={mix(RZ.herCore, RZ.stranger, 0.4)}
          opacity={0.75}
        />
        <ellipse
          cx={2000 - ((t * 45) % 300)}
          cy={40}
          rx={460}
          ry={130}
          fill={mix(RZ.lightSoft, RZ.stranger, 0.3)}
          opacity={0.55}
        />
      </CoverSoft>
    </g>
  );
}

/** 2: the sea of liquid metal, and helium rain falling through it. */
export function MetalSea({ t, ship = true }: { t: number; ship?: boolean }) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.ink, RZ.himCore, 0.5)} />
          <stop offset="0.45" stopColor={mix(RZ.himCore, RZ.strangerShade, 0.5)} />
          <stop offset="0.8" stopColor={mix(RZ.strangerShade, RZ.guardShade, 0.5)} />
          <stop offset="1" stopColor={mix(RZ.guardShade, RZ.strangerLight, 0.4)} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}m)`} />
      {/* currents of metal, swirling */}
      <CoverSoft amount={8}>
        {Array.from({ length: 14 }, (_, i) => {
          const y = 120 + i * 70;
          const ph = t * (0.8 + 0.3 * rnd(i, 6401)) + i;
          return (
            <path
              key={i}
              d={`M -100 ${y} C 400 ${y - 60 * Math.sin(ph)} 900 ${y + 70 * Math.cos(ph)} 1300 ${y - 40 * Math.sin(ph * 1.3)} S 1900 ${y + 50 * Math.sin(ph)} 2100 ${y}`}
              stroke={i % 3 ? RZ.guardLight : RZ.himLight}
              strokeWidth={6 + 10 * rnd(i, 6402)}
              fill="none"
              opacity={0.18 + 0.12 * rnd(i, 6403)}
            />
          );
        })}
      </CoverSoft>
      <CoverLight cx={960} cy={760} r={900} colour={RZ.guardLight} strength={0.35} />
      {/* sparks of electricity running through it */}
      {Array.from({ length: 6 }, (_, i) => {
        const on = Math.max(0, Math.sin(t * 7 + i * 1.7)) ** 8;
        const x = 200 + rnd(i, 6411) * 1500;
        const y = 300 + rnd(i, 6412) * 600;
        return (
          <g key={i} opacity={on}>
            <CoverLight cx={x} cy={y} r={70} colour={RZ.himLight} strength={0.9} />
            <path
              d={`M ${x - 40} ${y} L ${x - 10} ${y - 12} L ${x + 8} ${y + 10} L ${x + 40} ${y - 4}`}
              stroke={RZ.guardLight}
              strokeWidth={3}
              fill="none"
            />
          </g>
        );
      })}
      {/* the helium rain: glowing drops falling, each with a trail */}
      {Array.from({ length: 22 }, (_, i) => {
        const x = 80 + rnd(i, 6421) * 1760;
        const sz = 18 + 22 * rnd(i, 6422);
        const y = ((rnd(i, 6423) * 1300 + t * (120 + 80 * rnd(i, 6424))) % 1300) - 120;
        return (
          <g key={i}>
            <line
              x1={x}
              y1={y - sz * 5}
              x2={x}
              y2={y - sz}
              stroke={RZ.lightSoft}
              strokeWidth={sz * 0.3}
              opacity={0.25}
            />
            <CoverLight cx={x} cy={y} r={sz * 3} colour={RZ.lightSoft} strength={0.5} />
            <path
              d={`M ${x} ${y - sz * 1.3} Q ${x + sz * 0.8} ${y} ${x} ${y + sz * 0.8} Q ${x - sz * 0.8} ${y} ${x} ${y - sz * 1.3} Z`}
              fill={RZ.lightSoft}
              opacity={0.9}
            />
          </g>
        );
      })}
      {ship && <Ship x={960} y={420} s={0.3} rot={96} engine={0} />}
      {ship && <CoverLight cx={960} cy={420} r={160} colour={RZ.lightSoft} strength={0.3} />}
    </g>
  );
}

/** 3: the cockpit, with Io passing outside and more going on at the dashboard. */
function BusyCockpit({ t }: { t: number }) {
  const [cx, cy, r] = [1000, 640, 620];
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <Nebula />
      <Stars seed={13} n={260} />
      <Rings cx={cx} cy={cy} r={r} half="back" />
      <Jupiter cx={cx} cy={cy} r={r} t={t * 6} />
      <Auroras cx={cx} cy={cy} r={r} t={t} />
      <Rings cx={cx} cy={cy} r={r} half="front" />
      <Moon x={360} y={250} r={48} kind="io" t={t} />
      <Moon x={1560} y={200} r={20} kind="europa" />
      <Dust t={t * 3} n={8} seed={9} />
      <JupiterCockpit
        t={t}
        gauge={{ label: 'DISTANCE TO THE CLOUDS', value: '398,000 km' }}
        speed={`${(14.2 + 0.3 * t).toFixed(1)} km/s`}
        heading={0.35 + 0.02 * t}
      />
    </g>
  );
}

export function JupiterLook() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const which = Math.floor(frame / fps);
  const t = frame / fps - which + 1;
  const scene: ReactNode =
    which === 0 ? (
      <Place t={t} />
    ) : which === 1 ? (
      <Storms t={t} />
    ) : which === 2 ? (
      <MetalSea t={t} />
    ) : (
      <BusyCockpit t={t} />
    );
  return (
    <TonedContext.Provider value>
      <g>{scene}</g>
    </TonedContext.Provider>
  );
}

/** The 13 s sound sample's pictures, each scene moving the whole time, in the order of the words:
 * space (to "thunderstorms" at 3.9 s), the storms (to "liquid metal" at 5.5 s), the metal sea and
 * its rain (to "never land" at 9.6 s), then the cockpit. */
const SAMPLE: [number, (t: number) => ReactNode][] = [
  [0, (t) => <Place t={t} />],
  [3.9, (t) => <Storms t={t} />],
  [5.5, (t) => <MetalSea t={t} />],
  [9.6, (t) => <BusyCockpit t={t} />],
];
export function JupiterLookSample() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = 0;
  while (i < SAMPLE.length - 1 && t >= SAMPLE[i + 1]![0]) i++;
  const [start, draw] = SAMPLE[i]!;
  const local = t - start;
  // a short fade from dark into each new scene
  const fadeIn = i === 0 ? 1 : Math.min(1, local / 0.35);
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.deep} />
        <g opacity={fadeIn}>{draw(1 + local)}</g>
      </g>
    </TonedContext.Provider>
  );
}
