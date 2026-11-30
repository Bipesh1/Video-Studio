import { useId } from 'react';
import { mix } from '../tokens';
import { CoverLight } from './BiteCover';
import { RZ } from './RuleZeroKit';

/**
 * Your ship seen from outside, redrawn (2026-11-28, Biku: "can you improve the drawing of the
 * rocket, like when it's seen from outside"). Three designs to choose from by eye, drawn in the
 * ship's own units with the nose to the right and the engine's mouth at x = -196 (where the flame
 * starts):
 *
 * 1. Classic rocket: a round hull with a sky-blue nose cone, the three-pane cockpit window the
 *    viewer sits behind, portholes, a hatch, panel seams and rivets, swept fins, an engine bell.
 * 2. Spacecraft: a capsule up front on a long service module, solar wings, a dish antenna, a big
 *    engine bell; the look of a real crewed craft.
 * 3. Explorer: a long sharp ship with swept wings, a glass canopy on top, a glowing strip down its
 *    side and an engine bell between two small pods.
 *
 * The Sun lights it from the upper left of the screen whatever way it points: `rot` turns the
 * light into the ship's own frame, so the lit side is always the side facing the light.
 */
export type ShipLook = 1 | 2 | 3;

const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const METAL = mix(RZ.ink, RZ.far, 0.5);
const METAL_LIGHT = mix(RZ.far, RZ.guardShade, 0.45);
const GLASS = mix(RZ.deep, RZ.him, 0.35);

/** Which way the light falls across the hull, in the ship's frame: -1 lit on top, 1 lit below. */
function lightSide(rot: number) {
  const a = (rot * Math.PI) / 180;
  const [lx, ly] = [-0.45, -0.9];
  // the light's direction turned into the ship's own frame
  const y = -lx * Math.sin(a) + ly * Math.cos(a);
  return clamp(y * 1.6, -1, 1);
}

function Defs({ id, side }: { id: string; side: number }) {
  const top = side <= 0;
  const y1 = top ? 0 : 1;
  return (
    <defs>
      <linearGradient id={`${id}hull`} x1="0" y1={y1} x2="0" y2={1 - y1}>
        <stop offset="0" stopColor={RZ.guardLight} />
        <stop offset="0.35" stopColor={RZ.guard} />
        <stop offset="0.8" stopColor={RZ.guardShade} />
        <stop offset="1" stopColor={mix(RZ.guardShade, RZ.deep, 0.35)} />
      </linearGradient>
      <linearGradient id={`${id}blue`} x1="0" y1={y1} x2="0" y2={1 - y1}>
        <stop offset="0" stopColor={RZ.himLight} />
        <stop offset="0.45" stopColor={RZ.him} />
        <stop offset="1" stopColor={RZ.himCore} />
      </linearGradient>
      <linearGradient id={`${id}metal`} x1="0" y1={y1} x2="0" y2={1 - y1}>
        <stop offset="0" stopColor={METAL_LIGHT} />
        <stop offset="0.5" stopColor={METAL} />
        <stop offset="1" stopColor={mix(METAL, RZ.deep, 0.5)} />
      </linearGradient>
      <linearGradient id={`${id}glass`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={mix(GLASS, RZ.himLight, 0.35)} />
        <stop offset="0.55" stopColor={GLASS} />
        <stop offset="1" stopColor={mix(GLASS, RZ.deep, 0.5)} />
      </linearGradient>
      <linearGradient id={`${id}panel`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={mix(RZ.himCore, RZ.himLight, 0.35)} />
        <stop offset="0.5" stopColor={mix(RZ.himCore, RZ.deep, 0.3)} />
        <stop offset="1" stopColor={mix(RZ.himCore, RZ.him, 0.3)} />
      </linearGradient>
    </defs>
  );
}

/** A seam round the hull: a slight curve, as a ring on a cylinder looks from the side. */
const ring = (x: number, h: number) => `M ${x} ${-h} Q ${x + 7} 0 ${x} ${h}`;

/** The engine's bell: dark metal flaring out to the mouth at x = -196, glowing inside when on. */
function Bell({ id, from, half, mouth, engine }: { id: string; from: number; half: number; mouth: number; engine: number }) {
  return (
    <g>
      <path d={`M ${from} ${-half} L -196 ${-mouth} L -196 ${mouth} L ${from} ${half} Z`} fill={`url(#${id}metal)`} />
      {[0.33, 0.66].map((u) => {
        const x = from + (-196 - from) * u;
        const h = half + (mouth - half) * u;
        return <path key={u} d={ring(x, h)} stroke={mix(METAL, RZ.deep, 0.5)} strokeWidth={2} fill="none" opacity={0.7} />;
      })}
      <ellipse cx={-196} cy={0} rx={7} ry={mouth} fill={mix(RZ.deep, RZ.ink, 0.4)} />
      {engine > 0 && <ellipse cx={-196} cy={0} rx={5} ry={mouth * 0.8} fill={RZ.light} opacity={0.85 * engine} />}
    </g>
  );
}

/** The cockpit glass seen from outside: three panes between struts, a glint, a warm cabin glow. */
function Canopy({ id, d, struts }: { id: string; d: string; struts: [number, number, number, number][] }) {
  return (
    <g>
      <path d={d} fill={`url(#${id}glass)`} />
      <path d={d} fill={RZ.light} opacity={0.12} />
      {struts.map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={mix(RZ.guardShade, RZ.deep, 0.3)} strokeWidth={5} />
      ))}
      <path d={d} fill="none" stroke={mix(RZ.guardShade, RZ.deep, 0.25)} strokeWidth={4} />
    </g>
  );
}

