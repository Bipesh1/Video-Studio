import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useId } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { Newborn } from './EmotionDemo';
import { DeathHand, House, blinkAt } from './PlagueWorld';
import { RZ, RZMotes, RZ_WRAP } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';
import type { Look, Pose, Tones3 } from './RZPerson';

/**
 * Key frames for the one-thread plague Short (treatment-one-thread.md, 2026-11-26), shown to Biku
 * before anything is built: one second each.
 *
 * 0. Line 5: the far end of the line, a town in 1348 at night, the smoke rising behind its roofs.
 * 1. Line 7: one woman in the dark street, still lit, holding her child; she looks up as it passes.
 * 2. Line 12: dawn over the town; the light goes from her into her child and runs forward along
 *    the line, hand to hand.
 * 3. Line 18: from high above, your line is one of thousands, every light on.
 */
const W = 1080;
const H = 1920;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const L = (swing: number, spread: number, bend: number, across = 0) => ({
  swing,
  spread,
  bend,
  across,
});

// ---- the 1300s: undyed linen, brown wool, madder red, woad blue, from the palette ----------------
const tone = (fill: string, shade: string, light: string): Tones3 => ({ fill, shade, light });
export const LINEN = tone(
  mix(RZ.guardShade, RZ.stranger, 0.45),
  mix(RZ.strangerShade, RZ.guardCore, 0.35),
  mix(RZ.guard, RZ.guardShade, 0.45),
);
export const BROWN = tone(
  mix(RZ.herCore, RZ.stranger, 0.35),
  mix(RZ.herCore, RZ.deep, 0.35),
  mix(RZ.herShade, RZ.stranger, 0.5),
);
export const MADDER = tone(
  mix(RZ.herShade, RZ.herCore, 0.3),
  mix(RZ.herCore, RZ.deep, 0.15),
  mix(RZ.her, RZ.herShade, 0.45),
);
export const WOAD = tone(mix(RZ.himCore, RZ.far, 0.45), RZ.himCore, mix(RZ.himShade, RZ.far, 0.45));
export const MOSS = tone(
  mix(RZ.greenCore, RZ.stranger, 0.3),
  mix(RZ.greenCore, RZ.deep, 0.35),
  mix(RZ.greenShade, RZ.stranger, 0.45),
);

export const old = (base: Look, cloth: Tones3, hood: Tones3 | undefined, dress: boolean): Look => ({
  ...base,
  top: 'coat',
  topTone: cloth,
  bottom: dress ? 'skirt' : 'trousers',
  bottomTone: dress ? cloth : BROWN,
  long: dress,
  hood,
  under: undefined,
  earrings: false,
  glasses: false,
  shoes: mix(RZ.ink, RZ.herCore, 0.4),
});
/** The woman of 1348 who lived. */
export const SURVIVOR = old(PEOPLE.mother, MADDER, LINEN, true);
export const TOWN: Look[] = [
  old(PEOPLE.man, BROWN, undefined, false),
  old(PEOPLE.woman, WOAD, LINEN, true),
  old(PEOPLE.grandmother, MOSS, BROWN, true),
  old(PEOPLE.son, WOAD, BROWN, false),
  old(PEOPLE.mother, BROWN, MOSS, true),
  old(PEOPLE.man, MOSS, undefined, false),
  old(PEOPLE.woman, LINEN, MADDER, true),
];
export const WRAP_1348 = LINEN;
/** Along the line toward today: a hooded man of the 1400s, a woman of the 1700s in a long dress,
 * a man of the 1900s in a coat. */
export const ERA_1400 = old(PEOPLE.man, BROWN, undefined, false);
export const ERA_1700: Look = {
  ...PEOPLE.mother,
  top: 'coat',
  topTone: BROWN,
  hood: LINEN,
  earrings: false,
  bottom: 'skirt',
  long: true,
  bottomTone: WOAD,
};
export const ERA_1900: Look = { ...PEOPLE.man, topTone: WOAD };

export const reach: Pose = { ...POSES.stand, armNear: L(62, 14, 12), handNear: 'open' };
export const lookUp: Pose = { ...POSES.stand, nod: -18 };

