import { useId, type ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp } from './Journey';
import { Ship } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * The look test for Jupiter's clouds (2026-11-29, after Biku found part 4 "too simple" and
 * "pasted on"): three ways to draw the sky you sink through, each at three moments (the pale
 * ammonia sky, the brown layer, the water-cloud storm), with the rocket sitting inside each
 * scene: tinted by its air, rim-lit from its light, wisps of cloud crossing in front of it.
 *
 * 1 "Canyon": sinking between towering cloud walls, sunbeams falling down the gap.
 * 2 "Cloud sea": looking down on the next deck stretching to a hazy horizon, your shadow on it.
 * 3 "Inside the mist": no hard edges, fog banks at many depths, the rocket half veiled.
 */
const W = 1920;
const H = 1080;
type Pt = [number, number];
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

export type CloudStyle = 1 | 2 | 3;
export type Deck = 0 | 1 | 2;

/** The colours of each deck: sky top and bottom, cloud lit / shade / rim, light, haze, the air. */
export type DeckLook = {
  skyTop: string;
  skyLow: string;
  lit: string;
  shade: string;
  rim: string;
  light: string;
  haze: string;
  air: string;
  sun: number;
  /** How the clouds are drawn: 0 solid shapes, 1 soft mist, 2 wispy mist. */
  mist?: number;
};
export const DECKS: DeckLook[] = [
  {
    skyTop: mix(RZ.haze, RZ.far, 0.25),
    skyLow: mix(RZ.guard, RZ.haze, 0.5),
    lit: RZ.guardLight,
    shade: mix(RZ.guardShade, RZ.far, 0.45),
    rim: RZ.guardLight,
    light: mix(RZ.lightSoft, RZ.guardLight, 0.5),
    haze: mix(RZ.guard, RZ.haze, 0.3),
    air: mix(RZ.guard, RZ.haze, 0.55),
    sun: 1,
  },
  {
    skyTop: mix(RZ.herCore, RZ.light, 0.42),
    skyLow: mix(RZ.herCore, RZ.ink, 0.35),
    lit: mix(RZ.light, RZ.herShade, 0.45),
    shade: mix(RZ.herCore, RZ.ink, 0.45),
    rim: mix(RZ.light, RZ.lightSoft, 0.5),
    light: RZ.light,
    haze: mix(RZ.herShade, RZ.light, 0.35),
    air: mix(RZ.herShade, RZ.light, 0.45),
    sun: 0.55,
  },
  {
    skyTop: mix(RZ.mid, RZ.strangerCore, 0.5),
    skyLow: RZ.deep,
    lit: mix(RZ.stranger, RZ.far, 0.4),
    shade: mix(RZ.strangerCore, RZ.ink, 0.55),
    rim: RZ.haze,
    light: RZ.haze,
    haze: mix(RZ.far, RZ.stranger, 0.4),
    air: mix(RZ.far, RZ.strangerCore, 0.5),
    sun: 0,
  },
];

// ---- pieces shared by the three looks -----------------------------------------------------------

type Lump = { x: number; y: number; r: number };

/** One cloud body lit from one side, drawn as a single merged shape (never visible circles): one
 * gradient across the whole mass toward the light, soft folds of shadow between its lumps and
 * soft light on the side facing the light, both kept inside its outline; a thin rim on the lit
 * edge; an optional flat base. */
