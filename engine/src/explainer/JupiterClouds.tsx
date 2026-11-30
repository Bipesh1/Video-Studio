import { useId, type ReactNode } from 'react';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { JupiterCockpit } from './JupiterCockpit';
import { travel } from './JupiterEntry';
import { Ship } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * Part 4 of "What If You Fell Into Jupiter?" (l19 to l24, treatment.md "Part 4"): one camera
 * sinking with your ship through Jupiter's sky, the ship always moving.
 *
 * - "the fire is gone": the last red glow fading, a "1 MINUTE LATER" tag;
 * - "a pale, freezing sky... white clouds of frozen ammonia": pale clouds in three depths sliding
 *   up past, frost glinting, a label on one; "cleaning liquids": a bottle marked AMMONIA beside it;
 *   "colder here than anywhere on Earth": a thermometer dropping past Earth's coldest;
 * - "You feel heavy": the ship sags; "the air is holding your ship up": air pushing up under it;
 *   "two and a half times harder than Earth": two arrows, Earth's and Jupiter's; "Your arms feel
 *   like they're full of sand": in the cockpit, your arms filling with sand and sinking;
 * - "You sink through the white clouds, into a brown layer... clouds made of water": the camera
 *   falls fast, the sky turning brown, then dark towers of water cloud; the DEPTH gauge;
 * - "Thunder": dark, a far cloud glowing from inside; "Lightning... above you and below you":
 *   bolts all round, then above, then below, each lighting the ship.
 */
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
type Tone = { body: string; shade: string; light: string };

/** The three cloud decks, by how deep they are (0 white ammonia ice, 1 brown, 2 water). */
const DECK: Tone[] = [
  { body: RZ.guard, shade: mix(RZ.guardShade, RZ.far, 0.3), light: RZ.guardLight },
  {
    body: mix(RZ.herCore, RZ.light, 0.38),
    shade: mix(RZ.herCore, RZ.ink, 0.3),
    light: mix(RZ.light, RZ.herLight, 0.4),
  },
  {
    body: mix(RZ.far, RZ.stranger, 0.45),
    shade: mix(RZ.mid, RZ.ink, 0.35),
    light: mix(RZ.strangerLight, RZ.haze, 0.35),
  },
];
const toneAt = (z: number): Tone => {
  const i = Math.min(1, Math.floor(z));
  const u = clamp(z - i);
  const a = DECK[i] as Tone;
  const b = DECK[i + 1] as Tone;
  return {
    body: mix(a.body, b.body, u),
    shade: mix(a.shade, b.shade, u),
    light: mix(a.light, b.light, u),
  };
};
/** The sky behind, top and bottom, by deck. */
const SKY: Array<[string, string]> = [
  [mix(RZ.guard, RZ.haze, 0.35), mix(RZ.guardShade, RZ.far, 0.45)],
  [mix(RZ.herCore, RZ.light, 0.3), mix(RZ.herCore, RZ.ink, 0.5)],
  [mix(RZ.far, RZ.stranger, 0.35), RZ.deep],
];

