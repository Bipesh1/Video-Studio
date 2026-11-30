import { useId } from 'react';
import type { ReactNode } from 'react';
import { Img, staticFile } from 'remotion';
import { TonedContext } from '../rig/tone';
import { viewOf } from './Journey';
import {
  BITE,
  BITE_TISSUE,
  BiteDevil,
  BiteDog,
  BiteFern,
  BiteGlow,
  BiteTag,
  biteGhostTones,
} from './BiteWorld';
import { Amoeba, CoverWords, LILAC, RED } from './SoilWorld';

/**
 * Immersive covers for "The Cancer That Outlived Its Dog" (Biku, 2026-11-12: the cover "should be
 * absolute immersive ... attractive and mysterious and portraying what the short is about"). Each
 * is a scene from the video's own world, lit like a film poster: a painted backdrop, one strong
 * light, the subject with a pale rim, mist, soft dark things near the camera and dark corners.
 *
 * 1. IT NEVER DIED: the first dog, long ago, huge and ghostly in the mist, its red heart still
 *    burning; a trail of red sparks runs down to a living dog lit by the same red glow.
 * 2. CANCER THAT SPREADS BY BITING (Biku's pick; "it" named, since a stranger cannot know what
 *    "it" is): a Tasmanian devil close and snarling under the moon, the red glow on
 *    its cheek, ferns in front.
 * 3. IT HIDES IN PLAIN SIGHT: a dog at dusk, and a lens on its glowing side opening on the
 *    Cheat inside, his name tag gone, while the police cell drifts past.
 */
const C = BITE;
const W = 1080;
const H = 1920;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

/** A painted backdrop of the world, full bleed, graded. */
function Back({ src, lift = 0 }: { src: string; lift?: number }) {
  return (
    <foreignObject x={0} y={0} width={W} height={H}>
      <Img
        src={staticFile(src)}
        style={{
          position: 'absolute',
          left: -60,
          top: -80 + lift,
          width: W + 120,
          height: H + 160,
        }}
      />
    </foreignObject>
  );
}

/** A pale glowing rim round whatever it wraps, the way a backlit subject stands out of the dark. */
function Rim({ colour, size, children }: { colour: string; size: number; children: ReactNode }) {
  const id = uid();
  return (
    <g filter={`url(#${id}r)`}>
      <defs>
        <filter id={`${id}r`} x="-30%" y="-30%" width="160%" height="160%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={size} result="grown" />
          <feGaussianBlur in="grown" stdDeviation={size * 1.4} result="soft" />
          <feFlood floodColor={colour} result="tint" />
          <feComposite in="tint" in2="soft" operator="in" result="rim" />
          <feMerge>
            <feMergeNode in="rim" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {children}
    </g>
  );
}

/** Soft blur for things near the camera or far in the mist. */
function Soft({ amount, children }: { amount: number; children: ReactNode }) {
  const id = uid();
  return (
    <g filter={`url(#${id}b)`}>
      <defs>
        <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation={amount} />
        </filter>
      </defs>
      {children}
    </g>
  );
}

/** A glow of light: a soft round wash of one colour. */
function Light({
  cx,
  cy,
  r,
  colour,
  strength,
}: {
  cx: number;
  cy: number;
  r: number;
  colour: string;
  strength: number;
}) {
  const id = uid();
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      <defs>
        <radialGradient id={`${id}l`}>
          <stop offset="0" stopColor={colour} stopOpacity={strength} />
          <stop offset="0.4" stopColor={colour} stopOpacity={strength * 0.35} />
          <stop offset="1" stopColor={colour} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${id}l)`} />
    </g>
  );
}

/** Mist lying in a band across the picture. */
function Mist({
  y,
  h,
  colour,
  strength,
}: {
  y: number;
  h: number;
  colour: string;
  strength: number;
}) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colour} stopOpacity={0} />
          <stop offset="0.5" stopColor={colour} stopOpacity={strength} />
          <stop offset="1" stopColor={colour} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={0} y={y - h / 2} width={W} height={h} fill={`url(#${id}m)`} />
    </g>
  );
}

/** Dark corners and a darker top, so the eye goes to the light and the words always read. */
function Frame({ top = 0.45 }: { top?: number }) {
  const id = uid();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.55" r="0.8">
          <stop offset="0.5" stopColor={C.face} stopOpacity={0} />
          <stop offset="1" stopColor={C.face} stopOpacity={0.75} />
        </radialGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.face} stopOpacity={top} />
          <stop offset="1" stopColor={C.face} stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}v)`} />
      <rect width={W} height={H * 0.3} fill={`url(#${id}t)`} />
    </g>
  );
}