function Mass({
  lumps,
  look,
  to,
  base,
  soft = 0,
  glow = 0,
}: {
  lumps: Lump[];
  look: DeckLook;
  /** Direction toward the light. */
  to: Pt;
  base?: number;
  soft?: number;
  /** Light from inside (lightning in the storm). */
  glow?: number;
}) {
  const id = uid();
  const xs = lumps.map((l) => l.x);
  const ys = lumps.map((l) => l.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const R = Math.max(
    200,
    (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys)) / 2,
  );
  const avg = lumps.reduce((a, l) => a + l.r, 0) / Math.max(1, lumps.length);
  const rimW = 6;
  const circles = (dx: number, dy: number, k: number, fill: string, key: string) =>
    lumps.map((l, i) => (
      <circle key={`${key}${i}`} cx={l.x + dx * l.r} cy={l.y + dy * l.r} r={l.r * k} fill={fill} />
    ));
  const body = (
    <g>
      <defs>
        <linearGradient
          id={`${id}g`}
          gradientUnits="userSpaceOnUse"
          x1={cx + to[0] * R}
          y1={cy + to[1] * R}
          x2={cx - to[0] * R}
          y2={cy - to[1] * R}
        >
          <stop offset="0" stopColor={look.lit} />
          <stop offset="0.5" stopColor={mix(look.lit, look.shade, 0.45)} />
          <stop offset="1" stopColor={look.shade} />
        </linearGradient>
        <clipPath id={`${id}s`}>{circles(0, 0, 1, '#000', 'c')}</clipPath>
        {base !== undefined && (
          <clipPath id={`${id}c`}>
            <rect x={-3000} y={-4000} width={8000} height={4000 + base} />
          </clipPath>
        )}
      </defs>
      <g clipPath={base !== undefined ? `url(#${id}c)` : undefined}>
        {/* the rim: the outline nudged toward the light, showing only past the edge */}
        {!look.mist &&
          lumps.map((l, i) => (
            <circle
              key={`r${i}`}
              cx={l.x + to[0] * rimW}
              cy={l.y + to[1] * rimW}
              r={l.r}
              fill={look.rim}
            />
          ))}
        <g clipPath={`url(#${id}s)`}>
          <rect x={cx - R * 3} y={cy - R * 3} width={R * 6} height={R * 6} fill={`url(#${id}g)`} />
          {/* soft folds: each lump's far side in shadow, blurred so no circle shows */}
          <CoverSoft amount={avg * 0.32}>
            {circles(-to[0] * 0.55, -to[1] * 0.55, 0.75, look.shade, 'f')}
          </CoverSoft>
          {/* soft light on each lump's near side */}
          <CoverSoft amount={avg * 0.28}>
            <g opacity={0.75}>{circles(to[0] * 0.3, to[1] * 0.3, 0.6, look.lit, 'l')}</g>
          </CoverSoft>
        </g>
      </g>
      {glow > 0 && <CoverLight cx={cx} cy={cy} r={R * 1.1} colour={RZ.haze} strength={glow} />}
    </g>
  );
  if (look.mist) {
    // misty: no outline; the edges fade into the air (1), or tear into wisps (2); a little
    // see-through
    const edge = Math.max(soft, avg * (look.mist === 1 ? 0.2 : 0.07));
    const seed = Math.round(cx + cy) % 97;
    return (
      <g opacity={0.9}>
        <defs>
          <filter id={`${id}m`} x="-40%" y="-40%" width="180%" height="180%">
            {look.mist === 2 && (
              <>
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency={0.9 / avg}
                  numOctaves={4}
                  seed={seed}
                  result="n"
                />
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="n"
                  scale={avg * 0.9}
                  xChannelSelector="R"
                  yChannelSelector="G"
                  result="d"
                />
              </>
            )}
            <feGaussianBlur in={look.mist === 2 ? 'd' : 'SourceGraphic'} stdDeviation={edge} />
          </filter>
        </defs>
        <g filter={`url(#${id}m)`}>{body}</g>
      </g>
    );
  }
  return soft ? <CoverSoft amount={soft}>{body}</CoverSoft> : body;
}

/** Veils of haze drifting between the clouds: wide soft bands, slowly rising past. */
function Veils({ t, look, o, seed }: { t: number; look: DeckLook; o: number; seed: number }) {
  return (
    <CoverSoft amount={46}>
      <g opacity={o}>
        {Array.from({ length: 7 }, (_, i) => {
          const y =
            ((((rnd(i, 7900 + seed) * (H + 500) - t * 22 * (0.6 + 0.6 * rnd(i, 7910 + seed))) %
              (H + 500)) +
              H +
              500) %
              (H + 500)) -
            250;
          const x = rnd(i, 7920 + seed) * W + Math.sin(t * 0.2 + i) * 80;
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={500 + 400 * rnd(i, 7930 + seed)}
              ry={70 + 60 * rnd(i, 7940 + seed)}
              fill={mix(look.lit, look.haze, 0.5)}
              opacity={0.35 + 0.3 * rnd(i, 7950 + seed)}
            />
          );
        })}
      </g>
    </CoverSoft>
  );
}