function Rivets({ x, h, n = 5 }: { x: number; h: number; n?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const y = -h + ((i + 0.5) / n) * 2 * h;
        return <circle key={i} cx={x + 7 * (1 - (y / h) ** 2) + 5} cy={y} r={1.8} fill={RZ.guardShade} opacity={0.8} />;
      })}
    </g>
  );
}

/** The light along the hull's lit edge and the warm glow of Jupiter on its shaded edge. */
function EdgeLight({ id, side, half, from, to }: { id: string; side: number; half: number; from: number; to: number }) {
  const lit = side <= 0 ? -1 : 1;
  return (
    <g clipPath={`url(#${id}clip)`}>
      <rect x={from} y={lit < 0 ? -half : half - 12} width={to - from} height={12} fill={RZ.lightSoft} opacity={0.45} />
      <rect x={from} y={lit < 0 ? half - 8 : -half} width={to - from} height={8} fill={mix(RZ.her, RZ.light, 0.5)} opacity={0.3} />
    </g>
  );
}

function Shine({ shine }: { shine: number }) {
  if (shine <= 0) return null;
  return (
    <rect
      x={-280 + 560 * shine}
      y={-90}
      width={50}
      height={180}
      fill={RZ.guardLight}
      opacity={0.8 * Math.sin(Math.PI * shine)}
      transform="skewX(-20)"
    />
  );
}

