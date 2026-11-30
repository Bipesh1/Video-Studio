import type { Graphic } from '@studio/shared';
import { useId } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { JupiterCockpit } from './JupiterCockpit';
import { Ship, Stars } from './JupiterKeyFrames';
import { JupiterGlobe } from './Jupiter3D';
import { Part3Film, Part4Film } from './JupiterFilm';
import { Part5Film } from './JupiterFilm5';
import { Auroras, Dust, Moon, Nebula, Rings, Storms } from './JupiterLook';
import { MetalOcean } from './JupiterMetal';
import { MoonEarth } from './MoonWorld';
import type { JourneyShotBefore } from './PlagueWorld';
import { RZ } from './RuleZeroKit';

/**
 * "What If You Fell Into Jupiter?" (runs/2026-11-27-falling-into-jupiter, treatment.md): Rule
 * Zero's first long video, wide. Rebuilt 2026-11-28 after Biku found the first part 1 "not good
 * at all" (planet and rocket too big, "only two things", the storms and rain unclear, no sound)
 * and approved look test 2 (look2/): a real place around Jupiter, the storms and the metal sea
 * shown big when they are named, a real cockpit.
 *
 * Part 1 (l01 to l05), one camera moving on the words:
 * - "Jupiter has no ground": Jupiter among its moons, rings and auroras; it opens like a fruit and
 *   a tiny ship falls down a dotted line into it;
 * - "thunderstorms": a circle opens from its clouds onto towering storms, lightning and rain;
 * - "an ocean of liquid metal, and a rain": the metal sea with its currents and sparks, helium
 *   drops falling; "never land": it sinks into the dark, the ship falling away;
 * - "So let's fall": back out in space, your rocket small among the moons, its engine burning;
 *   the camera drifts toward it; a shimmer runs over the hull on "melt";
 * - "From here": into its window: the cockpit, Jupiter filling the windshield and growing;
 *   eleven Earths across it on "eleven"; the gauges count.
 */
type Journey = Extract<Graphic, { kind: 'journey' }>;
type Pt = [number, number];
const R = 1000;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const DEG = Math.PI / 180;

/** The slice: a wedge cut from the top right; the ship falls down its middle. */
const A0 = -95 * DEG;
const A1 = -5 * DEG;
const AM = (A0 + A1) / 2;
const along = (u: number): Pt => [Math.cos(AM) * R * u, Math.sin(AM) * R * u];

/** The place, in frame units at the camera's widest: Jupiter, its moons, your ship. */
const JUP = { x: 1240, y: 500, r: 330 };
const SHIP = { x: 560, y: 850, s: 0.42, rot: -22 };
const shipWindow = (): Pt => {
  const a = SHIP.rot * DEG;
  const [wx, wy] = [96 * SHIP.s, -22 * SHIP.s];
  return [
    SHIP.x + wx * Math.cos(a) - wy * Math.sin(a),
    SHIP.y + wx * Math.sin(a) + wy * Math.cos(a),
  ];
};
/** A point of the slice (its own units, R = 1000) in the place's frame units. */
const onJupiter = (p: Pt): Pt => [JUP.x + (p[0] * JUP.r) / R, JUP.y + (p[1] * JUP.r) / R];

// ---- the camera: moves on the words, from wherever it is ---------------------------------------
type Key = [x: number, y: number, w: number];
type Move = { on: string; delay: number; dur: number; to: Key };
const START: Key = [1240, 520, 1250];
const MOVES: Move[] = [
  { on: 'slice', delay: 0, dur: 9, to: [1270, 470, 1000] },
  // back out: the whole place, your rocket among the moons
  { on: 'fall', delay: 0.2, dur: 3.0, to: [960, 540, 1920] },
  { on: 'now', delay: 0.6, dur: 11, to: [800, 660, 1450] },
  // into its window
  { on: 'inside', delay: 0, dur: 0.6, to: [...shipWindow(), 700] },
  { on: 'inside', delay: 0.5, dur: 1.0, to: [...shipWindow(), 40] },
];
function camAt(t: number, E: (n: string) => number): Key {
  let cur: Key = START;
  for (const m of MOVES) {
    const s0 = E(m.on) + m.delay;
    if (!(s0 <= t)) break;
    const u = smooth(clamp((t - s0) / m.dur));
    cur = [
      lerp(cur[0], m.to[0], u),
      lerp(cur[1], m.to[1], u),
      Math.exp(lerp(Math.log(cur[2]), Math.log(m.to[2]), u)),
    ];
  }
  return cur;
}