export function JupiterClouds({
  t,
  E,
  width,
  height,
}: {
  t: number;
  E: (n: string) => number;
  width: number;
  height: number;
}) {
  const since = (n: string) => t - E(n);
  const on = (n: string, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);

  // ---- the camera sinks: slowly drifting, held up by the air, then falling fast through the decks
  const fall = (u: number) => {
    const o = (n: string, secs: number, delay = 0) => smooth(clamp((u - at(n, 99) - delay) / secs));
    return (
      45 +
      25 * o('pale', 3) -
      35 * o('held', 1.5) +
      440 * o('sink', 1.2) * (1 - o('water', 2.5, 1.0)) +
      20 * o('water', 2.5, 1.0)
    );
  };
  const camAt = (u: number) => {
    let c = 0;
    for (let x = 0; x < u; x += 1 / 30) c += fall(x) / 30;
    return c;
  };
  const cam = camAt(t);
  // the decks meet you as their names are said
  const Z1 = camAt(at('brown', 40)) + 120;
  const Z2 = camAt(at('water', 42)) + 180;
  const zOf = (d: number) =>
    smooth(clamp((d - Z1 + 300) / 600)) + smooth(clamp((d - Z2 + 300) / 600));
  const z = zOf(cam);
  const dark = 0.55 * on('hear', 1.5);

  // ---- the moments ----------------------------------------------------------------------------
  const inside = on('sand', 0.3) * (1 - on('sink', 0.3));
  const frost = 1 - smooth(clamp(z));
  const sag = 45 * on('heavy', 0.35) - 30 * on('held', 1.5);
  const jolt = clamp(1 - Math.abs(since('heavy') - 0.15) / 0.3) * 10 * Math.sin(t * 50);

  // lightning: around (four bolts), above, below
  const bolts: Array<{ at: number; x: number; y: number; len: number; ang: number; seed: number }> =
    [
      { at: at('flash', 99) + 0.1, x: 300, y: 260, len: 520, ang: 100, seed: 1 },
      { at: at('flash', 99) + 0.5, x: 1600, y: 300, len: 480, ang: 80, seed: 2 },
      { at: at('flash', 99) + 0.9, x: 520, y: 620, len: 380, ang: 110, seed: 3 },
      { at: at('flash', 99) + 1.25, x: 1420, y: 640, len: 360, ang: 70, seed: 4 },
      { at: at('above', 99), x: 560, y: 150, len: 820, ang: 4, seed: 5 },
      { at: at('below', 99), x: 1420, y: 770, len: 860, ang: 178, seed: 6 },
    ];
  const lit = bolts.map((b, k) => {
    const s = t - b.at;
    // the flashes above and below you hold a little longer
    const hold = k >= 4 ? 0.3 : 0.12;
    return s < 0 ? 0 : s < hold ? 1 : clamp(1 - (s - hold) / 0.5) * (0.6 + 0.4 * Math.sin(s * 70));
  });
  const flash = Math.max(0, ...lit);
  // before the lightning: far clouds glowing from inside, softly, as the thunder rolls
  const glowFar =
    on('hear', 0.8) *
    (1 - on('flash', 0.4)) *
    (0.25 +
      0.25 * Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 5.1)) +
      0.6 * clamp(1 - Math.abs(since('thunder') - 0.2) / 0.8));

  // ---- the ship: always moving, nose along its way ----------------------------------------------
  const pathA: Array<[number, number, number]> = [
    [0, 560, 430],
    [at('pale', 2.5), 700, 470],
    [at('cold', 12), 860, 470],
    [at('held', 16), 900, 440],
    [at('times', 20) + 2, 1010, 470],
    [at('sand', 23) + 4, 1100, 500],
  ];
  const pathB: Array<[number, number, number]> = [
    [at('sink', 25) - 0.5, 600, 380],
    [at('water', 29), 820, 470],
    [at('hear', 33), 920, 480],
    [at('below', 40) + 3, 1100, 520],
  ];
  const path = E('sink') < Infinity && t >= at('sink', 25) - 0.5 ? pathB : pathA;
  const [px, py] = travel(path, t);
  const [ax, ay] = travel(path, t - 0.4);
  const [bx, by] = travel(path, t + 0.4);
  const shipX = px + jolt * 0.4;
  const shipY = py + sag + jolt;
  const heading = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
  const shipRot =
    Math.max(-10, Math.min(32, heading)) +
    6 * on('heavy', 0.35) * (1 - on('held', 1.5)) +
    1.5 * Math.sin(t * 0.9);
  const shipS = lerp(0.78, 0.58, on('water', 4.0));
  // depth below the cloud tops, km: counting from the white deck to the water clouds
  const depthKm = Math.max(
    0,
    travel(
      [
        [0, 0, 0],
        [at('sink', 25), 12, 0],
        [at('brown', 27), 40, 0],
        [at('water', 29), 70, 0],
        [at('below', 40) + 3, 92, 0],
      ],
      t,
    )[0],
  );

  const sky = (
    <g>
      <SkyBack z={z} dark={dark} width={width} height={height} />
      <CloudField cam={cam} t={t} zOf={zOf} layer={0} dark={dark} />
      <CloudField cam={cam} t={t} zOf={zOf} layer={1} dark={dark} />
      {/* the far clouds glowing from inside as the thunder rolls */}
      {glowFar > 0 && (
        <g>
          <CoverLight cx={320} cy={300} r={420} colour={RZ.haze} strength={0.5 * glowFar} />
          <CoverLight cx={1560} cy={380} r={300} colour={RZ.haze} strength={0.3 * glowFar} />
        </g>
      )}
    </g>
  );

  const outside = (
    <g>
      {sky}
      {/* frost glinting in the pale cold */}
      {frost > 0.02 && <Frost t={t} o={frost * (0.6 + 0.4 * on('pale', 1.5))} />}
      {/* the hero cloud with its label and the cleaning bottle */}
      {E('ammonia') < Infinity && (
        <Ammonia t={t} since={since} on={on} hide={1 - on('heavy', 0.6)} />
      )}
      {/* the air rushing up past you as you sink; strong under the belly while it holds you */}
      <RiseStreaks
        t={t}
        x={shipX}
        y={shipY}
        s={shipS}
        o={0.35 + 0.65 * on('held', 0.8) * (1 - on('pull', 0.8, 2.0))}
        fast={1 + 3 * on('sink', 1.2) * (1 - on('water', 2.5, 1.0))}
      />
      {E('held') < Infinity && (
        <HoldUp x={shipX} y={shipY} s={shipS} t={t} o={on('held', 0.6) * (1 - on('pull', 0.6))} />
      )}
      {/* the last red glow of the fire on the hull */}
      <CoverLight
        cx={shipX}
        cy={shipY}
        r={220}
        colour={RZ.her}
        strength={0.6 * clamp(1 - t / 2.2)}
      />
      <g style={{ filter: `brightness(${(1 - 0.45 * dark + 0.9 * flash).toFixed(3)})` }}>
        <Ship x={shipX} y={shipY} s={shipS} rot={shipRot} engine={0} />
      </g>
      {/* each lightning flash lights the ship */}
      {flash > 0 && (
        <CoverLight cx={shipX} cy={shipY} r={260} colour={RZ.guardLight} strength={0.55 * flash} />
      )}
      {E('pull') < Infinity && (
        <Pull
          x={shipX}
          y={shipY}
          t={t}
          o={on('pull', 0.5) * (1 - on('sand', 0.3))}
          grow={on('pull', 0.8)}
          earth={on('times', 0.6)}
        />
      )}
      {/* the nearest clouds, in front of the ship, blurred */}
      <CloudField cam={cam} t={t} zOf={zOf} layer={2} dark={dark} />
      {/* the rain in the water clouds */}
      {E('water') < Infinity && <Rain t={t} o={on('water', 2.0) * 0.7} />}
      {/* lightning */}
      {bolts.map((b, i) => (lit[i] ?? 0) > 0 && <Bolt key={i} {...b} o={lit[i] ?? 0} />)}
      {flash > 0 && (
        <rect width={width} height={height} fill={RZ.guardLight} opacity={0.22 * flash} />
      )}
      {/* "1 MINUTE LATER" */}
      <g opacity={on('cool', 0.4) * (1 - smooth(clamp((t - 3.2) / 0.6)))}>
        <Tag x={80} y={70} text="1 MINUTE LATER" />
      </g>
      {/* "colder here than anywhere on Earth" */}
      {E('cold') < Infinity && (
        <g opacity={on('cold', 0.4) * (1 - on('heavy', 0.6, 0.8))}>
          <ColdGauge level={on('cold', 2.6, 0.3)} t={t} />
        </g>
      )}
      {/* the depth gauge, from the sinking on */}
      {E('sink') < Infinity && (
        <g opacity={on('sink', 0.6)}>
          <DepthGauge km={depthKm} t={t} />
        </g>
      )}
    </g>
  );

  const cockpit =
    inside > 0 ? (
      <g opacity={inside}>
        {sky}
        <JupiterCockpit
          t={t}
          gauge={{ label: 'DEPTH', value: `${Math.round(depthKm)} km` }}
          speed="0.1 km/s"
          heading={1}
          glow={RZ.guardLight}
          sparks={false}
        />
        <Arms t={since('sand')} />
      </g>
    ) : null;

  return (
    <g>
      {outside}
      {cockpit}
    </g>
  );
}

