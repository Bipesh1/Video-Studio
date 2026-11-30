import { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { Ship } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * "...an ocean of liquid metal, and a rain unlike anything on Earth, and you would never land."
 * Redrawn 2026-11-29 (Biku: the part after the thunder, "a small rocket and a rain of gold",
 * can be better). One picture per phrase, one continuous camera:
 *
 * - the ocean: a dark sea of liquid metal to the horizon, heavy swells rolling in, silver on the
 *   crests; your rocket falling toward it, its reflection in the metal;
 * - the rain (`rain` 0 to 1): glassy drops falling at three depths (near and blurred, sharp, far
 *   and small), each splashing rings into the metal;
 * - never landing (`under` 0 to 1): the rocket plunges through the surface and the camera follows
 *   it down, sinking through glowing metal, layer after layer rising past, no bottom anywhere.
 *
 * `heat` 0 is cool silver; 1 is silver glowing with heat from below.
 */
const W = 1920;
const H = 1080;
const HORIZON = 420;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** The metal's tones, cool or hot. */
function tones(heat: number) {
  const glow = mix(RZ.himLight, RZ.her, 0.25 * heat);
  return {
    sky0: RZ.ink,
    sky1: mix(RZ.deep, RZ.himCore, 0.4),
    trough: mix(mix(RZ.ink, RZ.deep, 0.5), RZ.herCore, 0.25 * heat),
    body: mix(mix(RZ.deep, RZ.far, 0.5), RZ.guardShade, 0.15),
    crest: mix(RZ.guardShade, RZ.himLight, 0.35),
    shine: RZ.guardLight,
    glow,
    deepGlow: mix(RZ.himCore, RZ.her, 0.2 + 0.7 * heat),
  };
}

/** Where a point at depth u (0 the horizon, 1 the near edge) sits on screen. */
const rowAt = (u: number) => HORIZON + (H + 220 - HORIZON) * u * u;

function Sea({ t, heat, rain }: { t: number; heat: number; rain: number }) {
  const id = uid();
  const c = tones(heat);
  const N = 16;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.sky0} />
          <stop offset="1" stopColor={c.sky1} />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(c.body, c.glow, 0.25)} />
          <stop offset="0.25" stopColor={c.body} />
          <stop offset="1" stopColor={c.trough} />
        </linearGradient>
      </defs>
      {/* the sky over the metal: dark, lit from the horizon */}
      <rect width={W} height={HORIZON + 4} fill={`url(#${id}sky)`} />
      <CoverLight cx={1320} cy={HORIZON} r={900} colour={c.glow} strength={0.45} />
      {/* far lightning in the clouds above, now and then */}
      {[0, 1].map((i) => {
        const on = Math.max(0, Math.sin(t * 2.3 + i * 2.2)) ** 30;
        return on > 0.02 ? (
          <CoverLight key={i} cx={400 + 900 * i} cy={120 + 60 * i} r={500} colour={RZ.himLight} strength={0.5 * on} />
        ) : null;
      })}
      <rect y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${id}sea)`} />
      {/* the swells, far to near: each face bright silver at its crest, falling to dark in the
          trough, so the sea reads as heavy liquid metal (mercury), not water */}
      <defs>
        <linearGradient id={`${id}face`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.shine} />
          <stop offset="0.12" stopColor={c.crest} />
          <stop offset="0.45" stopColor={c.body} />
          <stop offset="1" stopColor={c.trough} />
        </linearGradient>
      </defs>
      {Array.from({ length: N }, (_, k) => {
        const u0 = (k + ((t * 0.12) % 1)) / N;
        const y = rowAt(u0);
        const next = rowAt(Math.min(1.3, u0 + 1.6 / N));
        const amp = 2 + 30 * u0 * u0;
        const len = 260 + 900 * u0;
        const ph = k * 1.9 + t * 0.4;
        const crestPts = Array.from({ length: 33 }, (_, j) => {
          const x = -200 + j * ((W + 400) / 32);
          return [x, y + amp * Math.sin((x / len) * Math.PI * 2 + ph)] as const;
        });
        const d = crestPts.map(([x, yy], j) => `${j ? 'L' : 'M'} ${x.toFixed(0)} ${yy.toFixed(1)}`).join(' ');
        const fadeIn = clamp(u0 * 5);
        return (
          <g key={k} opacity={fadeIn}>
            <path d={`${d} L ${W + 200} ${next + amp} L -200 ${next + amp} Z`} fill={`url(#${id}face)`} opacity={0.35 + 0.6 * u0} />
            {u0 > 0.25 && (
              <CoverSoft amount={1 + 3 * u0}>
                <path
                  d={d}
                  stroke={c.shine}
                  strokeWidth={1 + 3 * u0}
                  fill="none"
                  opacity={0.55}
                  strokeDasharray={`${200 + 500 * u0} ${160 + 400 * u0}`}
                  strokeDashoffset={-t * 30 - k * 211}
                />
              </CoverSoft>
            )}
          </g>
        );
      })}
      {/* the glow from the horizon, mirrored down the metal as a shimmering path */}
      <CoverSoft amount={10}>
        {Array.from({ length: 22 }, (_, i) => {
          const u = (i + 1) / 23;
          const y = rowAt(u);
          const w = 60 + 380 * u;
          const wob = 30 * Math.sin(t * 1.3 + i * 1.7) * u;
          return (
            <rect key={i} x={1320 - w / 2 + wob} y={y} width={w} height={3 + 10 * u} rx={4} fill={c.shine} opacity={0.45 * (1 - 0.5 * u)} />
          );
        })}
      </CoverSoft>
      {/* heat from below shows in the troughs */}
      {heat > 0 && (
        <CoverSoft amount={30}>
          {Array.from({ length: 7 }, (_, i) => (
            <ellipse
              key={i}
              cx={rnd(i, 8101) * W}
              cy={rowAt(0.35 + 0.6 * rnd(i, 8102))}
              rx={200 + 260 * rnd(i, 8103)}
              ry={22 + 30 * rnd(i, 8104)}
              fill={RZ.her}
              opacity={0.16 * heat * (0.7 + 0.3 * Math.sin(t * 1.1 + i))}
            />
          ))}
        </CoverSoft>
      )}
      {/* the haze where the metal meets the sky */}
      <CoverSoft amount={18}>
        <rect y={HORIZON - 30} width={W} height={60} fill={c.glow} opacity={0.22} />
      </CoverSoft>
      {/* rings where the rain strikes the metal */}
      {rain > 0 &&
        Array.from({ length: 26 }, (_, i) => {
          const period = 1.1 + 0.6 * rnd(i, 8201);
          const age = ((t + rnd(i, 8202) * period) % period) / period;
          const u = 0.15 + 0.85 * rnd(i, 8203);
          const x = rnd(i, 8204) * W;
          const y = rowAt(u);
          const r = (12 + 90 * u) * (0.2 + age);
          return (
            <g key={i} opacity={rain * (1 - age)}>
              <ellipse cx={x} cy={y} rx={r} ry={r * (0.12 + 0.2 * u)} fill="none" stroke={c.shine} strokeWidth={1 + 2.5 * u} opacity={0.7} />
              {age < 0.3 && (
                <path
                  d={`M ${x - 6 * u - 2} ${y} L ${x} ${y - (10 + 40 * u) * (1 - age / 0.3)} L ${x + 6 * u + 2} ${y} Z`}
                  fill={c.shine}
                  opacity={0.8}
                />
              )}
            </g>
          );
        })}
    </g>
  );
}