function Sky({ stops }: { stops: [number, string][] }) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          {stops.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
    </g>
  );
}

/** A row of rooftops on the horizon: house fronts, a church tower with its spire. */
export function Roofline({
  y,
  seed,
  fog,
  lamp,
  dim,
  tower = 760,
}: {
  y: number;
  seed: number;
  fog: number;
  lamp: number;
  dim: number;
  tower?: number;
}) {
  const dark = mix(RZ.ink, RZ.far, 0.15 + 0.2 * fog);
  return (
    <g>
      <path
        d={`M ${tower - 55} ${y} L ${tower - 55} ${y - 330} L ${tower} ${y - 520} L ${tower + 55} ${y - 330} L ${tower + 55} ${y} Z`}
        fill={dark}
      />
      {Array.from({ length: 12 }, (_, i) => {
        const w = 95 + 50 * rnd(i, seed);
        const x = -60 + i * 100 + 20 * rnd(i, seed + 1);
        const h = 170 + 120 * rnd(i, seed + 2);
        return (
          <House
            key={i}
            x={x}
            y={y}
            w={w}
            h={h}
            fog={fog}
            dim={dim}
            lamp={i % 3 === 1 ? 0 : lamp * (0.4 + 0.6 * rnd(i, seed + 3))}
          />
        );
      })}
    </g>
  );
}

/** A small gold light in someone's chest, the light every one of them carries. */
export function Carried({ x, y, r, on }: { x: number; y: number; r: number; on: number }) {
  if (on <= 0) return null;
  return (
    <g>
      <CoverLight cx={x} cy={y} r={r * 9} colour={RZ.light} strength={0.85 * on} />
      <circle cx={x} cy={y} r={r} fill={RZ.lightSoft} opacity={on} />
    </g>
  );
}