// ---- the sky and its clouds ---------------------------------------------------------------------

function SkyBack({
  z,
  dark,
  width,
  height,
}: {
  z: number;
  dark: number;
  width: number;
  height: number;
}) {
  const i = Math.min(1, Math.floor(z));
  const u = clamp(z - i);
  const a = SKY[i] as [string, string];
  const b = SKY[i + 1] as [string, string];
  const top = mix(mix(a[0], b[0], u), RZ.deep, dark);
  const low = mix(mix(a[1], b[1], u), RZ.deep, dark);
  return (
    <g>
      <defs>
        <linearGradient id="jcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      <rect width={width} height={height} fill="url(#jcSky)" />
      {/* the light from above, fading as you sink */}
      <CoverLight
        cx={700}
        cy={-200}
        r={1300}
        colour={RZ.guardLight}
        strength={0.35 * (1 - z / 2) * (1 - dark)}
      />
    </g>
  );
}

const LAYERS = [
  { par: 0.45, spacing: 230, size: 0.55, blur: 9, opacity: 0.75, seed: 100 },
  { par: 1.0, spacing: 300, size: 1.0, blur: 0, opacity: 1, seed: 200 },
  { par: 1.9, spacing: 560, size: 1.9, blur: 16, opacity: 0.9, seed: 300 },
];

/** A layer of clouds the camera sinks past: puffs in the white deck, tall towers in the water
 * deck, each coloured by the deck it is in. Far layers small and soft, the near one big and
 * blurred, in front of the ship. */
function CloudField({
  cam,
  t,
  zOf,
  layer,
  dark,
}: {
  cam: number;
  t: number;
  zOf: (d: number) => number;
  layer: 0 | 1 | 2;
  dark: number;
}) {
  const L = LAYERS[layer] as (typeof LAYERS)[number];
  const top = cam * L.par - 600;
  const k0 = Math.floor(top / L.spacing);
  const k1 = Math.ceil((cam * L.par + 1700) / L.spacing);
  const puffs: ReactNode[] = [];
  for (let k = k0; k <= k1; k++) {
    const per = layer === 2 ? 1 : 2;
    for (let j = 0; j < per; j++) {
      const i = k * 7 + j * 3 + 1000;
      if (layer === 2 && rnd(i, L.seed + 9) < 0.45) continue;
      const wy = k * L.spacing + rnd(i, L.seed + 1) * L.spacing * 0.6;
      const sy = wy - cam * L.par;
      // each cloud takes the deck you are in, a little deeper below you, a little higher above
      const zz = zOf(cam + (sy - 540) * 0.35);
      if (j === 1 && zz > 1.4 && layer !== 2) continue;
      const span = 2500;
      let sx = (rnd(i, L.seed + 2) * span + t * (14 + 10 * rnd(i, L.seed + 3)) * L.par) % span;
      sx -= 290;
      // the near layer keeps out of the middle of the frame, so the ship stays clear
      if (layer === 2) sx = sx < 960 ? sx * 0.3 - 470 : 1780 + (sx - 960) * 0.3;
      const tall = 1 + 2.2 * clamp(zz - 1.2);
      puffs.push(
        <Puff
          key={`${k}-${j}`}
          x={sx}
          y={sy}
          s={L.size * (0.7 + 0.6 * rnd(i, L.seed + 4))}
          tall={tall}
          tone={toneAt(zz)}
          seed={i}
          dark={dark}
        />,
      );
    }
  }
  const body = <g opacity={L.opacity}>{puffs}</g>;
  return L.blur ? <CoverSoft amount={L.blur}>{body}</CoverSoft> : body;
}

/** One cloud: a cluster of round lumps, shaded below, lit above; `tall` stacks it into a tower. */
function Puff({
  x,
  y,
  s,
  tall,
  tone,
  seed,
  dark,
}: {
  x: number;
  y: number;
  s: number;
  tall: number;
  tone: Tone;
  seed: number;
  dark: number;
}) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const n = 7;
  const width = 340;
  // the base row of lumps, biggest in the middle
  const lumps = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const lx = (u - 0.5) * width + (rnd(seed, i + 11) - 0.5) * 50;
    const r = 62 + 70 * Math.sin(Math.PI * u) + 22 * rnd(seed, i + 21);
    return { lx, ly: -r * 0.55, r };
  });
  // a tower grows upward: lumps scattered through a column that narrows as it climbs
  const height = tall > 1.05 ? 300 * (tall - 1) : 0;
  const up = Array.from({ length: height > 0 ? 16 : 0 }, (_, k) => {
    const h = (k + 0.5) / 16 + (rnd(seed, k + 61) - 0.5) * 0.08;
    const half = (width / 2) * (1 - 0.55 * h);
    return {
      lx: (rnd(seed, k + 41) * 2 - 1) * half * 0.8,
      ly: -90 - h * height,
      r: (85 + 70 * rnd(seed, k + 51)) * (1 - 0.35 * h),
    };
  });
  const all = [...lumps, ...up];
  const body = mix(tone.body, RZ.deep, dark);
  const shade = mix(tone.shade, RZ.deep, dark);
  const light = mix(tone.light, RZ.deep, dark * 0.8);
  const top = Math.min(...all.map((l) => l.ly - l.r));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}c`}>
          <rect x={-600} y={top - 50} width={1200} height={-top + 50 + 10} />
        </clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={body} />
          <stop offset="1" stopColor={mix(body, shade, 0.65)} />
        </linearGradient>
      </defs>
      {/* the soft shadow under its flat base */}
      <CoverSoft amount={14}>
        <ellipse cx={0} cy={18} rx={width * 0.55} ry={26} fill={shade} opacity={0.35} />
      </CoverSoft>
      <g clipPath={`url(#${id}c)`}>
        {all.map((l, i) => (
          <circle key={`s${i}`} cx={l.lx + 6} cy={l.ly + 10} r={l.r} fill={shade} />
        ))}
        {all.map((l, i) => (
          <circle
            key={`b${i}`}
            cx={l.lx - l.r * 0.06}
            cy={l.ly - l.r * 0.08}
            r={l.r * 0.9}
            fill={`url(#${id}g)`}
          />
        ))}
      </g>
      {/* soft light on the tops of the lumps, from above left */}
      <CoverSoft amount={12}>
        {all.map((l, i) => (
          <circle
            key={`l${i}`}
            cx={l.lx - l.r * 0.28}
            cy={l.ly - l.r * 0.42}
            r={l.r * 0.42}
            fill={light}
            opacity={0.45}
          />
        ))}
      </CoverSoft>
    </g>
  );
}