/** Lumps for a towering wall of cloud: scattered through a column, bigger near the bottom. */
function wall(
  x0: number,
  x1: number,
  top: number,
  bottom: number,
  n: number,
  seed: number,
): Lump[] {
  return Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n;
    const y = bottom - u * (bottom - top) + (rnd(i, seed) - 0.5) * 60;
    const narrow = 1 - 0.35 * u;
    const mid = (x0 + x1) / 2;
    const x = mid + (rnd(i, seed + 1) - 0.5) * (x1 - x0) * narrow;
    return { x, y, r: (90 + 90 * rnd(i, seed + 2)) * (1.15 - 0.4 * u) };
  });
}

/** Lumps for one cloud: a cluster wider than tall. */
function puff(cx: number, cy: number, w: number, seed: number, n = 7): Lump[] {
  return Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1);
    const r = w * (0.14 + 0.16 * Math.sin(Math.PI * u)) * (0.8 + 0.4 * rnd(i, seed));
    return {
      x: cx + (u - 0.5) * w * 0.85,
      y: cy - r * 0.5 - (rnd(i, seed + 1) - 0.3) * w * 0.05,
      r,
    };
  });
}

/** Your rocket sitting inside the scene: tinted by the air around it, a bright edge on the side
 * facing the light, the cockpit lamp glowing in the dark. */
export function LitShip({
  x,
  y,
  s,
  rot,
  air,
  tint,
  key,
  to,
  lamp = 0,
}: {
  x: number;
  y: number;
  s: number;
  rot: number;
  /** The colour of the air, laid over the ship (multiplied). */
  air: string;
  tint: number;
  /** The colour of the light, and the direction toward it. */
  key: string;
  to: Pt;
  lamp?: number;
}) {
  const id = uid();
  const w = 6 * s + 2;
  const ship = <Ship x={x} y={y} s={s} rot={rot} engine={0} />;
  return (
    <g>
      <defs>
        <filter
          id={`${id}t`}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feComponentTransfer in="SourceAlpha" result="a">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feFlood floodColor={air} result="f" />
          <feComposite in="f" in2="a" operator="in" />
        </filter>
        <filter
          id={`${id}r`}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feComponentTransfer in="SourceAlpha" result="a">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feOffset in="a" dx={-to[0] * w} dy={-to[1] * w} result="o" />
          <feComposite in="a" in2="o" operator="out" result="e" />
          <feGaussianBlur in="e" stdDeviation={1.6} result="b" />
          <feFlood floodColor={key} />
          <feComposite in2="b" operator="in" />
        </filter>
      </defs>
      {ship}
      <g filter={`url(#${id}t)`} style={{ mixBlendMode: 'multiply' }} opacity={tint}>
        {ship}
      </g>
      <g filter={`url(#${id}r)`} style={{ mixBlendMode: 'screen' }}>
        {ship}
        {ship}
      </g>
      {lamp > 0 && (
        <g>
          <CoverLight
            cx={x + Math.cos((rot * Math.PI) / 180) * 120 * s}
            cy={y + Math.sin((rot * Math.PI) / 180) * 120 * s}
            r={120 * s}
            colour={RZ.himLight}
            strength={0.7 * lamp}
          />
        </g>
      )}
    </g>
  );
}

/** Wisps of cloud tearing past in front, near and blurred. */
export function Wisps({
  t,
  look,
  o,
  up = 1,
}: {
  t: number;
  look: DeckLook;
  o: number;
  up?: number;
}) {
  return (
    <CoverSoft amount={22}>
      <g opacity={o}>
        {Array.from({ length: 6 }, (_, i) => {
          const u = (rnd(i, 7501) + t * 0.12 * up * (0.7 + 0.6 * rnd(i, 7502))) % 1;
          const x = (rnd(i, 7503) * 1.2 - 0.1) * W;
          const y = H + 300 - u * (H + 600);
          return (
            <ellipse
              key={i}
              cx={x}
              cy={y}
              rx={260 + 260 * rnd(i, 7504)}
              ry={60 + 50 * rnd(i, 7505)}
              fill={mix(look.lit, look.haze, 0.4)}
              opacity={0.55}
            />
          );
        })}
      </g>
    </CoverSoft>
  );
}