function eventsOf(chain: readonly JourneyShotBefore[], fps: number) {
  const m = new Map<string, number>();
  chain.forEach((sh) =>
    sh.g.show.forEach((x, i) => {
      if (x.item !== 'begin') m.set(x.item, (sh.start + (sh.times[i] ?? 0)) / fps);
    }),
  );
  if (m.has('decks'))
    PART1.forEach((name) => {
      if (!m.has(name)) m.set(name, -1000);
    });
  return (name: string) => m.get(name) ?? Infinity;
}
/** Part 1's things: in part 2 they happened long ago (you are in the cockpit). */
const PART1 = [
  'slice',
  'storms',
  'metal',
  'rain',
  'never',
  'fall',
  'now',
  'melt',
  'inside',
  'wall',
  'eleven',
];

// ---- part 2: your ship drifts, its engine goes out, it falls -------------------------------------
const DIR: Pt = (() => {
  const [dx, dy] = [1010 - SHIP.x, 640 - SHIP.y];
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
})();
const DIR_DEG = (Math.atan2(DIR[1], DIR[0]) * 180) / Math.PI;
/** How far along its fall the ship is (world units), from the drift to the end of part 2. */
function travelOf(
  since: (n: string) => number,
  on: (n: string, secs?: number, delay?: number) => number,
) {
  const drift = 70 * on('drift', 8.0, 0.3);
  const plunge = 380 * Math.pow(clamp(since('plunge') / 16), 1.7);
  return drift + plunge;
}

const fmt = (n: number) => Math.max(0, Math.round(n / 1000) * 1000).toLocaleString('en-US');