function NeverDied() {
  // A line of dogs going back in time: each further one smaller, higher, paler, deeper in the
  // mist, all carrying the same red spark, toward a light where the first dog stood.
  const vx = W * 0.9;
  const vy = H * 0.44;
  const fx = W * 0.3;
  const fy = H * 0.84;
  const dogs = Array.from({ length: 7 }, (_, i) => {
    const scale = Math.pow(0.68, i);
    return {
      i,
      u: i / 6,
      scale,
      footX: vx + (fx - vx) * scale,
      footY: vy + (fy - vy) * scale,
    };
  });
  const views = dogs.map((d) => {
    const w = 190 / d.scale;
    const k = W / w;
    return viewOf({ x: -(d.footX - W / 2) / k, y: -(d.footY - H * 0.42) / k, w }, W, H);
  });
  const hearts = views.map((v) => v.P(4, -42));
  return (
    <g>
      <Back src="textures/dilemma-bite-past-back.png" lift={-200} />
      <rect width={W} height={H} fill={C.pastLow} opacity={0.3} />
      {/* the light far away, where it began */}
      <Light cx={vx} cy={vy - 60} r={800} colour={C.glowLight} strength={0.6} />
      <Light cx={vx} cy={vy - 40} r={220} colour={C.light} strength={0.7} />
      {/* the ground going away, with mist lying on it */}
      <path
        d={`M 0 ${H} L 0 ${vy + 40} L ${W} ${vy + 40} L ${W} ${H} Z`}
        fill={C.past}
        opacity={0.75}
      />
      <path
        d={`M ${-W * 0.1} ${H} L ${vx - 14} ${vy + 10} L ${vx + 14} ${vy + 10} L ${W * 0.75} ${H} Z`}
        fill={C.mist}
        opacity={0.16}
      />
      <Mist y={vy + 60} h={260} colour={C.mist} strength={0.7} />
      {/* the thread of red light joining every heart */}
      <path
        d={hearts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ')}
        stroke={C.glow}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        opacity={0.5}
      />
      {[...dogs].reverse().map((d) => {
        const v = views[d.i]!;
        const [hx, hy] = hearts[d.i]!;
        const fog = d.u;
        return (
          <g key={d.i}>
            <Soft amount={1 + 3 * fog}>
              <BiteDog
                v={v}
                x={0}
                t={d.i}
                tones={d.i === 0 ? undefined : biteGhostTones(0.35 + 0.45 * fog, d.i)}
                opacity={d.i === 0 ? 1 : 0.75 - 0.45 * fog}
                shadow={d.i === 0}
                glow={0}
              />
            </Soft>
            <BiteGlow x={hx} y={hy} r={12 * v.k} u={1 - 0.3 * fog} t={d.i} />
          </g>
        );
      })}
      <Light cx={hearts[0]![0]} cy={hearts[0]![1]} r={330} colour={C.glow} strength={0.55} />
      {/* soft dark grass near the camera */}
      <Soft amount={10}>
        {Array.from({ length: 18 }, (_, i) => {
          const x = (i / 17) * W + (i % 3) * 20;
          const h = 160 + (i % 4) * 60;
          return (
            <path
              key={i}
              d={`M ${x} ${H + 20} Q ${x + 30} ${H - h * 0.6} ${x + (i % 2 ? 70 : -50)} ${H - h}`}
              stroke={C.pastLow}
              strokeWidth={28}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
      </Soft>
      <Frame />
      <CoverWords
        lines={[{ text: 'IT NEVER' }, { text: 'DIED', gold: true }]}
        top={90}
        size={210}
      />
    </g>
  );
}

function ByBiting() {
  // The devil on a rock, backlit against a huge moon.
  const moonX = W * 0.56;
  const moonY = H * 0.5;
  const moonR = 400;
  const v = viewOf({ x: 6, y: -64, w: 120 }, W, H);
  const [, ry] = v.P(0, 0);
  return (
    <g>
      <Back src="textures/dilemma-bite-night-back.png" lift={-260} />
      <Light cx={moonX} cy={moonY} r={1100} colour={C.moon} strength={0.45} />
      <circle cx={moonX} cy={moonY} r={moonR} fill={C.moon} />
      <g opacity={0.18}>
        <circle cx={moonX - 120} cy={moonY - 90} r={70} fill={C.rockLight} />
        <circle cx={moonX + 150} cy={moonY + 60} r={48} fill={C.rockLight} />
        <circle cx={moonX + 30} cy={moonY - 200} r={30} fill={C.rockLight} />
        <circle cx={moonX - 60} cy={moonY + 170} r={40} fill={C.rockLight} />
      </g>
      <Mist y={ry - 40} h={260} colour={C.mist} strength={0.35} />
      {/* the rock he stands on, dark against the light */}
      <path
        d={`M ${-40} ${H} L ${-40} ${ry + 30} Q ${W * 0.2} ${ry - 20} ${W * 0.45} ${ry} Q ${W * 0.75} ${ry + 15} ${W + 40} ${ry - 30} L ${W + 40} ${H} Z`}
        fill={C.rockShade}
      />
      <path
        d={`M ${-40} ${ry + 30} Q ${W * 0.2} ${ry - 20} ${W * 0.45} ${ry} Q ${W * 0.75} ${ry + 15} ${W + 40} ${ry - 30}`}
        stroke={C.moon}
        strokeWidth={5}
        fill="none"
        opacity={0.5}
      />
      <rect x={0} y={ry + 40} width={W} height={H} fill={C.face} opacity={0.35} />
      <Rim colour={C.moon} size={7}>
        <BiteDevil v={v} x={0} facing={-1} snarl={1} glow={1} t={0.3} />
      </Rim>
      <Light cx={v.P(-16, -24)[0]} cy={v.P(-16, -24)[1]} r={320} colour={C.glow} strength={0.6} />
      {/* ferns near the camera */}
      <Soft amount={9}>
        <BiteFern x={-60} y={H + 40} s={760} lean={0.6} fill={C.face} t={0} />
        <BiteFern x={W + 50} y={H + 30} s={680} lean={-0.7} fill={C.face} t={1} />
        <BiteFern x={W * 0.45} y={H + 60} s={420} lean={0.2} fill={C.face} t={2} />
      </Soft>
      <Frame />
      <CoverWords
        lines={[{ text: 'CANCER THAT' }, { text: 'SPREADS BY' }, { text: 'BITING', gold: true }]}
        top={80}
        size={170}
      />
    </g>
  );
}

function PlainSight() {
  // A lens in the middle on the dog's glowing side; the dog big below, cut by the frame.
  const v = viewOf({ x: 4, y: -116, w: 95 }, W, H);
  const [gx, gy] = v.P(4, -42);
  const lx = W * 0.5;
  const ly = H * 0.44;
  const lr = 420;
  const id = uid();
  const inside = viewOf({ x: 30, y: -40, w: 300 }, W, H);
  const cheat: [number, number] = [lx + 60, ly + 40];
  const tissue: ReactNode[] = BITE_TISSUE.map((c) => {
    const [px, py] = inside.P(c.x, c.y);
    const R = c.r * inside.k;
    if (Math.hypot(px - lx, py - ly) > lr + R) return null;
    if (Math.hypot(px - cheat[0], py - cheat[1]) < 150) return null;
    return (
      <g key={c.i}>
        <circle cx={px} cy={py} r={R} fill={C.tissueShade} />
        <circle cx={px - R * 0.1} cy={py - R * 0.12} r={R * 0.85} fill={C.tissue} />
        <circle cx={px + R * 0.12} cy={py + R * 0.1} r={R * 0.3} fill={C.tissueCore} />
        <BiteTag cx={px} cy={py} R={R} a={c.a} u={1} k={inside.k} />
      </g>
    );
  });
  return (
    <g>
      <defs>
        <clipPath id={`${id}lens`}>
          <circle cx={lx} cy={ly} r={lr} />
        </clipPath>
      </defs>
      <Back src="textures/dilemma-bite-dusk-back.png" lift={-300} />
      <rect width={W} height={H} fill={C.duskTop} opacity={0.4} />
      <Rim colour={C.duskLow} size={6}>
        <BiteDog v={v} x={0} t={0.3} glow={1} shadow={false} />
      </Rim>
      <Light cx={gx} cy={gy} r={360} colour={C.glow} strength={0.6} />
      {/* the beam from the glow up into the lens */}
      <path
        d={`M ${gx - 40} ${gy} L ${lx - lr * 0.6} ${ly + lr * 0.78} L ${lx + lr * 0.6} ${ly + lr * 0.78} L ${gx + 40} ${gy} Z`}
        fill={C.glowLight}
        opacity={0.22}
      />
      <Rim colour={C.glowLight} size={12}>
        <circle cx={lx} cy={ly} r={lr} fill={C.tissueCore} />
      </Rim>
      <g clipPath={`url(#${id}lens)`}>
        <rect x={lx - lr} y={ly - lr} width={lr * 2} height={lr * 2} fill={C.tissueCore} />
        {tissue}
        <Light cx={cheat[0]} cy={cheat[1]} r={330} colour={C.glow} strength={0.55} />
        <Amoeba
          cx={lx - 220}
          cy={ly - 200}
          R={88}
          i={3}
          t={0.3}
          tones={LILAC}
          who="saint"
          mood="calm"
        />
        <Amoeba
          cx={cheat[0]}
          cy={cheat[1]}
          R={150}
          i={9}
          t={0.2}
          tones={RED}
          who="cheat"
          mood="sly"
          wink={1}
        />
        <Light cx={lx - lr * 0.45} cy={ly - lr * 0.55} r={lr} colour={C.light} strength={0.28} />
      </g>
      <circle cx={lx} cy={ly} r={lr} fill="none" stroke={C.frame} strokeWidth={14} />
      <Frame top={0.6} />
      <CoverWords
        lines={[{ text: 'IT HIDES IN' }, { text: 'PLAIN SIGHT', gold: true }]}
        top={70}
        size={180}
      />
    </g>
  );
}

/** The poster pieces, for the covers of other worlds. */
export {
  Back as CoverBack,
  Frame as CoverFrame,
  Light as CoverLight,
  Mist as CoverMist,
  Rim as CoverRim,
  Soft as CoverSoft,
};

export function BiteCover({ option }: { option: 1 | 2 | 3 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={C.face} />
        {option === 1 ? <NeverDied /> : option === 2 ? <ByBiting /> : <PlainSight />}
      </g>
    </TonedContext.Provider>
  );
}