/** The rain falling at three depths: far (small, faint), middle (sharp), near (big, blurred). */
function Rain({ t, amount, heat }: { t: number; amount: number; heat: number }) {
  if (amount <= 0) return null;
  const c = tones(heat);
  const layer = (n: number, seed: number, len: number, wd: number, speed: number, o: number, blur: number) => {
    const drops = Array.from({ length: n }, (_, i) => {
      const x0 = rnd(i, seed) * (W + 300) - 150;
      const y = ((rnd(i, seed + 1) * (H + 400) + t * speed) % (H + 400)) - 200;
      const x = x0 + 0.12 * y;
      return (
        <g key={i}>
          <line x1={x - 0.12 * len} y1={y - len} x2={x} y2={y} stroke={c.shine} strokeWidth={wd * 0.45} strokeLinecap="round" opacity={0.35} />
          <ellipse cx={x} cy={y} rx={wd * 0.55} ry={wd * 0.9} fill={mix(c.shine, RZ.himLight, 0.3)} opacity={0.9} />
          <ellipse cx={x - wd * 0.15} cy={y - wd * 0.3} rx={wd * 0.18} ry={wd * 0.3} fill={RZ.lightSoft} opacity={0.9} />
        </g>
      );
    });
    return blur > 0 ? (
      <CoverSoft amount={blur}>
        <g opacity={o * amount}>{drops}</g>
      </CoverSoft>
    ) : (
      <g opacity={o * amount}>{drops}</g>
    );
  };
  return (
    <g>
      {layer(70, 8301, 40, 4, 700, 0.5, 0)}
      {layer(34, 8311, 110, 9, 1300, 0.85, 0)}
      {layer(10, 8321, 380, 26, 2300, 0.5, 6)}
    </g>
  );
}