export function JupiterPicture({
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
  before?: readonly JourneyShotBefore[];
}) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const E = eventsOf([...before, { g, start: clock - local, duration, times }], fps);
  const t = clock / fps;
  // part 5: the hail, the dark, Galileo
  if (E('hit') < Infinity)
    return (
      <TonedContext.Provider value>
        <Part5Film t={t} E={E} />
      </TonedContext.Provider>
    );
  // part 4: sinking through the clouds
  if (E('cool') < Infinity)
    return (
      <TonedContext.Provider value>
        <Part4Film t={t} E={E} />
      </TonedContext.Provider>
    );
  // part 3 on: its own scene, going on from the fall
  if (E('winds') < Infinity)
    return (
      <TonedContext.Provider value>
        <Part3Film t={t} E={E} />
      </TonedContext.Provider>
    );
  const since = (n: string) => t - E(n);
  const on = (n: string, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));

  const [camX, camY, camW] = (() => {
    const base = camAt(t, E);
    if (E('decks') === Infinity) return base;
    const tr = travelOf(since, on);
    const ship: Pt = [SHIP.x + DIR[0] * tr, SHIP.y + DIR[1] * tr];
    const ahead = (d: number): Pt => [ship[0] + DIR[0] * d, ship[1] + DIR[1] * d];
    let f: Key = [...ahead(260), 1500];
    const mv = (to: Key, u: number) => {
      f = [
        lerp(f[0], to[0], u),
        lerp(f[1], to[1], u),
        Math.exp(lerp(Math.log(f[2]), Math.log(to[2]), u)),
      ];
    };
    mv([...ahead(-60), 520], on('off', 1.4, -0.2));
    // the flame out, the camera pulls back: your ship and the giant ahead of it
    mv([...ahead(300), 1250], on('off', 2.4, 2.0));
    mv([...ahead(240), 1150], on('plunge', 2.2));
    mv([...ahead(200), 640], smooth(clamp(since('plunge') / 14)));
    const u = on('drift', 1.6, 0.15);
    return [
      lerp(base[0], f[0], u),
      lerp(base[1], f[1], u),
      Math.exp(lerp(Math.log(base[2]), Math.log(f[2]), u)),
    ];
  })();
  const k = width / camW;
  const view = `translate(${width / 2 - camX * k} ${height / 2 - camY * k}) scale(${k})`;
  const toScreen = (p: Pt): Pt => [width / 2 + (p[0] - camX) * k, height / 2 + (p[1] - camY) * k];

  // ---- the story's clock ---------------------------------------------------------------------------
  const sliceOpen = on('slice', 1.2, 0.8) * (1 - on('fall', 0.6));
  const fade = on('never', 2.2, 0.4);
  const u = (() => {
    const steps: [string, number][] = [
      ['storms', 0.98],
      ['metal', 0.72],
      ['rain', 0.6],
      ['never', 0.12],
    ];
    let v = lerp(1.6, 1.35, smooth(clamp(t / 4)));
    for (const [n, to] of steps) v = lerp(v, to, on(n, n === 'never' ? 3.0 : 1.0));
    return v;
  })();
  // the circles that open onto the storms and the metal sea
  const diag = Math.hypot(width, height);
  const stormR = diag * smooth(clamp((since('storms') + 0.35) / 0.9));
  const metalR = diag * smooth(clamp((since('metal') + 0.2) / 0.8));
  const inner = 1 - on('fall', 0.9, 0.1);
  const stormAt = toScreen(onJupiter(along(0.97)));
  const shine = clamp(since('melt') / 1.2);
  const p2 = E('decks') < Infinity;
  const inside = p2 ? 1 - on('drift', 0.45, 0.25) : on('inside', 0.45, 1.2);
  const flash = Math.max(
    clamp(1 - Math.abs(since('inside') - 1.35) / 0.35),
    clamp(1 - Math.abs(since('drift') - 0.25) / 0.3),
  );
  const shipOn = on('fall', 1.0, 0.5);
  const travel = travelOf(since, on);
  const shipAt: Pt = [SHIP.x + DIR[0] * travel, SHIP.y + DIR[1] * travel];
  const engine = p2 ? 1 - on('off', 1.0, 0.4) : 1;
  const alarm = on('alarm', 0.2) * (1 - on('drift', 0.4));
  const streaks = on('peace', 2.0) + 0.6 * on('faster', 2.0);
  // the distance and speed on the gauges, going on from part 1
  const clockS = p2 ? t : Math.max(0, since('inside'));
  const dist = p2
    ? 385000 - 1600 * t - 90000 * clamp(since('plunge') / 16) ** 1.7
    : 412000 - 1600 * clockS;
  const speed = p2
    ? 14.9 + 0.06 * t + 9 * clamp(since('plunge') / 16) ** 1.5
    : 14.2 + 0.08 * clockS;

  // ---- outside: the place --------------------------------------------------------------------------
  const outside =
    inside < 1 ? (
      <g>
        <rect width={width} height={height} fill={RZ.deep} />
        <Nebula />
        <g transform={`translate(${(960 - camX) * 0.04} ${(540 - camY) * 0.04})`}>
          <Stars n={320} />
        </g>
        <CoverLight cx={-60} cy={80} r={900} colour={RZ.light} strength={0.32} />
        <g transform={view}>
          <Moon x={1720} y={170} r={16} kind="callisto" />
          <Rings cx={JUP.x} cy={JUP.y} r={JUP.r} half="back" />
          <JupiterGlobe cx={JUP.x} cy={JUP.y} r={JUP.r} t={t * 1.5} scale={width / camW} />
          <Auroras cx={JUP.x} cy={JUP.y} r={JUP.r} t={t} />
          <Rings cx={JUP.x} cy={JUP.y} r={JUP.r} half="front" />
          {sliceOpen > 0 && (
            <g transform={`translate(${JUP.x} ${JUP.y}) scale(${JUP.r / R})`}>
              <SliceInside
                id={`${id}s`}
                t={t}
                open={sliceOpen}
                lightning={on('storms', 0.3)}
                metal={on('metal', 0.6)}
                rain={on('rain', 0.6)}
              />
              <SlicePath id={`${id}p`} u={u} fade={fade} o={sliceOpen} />
            </g>
          )}
          <Moon x={760} y={330} r={30} kind="io" t={t} />
          <Moon x={1730} y={760} r={26} kind="europa" />
          <Moon x={300} y={560} r={62} kind="ganymede" />
          <CoverSoft amount={14}>
            <ellipse
              cx={JUP.x}
              cy={JUP.y}
              rx={JUP.r * 2.6}
              ry={JUP.r * 0.9}
              fill="none"
              stroke={RZ.him}
              strokeWidth={10}
              opacity={0.12}
              transform={`rotate(-8 ${JUP.x} ${JUP.y})`}
            />
          </CoverSoft>
          {shipOn > 0 && (
            <g opacity={shipOn}>
              <Ship
                x={shipAt[0]}
                y={shipAt[1]}
                s={SHIP.s}
                rot={(p2 ? DIR_DEG : SHIP.rot) + 1.5 * Math.sin(t * 0.8)}
                engine={engine}
                t={t}
                shine={shine < 1 ? shine : 0}
              />
            </g>
          )}
        </g>
        <Dust t={t * (1 + 4 * streaks)} />
        {/* falling faster: stars and dust streaking past */}
        {streaks > 0 &&
          Array.from({ length: 40 }, (_, i) => {
            const len = 60 + 220 * streaks;
            const sp = 600 + 900 * streaks;
            const W2 = width + 400;
            const H2 = height + 400;
            const x = ((((rnd(i, 7301) * W2 - t * sp * DIR[0]) % W2) + W2) % W2) - 200;
            const y = ((((rnd(i, 7302) * H2 - t * sp * DIR[1]) % H2) + H2) % H2) - 200;
            return (
              <line
                key={i}
                x1={x}
                y1={y}
                x2={x - DIR[0] * len}
                y2={y - DIR[1] * len}
                stroke={RZ.lightSoft}
                strokeWidth={1.5 + 2 * rnd(i, 7303)}
                opacity={0.25 * Math.min(1, streaks)}
              />
            );
          })}
        {p2 && (
          <g opacity={on('drift', 0.6, 0.6)}>
            <rect
              x={1500}
              y={40}
              width={380}
              height={130}
              rx={14}
              fill={mix(RZ.deep, RZ.himCore, 0.45)}
              opacity={0.85}
            />
            <rect
              x={1500}
              y={40}
              width={380}
              height={130}
              rx={14}
              fill="none"
              stroke={RZ.himShade}
              strokeWidth={2}
              opacity={0.6}
            />
            <text
              x={1524}
              y={76}
              fontFamily={font}
              fontWeight={700}
              fontSize={18}
              fill={RZ.himLight}
              opacity={0.85}
            >
              DISTANCE TO THE CLOUDS
            </text>
            <text x={1524} y={126} fontFamily={font} fontWeight={800} fontSize={44} fill={RZ.him}>
              {`${fmt(dist)} km`}
            </text>
            <text
              x={1524}
              y={158}
              fontFamily={font}
              fontWeight={700}
              fontSize={18}
              fill={RZ.himLight}
              opacity={0.85}
            >
              {`SPEED ${speed.toFixed(1)} km/s`}
            </text>
          </g>
        )}
      </g>
    ) : null;

  // ---- the storms and the metal sea, opening from the planet's clouds ------------------------------
  const deep =
    inner > 0 && stormR > 0 ? (
      <g opacity={inner}>
        <defs>
          <clipPath id={`${id}cs`}>
            <circle cx={stormAt[0]} cy={stormAt[1]} r={stormR} />
          </clipPath>
          <clipPath id={`${id}cm`}>
            <circle cx={width / 2} cy={height / 2} r={metalR} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}cs)`}>
          <Storms t={t} />
        </g>
        {metalR > 0 && (
          <g clipPath={`url(#${id}cm)`}>
            {/* the ocean of liquid metal, the rain, and the plunge with no bottom (his pick 2: silver,
                hot from below) */}
            <MetalOcean
              t={t}
              heat={1}
              fallIn={smooth(clamp(since('metal') / 4.5))}
              rain={on('rain', 0.6)}
              under={clamp(since('never') / 2.2)}
            />
          </g>
        )}
        {/* the edge of each circle, glowing as it opens */}
        {stormR < diag && (
          <circle
            cx={stormAt[0]}
            cy={stormAt[1]}
            r={stormR}
            fill="none"
            stroke={RZ.lightSoft}
            strokeWidth={6}
            opacity={0.6}
          />
        )}
        {metalR > 0 && metalR < diag && (
          <circle
            cx={width / 2}
            cy={height / 2}
            r={metalR}
            fill="none"
            stroke={RZ.guardLight}
            strokeWidth={6}
            opacity={0.6}
          />
        )}
      </g>
    ) : null;

  // ---- inside: the cockpit, Jupiter through the windshield -----------------------------------------
  const cockpit =
    inside > 0 ? (
      <g opacity={inside}>
        <WindowView t={t} since={since} on={on} />
        <JupiterCockpit
          t={t}
          gauge={{
            label: 'DISTANCE TO THE CLOUDS',
            value: `${fmt(dist)} km`,
          }}
          speed={`${speed.toFixed(1)} km/s`}
          heading={clamp(0.3 + (412000 - dist) / 400000)}
          alarm={alarm}
          warning={alarm > 0 ? 'RADIATION' : undefined}
        />
      </g>
    ) : null;

  return (
    <TonedContext.Provider value>
      <g>
        {outside}
        {deep}
        {cockpit}
        {flash > 0 && (
          <rect width={width} height={height} fill={RZ.lightSoft} opacity={0.85 * flash} />
        )}
      </g>
    </TonedContext.Provider>
  );
}