// ---- 0. 1348: the town at night, the smoke rising behind its roofs ---------------------------
function Town({ t }: { t: number }) {
  const sides = [
    { sc: 0.4, y: 920 },
    { sc: 0.6, y: 1010 },
    { sc: 0.9, y: 1170 },
    { sc: 1.5, y: 1500 },
  ];
  const crowd = [
    { x: 470, y: 1000, s: 0.22, yaw: 20 },
    { x: 620, y: 995, s: 0.21, yaw: -15 },
    { x: 395, y: 1060, s: 0.28, yaw: 35 },
    { x: 700, y: 1075, s: 0.29, yaw: -30 },
    { x: 545, y: 1110, s: 0.32, yaw: 10 },
    { x: 300, y: 1190, s: 0.38, yaw: 40 },
    { x: 790, y: 1215, s: 0.4, yaw: -40 },
    { x: 450, y: 1300, s: 0.47, yaw: 22 },
    { x: 660, y: 1340, s: 0.5, yaw: -22 },
    { x: 220, y: 1480, s: 0.6, yaw: 35 },
    { x: 870, y: 1520, s: 0.62, yaw: -35 },
    { x: 540, y: 1580, s: 0.66, yaw: 8 },
  ];
  const rise = 0.5 + 0.5 * Math.sin(t * 0.8);
  return (
    <g>
      <Sky
        stops={[
          [0, RZ.deep],
          [0.3, mix(RZ.bgLow, RZ.deep, 0.3)],
          [0.47, mix(RZ.bgLow, RZ.far, 0.4)],
          [0.49, mix(RZ.floor, RZ.deep, 0.2)],
          [1, mix(RZ.floor, RZ.deep, 0.5)],
        ]}
      />
      {/* the smoke over the town: its red light on the sky, its eyes open */}
      <CoverLight cx={560} cy={460} r={900} colour={RZ.her} strength={0.2} />
      <CoverSoft amount={2}>
        <DeathHand x={560} y={470 - 16 * rise} s={1.45} t={t} open={1} />
      </CoverSoft>
      {/* the far rooftops (soft) */}
      <CoverSoft amount={3}>
        <Roofline y={920} seed={8101} fog={0.35} lamp={0.7} dim={0.55} />
      </CoverSoft>
      <CoverLight cx={540} cy={930} r={700} colour={RZ.light} strength={0.12} />
      {/* the street running toward us, its houses on both sides */}
      {sides.map((r, i) => {
        const w = 300 * r.sc;
        const h = 560 * r.sc;
        const hw = 250 * r.sc;
        const near = i === sides.length - 1;
        const row = (
          <g key={i}>
            <House x={540 - hw - w} y={r.y} w={w} h={h} dim={0.55} lamp={near ? 0.5 : 0.85} />
            <House
              x={540 + hw}
              y={r.y}
              w={w}
              h={h}
              dim={0.55}
              lamp={near ? 0.5 : i % 2 ? 0.7 : 0.9}
              door={i === 1 ? 0.8 : 0}
            />
          </g>
        );
        return near ? (
          <CoverSoft key={i} amount={7}>
            {row}
          </CoverSoft>
        ) : (
          row
        );
      })}
      {/* the crowd in the street, looking up at it, each carrying a small light */}
      {crowd.map((c, i) => (
        <g key={i}>
          <RZPerson
            look={TOWN[i % TOWN.length] as Look}
            pose={i % 4 === 1 ? POSES.afraid : lookUp}
            yaw={c.yaw}
            mood={i % 2 ? 'fear' : 'worry'}
            gaze={[c.x < 540 ? 0.6 : -0.6, -1.6]}
            blink={blinkAt(t, i * 0.17)}
            t={t + i}
            x={c.x}
            ground={c.y}
            s={c.s}
          />
          <Carried x={c.x} y={c.y - 600 * c.s} r={16 * c.s} on={0.85} />
        </g>
      ))}
      {/* the near plane: the nearest of the crowd, out of focus, cut by the frame's edge */}
      <CoverSoft amount={9}>
        {[
          { x: 120, y: 2350, s: 1.05, yaw: 30, k: 2 },
          { x: 990, y: 2420, s: 1.15, yaw: -30, k: 6 },
        ].map((c, i) => (
          <g key={i}>
            <RZPerson
              look={TOWN[c.k] as Look}
              pose={lookUp}
              yaw={c.yaw}
              mood="fear"
              gaze={[c.x < 540 ? 0.6 : -0.6, -1.6]}
              blink={0}
              t={t + 3 * i}
              x={c.x}
              ground={c.y}
              s={c.s}
            />
            <Carried x={c.x} y={c.y - 600 * c.s} r={16 * c.s} on={0.6} />
          </g>
        ))}
      </CoverSoft>
      <RZMotes t={t} n={14} seed={811} colour={RZ.lightSoft} />
    </g>
  );
}

/** A newborn in her arms, as in her room (PNest). */
export const inArms =
  (t: number, glow: number, wrap: Tones3 = RZ_WRAP) =>
  (h: { near: [number, number]; far: [number, number] }) => {
    const bx = (h.near[0] + h.far[0]) / 2 - 20;
    const by = (h.near[1] + h.far[1]) / 2 - 70;
    return (
      <g>
        {glow > 0 && <CoverLight cx={bx} cy={by} r={220} colour={RZ.light} strength={glow} />}
        <g transform={`translate(${bx} ${by}) rotate(-28)`}>
          <Newborn t={t} gaze={[1, -2]} blink={blinkAt(t, 0.5)} wrap={wrap} />
        </g>
      </g>
    );
  };