/** Below the surface: glowing metal all the way down, layers rising past, no bottom. */
function Below({ t, heat, fall }: { t: number; heat: number; fall: number }) {
  const id = uid();
  const c = tones(heat);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(c.body, c.glow, 0.2)} />
          <stop offset="0.45" stopColor={c.trough} />
          <stop offset="0.8" stopColor={mix(c.trough, c.deepGlow, 0.45)} />
          <stop offset="1" stopColor={mix(c.deepGlow, RZ.light, 0.2 * heat)} />
        </linearGradient>
      </defs>
      <rect y={-260} width={W} height={H + 260} fill={`url(#${id}b)`} />
      {/* the surface seen from just under it: a bright rippling ceiling, fading downward */}
      <CoverSoft amount={14}>
        <rect y={-260} width={W} height={300} fill={c.shine} opacity={0.35} />
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            d={`M -100 ${-40 + i * 9} Q 480 ${-60 + 30 * Math.sin(t * 1.2 + i)} 960 ${-40 + i * 9} T 2020 ${-40 + i * 9}`}
            stroke={c.shine}
            strokeWidth={6}
            fill="none"
            opacity={0.25}
          />
        ))}
        <rect y={40} width={W} height={220} fill={c.shine} opacity={0.08} />
      </CoverSoft>
      {/* shafts of light from the surface far above, fading as you sink */}
      <CoverSoft amount={24}>
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            d={`M ${300 + i * 330} -50 L ${380 + i * 330} -50 L ${520 + i * 300} ${H} L ${360 + i * 300} ${H} Z`}
            fill={c.shine}
            opacity={0.09 * (1 - 0.7 * fall)}
          />
        ))}
      </CoverSoft>
      {/* the deep glow far below that you never reach */}
      <CoverLight cx={960} cy={H + 200} r={1100} colour={c.deepGlow} strength={0.55} />
      {/* currents and layers of metal sliding up past you as you sink */}
      <CoverSoft amount={10}>
        {Array.from({ length: 12 }, (_, i) => {
          const y = ((i * 140 - fall * 2600) % 1680 + 1680) % 1680 - 300;
          const ph = t * 0.6 + i * 1.3;
          return (
            <path
              key={i}
              d={`M -100 ${y} C 400 ${y - 50 * Math.sin(ph)} 900 ${y + 60 * Math.cos(ph)} 1300 ${y - 30 * Math.sin(ph * 1.3)} S 1900 ${y + 40 * Math.sin(ph)} 2100 ${y}`}
              stroke={i % 3 ? c.crest : c.glow}
              strokeWidth={10 + 16 * rnd(i, 8401)}
              fill="none"
              opacity={0.16}
            />
          );
        })}
      </CoverSoft>
      {/* specks of metal streaming upward past the camera */}
      {Array.from({ length: 50 }, (_, i) => {
        const x = rnd(i, 8411) * W;
        const y = ((rnd(i, 8412) * (H + 200) - fall * 3200 * (0.6 + 0.8 * rnd(i, 8413))) % (H + 200) + H + 200) % (H + 200) - 100;
        const s = 2 + 6 * rnd(i, 8414);
        return <line key={i} x1={x} y1={y} x2={x} y2={y + s * 5} stroke={c.shine} strokeWidth={s * 0.6} strokeLinecap="round" opacity={0.35} />;
      })}
    </g>
  );
}

/**
 * The whole stretch. `fallIn` 0 to 1 brings the rocket down toward the sea; `rain` starts the
 * rain; `under` takes the camera through the surface and down with the rocket.
 */