/** Inside the cut: thin clouds, a dark sea, glowing metal with drops falling, a golden middle. */
function SliceInside({
  id,
  t,
  open,
  lightning,
  metal,
  rain,
}: {
  id: string;
  t: number;
  open: number;
  lightning: number;
  metal: number;
  rain: number;
}) {
  const wedge = `M 0 0 L ${R * Math.cos(A0)} ${R * Math.sin(A0)} A ${R} ${R} 0 0 1 ${R * Math.cos(A1)} ${R * Math.sin(A1)} Z`;
  return (
    <g opacity={open}>
      <defs>
        <clipPath id={`${id}w`}>
          <path d={wedge} />
        </clipPath>
        <radialGradient id={`${id}l`} cx={0} cy={0} r={R} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mix(RZ.light, RZ.herShade, 0.35)} />
          <stop offset="0.3" stopColor={mix(RZ.light, RZ.herCore, 0.5)} />
          <stop offset="0.5" stopColor={mix(RZ.guardShade, RZ.stranger, 0.35)} />
          <stop offset="0.7" stopColor={mix(RZ.guard, RZ.strangerLight, 0.4)} />
          <stop offset="0.84" stopColor={mix(RZ.guardShade, RZ.himShade, 0.35)} />
          <stop offset="0.86" stopColor={mix(RZ.himCore, RZ.deep, 0.45)} />
          <stop offset="0.95" stopColor={mix(RZ.himCore, RZ.far, 0.4)} />
          <stop offset="0.955" stopColor={mix(RZ.light, RZ.herShade, 0.4)} />
          <stop offset="1" stopColor={mix(RZ.lightSoft, RZ.guard, 0.2)} />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${id}w)`}>
        <circle cx={0} cy={0} r={R} fill={`url(#${id}l)`} />
        {/* the metal layer: brighter on "metal" */}
        <circle
          cx={0}
          cy={0}
          r={R * 0.84}
          fill="none"
          stroke={RZ.guardLight}
          strokeWidth={R * 0.32}
          opacity={0.18 + 0.25 * metal + 0.05 * Math.sin(t * 2)}
        />
        {/* drops falling through it on "rain" */}
        {rain > 0 &&
          Array.from({ length: 20 }, (_, i) => {
            const a = A0 + (A1 - A0) * (0.08 + 0.84 * rnd(i, 5121));
            const d = R * (0.82 - 0.3 * ((rnd(i, 5122) + t * 0.12) % 1));
            const [x, y] = [Math.cos(a) * d, Math.sin(a) * d];
            const dx = -Math.cos(a) * 18;
            const dy = -Math.sin(a) * 18;
            return (
              <path
                key={i}
                d={`M ${x - dx} ${y - dy} Q ${x + dy * 0.4} ${y - dx * 0.4} ${x + dx * 0.5} ${y + dy * 0.5} Q ${x - dy * 0.4} ${y + dx * 0.4} ${x - dx} ${y - dy} Z`}
                fill={RZ.lightSoft}
                opacity={0.85 * rain}
              />
            );
          })}
        {/* the fuzzy middle, no edge */}
        <CoverSoft amount={70}>
          <circle cx={0} cy={0} r={R * 0.42} fill={mix(RZ.light, RZ.herCore, 0.5)} opacity={0.75} />
        </CoverSoft>
        {/* lightning in the clouds on "thunderstorms" */}
        {lightning > 0 &&
          [0.18, 0.42, 0.7].map((p, i) => {
            const a = A0 + (A1 - A0) * p;
            const [x, y] = [Math.cos(a) * R * 0.975, Math.sin(a) * R * 0.975];
            const f = Math.max(0, Math.sin(t * 13 + i * 2.1)) ** 3;
            return (
              <circle key={i} cx={x} cy={y} r={60} fill={RZ.guardLight} opacity={lightning * f} />
            );
          })}
      </g>
      <path d={wedge} fill="none" stroke={RZ.lightSoft} strokeWidth={6} opacity={0.5} />
    </g>
  );
}