// ---- 1. Classic rocket ------------------------------------------------------------------------
function Classic({ id, side, engine, shine }: Parts) {
  const H = 54;
  const hull = `M -150 ${-H} L 60 ${-H} L 60 ${H} L -150 ${H} L -166 ${H - 10} L -166 ${-H + 10} Z`;
  const nose = `M 58 ${-H} C 120 ${-H} 168 -30 192 0 C 168 30 120 ${H} 58 ${H} Z`;
  const whole = `M -166 ${-H + 10} L -150 ${-H} L 60 ${-H} C 120 ${-H} 168 -30 192 0 C 168 30 120 ${H} 60 ${H} L -150 ${H} L -166 ${H - 10} Z`;
  const farFin = side <= 0 ? RZ.himCore : RZ.himShade;
  const nearFin = side <= 0 ? RZ.him : RZ.himLight;
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <path d={whole} />
        </clipPath>
      </defs>
      {/* the fins: top and bottom swept back, the third seen edge-on */}
      <path d={`M -40 ${-H + 2} L -150 ${-H + 2} L -190 -128 L -150 -128 Z`} fill={side <= 0 ? nearFin : farFin} />
      <path d={`M -150 -128 L -190 -128 L -186 -120 L -152 -120 Z`} fill={RZ.himCore} opacity={0.5} />
      <path d={`M -40 ${H - 2} L -150 ${H - 2} L -190 128 L -150 128 Z`} fill={side <= 0 ? farFin : nearFin} />
      <Bell id={id} from={-160} half={28} mouth={42} engine={engine} />
      <path d={hull} fill={`url(#${id}hull)`} />
      <path d={nose} fill={`url(#${id}blue)`} />
      <g clipPath={`url(#${id}clip)`}>
        {/* bands, seams and rivets */}
        <rect x={-24} y={-70} width={18} height={140} fill={`url(#${id}blue)`} />
        <rect x={-150} y={-70} width={10} height={140} fill={`url(#${id}blue)`} opacity={0.9} />
        {[-110, -64, 22].map((x) => (
          <path key={x} d={ring(x, H)} stroke={RZ.guardShade} strokeWidth={2} fill="none" opacity={0.7} />
        ))}
        <Rivets x={-110} h={H} />
        <Rivets x={22} h={H} />
        <path d={`M -150 6 L 60 6`} stroke={RZ.guardShade} strokeWidth={1.5} opacity={0.4} />
        {/* the hatch */}
        <path d="M -2 -34 L 16 -34 Q 20 -34 20 -30 L 20 26 Q 20 30 16 30 L -2 30 Q -6 30 -6 26 L -6 -30 Q -6 -34 -2 -34 Z" fill="none" stroke={RZ.guardShade} strokeWidth={2.5} opacity={0.8} />
        <circle cx={14} cy={-2} r={2.5} fill={RZ.guardShade} />
        <EdgeLight id={id} side={side} half={H} from={-170} to={200} />
        <Shine shine={shine} />
      </g>
      {/* portholes */}
      {[-92, -42].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-18} r={11} fill={mix(RZ.guardShade, RZ.deep, 0.2)} />
          <circle cx={x} cy={-18} r={8} fill={`url(#${id}glass)`} />
          <circle cx={x} cy={-18} r={8} fill={RZ.light} opacity={0.18} />
          <circle cx={x - 3} cy={-21} r={2.5} fill={RZ.lightSoft} opacity={0.8} />
        </g>
      ))}
      {/* the cockpit window: the three panes you look out of */}
      <Canopy
        id={id}
        d={`M 66 -46 L 120 -42 Q 150 -30 162 -12 L 66 -12 Z`}
        struts={[
          [100, -44, 100, -12],
          [130, -37, 132, -12],
        ]}
      />
      <path d="M 74 -40 L 86 -40 L 78 -16 L 70 -16 Z" fill={RZ.lightSoft} opacity={0.35} />
      {/* small thrusters and an aerial */}
      <rect x={30} y={-H - 7} width={14} height={8} rx={2} fill={`url(#${id}metal)`} />
      <rect x={30} y={H - 1} width={14} height={8} rx={2} fill={`url(#${id}metal)`} />
      <line x1={-80} y1={-H} x2={-86} y2={-H - 22} stroke={METAL} strokeWidth={3} />
      <circle cx={-86} cy={-H - 23} r={3.5} fill={RZ.her} />
    </g>
  );
}