// ---- 1. one woman still lit, holding her child, as it passes over ------------------------------
function Her({ t }: { t: number }) {
  const ground = 2650;
  const s = 2.45;
  const mx = 470;
  const drift = 30 * t;
  return (
    <g>
      <Sky
        stops={[
          [0, RZ.deep],
          [0.5, mix(RZ.bgLow, RZ.deep, 0.4)],
          [1, mix(RZ.floor, RZ.deep, 0.55)],
        ]}
      />
      {/* the dark street behind her, every window out (soft) */}
      <CoverSoft amount={9}>
        <House x={-120} y={1500} w={420} h={900} lamp={0} dim={0.7} />
        <House x={720} y={1460} w={460} h={960} lamp={0} dim={0.7} />
        <House x={330} y={1250} w={300} h={560} lamp={0} fog={0.3} dim={0.6} />
        <ellipse cx={180} cy={1430} rx={90} ry={40} fill={RZ.ink} opacity={0.7} />
        <ellipse cx={880} cy={1400} rx={110} ry={44} fill={RZ.ink} opacity={0.7} />
      </CoverSoft>
      {/* the smoke passing over, its red light on her hood */}
      <CoverLight cx={820} cy={240} r={800} colour={RZ.her} strength={0.35} />
      <CoverSoft amount={20}>
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse
            key={i}
            cx={980 - i * 150 - drift}
            cy={140 + 40 * Math.sin(i * 1.7)}
            rx={260 - 18 * i}
            ry={150 - 10 * i}
            fill={RZ.ink}
            opacity={0.8 - 0.09 * i}
          />
        ))}
      </CoverSoft>
      <DeathHand x={800 - drift} y={230} s={1.15} t={t} open={1} />
      {/* her own light, warm on her face from her chest */}
      <CoverLight cx={mx + 40} cy={ground - 640 * s} r={620} colour={RZ.light} strength={0.55} />
      <RZPerson
        look={SURVIVOR}
        pose={{ ...POSES.hold, nod: -14, headTurn: 16 }}
        yaw={18}
        mood="fear"
        gaze={[1.0, -1.7]}
        blink={0}
        t={t}
        x={mx}
        ground={ground}
        s={s}
        held={inArms(t, 0.25, WRAP_1348)}
      />
      <Carried x={mx - 30} y={ground - 600 * s} r={18} on={1} />
      <RZMotes t={t} n={12} seed={821} colour={RZ.lightSoft} />
    </g>
  );
}