/** A label that belongs to the scene: light letters with a soft dark halo, a thin leader. */
function SceneLabel({ x, y, to, text }: { x: number; y: number; to: Pt; text: string }) {
  return (
    <g>
      <line
        x1={x}
        y1={y + 14}
        x2={to[0]}
        y2={to[1]}
        stroke={RZ.lightSoft}
        strokeWidth={3}
        opacity={0.85}
      />
      <circle cx={to[0]} cy={to[1]} r={7} fill={RZ.lightSoft} />
      <CoverSoft amount={8}>
        <text
          x={x}
          y={y}
          textAnchor="middle"
          fontFamily={font}
          fontWeight={800}
          fontSize={40}
          fill={RZ.ink}
          opacity={0.7}
        >
          {text}
        </text>
      </CoverSoft>
      <text
        x={x}
        y={y}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={40}
        fill={RZ.lightSoft}
      >
        {text}
      </text>
    </g>
  );
}

function SkyGradient({ look, id }: { look: DeckLook; id: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.skyTop} />
          <stop offset="1" stopColor={look.skyLow} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}sky)`} />
    </g>
  );
}

/** Long soft beams from a light above, slowly shimmering. */
function Beams({ from, t, look, o }: { from: Pt; t: number; look: DeckLook; o: number }) {
  return (
    <g style={{ mixBlendMode: 'screen' }} opacity={o}>
      <CoverSoft amount={28}>
        {Array.from({ length: 6 }, (_, i) => {
          const a = ((28 + i * 9 + 3 * Math.sin(t * 0.3 + i)) * Math.PI) / 180;
          const spread = (2 + 2.5 * rnd(i, 7601)) * (Math.PI / 180);
          const L = 2600;
          const p1: Pt = [from[0] + Math.cos(a - spread) * L, from[1] + Math.sin(a - spread) * L];
          const p2: Pt = [from[0] + Math.cos(a + spread) * L, from[1] + Math.sin(a + spread) * L];
          return (
            <path
              key={i}
              d={`M ${from[0]} ${from[1]} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`}
              fill={look.light}
              opacity={(0.16 + 0.12 * rnd(i, 7602)) * (0.8 + 0.2 * Math.sin(t * 0.7 + i * 2))}
            />
          );
        })}
      </CoverSoft>
    </g>
  );
}

/** Lightning: a jagged bolt and its glow. */
export function Bolt({ a, b, seed, o }: { a: Pt; b: Pt; seed: number; o: number }) {
  const n = 10;
  const pts: Pt[] = Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const side = i === 0 || i === n ? 0 : (rnd(i, seed) - 0.5) * 120;
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    return [a[0] + dx * u - (dy / l) * side, a[1] + dy * u + (dx / l) * side];
  });
  const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
  const mid = pts[5] as Pt;
  return (
    <g opacity={o}>
      <CoverLight cx={mid[0]} cy={mid[1]} r={700} colour={RZ.haze} strength={0.9} />
      <CoverSoft amount={10}>
        <path d={d} stroke={RZ.haze} strokeWidth={50} fill="none" strokeLinejoin="round" />
      </CoverSoft>
      <path d={d} stroke={RZ.guardLight} strokeWidth={11} fill="none" strokeLinejoin="round" />
    </g>
  );
}

/** Rain falling in slanting curtains under the storm clouds. */
export function Curtains({ t, o }: { t: number; o: number }) {
  return (
    <g opacity={o}>
      <CoverSoft amount={18}>
        {[300, 820, 1500].map((x, i) => (
          <path
            key={i}
            d={`M ${x - 140} 380 L ${x + 160} 380 L ${x + 60} ${H + 40} L ${x - 260} ${H + 40} Z`}
            fill={RZ.haze}
            opacity={0.1}
          />
        ))}
      </CoverSoft>
      {Array.from({ length: 90 }, (_, i) => {
        const x = rnd(i, 7701) * 2100 - 90;
        const y = ((rnd(i, 7702) * 1300 + t * 420 * (0.8 + 0.4 * rnd(i, 7703))) % 1300) - 120;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x - 14}
            y2={y + 60}
            stroke={RZ.haze}
            strokeWidth={2}
            opacity={0.3}
          />
        );
      })}
    </g>
  );
}

// ---- the three looks ----------------------------------------------------------------------------

export function CloudScene({
  style,
  deck,
  t,
  inside = false,
  shipAt,
  flashAt,
  mist = 0,
}: {
  /** 0 solid clouds, 1 soft mist, 2 wispy mist. */
  mist?: number;
  style: CloudStyle;
  deck: Deck;
  t: number;
  /** Seen through the cockpit window: no rocket, no label. */
  inside?: boolean;
  /** Where the rocket is, when a scene places it. */
  shipAt?: { x: number; y: number; s: number; rot: number };
  /** The lightning, when a scene times it on the words. */
  flashAt?: number;
}) {
  const look = { ...(DECKS[deck] as DeckLook), mist };
  const storm = deck === 2;
  // lightning in the storm: a flash every so often
  const ph = (t * 0.55) % 1;
  const flash =
    flashAt ?? (storm ? (ph < 0.08 ? 1 : clamp(1 - (ph - 0.08) / 0.2)) * (ph < 0.3 ? 1 : 0) : 0);
  const ship = shipAt ?? {
    x: 900 + 30 * Math.sin(t * 0.35),
    y: 470 + 12 * Math.sin(t * 0.8),
    s: style === 3 ? 0.85 : 0.72,
    rot: 18 + 3 * Math.sin(t * 0.5),
  };
  if (style === 1)
    return (
      <Canyon
        t={t}
        look={look}
        deck={deck}
        flash={flash}
        ship={ship}
        inside={inside}
        placed={shipAt !== undefined}
      />
    );
  if (style === 2)
    return (
      <Sea
        t={t}
        look={look}
        deck={deck}
        flash={flash}
        ship={ship}
        inside={inside}
        placed={shipAt !== undefined}
      />
    );
  return (
    <Mist
      t={t}
      look={look}
      deck={deck}
      flash={flash}
      ship={ship}
      storm={storm}
      inside={inside}
      placed={shipAt !== undefined}
    />
  );
}

type SceneProps = {
  t: number;
  look: DeckLook;
  deck: Deck;
  flash: number;
  ship: { x: number; y: number; s: number; rot: number };
  inside: boolean;
  placed: boolean;
};

/** 1 Canyon: between two towering walls of cloud, the light falling down the gap. */
function Canyon({ t, look, deck, flash, ship, inside, placed }: SceneProps) {
  const id = uid();
  const storm = deck === 2;
  const sun: Pt = [260, -220];
  const to: Pt = storm ? [0.6, -0.8] : [-0.55, -0.83];
  const drift = t * 18;
  return (
    <g>
      <SkyGradient look={look} id={id} />
      {look.sun > 0 && (
        <CoverLight
          cx={sun[0]}
          cy={sun[1] + 200}
          r={1100}
          colour={look.light}
          strength={0.55 * look.sun}
        />
      )}
      {/* far: decks of cloud below, fading into the haze */}
      {[640, 760, 900].map((y, i) => (
        <Mass
          key={i}
          lumps={Array.from({ length: 14 }, (_, k) => ({
            x: -100 + k * 160 + 40 * rnd(k, 7800 + i) - ((drift * (0.3 + i * 0.2)) % 160),
            y: y - drift * 0.4 * (i + 1) * 0 + 30 * rnd(k, 7810 + i),
            r: 70 + 40 * i + 30 * rnd(k, 7820 + i),
          }))}
          look={{
            ...look,
            lit: mix(look.lit, look.haze, 0.65 - i * 0.2),
            shade: mix(look.shade, look.haze, 0.7 - i * 0.2),
            rim: mix(look.rim, look.haze, 0.5),
          }}
          to={to}
          soft={10 - i * 3}
        />
      ))}
      {look.sun > 0 && <Beams from={sun} t={t} look={look} o={look.sun} />}
      {look.mist ? <Veils t={t} look={look} o={0.7} seed={1} /> : null}
      {/* the two walls */}
      <Mass
        lumps={wall(-260, 560, -300, 1250, 26, 7901).map((l) => ({ ...l, y: l.y - drift }))}
        look={look}
        to={to}
        glow={storm ? 0.3 * flash : 0}
      />
      <Mass
        lumps={wall(1380, 2200, -300, 1250, 26, 7911).map((l) => ({ ...l, y: l.y - drift }))}
        look={look}
        to={to}
        glow={storm ? 0.8 * flash : 0}
      />
      {/* a loose cloud drifting in the gap, behind you */}
      <Mass
        lumps={puff(1150, 820 - drift * 1.4, 380, 7921)}
        look={look}
        to={to}
        base={820 - drift * 1.4}
        soft={3}
      />
      {look.mist ? <Veils t={t} look={look} o={0.5} seed={2} /> : null}
      {storm && <Curtains t={t} o={0.8} />}
      {storm && flash > 0.05 && <Bolt a={[1500, 120]} b={[1330, 760]} seed={7931} o={flash} />}
      {!inside && (
        <LitShip
          {...ship}
          air={look.air}
          tint={storm ? 0.75 : 0.45}
          key={storm ? mix(RZ.haze, RZ.guardLight, flash) : look.rim}
          to={to}
          lamp={storm ? 1 : 0}
        />
      )}
      {!inside && !placed && deck === 0 && (
        <SceneLabel x={1500} y={300} to={[1540, 470]} text="Frozen ammonia" />
      )}
      <Wisps t={t} look={look} o={0.75} />
      {storm && flash > 0 && (
        <rect width={W} height={H} fill={RZ.guardLight} opacity={0.15 * flash} />
      )}
    </g>
  );
}

/** 2 Cloud sea: looking down on the next deck stretching to a hazy horizon, the deck you left a
 * ceiling above, your shadow on the clouds below. */
function Sea({ t, look, deck, flash, ship, inside, placed }: SceneProps) {
  const id = uid();
  const storm = deck === 2;
  const to: Pt = [-0.3, -0.95];
  const horizon = 430;
  const rows = 7;
  const drift = t * 30;
  return (
    <g>
      <SkyGradient look={look} id={id} />
      {/* the glow of the far horizon */}
      <CoverLight cx={W / 2} cy={horizon} r={1300} colour={look.haze} strength={0.6} />
      {/* the deck below, row by row from the horizon toward you: bigger, sharper, less haze */}
      {Array.from({ length: rows }, (_, r) => {
        const u = r / (rows - 1);
        const y = horizon + 30 + Math.pow(u, 1.6) * 720;
        const size = 30 + 230 * Math.pow(u, 1.5);
        const n = Math.ceil(W / (size * 1.2)) + 3;
        const shift = (drift * (0.2 + 1.5 * u)) % (size * 1.2);
        const hz = 0.85 * (1 - u);
        // in the storm, towers rise out of the deck
        const tower = storm ? 1 : 0;
        return (
          <Mass
            key={r}
            lumps={Array.from({ length: n }, (_, k) => {
              const big = tower && rnd(k, 8010 + r) > 0.72 ? 2.2 : 1;
              return {
                x: -size + k * size * 1.2 - shift + size * 0.6 * rnd(k, 8000 + r),
                y: y - size * (0.1 + 0.45 * rnd(k, 8030 + r)) * big - (big > 1 ? size * 0.8 : 0),
                r: size * (0.5 + 0.75 * rnd(k, 8020 + r)) * (big > 1 ? 1.3 : 1),
              };
            })}
            look={{
              ...look,
              lit: mix(look.lit, look.haze, hz),
              shade: mix(look.shade, look.haze, hz),
              rim: mix(look.rim, look.haze, hz * 0.6),
            }}
            to={to}
            soft={u < 0.3 ? 4 : u > 0.9 ? 6 : 0}
            glow={storm && r === 3 ? 0.9 * flash : 0}
          />
        );
      })}
      {/* your shadow on the deck below */}
      {!storm && (
        <CoverSoft amount={20}>
          <ellipse
            cx={ship.x + 60}
            cy={ship.y + 330}
            rx={170 * ship.s}
            ry={34 * ship.s}
            fill={look.shade}
            opacity={0.5}
          />
        </CoverSoft>
      )}
      {look.mist ? <Veils t={t} look={look} o={0.6} seed={3} /> : null}
      {/* the ceiling: the underside of the deck you came through, light breaking through gaps */}
      <Mass
        lumps={Array.from({ length: 16 }, (_, k) => ({
          x: -120 + k * 140 + 30 * rnd(k, 8101),
          y: -150 + 60 * rnd(k, 8102) - (k % 4 === 0 ? 60 : 0),
          r: 130 + 60 * rnd(k, 8103),
        }))}
        look={{
          ...look,
          lit: mix(look.shade, look.lit, 0.35),
          shade: mix(look.shade, RZ.ink, 0.3),
        }}
        to={[0, 1]}
        soft={6}
      />
      {look.sun > 0 && <Beams from={[700, -300]} t={t} look={look} o={0.8 * look.sun} />}
      {storm && <Curtains t={t} o={0.6} />}
      {storm && flash > 0.05 && <Bolt a={[1380, 520]} b={[1240, 900]} seed={8201} o={flash} />}
      {!inside && (
        <LitShip
          {...ship}
          air={look.air}
          tint={storm ? 0.75 : 0.45}
          key={storm ? mix(RZ.haze, RZ.guardLight, flash) : look.rim}
          to={storm ? [0.4, 0.9] : to}
          lamp={storm ? 1 : 0}
        />
      )}
      {!inside && !placed && deck === 0 && (
        <SceneLabel x={1460} y={560} to={[1380, 720]} text="Frozen ammonia" />
      )}
      <Wisps t={t} look={look} o={0.55} />
      {storm && flash > 0 && (
        <rect width={W} height={H} fill={RZ.guardLight} opacity={0.12 * flash} />
      )}
    </g>
  );
}

/** 3 Inside the mist: fog banks at many depths, no hard edges, the rocket half veiled. */
function Mist({ t, look, flash, ship, storm, inside, placed }: SceneProps & { storm: boolean }) {
  const id = uid();
  const layers: Array<{ blur: number; o: number; speed: number; size: number; tone: number }> = [
    { blur: 60, o: 0.7, speed: 8, size: 520, tone: 0.75 },
    { blur: 40, o: 0.75, speed: 16, size: 420, tone: 0.5 },
    { blur: 26, o: 0.8, speed: 28, size: 340, tone: 0.25 },
  ];
  const fog = (L: (typeof layers)[number], li: number): ReactNode => (
    <CoverSoft key={li} amount={L.blur}>
      <g opacity={L.o}>
        {Array.from({ length: 9 }, (_, k) => {
          const y =
            ((((rnd(k, 8300 + li) * (H + 800) - t * L.speed * 3) % (H + 800)) + H + 800) %
              (H + 800)) -
            400;
          return (
            <ellipse
              key={k}
              cx={rnd(k, 8310 + li) * W}
              cy={y}
              rx={L.size * (0.8 + 0.6 * rnd(k, 8320 + li))}
              ry={L.size * 0.45}
              fill={mix(look.lit, look.haze, L.tone)}
              opacity={0.5 + 0.4 * rnd(k, 8330 + li)}
            />
          );
        })}
        {/* the shaded undersides */}
        {Array.from({ length: 6 }, (_, k) => {
          const y =
            ((((rnd(k, 8340 + li) * (H + 800) - t * L.speed * 3) % (H + 800)) + H + 800) %
              (H + 800)) -
            400;
          return (
            <ellipse
              key={`d${k}`}
              cx={rnd(k, 8350 + li) * W}
              cy={y}
              rx={L.size * 0.9}
              ry={L.size * 0.3}
              fill={look.shade}
              opacity={0.35}
            />
          );
        })}
      </g>
    </CoverSoft>
  );
  const glows: Pt[] = [
    [380, 300],
    [1500, 640],
    [1100, 160],
  ];
  return (
    <g>
      <SkyGradient look={look} id={id} />
      {look.sun > 0 && (
        <CoverLight cx={800} cy={-100} r={1300} colour={look.light} strength={0.6 * look.sun} />
      )}
      {fog(layers[0] as (typeof layers)[number], 0)}
      {storm &&
        glows.map((g, i) => (
          <CoverLight
            key={i}
            cx={g[0]}
            cy={g[1]}
            r={520}
            colour={RZ.haze}
            strength={(i === Math.floor(t * 0.55) % 3 ? 1 : 0.15) * (0.3 + 0.7 * flash)}
          />
        ))}
      {fog(layers[1] as (typeof layers)[number], 1)}
      {look.sun > 0 && <Beams from={[800, -400]} t={t} look={look} o={0.6 * look.sun} />}
      {!inside && (
        <LitShip
          {...ship}
          air={look.air}
          tint={storm ? 0.7 : 0.5}
          key={storm ? mix(RZ.haze, RZ.guardLight, flash) : look.rim}
          to={[-0.2, -0.98]}
          lamp={storm ? 1 : 0.3}
        />
      )}
      {/* fog drifting across the ship */}
      {fog(layers[2] as (typeof layers)[number], 2)}
      {storm && <Curtains t={t} o={0.5} />}
      {!inside && !placed && deck0Label(look) && (
        <SceneLabel x={1450} y={330} to={[1420, 480]} text="Frozen ammonia" />
      )}
      <Wisps t={t} look={look} o={0.6} up={1.6} />
      {storm && flash > 0 && (
        <rect width={W} height={H} fill={RZ.guardLight} opacity={0.12 * flash} />
      )}
    </g>
  );
}
const deck0Label = (look: DeckLook) => look === DECKS[0];

// ---- the sheets ---------------------------------------------------------------------------------

const LABELS: Record<CloudStyle, string> = {
  1: '1  Canyon: between cloud walls, sunbeams down the gap',
  2: '2  Cloud sea: the next deck below to a hazy horizon',
  3: '3  Inside the mist: fog at many depths, no hard edges',
};
const DECK_NAMES = ['pale ammonia sky', 'brown layer', 'water-cloud storm'];

/** All three looks at all three moments, side by side (rows = looks, columns = moments). */
export function CloudOptions({ t }: { t: number }) {
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      {([1, 2, 3] as CloudStyle[]).map((style, row) =>
        ([0, 1, 2] as Deck[]).map((deck, col) => (
          <g key={`${row}${col}`}>
            <svg
              x={col * 640}
              y={row * 360}
              width={640}
              height={330}
              viewBox={`0 0 ${W} ${H * (330 / 360)}`}
              overflow="hidden"
              preserveAspectRatio="xMidYMid slice"
            >
              <CloudScene style={style} deck={deck} t={t + col * 0.9} />
            </svg>
            {col === 0 && (
              <text
                x={12}
                y={row * 360 + 352}
                fontFamily={font}
                fontWeight={800}
                fontSize={20}
                fill={RZ.lightSoft}
              >
                {LABELS[style]}
              </text>
            )}
            {row === 0 && (
              <text
                x={col * 640 + 628}
                y={22}
                textAnchor="end"
                fontFamily={font}
                fontWeight={700}
                fontSize={18}
                fill={RZ.ink}
              >
                {DECK_NAMES[deck]}
              </text>
            )}
          </g>
        )),
      )}
    </g>
  );
}

export function CloudOptionsSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <CloudOptions t={2 + frame / fps} />;
}

/** The mist test (2026-11-29, Biku: "make clouds misty, not those solid pasted ones"): the clouds
 * as they are, soft mist, and wispy mist, each at the pale sky, the brown layer and the storm, two
 * seconds each, at full size. */
export function MistOptionsSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = Math.min(8, Math.floor(frame / (2 * fps)));
  const mist = Math.floor(k / 3);
  const deck = (k % 3) as Deck;
  const t = 2 + (frame % (2 * fps)) / fps;
  const names = ['Now: solid', '1  Soft mist', '2  Wispy mist'];
  return (
    <g>
      <CloudScene
        style={1}
        deck={deck}
        t={t}
        mist={mist}
        shipAt={{ x: 900, y: 470, s: 0.72, rot: 20 }}
        flashAt={deck === 2 ? 0.6 : 0}
      />
      <rect x={24} y={24} width={560} height={56} rx={28} fill={RZ.label} opacity={0.8} />
      <text x={48} y={62} fontFamily={font} fontWeight={800} fontSize={28} fill={RZ.labelText}>
        {`${names[mist]}: ${DECK_NAMES[deck]}`}
      </text>
    </g>
  );
}

/** Each look at each moment at full size, three seconds each (look 1 pale, brown, storm, then look
 * 2, then look 3), a label in the corner. */
export function CloudFullSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = Math.min(8, Math.floor(frame / (3 * fps)));
  const style = (Math.floor(k / 3) + 1) as CloudStyle;
  const deck = (k % 3) as Deck;
  const t = 2 + (frame % (3 * fps)) / fps;
  return (
    <g>
      <CloudScene style={style} deck={deck} t={t} />
      <rect x={24} y={24} width={560} height={56} rx={28} fill={RZ.label} opacity={0.8} />
      <text x={48} y={62} fontFamily={font} fontWeight={800} fontSize={28} fill={RZ.labelText}>
        {`Look ${style}: ${DECK_NAMES[deck]}`}
      </text>
    </g>
  );
}