// ---- 2. Spacecraft --------------------------------------------------------------------------
function Craft({ id, side, engine, shine }: Parts) {
  const H = 50;
  const module = `M -140 ${-H} L 34 ${-H} L 34 ${H} L -140 ${H} Z`;
  const capsule = `M 34 -46 L 120 -30 Q 146 -24 148 0 Q 146 24 120 30 L 34 46 Z`;
  const whole = `M -140 ${-H} L 34 ${-H} L 34 -46 L 120 -30 Q 146 -24 148 0 Q 146 24 120 30 L 34 46 L 34 ${H} L -140 ${H} Z`;
  const wing = (dir: number) => {
    const y0 = dir * (H + 14);
    const y1 = dir * 190;
    return `M -112 ${y0} L -24 ${y0} L -36 ${y1} L -124 ${y1} Z`;
  };
  const near = side <= 0 ? -1 : 1;
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <path d={whole} />
        </clipPath>
      </defs>
      {/* the solar wings on their booms, the far one darker */}
      {[-1, 1].map((dir) => (
        <g key={dir} opacity={dir === near ? 1 : 0.85}>
          <rect x={-72} y={dir < 0 ? -H - 16 : H} width={8} height={16} fill={METAL} />
          <path d={wing(dir)} fill={`url(#${id}panel)`} />
          {[1, 2, 3].map((k) => {
            const x = -112 + 22 * k;
            return (
              <line
                key={k}
                x1={x}
                y1={dir * (H + 14)}
                x2={x - 12}
                y2={dir * 190}
                stroke={RZ.himLight}
                strokeWidth={1.5}
                opacity={0.4}
              />
            );
          })}
          {[0.33, 0.66].map((u) => {
            const y = dir * (H + 14 + (190 - H - 14) * u);
            return <line key={u} x1={-112 - 12 * u} y1={y} x2={-24 - 12 * u} y2={y} stroke={RZ.himLight} strokeWidth={1.5} opacity={0.4} />;
          })}
          <path d={wing(dir)} fill="none" stroke={METAL_LIGHT} strokeWidth={3} />
          {dir === near && <path d={`M -112 ${dir * (H + 14)} L -24 ${dir * (H + 14)} L -28 ${dir * 80} L -116 ${dir * 80} Z`} fill={RZ.lightSoft} opacity={0.15} />}
        </g>
      ))}
      <Bell id={id} from={-140} half={34} mouth={54} engine={engine} />
      <path d={module} fill={`url(#${id}hull)`} />
      <path d={capsule} fill={`url(#${id}hull)`} />
      <g clipPath={`url(#${id}clip)`}>
        {/* the service module's rings and blue panels, the capsule's heat-shield seam */}
        <rect x={-140} y={-60} width={14} height={120} fill={`url(#${id}metal)`} />
        <rect x={20} y={-60} width={14} height={120} fill={`url(#${id}metal)`} />
        <rect x={-100} y={-60} width={90} height={120} fill={`url(#${id}blue)`} opacity={0.85} />
        {[-70, -40].map((x) => (
          <path key={x} d={ring(x, H)} stroke={RZ.himCore} strokeWidth={2} fill="none" opacity={0.6} />
        ))}
        {[-112, 2].map((x) => (
          <path key={x} d={ring(x, H)} stroke={RZ.guardShade} strokeWidth={2} fill="none" opacity={0.7} />
        ))}
        <Rivets x={-112} h={H} />
        <path d={ring(40, 46)} stroke={RZ.guardShade} strokeWidth={3} fill="none" opacity={0.8} />
        <EdgeLight id={id} side={side} half={H} from={-150} to={160} />
        <Shine shine={shine} />
      </g>
      {/* the capsule's three windows */}
      <Canopy
        id={id}
        d={`M 62 -38 L 116 -27 Q 134 -22 138 -8 L 62 -8 Z`}
        struts={[
          [86, -33, 86, -8],
          [110, -28, 112, -8],
        ]}
      />
      <path d="M 68 -34 L 78 -32 L 72 -12 L 66 -12 Z" fill={RZ.lightSoft} opacity={0.35} />
      {/* the dish antenna on its mast */}
      <line x1={-20} y1={-H} x2={-28} y2={-H - 26} stroke={METAL} strokeWidth={4} />
      <ellipse cx={-30} cy={-H - 34} rx={22} ry={9} fill={METAL_LIGHT} transform={`rotate(-14 -30 ${-H - 34})`} />
      <ellipse cx={-30} cy={-H - 32} rx={17} ry={6} fill={RZ.guard} transform={`rotate(-14 -30 ${-H - 32})`} />
      <circle cx={-31} cy={-H - 38} r={3} fill={RZ.her} />
    </g>
  );
}