/** The dotted line of the fall and the tiny ship on it; the line fades before it reaches anything. */
function SlicePath({ id, u, fade, o }: { id: string; u: number; fade: number; o: number }) {
  const top = along(1.62);
  const end = along(0.02);
  const ship = along(u);
  return (
    <g opacity={o}>
      <defs>
        <linearGradient
          id={`${id}f`}
          gradientUnits="userSpaceOnUse"
          x1={top[0]}
          y1={top[1]}
          x2={end[0]}
          y2={end[1]}
        >
          <stop offset="0" stopColor={RZ.lightSoft} stopOpacity={0.9} />
          <stop offset={0.7 - 0.5 * fade} stopColor={RZ.lightSoft} stopOpacity={0.6} />
          <stop offset={1 - 0.4 * fade} stopColor={RZ.lightSoft} stopOpacity={0} />
        </linearGradient>
      </defs>
      <line
        x1={top[0]}
        y1={top[1]}
        x2={end[0]}
        y2={end[1]}
        stroke={`url(#${id}f)`}
        strokeWidth={12}
        strokeDasharray="34 34"
      />
      <g opacity={1 - 0.8 * clamp((0.25 - u) / 0.2)}>
        <Ship x={ship[0]} y={ship[1]} s={0.55} rot={(AM * 180) / Math.PI + 180} engine={0} />
      </g>
    </g>
  );
}