/** Tiny ice glints drifting in the cold. */
function Frost({ t, o }: { t: number; o: number }) {
  return (
    <g opacity={o}>
      {Array.from({ length: 40 }, (_, i) => {
        const x = ((rnd(i, 8101) * 2100 + t * 20 * (0.5 + rnd(i, 8102))) % 2100) - 90;
        const y =
          ((((rnd(i, 8103) * 1200 - t * 26 * (0.5 + rnd(i, 8104))) % 1200) + 1200) % 1200) - 60;
        const tw = Math.max(0, Math.sin(t * (2 + 3 * rnd(i, 8105)) + 6 * rnd(i, 8106)));
        const r = 3 + 6 * rnd(i, 8107);
        return (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${t * 20 + i * 30})`}
            opacity={0.3 + 0.7 * tw}
          >
            <path
              d={`M 0 ${-r * 2} L ${r * 0.3} 0 L 0 ${r * 2} L ${-r * 0.3} 0 Z M ${-r * 2} 0 L 0 ${r * 0.3} L ${r * 2} 0 L 0 ${-r * 0.3} Z`}
              fill={RZ.guardLight}
            />
          </g>
        );
      })}
    </g>
  );
}

/** A dark pill label, readable on the pale sky. */
function Tag({
  x,
  y,
  text,
  size = 30,
  anchor = 'start',
}: {
  x: number;
  y: number;
  text: string;
  size?: number;
  anchor?: 'start' | 'middle';
}) {
  const w = text.length * size * 0.62 + size * 1.4;
  const left = anchor === 'middle' ? x - w / 2 : x;
  return (
    <g>
      <rect
        x={left}
        y={y - size * 1.05}
        width={w}
        height={size * 1.6}
        rx={size * 0.8}
        fill={RZ.label}
        opacity={0.88}
      />
      <text
        x={left + w / 2}
        y={y + size * 0.1}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={size}
        fill={RZ.labelText}
      >
        {text}
      </text>
    </g>
  );
}

/** "white clouds of frozen ammonia": one bright cloud rising past with its label; "cleaning
 * liquids": a bottle marked AMMONIA pops up beside it, a whiff curling out. */
function Ammonia({
  t,
  since,
  on,
  hide,
}: {
  t: number;
  since: (n: string) => number;
  on: (n: string, secs?: number, delay?: number) => number;
  hide: number;
}) {
  const s = since('ammonia');
  const cx = 1330;
  const cy = 640 - 16 * s;
  const pop = on('bottle', 0.35);
  const bounce = pop < 1 ? 1 + 0.25 * Math.sin(Math.PI * pop) : 1;
  const bx = 1620;
  const by = cy - 40;
  return (
    <g opacity={hide}>
      {/* the cloud itself, bright, drifting */}
      <Puff
        x={cx + 8 * Math.sin(t * 0.3)}
        y={cy + 40}
        s={1.15}
        tall={1}
        tone={DECK[0] as Tone}
        seed={4242}
        dark={0}
      />
      <g opacity={on('ammonia', 0.6)}>
        <line
          x1={cx}
          y1={cy - 190}
          x2={cx}
          y2={cy - 120}
          stroke={RZ.label}
          strokeWidth={4}
          opacity={0.7}
        />
        <Tag x={cx} y={cy - 210} text="Frozen ammonia" size={34} anchor="middle" />
      </g>
      {pop > 0 && (
        <g
          opacity={clamp(pop * 2) * (1 - on('cold', 0.5))}
          transform={`translate(${bx} ${by}) scale(${1.35 * pop * bounce})`}
        >
          <CoverLight cx={0} cy={0} r={200} colour={RZ.guardLight} strength={0.4} />
          {/* the bottle */}
          <rect x={-18} y={-150} width={36} height={30} rx={6} fill={RZ.herShade} />
          <path
            d="M -26 -120 L 26 -120 L 30 -95 Q 62 -80 62 -40 L 62 110 Q 62 128 44 128 L -44 128 Q -62 128 -62 110 L -62 -40 Q -62 -80 -30 -95 Z"
            fill={RZ.himLight}
          />
          <path
            d="M 30 -95 Q 62 -80 62 -40 L 62 110 Q 62 128 44 128 L 20 128 L 20 -90 Z"
            fill={RZ.wrapShade}
            opacity={0.7}
          />
          <rect x={-50} y={-10} width={100} height={70} rx={8} fill={RZ.guardLight} />
          <text
            x={0}
            y={34}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={17}
            fill={RZ.label}
          >
            AMMONIA
          </text>
          {/* the sharp smell curling out */}
          {[0, 1, 2].map((i) => {
            const u = (s * 0.5 + i / 3) % 1;
            return (
              <path
                key={i}
                d={`M ${-6 + i * 6} -160 q 22 -30 0 -60 q -22 -30 0 -60`}
                transform={`translate(${(i - 1) * 16} ${-u * 60})`}
                fill="none"
                stroke={RZ.label}
                strokeWidth={5}
                strokeLinecap="round"
                opacity={0.55 * Math.sin(Math.PI * u)}
              />
            );
          })}
          <Tag x={0} y={190} text="Cleaning liquid" size={26} anchor="middle" />
        </g>
      )}
    </g>
  );
}

/** A thermometer at the right edge dropping past the coldest place on Earth. */
function ColdGauge({ level, t }: { level: number; t: number }) {
  const [x, y0, y1] = [1800, 860, 220];
  // the scale: 0 °C at the top (y1), -150 °C at the bottom (y0)
  const yOf = (c: number) => lerp(y1, y0, -c / 150);
  const now = lerp(-20, -120, level);
  const mark = yOf(-89);
  const top = yOf(now);
  return (
    <g>
      <rect
        x={x - 22}
        y={y1 - 10}
        width={44}
        height={y0 - y1 + 20}
        rx={22}
        fill={RZ.label}
        opacity={0.85}
      />
      <rect x={x - 12} y={top} width={24} height={y0 - top} rx={12} fill={RZ.him} />
      <circle cx={x} cy={y0 + 20} r={34} fill={RZ.him} />
      <CoverLight
        cx={x}
        cy={top}
        r={60}
        colour={RZ.himLight}
        strength={0.5 + 0.2 * Math.sin(t * 8)}
      />
      <line x1={x - 40} y1={mark} x2={x + 30} y2={mark} stroke={RZ.label} strokeWidth={4} />
      <Tag x={x - 320} y={mark + 10} text="Coldest on Earth -89 °C" size={28} anchor="middle" />
      <Tag x={x - 150} y={top + 10} text={`${Math.round(now)} °C`} size={34} anchor="middle" />
      <text
        x={x}
        y={y1 - 30}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={22}
        fill={RZ.label}
      >
        COLD
      </text>
    </g>
  );
}

/** The air rushing up past the ship as it sinks: streaks flowing upward around it. */
export function RiseStreaks({
  t,
  x,
  y,
  s,
  o,
  fast,
}: {
  t: number;
  x: number;
  y: number;
  s: number;
  o: number;
  fast: number;
}) {
  return (
    <g opacity={o}>
      {Array.from({ length: 12 }, (_, i) => {
        const u = (rnd(i, 7311) + t * 0.55 * fast * (0.7 + 0.6 * rnd(i, 7312))) % 1;
        const sx = x + (rnd(i, 7313) - 0.5) * 520 * s;
        const sy = y + 320 * s - u * 700 * s;
        const len = (60 + 120 * rnd(i, 7314)) * s * (0.6 + 0.4 * fast);
        return (
          <line
            key={i}
            x1={sx}
            y1={sy}
            x2={sx}
            y2={sy + len}
            stroke={RZ.guardLight}
            strokeWidth={3}
            strokeLinecap="round"
            opacity={0.55 * Math.sin(Math.PI * u)}
          />
        );
      })}
    </g>
  );
}

/** "the air is holding your ship up": three soft chevrons pushing up under its belly. */
function HoldUp({ x, y, s, t, o }: { x: number; y: number; s: number; t: number; o: number }) {
  return (
    <g opacity={o}>
      {[-1, 0, 1].map((i) => {
        const u = (t * 0.9 + (i + 1) / 3) % 1;
        const cx = x + i * 120 * s;
        const cy = y + 220 * s - u * 70;
        const d = `M ${cx - 60} ${cy + 32} L ${cx} ${cy - 24} L ${cx + 60} ${cy + 32}`;
        return (
          <g key={i} opacity={Math.sin(Math.PI * u)}>
            <path
              d={d}
              fill="none"
              stroke={RZ.far}
              strokeWidth={24}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={0.5}
            />
            <path
              d={d}
              fill="none"
              stroke={RZ.guardLight}
              strokeWidth={13}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
}

/** "how hard Jupiter pulls: two and a half times harder than Earth": Jupiter's long arrow
 * downward beside the ship; then Earth's, two and a half times shorter, next to it. */
function Pull({
  x,
  y,
  t,
  o,
  grow,
  earth,
}: {
  x: number;
  y: number;
  t: number;
  o: number;
  grow: number;
  earth: number;
}) {
  const arrow = (
    ax: number,
    len: number,
    colour: string,
    label: string,
    sub: string,
    k: number,
  ) => {
    const L = len * k;
    return (
      <g>
        <rect x={ax - 16} y={y - 40} width={32} height={Math.max(0, L - 30)} rx={8} fill={colour} />
        {k > 0.05 && (
          <path
            d={`M ${ax - 42} ${y - 40 + L - 40} L ${ax + 42} ${y - 40 + L - 40} L ${ax} ${y - 40 + L + 14} Z`}
            fill={colour}
          />
        )}
        <g opacity={clamp(k * 2 - 1)}>
          <Tag x={ax} y={y - 40 + L + 70} text={label} size={30} anchor="middle" />
          {sub && <Tag x={ax} y={y - 40 + L + 150} text={sub} size={46} anchor="middle" />}
        </g>
      </g>
    );
  };
  const wobble = 3 * Math.sin(t * 6);
  return (
    <g opacity={o} transform={`translate(0 ${wobble})`}>
      {arrow(x + 300, 300, RZ.her, 'Jupiter', earth > 0.5 ? '× 2.5' : '', grow)}
      {arrow(x + 470, 120, RZ.green, 'Earth', '', earth)}
    </g>
  );
}

/** Rain in the water clouds, streaks drifting down. */
function Rain({ t, o }: { t: number; o: number }) {
  return (
    <g opacity={o}>
      {Array.from({ length: 70 }, (_, i) => {
        const x = rnd(i, 8301) * 2000 - 40;
        const y = ((rnd(i, 8302) * 1300 + t * 260 * (0.7 + 0.5 * rnd(i, 8303))) % 1300) - 100;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - 8}
            y2={y + 46}
            stroke={RZ.haze}
            strokeWidth={2}
            opacity={0.35}
          />
        );
      })}
    </g>
  );
}

/** A bolt of lightning: a jagged line with branches, its glow lighting the cloud round it. */
function Bolt({
  x,
  y,
  len,
  ang,
  seed,
  o,
}: {
  x: number;
  y: number;
  len: number;
  ang: number;
  seed: number;
  o: number;
}) {
  const pts: Array<[number, number]> = [[x, y]];
  const dir = (ang * Math.PI) / 180;
  const n = 9;
  for (let i = 1; i <= n; i++) {
    const d = (len * i) / n;
    const side = (rnd(seed * 31 + i, 9101) - 0.5) * 90;
    pts.push([
      x + Math.cos(dir) * d - Math.sin(dir) * side,
      y + Math.sin(dir) * d + Math.cos(dir) * side,
    ]);
  }
  const line = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const branches = [3, 5, 7].map((k) => {
    const p = pts[k] as [number, number];
    const a = dir + (rnd(seed * 7 + k, 9102) - 0.5) * 1.6;
    const l = len * 0.25;
    const m: [number, number] = [p[0] + Math.cos(a) * l * 0.5 + 20, p[1] + Math.sin(a) * l * 0.5];
    return `M ${p[0]} ${p[1]} L ${m[0]} ${m[1]} L ${p[0] + Math.cos(a) * l} ${p[1] + Math.sin(a) * l}`;
  });
  const mid = pts[4] as [number, number];
  return (
    <g opacity={o}>
      <CoverLight cx={mid[0]} cy={mid[1]} r={len * 1.3} colour={RZ.haze} strength={1} />
      <CoverSoft amount={8}>
        <path d={line} stroke={RZ.haze} strokeWidth={48} fill="none" strokeLinejoin="round" />
      </CoverSoft>
      <path d={line} stroke={RZ.guardLight} strokeWidth={11} fill="none" strokeLinejoin="round" />
      {branches.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={RZ.guardLight}
          strokeWidth={5}
          fill="none"
          strokeLinejoin="round"
          opacity={0.9}
        />
      ))}
    </g>
  );
}

/** The DEPTH gauge at the right edge: the three cloud decks, your ship's mark going down. */
function DepthGauge({ km, t }: { km: number; t: number }) {
  const [x, y1, y0] = [1830, 230, 860];
  const yOf = (k: number) => lerp(y1, y0, k / 120);
  const decks: Array<[number, number, string]> = [
    [0, 25, (DECK[0] as Tone).body],
    [25, 55, (DECK[1] as Tone).body],
    [55, 95, (DECK[2] as Tone).body],
    [95, 120, RZ.deep],
  ];
  const my = yOf(Math.min(120, km));
  return (
    <g>
      <rect
        x={x - 26}
        y={y1 - 12}
        width={52}
        height={y0 - y1 + 24}
        rx={14}
        fill={RZ.label}
        opacity={0.85}
      />
      {decks.map(([a, b, c], i) => (
        <rect key={i} x={x - 14} y={yOf(a)} width={28} height={yOf(b) - yOf(a)} rx={4} fill={c} />
      ))}
      {/* your mark */}
      <path d={`M ${x - 52} ${my - 16} L ${x - 24} ${my} L ${x - 52} ${my + 16} Z`} fill={RZ.him} />
      <CoverLight
        cx={x - 40}
        cy={my}
        r={40}
        colour={RZ.him}
        strength={0.4 + 0.2 * Math.sin(t * 5)}
      />
      <Tag x={x - 30} y={y1 - 50} text="DEPTH" size={28} anchor="middle" />
      <Tag x={x - 175} y={my + 12} text={`${Math.round(km)} km`} size={36} anchor="middle" />
    </g>
  );
}

/** "Your arms feel like they're full of sand": your two arms on the console, sand filling them
 * from the shoulders up, both sinking under its weight. */
function Arms({ t }: { t: number }) {
  const fill = smooth(clamp((t - 0.4) / 2.4));
  const sink = 50 * fill;
  const arm = (sx: number, hx: number, flip: 1 | -1) => {
    const hy = 760 + sink;
    const d = `M ${sx} 1140 Q ${(sx + hx) / 2 + 60 * flip} ${900 + sink * 0.5} ${hx} ${hy}`;
    const len = 560;
    return (
      <g>
        <path d={d} stroke={RZ.himCore} strokeWidth={150} fill="none" strokeLinecap="round" />
        <path d={d} stroke={RZ.him} strokeWidth={128} fill="none" strokeLinecap="round" />
        {/* the sand inside, rising from the shoulder */}
        <path
          d={d}
          stroke={mix(RZ.light, RZ.herShade, 0.35)}
          strokeWidth={96}
          fill="none"
          strokeDasharray={`${len * fill} ${len * 2}`}
          opacity={0.95}
        />
        {Array.from({ length: 26 }, (_, i) => {
          const u = rnd(i, 8601 + flip) * fill;
          const px = lerp(sx, hx, u) + (rnd(i, 8602 + flip) - 0.5) * 70;
          const py = lerp(1140, hy, u) + (rnd(i, 8603 + flip) - 0.5) * 60;
          return <circle key={i} cx={px} cy={py} r={4} fill={RZ.herShade} opacity={0.6 * fill} />;
        })}
        <path
          d={d}
          stroke={RZ.himLight}
          strokeWidth={10}
          fill="none"
          strokeDasharray="6 26"
          opacity={0.25}
        />
        {/* the glove */}
        <ellipse cx={hx} cy={hy} rx={72} ry={58} fill={RZ.guardShade} />
        <ellipse cx={hx - 6 * flip} cy={hy - 8} rx={62} ry={48} fill={RZ.guard} />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={hx - 52 + i * 28}
            y={hy - 74}
            width={22}
            height={44}
            rx={11}
            fill={RZ.guard}
            stroke={RZ.guardShade}
            strokeWidth={3}
          />
        ))}
      </g>
    );
  };
  return (
    <g>
      {arm(380, 700, 1)}
      {arm(1540, 1220, -1)}
    </g>
  );
}