// ---- 2. dawn: the light from her into her child, and on along the line -------------------------
function Dawn({ t }: { t: number }) {
  const id = uid();
  const her = { x: 560, y: 1130, s: 0.62 };
  const line = [
    { look: ERA_1400, x: 330, y: 1250, s: 0.66, yaw: 20 },
    { look: ERA_1700, x: 790, y: 1400, s: 0.85, yaw: -20 },
    { look: ERA_1900, x: 190, y: 1640, s: 1.05, yaw: 18 },
    { look: PEOPLE.son, x: 1010, y: 2300, s: 1.7, yaw: -15 },
  ];
  const chestOf = (p: { x: number; y: number; s: number }) => [p.x, p.y - 600 * p.s] as const;
  const kid = [her.x + 10, her.y - 560 * her.s] as const;
  const pts = [kid, ...line.slice(0, 3).map(chestOf)];
  // the light has reached the second one along and is on its way to the third
  const u = 0.55 + 0.15 * Math.sin(t * 2);
  const a = pts[2]!;
  const b = pts[3]!;
  const orb = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 120 * Math.sin(Math.PI * u)];
  const trail = `M ${pts[0]![0]} ${pts[0]![1]} Q ${(pts[0]![0] + pts[1]![0]) / 2} ${Math.min(pts[0]![1], pts[1]![1]) - 110} ${pts[1]![0]} ${pts[1]![1]} Q ${(pts[1]![0] + pts[2]![0]) / 2} ${Math.min(pts[1]![1], pts[2]![1]) - 130} ${pts[2]![0]} ${pts[2]![1]} Q ${(a[0] + orb[0]!) / 2} ${Math.min(a[1], orb[1]!) - 80} ${orb[0]} ${orb[1]}`;
  return (
    <g>
      <Sky
        stops={[
          [0, mix(RZ.bgTop, RZ.deep, 0.3)],
          [0.14, RZ.far],
          [0.24, mix(RZ.herLight, RZ.far, 0.45)],
          [0.32, mix(RZ.lightSoft, RZ.herLight, 0.35)],
          [0.47, mix(RZ.lightSoft, RZ.light, 0.3)],
          [0.5, mix(RZ.floor, RZ.far, 0.45)],
          [1, mix(RZ.floor, RZ.deep, 0.35)],
        ]}
      />
      {/* the sun coming up behind the town */}
      <CoverLight cx={720} cy={560} r={1300} colour={RZ.light} strength={0.75} />
      <circle cx={720} cy={570} r={58} fill={RZ.guardLight} />
      <CoverSoft amount={2}>
        <Roofline y={965} seed={8201} fog={0.1} lamp={0} dim={0.8} tower={300} />
      </CoverSoft>
      {/* its long light along the ground */}
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.lightSoft} stopOpacity={0.35} />
          <stop offset="0.4" stopColor={RZ.light} stopOpacity={0.08} />
          <stop offset="1" stopColor={RZ.light} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d="M 600 965 L 720 965 L 1080 1920 L 160 1920 Z" fill={`url(#${id}g)`} />
      {/* her, the child in her arms taking her light */}
      <CoverLight
        cx={her.x}
        cy={her.y - 420 * her.s}
        r={360}
        colour={RZ.lightSoft}
        strength={0.45}
      />
      <RZPerson
        look={SURVIVOR}
        pose={{ ...POSES.hold, nod: 14 }}
        yaw={-12}
        mood="smile"
        gaze={[0.4, 1.2]}
        blink={0}
        t={t}
        x={her.x}
        ground={her.y}
        s={her.s}
        held={inArms(t, 0.9, WRAP_1348)}
      />
      {/* the light's path so far, hand to hand toward us */}
      <CoverSoft amount={10}>
        <path
          d={trail}
          stroke={RZ.light}
          strokeWidth={26}
          fill="none"
          opacity={0.5}
          strokeLinecap="round"
        />
      </CoverSoft>
      <path
        d={trail}
        stroke={RZ.lightSoft}
        strokeWidth={5}
        fill="none"
        opacity={0.8}
        strokeLinecap="round"
      />
      {line.map((p, i) => {
        const c = chestOf(p);
        const lit = i < 2 ? 1 : 0.2;
        const body = (
          <g key={i}>
            <RZPerson
              look={p.look}
              pose={i < 2 ? reach : POSES.stand}
              yaw={p.yaw}
              mood={i < 2 ? 'smile' : 'calm'}
              gaze={[p.x < 540 ? 0.5 : -0.5, 0.3]}
              blink={blinkAt(t, i * 0.23)}
              t={t + i}
              x={p.x}
              ground={p.y}
              s={p.s}
            />
            <Carried x={c[0]} y={c[1]} r={7 * p.s * 2} on={lit} />
          </g>
        );
        return i === 3 ? (
          <CoverSoft key={i} amount={12}>
            <g opacity={0.9}>{body}</g>
          </CoverSoft>
        ) : (
          body
        );
      })}
      <CoverLight cx={orb[0]!} cy={orb[1]!} r={220} colour={RZ.light} strength={1} />
      <circle cx={orb[0]} cy={orb[1]} r={16} fill={RZ.guardLight} />
      <RZMotes t={t} n={16} seed={831} colour={RZ.lightSoft} />
    </g>
  );
}