// ---- 3. Explorer ----------------------------------------------------------------------------
function Explorer({ id, side, engine, shine }: Parts) {
  const H = 40;
  const hull = `M -164 ${-H} L 50 ${-H} Q 150 -34 206 0 Q 150 34 50 ${H} L -164 ${H} Z`;
  const near = side <= 0 ? -1 : 1;
  const wing = (dir: number) =>
    `M 10 ${dir * (H - 4)} L -130 ${dir * (H - 4)} L -186 ${dir * 150} L -150 ${dir * 156} Z`;
  return (
    <g>
      <defs>
        <clipPath id={`${id}clip`}>
          <path d={hull} />
        </clipPath>
      </defs>
      {/* the wings: the far one darker; a blue stripe near each tip */}
      {[-1, 1].map((dir) => (
        <g key={dir}>
          <path d={wing(dir)} fill={dir === near ? `url(#${id}hull)` : mix(RZ.guardShade, RZ.deep, 0.25)} />
          <path
            d={`M -150 ${dir * 112} L -174 ${dir * 116} L -186 ${dir * 150} L -150 ${dir * 156} Z`}
            fill={dir === near ? RZ.him : RZ.himCore}
          />
          <circle cx={-168} cy={dir * 150} r={4} fill={dir < 0 ? RZ.her : RZ.green} />
        </g>
      ))}
      {/* two small engine pods beside the main bell */}
      {[-1, 1].map((dir) => (
        <g key={`p${dir}`}>
          <rect x={-180} y={dir * 46 - 12} width={96} height={24} rx={11} fill={`url(#${id}metal)`} />
          <rect x={-150} y={dir * 46 - 12} width={10} height={24} fill={RZ.him} opacity={0.8} />
          <ellipse cx={-180} cy={dir * 46} rx={4} ry={10} fill={engine > 0 ? RZ.light : RZ.deep} opacity={engine > 0 ? 0.8 * engine : 1} />
        </g>
      ))}
      <Bell id={id} from={-164} half={24} mouth={34} engine={engine} />
      <path d={hull} fill={`url(#${id}hull)`} />
      <g clipPath={`url(#${id}clip)`}>
        <path d={`M 120 -60 Q 160 0 120 60 L 230 60 L 230 -60 Z`} fill={`url(#${id}blue)`} />
        {[-120, -60, 0, 70].map((x) => (
          <path key={x} d={ring(x, H)} stroke={RZ.guardShade} strokeWidth={2} fill="none" opacity={0.6} />
        ))}
        {/* the glowing strip down the side */}
        <rect x={-150} y={8} width={250} height={5} fill={RZ.him} />
        <rect x={-150} y={5} width={250} height={11} fill={RZ.himLight} opacity={0.25} />
        <EdgeLight id={id} side={side} half={H} from={-170} to={210} />
        <Shine shine={shine} />
      </g>
      {/* the canopy over the cockpit */}
      <Canopy
        id={id}
        d={`M 36 ${-H + 2} Q 70 -86 140 -36 L 140 ${-H + 10} Q 90 ${-H + 2} 36 ${-H + 2} Z`}
        struts={[
          [70, -60, 74, -38],
          [104, -60, 106, -36],
        ]}
      />
      <path d="M 50 -48 Q 62 -64 80 -66 L 70 -50 Z" fill={RZ.lightSoft} opacity={0.4} />
    </g>
  );
}

type Parts = { id: string; side: number; engine: number; shine: number };

/** The ship's body in the chosen design (the flame is drawn behind it by the caller). */
export function ShipBody({
  look,
  rot,
  engine,
  shine,
}: {
  look: ShipLook;
  rot: number;
  engine: number;
  shine: number;
}) {
  const id = uid();
  const side = lightSide(rot);
  const parts = { id, side, engine, shine };
  return (
    <g>
      <Defs id={id} side={side} />
      {/* a soft glow of sunlight around the hull, so it reads against the dark */}
      <CoverLight cx={0} cy={0} r={260} colour={RZ.lightSoft} strength={0.12} />
      {look === 1 ? <Classic {...parts} /> : look === 2 ? <Craft {...parts} /> : <Explorer {...parts} />}
    </g>
  );
}
