import { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverSoft } from './BiteCover';
import { clamp } from './Journey';
import { CloudScene, DECKS, LitShip, Wisps, type Deck, type DeckLook } from './JupiterCloudLook';
import { Ship } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * The rocket seen from outside, made to belong to its sky (2026-11-29, Biku: the rocket "is like a
 * weird drawing object just sitting there"). What was missing, and what this adds:
 *
 * - it moved like a sticker: now the camera chases it, it wanders in the frame, it shudders in the
 *   air, the clouds rush up past it, droplets streak by;
 * - it was sharper and brighter than the mist it was in: now it is hazed by the air, a touch
 *   softened, lit from above (the sky on its top, shadow under it), with a little motion smear;
 * - the air did not react to it: now white trails stream off its fin tips, the mist swirls in its
 *   wake, and wisps cross in front of it.
 */
const W = 1920;
const H = 1080;
type Pt = [number, number];
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const rad = (d: number) => (d * Math.PI) / 180;

/** A point on the ship (its own units, nose toward +x) placed in the frame. */
const place = (x: number, y: number, s: number, rot: number, p: Pt): Pt => [
  x + (p[0] * Math.cos(rad(rot)) - p[1] * Math.sin(rad(rot))) * s,
  y + (p[0] * Math.sin(rad(rot)) + p[1] * Math.cos(rad(rot))) * s,
];

export function CineShip({
  x,
  y,
  s,
  rot,
  t,
  look,
  speed = 1,
  flash = 0,
  trails = true,
}: {
  x: number;
  y: number;
  s: number;
  rot: number;
  t: number;
  look: DeckLook;
  /** How fast it is going: the trails, the smear and the streaks grow with it. */
  speed?: number;
  flash?: number;
  /** The white trails off the fin tips (off inside the fire). */
  trails?: boolean;
}) {
  const id = uid();
  const back: Pt = [-Math.cos(rad(rot)), -Math.sin(rad(rot))];
  const ship = <Ship x={x} y={y} s={s} rot={rot} engine={0} />;
  // the white trails off the two fin tips, waving as they stream back
  const trail = (tip: Pt, k: number) => {
    const pts: Pt[] = Array.from({ length: 18 }, (_, i) => {
      const u = i / 17;
      const lx = tip[0] - u * 900 * speed;
      const ly = tip[1] + Math.sin(t * 5 + u * 7 + k) * 14 * u + (tip[1] > 0 ? 1 : -1) * u * 40;
      return place(x, y, s, rot, [lx, ly]);
    });
    return pts.slice(1).map((p, i) => {
      const a = pts[i] as Pt;
      const u = i / 17;
      return (
        <line
          key={`${k}-${i}`}
          x1={a[0]}
          y1={a[1]}
          x2={p[0]}
          y2={p[1]}
          stroke={RZ.guardLight}
          strokeWidth={(7 - 5 * u) * s}
          strokeLinecap="round"
          opacity={0.75 * (1 - u)}
        />
      );
    });
  };
  const tail = place(x, y, s, rot, [-230, 0]);
  return (
    <g>
      <defs>
        {/* the ship's own shape, white, for masks */}
        <filter id={`${id}w`} x="-10%" y="-10%" width="120%" height="120%">
          <feComponentTransfer in="SourceAlpha" result="a">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feFlood floodColor="#fff" />
          <feComposite in2="a" operator="in" />
        </filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <g filter={`url(#${id}w)`}>{ship}</g>
        </mask>
        <linearGradient
          id={`${id}sh`}
          x1="0"
          y1={y - 140 * s}
          x2="0"
          y2={y + 140 * s}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={look.lit} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={look.lit} stopOpacity={0} />
          <stop offset="0.55" stopColor={look.shade} stopOpacity={0} />
          <stop offset="1" stopColor={look.shade} stopOpacity={0.75} />
        </linearGradient>
        <filter id={`${id}soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={0.8} />
        </filter>
      </defs>
      {/* the mist swirling in its wake */}
      <CoverSoft amount={26}>
        {Array.from({ length: 6 }, (_, i) => {
          const u = (i + ((t * 1.6) % 1)) / 6;
          const d = 120 + u * 620 * speed;
          const swirl = Math.sin(t * 3 + i * 1.7) * 60 * u;
          return (
            <ellipse
              key={i}
              cx={tail[0] + back[0] * d * s - back[1] * swirl}
              cy={tail[1] + back[1] * d * s + back[0] * swirl}
              rx={(60 + 120 * u) * s}
              ry={(40 + 70 * u) * s}
              fill={look.lit}
              opacity={0.35 * (1 - u)}
            />
          );
        })}
      </CoverSoft>
      {trails && (
        <CoverSoft amount={1.5}>
          {trail([-190, -128], 0)}
          {trail([-190, 128], 2)}
        </CoverSoft>
      )}
      <g filter={`url(#${id}soft)`}>
        <LitShip
          x={x}
          y={y}
          s={s}
          rot={rot}
          air={look.air}
          tint={0.4}
          key={mix(look.rim, RZ.guardLight, flash)}
          to={[0, -1]}
        />
        {/* lit from above by the sky, shadowed under */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}sh)`} mask={`url(#${id}m)`} />
        {/* hazed by the air it is in */}
        <rect
          x={0}
          y={0}
          width={W}
          height={H}
          fill={look.haze}
          opacity={0.18}
          mask={`url(#${id}m)`}
        />
        {flash > 0 && (
          <rect
            x={0}
            y={0}
            width={W}
            height={H}
            fill={RZ.guardLight}
            opacity={0.5 * flash}
            mask={`url(#${id}m)`}
          />
        )}
      </g>
    </g>
  );
}

/** Droplets of cloud streaking past: you are falling fast. */
export function Streaks({ t, dir, o }: { t: number; dir: Pt; o: number }) {
  return (
    <g opacity={o}>
      {Array.from({ length: 50 }, (_, i) => {
        const u = (rnd(i, 9301) + t * 1.4 * (0.6 + 0.8 * rnd(i, 9302))) % 1;
        const x0 = rnd(i, 9303) * (W + 600) - 300;
        const y0 = rnd(i, 9304) * (H + 600) - 300;
        const x = x0 - dir[0] * u * 1400;
        const y = y0 - dir[1] * u * 1400;
        const len = 50 + 90 * rnd(i, 9305);
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + dir[0] * len}
            y2={y + dir[1] * len}
            stroke={RZ.guardLight}
            strokeWidth={2}
            opacity={0.45 * Math.sin(Math.PI * u)}
          />
        );
      })}
    </g>
  );
}

/** The whole outside shot: the clouds rushing up, the camera chasing the rocket, the rocket in the
 * air. `deck` 0 pale, 1 brown, 2 storm. */
export function RocketShot({ t, deck, flash = 0 }: { t: number; deck: Deck; flash?: number }) {
  const look = { ...(DECKS[deck] as DeckLook), mist: 2 };
  // the camera chasing: the rocket wanders in the frame, shudders in the air
  const x = 900 + 80 * Math.sin(t * 0.55) + 6 * Math.sin(t * 9.1);
  const y = 500 + 45 * Math.sin(t * 0.8 + 1) + 5 * Math.sin(t * 11.7);
  const rot = 26 + 3 * Math.sin(t * 1.3) + 1.5 * Math.sin(t * 7.3);
  const dir: Pt = [Math.cos(rad(rot)), Math.sin(rad(rot))];
  const shake: Pt = [3 * Math.sin(t * 13), 3 * Math.cos(t * 15)];
  return (
    <g transform={`translate(${shake[0]} ${shake[1]})`}>
      {/* the clouds, rushing up faster than they drift */}
      <CloudScene style={1} deck={deck} t={2.2 * t} inside mist={2} flashAt={flash} />
      <Streaks t={t} dir={dir} o={0.8} />
      <CineShip x={x} y={y} s={0.8} rot={rot} t={t} look={look} speed={1.2} flash={flash} />
      {/* wisps crossing in front of it */}
      <Wisps t={t * 1.8} look={look} o={0.7} up={1.4} />
    </g>
  );
}

// ---- the sheet: now and new, pale and storm, three seconds each ---------------------------------

export function RocketShotSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = Math.min(3, Math.floor(frame / (3 * fps)));
  const deck: Deck = k < 2 ? 0 : 2;
  const isNew = k % 2 === 1;
  const t = 2 + (frame % (3 * fps)) / fps;
  const flash = deck === 2 ? clamp(1 - Math.abs(((t * 0.55) % 1) - 0.05) / 0.2) : 0;
  return (
    <g>
      {isNew ? (
        <RocketShot t={t} deck={deck} flash={flash} />
      ) : (
        <CloudScene
          style={1}
          deck={deck}
          t={t}
          mist={2}
          shipAt={{ x: 930, y: 540, s: 0.8, rot: 14 }}
          flashAt={flash}
        />
      )}
      <rect x={24} y={24} width={420} height={56} rx={28} fill={RZ.label} opacity={0.8} />
      <text x={48} y={62} fontFamily={font} fontWeight={800} fontSize={28} fill={RZ.labelText}>
        {`${isNew ? 'New' : 'Now'}: ${deck === 0 ? 'pale sky' : 'storm'}`}
      </text>
    </g>
  );
}