export function MetalOcean({
  t,
  heat,
  fallIn,
  rain,
  under,
}: {
  t: number;
  heat: number;
  fallIn: number;
  rain: number;
  under: number;
}) {
  const c = tones(heat);
  // above: the rocket falls nose-down toward the sea, from high on the left
  const sx = lerp(640, 760, fallIn);
  const sy = lerp(170, 290, fallIn);
  const dive = clamp(under / 0.25);
  // the plunge: the ship drops to the surface, then the camera follows it down
  const shipY = lerp(sy, rowAt(0.32) + 60, dive);
  const cam = clamp((under - 0.15) / 0.5);
  const camShift = -H * 1.15 * cam * cam * (3 - 2 * cam);
  const sinkFall = clamp((under - 0.2) / 0.8);
  return (
    <g>
      <g transform={`translate(0 ${camShift})`}>
        <Sea t={t} heat={heat} rain={rain} />
        {/* the rocket's reflection in the metal */}
        {dive < 1 && (
          <g opacity={0.25 * (1 - dive)} transform={`translate(0 ${2 * rowAt(0.32)}) scale(1 -1)`}>
            <Ship x={sx} y={shipY} s={0.85} rot={96} engine={0} />
          </g>
        )}
        {/* the splash where the rocket goes in */}
        {dive >= 1 && (
          <g opacity={clamp(1 - (under - 0.25) / 0.3)}>
            <CoverLight cx={sx} cy={rowAt(0.32)} r={260} colour={c.shine} strength={0.6} />
            {[0, 1, 2].map((k) => {
              const r = 60 + 220 * clamp((under - 0.25) / 0.3) * (1 + 0.4 * k);
              return <ellipse key={k} cx={sx} cy={rowAt(0.32)} rx={r} ry={r * 0.16} fill="none" stroke={c.shine} strokeWidth={4 - k} opacity={0.7} />;
            })}
          </g>
        )}
        <g transform={`translate(0 ${H * 1.15})`}>
          <Below t={t} heat={heat} fall={sinkFall} />
        </g>
      </g>
      {/* the rocket stays with the camera once it is under */}
      <g transform={`translate(0 ${cam > 0 ? lerp(shipY + camShift, 470 + 40 * Math.sin(t * 0.9), cam) - shipY : 0})`}>
        <Ship x={sx} y={shipY} s={lerp(0.85, 0.7, cam)} rot={96 + 4 * Math.sin(t * 0.7)} engine={0} />
        <CoverLight cx={sx} cy={shipY} r={200} colour={cam > 0 ? c.deepGlow : RZ.lightSoft} strength={0.25} />
        {/* under the metal, the ship's own lamp shines down into a glow it never reaches */}
        {cam > 0 && (
          <CoverSoft amount={20}>
            <path
              d={`M ${sx - 30} ${shipY + 110} L ${sx + 30} ${shipY + 110} L ${sx + 260} ${shipY + 900} L ${sx - 260} ${shipY + 900} Z`}
              fill={c.shine}
              opacity={0.16 * cam}
            />
          </CoverSoft>
        )}
      </g>
      <Rain t={t} amount={rain * (1 - cam)} heat={heat} />
    </g>
  );
}

/** The redrawn stretch for Biku to pick by eye: cool silver (1) or silver hot from below (2),
 * each at its three moments. */
export function MetalOptions({ t }: { t: number }) {
  const moments: [string, number, number, number][] = [
    ['an ocean of liquid metal', 0.5, 0, 0],
    ['and a rain unlike anything on Earth', 1, 1, 0],
    ['and you would never land', 1, 1, 0.85],
  ];
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      {[0, 1].map((row) =>
        moments.map(([label, fallIn, rain, under], col) => (
          <g key={`${row}${col}`}>
            <svg x={col * 640} y={row * 540 + 90} width={640} height={360} viewBox={`0 0 ${W} ${H}`} overflow="hidden">
              <MetalOcean t={t + col * 0.7} heat={row} fallIn={fallIn} rain={rain} under={under} />
            </svg>
            <text x={col * 640 + 16} y={row * 540 + 478} fontFamily={font} fontWeight={700} fontSize={22} fill={RZ.lightSoft} opacity={0.85}>
              {label}
            </text>
          </g>
        )),
      )}
      {['1  cool silver', '2  silver, hot from below'].map((s, row) => (
        <text key={s} x={16} y={row * 540 + 64} fontFamily={font} fontWeight={800} fontSize={40} fill={RZ.lightSoft}>
          {s}
        </text>
      ))}
    </g>
  );
}

export function MetalOptionsSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <MetalOptions t={3 + frame / fps} />;
}