// ---- 3. from high above: thousands of lines, every light on ----------------------------------
export function Lines({ t }: { t: number }) {
  const VX = 540;
  const VY = 470;
  const F = 1450;
  const SP = 190;
  const lanes = Array.from({ length: 61 }, (_, i) => i - 30);
  const zs = Array.from({ length: 92 }, (_, k) => 1.08 * 1.05 ** k);
  const P = (j: number, z: number) =>
    [VX + (j * SP + (j === 0 ? 0 : 18 * Math.sin(j * 3.1 + z * 0.4))) / z, VY + F / z] as const;
  const dots = lanes
    .flatMap((j) =>
      zs.map((z, k) => {
        const [x, y] = P(j, z);
        return { j, z, k, x, y };
      }),
    )
    .filter((d) => d.x > -40 && d.x < W + 40 && d.y < H + 60)
    .sort((p, q) => q.z - p.z);
  const tw = (d: { j: number; k: number }) => 0.75 + 0.25 * Math.sin(t * 2 + d.j * 1.3 + d.k * 0.7);
  return (
    <g>
      <Sky
        stops={[
          [0, RZ.deep],
          [0.2, mix(RZ.bgLow, RZ.far, 0.35)],
          [0.245, mix(RZ.haze, RZ.far, 0.78)],
          [0.27, mix(RZ.floor, RZ.far, 0.35)],
          [1, mix(RZ.floor, RZ.deep, 0.55)],
        ]}
      />
      <CoverLight cx={VX} cy={VY} r={900} colour={RZ.light} strength={0.3} />
      {/* each line, a thread of light from the front back into the dark */}
      {lanes.map((j) => {
        const a = P(j, zs[0]!);
        return (
          <line
            key={j}
            x1={a[0]}
            y1={a[1]}
            x2={VX}
            y2={VY}
            stroke={j === 0 ? RZ.lightSoft : RZ.light}
            strokeWidth={j === 0 ? 3 : 1.4}
            opacity={j === 0 ? 0.6 : 0.22}
          />
        );
      })}
      {/* their glow, soft */}
      <CoverSoft amount={7}>
        {dots
          .filter((d) => d.z < 14)
          .map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r={44 / d.z} fill={RZ.light} opacity={0.35 * tw(d)} />
          ))}
      </CoverSoft>
      {/* every one of them: a person far away, a light near */}
      {dots.map((d, i) => {
        const r = Math.max(0.9, 11 / d.z);
        const fig = d.z < 2.2;
        const h = 150 / d.z;
        const ink = mix(RZ.ink, RZ.far, 0.2);
        const you = d.j === 0 && d.k === 0;
        return fig ? (
          <g key={i}>
            <path
              d={`M ${d.x - h * 0.17} ${d.y} L ${d.x - h * 0.19} ${d.y - h * 0.5} Q ${d.x - h * 0.18} ${d.y - h * 0.68} ${d.x} ${d.y - h * 0.7} Q ${d.x + h * 0.18} ${d.y - h * 0.68} ${d.x + h * 0.19} ${d.y - h * 0.5} L ${d.x + h * 0.17} ${d.y} Z`}
              fill={you ? RZ.himShade : ink}
            />
            <circle cx={d.x} cy={d.y - h * 0.82} r={h * 0.11} fill={you ? RZ.himCore : ink} />
            {you && (
              <CoverLight
                cx={d.x}
                cy={d.y - h * 0.5}
                r={h * 1.1}
                colour={RZ.light}
                strength={0.6}
              />
            )}
            <circle cx={d.x} cy={d.y - h * 0.52} r={r * 1.2} fill={RZ.lightSoft} opacity={tw(d)} />
          </g>
        ) : (
          <circle
            key={i}
            cx={d.x}
            cy={d.y}
            r={r}
            fill={d.j === 0 ? RZ.lightSoft : RZ.light}
            opacity={0.9 * tw(d)}
          />
        );
      })}
      {/* mist drifting across, far soft */}
      <CoverSoft amount={30}>
        {[640, 820, 1080].map((y, i) => (
          <ellipse
            key={y}
            cx={540 + 120 * Math.sin(t * 0.3 + i)}
            cy={y}
            rx={900}
            ry={36 + 18 * i}
            fill={RZ.haze}
            opacity={0.07}
          />
        ))}
      </CoverSoft>
      {/* the near plane: the front of the lines, out of focus */}
      <CoverSoft amount={16}>
        <rect x={-100} y={1880} width={W + 200} height={200} fill={RZ.deep} opacity={0.6} />
      </CoverSoft>
      <RZMotes t={t} n={10} seed={841} colour={RZ.lightSoft} />
    </g>
  );
}

export function PlagueKeyFrames() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const which = Math.floor(frame / fps);
  const t = frame / fps - which + 1;
  return (
    <TonedContext.Provider value>
      <g>
        {which === 0 && <Town t={t} />}
        {which === 1 && <Her t={t} />}
        {which === 2 && <Dawn t={t} />}
        {which >= 3 && <Lines t={t} />}
      </g>
    </TonedContext.Provider>
  );
}