/** Through the windshield: Jupiter among its moons, growing as you drift closer; eleven Earths
 * across it on "eleven". The view sways a little as the ship rocks. */
function WindowView({
  t,
  since,
  on,
}: {
  t: number;
  since: (n: string) => number;
  on: (n: string, secs?: number, delay?: number) => number;
}) {
  const near = smooth(clamp(since('inside') / 14));
  // "Down there": the view leans in on the cloud tops
  const deck = on('decks', 3.0);
  const grow = (1 + 0.18 * near + 0.05 * on('wall', 2.5)) * (1 + 0.9 * deck);
  const [cx, cy, r] = [1000 - 40 * near, 640 + 30 * near + 420 * deck, 620 * grow];
  const er = (2 * r) / 11.2 / 2;
  const sway = 1.4 * Math.sin(t * 0.45);
  const bob = 18 * Math.sin(t * 0.33 + 1);
  return (
    <g>
      <rect width={1920} height={1080} fill={RZ.deep} />
      <g transform={`rotate(${sway} 960 540) translate(0 ${bob})`}>
        <Nebula />
        <Stars seed={13} n={260} />
        <Rings cx={cx} cy={cy} r={r} half="back" />
        <JupiterGlobe cx={cx} cy={cy} r={r} t={t * 1.5} />
        <Auroras cx={cx} cy={cy} r={r} t={t} />
        <Rings cx={cx} cy={cy} r={r} half="front" />
        <Moon x={360 - 30 * near} y={250} r={48} kind="io" t={t} />
        <Moon x={1560 + 20 * near} y={200} r={20} kind="europa" />
        {Array.from({ length: 11 }, (_, i) => {
          const p = smooth(clamp((since('eleven') - 0.1 * i) / 0.35));
          if (p <= 0) return null;
          const pop = p < 1 ? 1 + 0.25 * Math.sin(Math.PI * p) : 1;
          return (
            <g key={i} opacity={p}>
              <MoonEarth
                x={cx - r + er * 1.1 + i * er * 2.02}
                y={cy - r * 0.18}
                r={er * p * pop}
                tilt={23}
                t={0.3 * i + t * 0.2}
                axis={0}
              />
            </g>
          );
        })}
      </g>
      {/* "under the clouds, more clouds": layer after layer sliding past, each deeper and darker */}
      {deck > 0 &&
        [0, 1, 2, 3].map((i) => {
          const o = on('more', 0.7, 0.35 * i) * deck;
          if (o <= 0) return null;
          const y = 330 + i * 120;
          const shift = (t * (40 + 25 * i)) % 600;
          const d = Array.from({ length: 13 }, (_, j) => {
            const x = -300 + j * 200 - shift;
            return `${j ? 'L' : 'M'} ${x} ${y + 22 * Math.sin(j * 1.7 + i)}`;
          }).join(' ');
          return (
            <CoverSoft key={i} amount={6}>
              <path
                d={`${d} L 2200 1080 L -300 1080 Z`}
                fill={mix(mix(JC_CREAM, JC_TAN, i / 3), RZ.herCore, 0.12 * i)}
                opacity={0.55 * o}
              />
            </CoverSoft>
          );
        })}
      <Dust t={t} n={8} seed={9} />
    </g>
  );
}
const JC_CREAM = mix(RZ.lightSoft, RZ.guard, 0.2);
const JC_TAN = mix(mix(RZ.light, RZ.herShade, 0.45), RZ.stranger, 0.15);
