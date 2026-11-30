import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverFrame, CoverLight, CoverMist, CoverRim, CoverSoft } from './BiteCover';
import {
  BROWN,
  Carried,
  ERA_1400,
  ERA_1700,
  ERA_1900,
  LINEN,
  MOSS,
  SURVIVOR,
  TOWN,
  WRAP_1348,
  inArms,
  old,
} from './PlagueKeyFrames';
import { DeathHand, House, ImmuneCell } from './PlagueWorld';
import { RZ } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';
import type { Look, Pose } from './RZPerson';
import { CoverWords } from './SoilWorld';

/**
 * Covers for the one-thread plague Short, "Did a Plague Rewrite Your Immune System?" (Rule Zero's
 * cover style, `knowledge/playbooks/thumbnails.md`: a scene from the video's own world lit like a
 * film poster, the words naming the subject). Each a different layout.
 *
 * 1. YOU COME FROM / PLAGUE SURVIVORS: you at the front of your line, your light with its red
 *    edge; the line running back to the town of 1348 and the smoke's red eyes over it.
 * 2. SHE SURVIVED / THE BLACK DEATH: the woman of 1348 holding her child, lit gold, under the
 *    smoke; the fallen dark at her sides.
 * 3. YOUR CELLS REMEMBER / THE BLACK DEATH: the window on your chest, your immune cell with the
 *    plague's fingerprints on it; the smoke's eyes behind your head.
 */
const W = 1080;
const H = 1920;
const L = (swing: number, spread: number, bend: number, across = 0) => ({
  swing,
  spread,
  bend,
  across,
});
const HAND_ON_CHEST: Pose = {
  ...POSES.stand,
  nod: 8,
  armNear: L(30, 10, 100, 70),
  handNear: 'open',
};
const SINK: Pose = {
  ...POSES.stand,
  lean: 30,
  nod: 36,
  armNear: L(26, 12, 70),
  armFar: L(20, 10, 70),
  legNear: L(60, 4, 100),
  legFar: L(50, 6, 110),
};

function Night({ horizon, glow = 0.3 }: { horizon: number; glow?: number }) {
  return (
    <g>
      <defs>
        <linearGradient id="pcSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.deep} />
          <stop offset="1" stopColor={mix(RZ.bgLow, RZ.far, 0.45)} />
        </linearGradient>
        <linearGradient id="pcGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.bgLow, RZ.far, 0.45)} />
          <stop offset="0.3" stopColor={mix(RZ.floor, RZ.deep, 0.3)} />
          <stop offset="1" stopColor={mix(RZ.floor, RZ.deep, 0.7)} />
        </linearGradient>
      </defs>
      <rect width={W} height={horizon + 2} fill="url(#pcSky)" />
      <rect y={horizon} width={W} height={H - horizon} fill="url(#pcGround)" />
      {Array.from({ length: 70 }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 9101) * W}
          cy={rnd(i, 9102) * horizon * 0.9}
          r={0.8 + 2.4 * rnd(i, 9103) ** 3}
          fill={RZ.lightSoft}
          opacity={0.2 + 0.5 * rnd(i, 9104)}
        />
      ))}
      <CoverLight cx={W / 2} cy={horizon} r={900} colour={RZ.far} strength={glow} />
    </g>
  );
}

/** The smoke with its red eyes, a dark mass of cloud round it. */
function Smoke({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g>
      <CoverLight cx={x} cy={y} r={720 * s} colour={RZ.her} strength={0.4} />
      <CoverSoft amount={40 * s}>
        {Array.from({ length: 7 }, (_, i) => (
          <ellipse
            key={i}
            cx={x + (i - 3) * 150 * s}
            cy={y - 40 * s + 60 * s * Math.sin(i * 1.9)}
            rx={(260 - 18 * Math.abs(i - 3)) * s}
            ry={(170 - 12 * Math.abs(i - 3)) * s}
            fill={RZ.ink}
            opacity={0.75}
          />
        ))}
      </CoverSoft>
      <DeathHand x={x} y={y} s={s} t={0.6} open={1} />
    </g>
  );
}

/** A dark row of rooftops and a church tower on the horizon. */
function Town({ y, k }: { y: number; k: number }) {
  return (
    <g>
      <path
        d={`M ${700 * k + 120} ${y} L ${700 * k + 120} ${y - 330 * k} L ${720 * k + 120} ${y - 470 * k} L ${740 * k + 120} ${y - 330 * k} L ${740 * k + 120} ${y} Z`}
        fill={mix(RZ.ink, RZ.far, 0.2)}
      />
      {Array.from({ length: 9 }, (_, i) => (
        <House
          key={i}
          x={-40 + i * 135}
          y={y}
          w={(110 + 40 * rnd(i, 9201)) * k}
          h={(220 + 90 * rnd(i, 9202)) * k}
          dim={0.6}
          fog={0.2}
          lamp={i % 3 === 1 ? 0 : 0.6}
        />
      ))}
    </g>
  );
}

/** 1: you at the front of your line, the line back to 1348, the smoke over the town. */
function Line() {
  const HZ = 980;
  const eras: Look[] = [
    PEOPLE.woman,
    PEOPLE.man,
    PEOPLE.grandmother,
    ERA_1900,
    { ...PEOPLE.mother, top: 'cardigan', bottom: 'skirt', long: true, bottomTone: MOSS },
    ERA_1700,
    old(PEOPLE.son, MOSS, undefined, false),
    ERA_1400,
    old(PEOPLE.woman, MOSS, LINEN, true),
    old(PEOPLE.son, BROWN, undefined, false),
    old(PEOPLE.grandmother, BROWN, LINEN, true),
  ];
  const people = eras
    .map((look, j) => {
      const i = j + 1;
      const sc = 0.76 ** i;
      return { look, i, s: 0.95 * sc, x: W / 2 + (i % 2 ? -1 : 1) * 330 * sc, y: HZ + 1000 * sc };
    })
    .reverse();
  const you = { x: 540, y: 2460, s: 1.5 };
  const chest = you.y - 640 * you.s;
  return (
    <g>
      <Night horizon={HZ} glow={0.35} />
      <Smoke x={540} y={700} s={2.0} />
      <Town y={HZ} k={0.55} />
      <CoverMist y={HZ - 40} h={240} colour={RZ.haze} strength={0.22} />
      {people.map((p) => (
        <g key={p.i} opacity={1 - 0.05 * p.i}>
          <CoverLight
            cx={p.x}
            cy={p.y - 600 * p.s}
            r={260 * p.s}
            colour={RZ.light}
            strength={0.6}
          />
          <RZPerson
            look={p.look}
            pose={POSES.stand}
            yaw={(p.i % 2 ? 1 : -1) * 12}
            mood="calm"
            gaze={[p.i % 2 ? 0.3 : -0.3, 0.2]}
            t={p.i}
            x={p.x}
            ground={p.y}
            s={p.s}
          />
          <Carried x={p.x} y={p.y - 615 * p.s} r={Math.max(3, 12 * p.s)} on={0.9} />
        </g>
      ))}
      {/* a thread of gold from them down to you */}
      <CoverSoft amount={8}>
        <path
          d={`M 540 ${HZ + 30} Q 470 ${HZ + 400} 540 ${chest - 40}`}
          stroke={RZ.light}
          strokeWidth={10}
          fill="none"
          opacity={0.35}
        />
      </CoverSoft>
      <CoverLight cx={you.x} cy={chest} r={520} colour={RZ.light} strength={0.5} />
      <CoverRim colour={RZ.lightSoft} size={7}>
        <RZPerson
          look={PEOPLE.son}
          pose={HAND_ON_CHEST}
          yaw={0}
          mood="worry"
          gaze={[0, -0.3]}
          t={0.4}
          x={you.x}
          ground={you.y}
          s={you.s}
        />
      </CoverRim>
      <Carried x={you.x} y={chest} r={26} on={1} />
      <circle
        cx={you.x}
        cy={chest}
        r={56}
        fill="none"
        stroke={RZ.her}
        strokeWidth={8}
        opacity={0.9}
      />
      <CoverLight cx={you.x} cy={chest} r={150} colour={RZ.her} strength={0.4} />
      <CoverFrame top={0.55} />
      <CoverWords
        lines={[{ text: 'YOU COME FROM' }, { text: 'PLAGUE SURVIVORS', gold: true }]}
        top={70}
        size={150}
      />
    </g>
  );
}

/** 2: her, lit, holding her child under the smoke; the fallen dark beside her. */
function Her() {
  const her = { x: 560, y: 2260, s: 1.5 };
  const chest = her.y - 600 * her.s;
  return (
    <g>
      <Night horizon={1250} glow={0.2} />
      {/* the street: dark house fronts on both sides, soft */}
      <CoverSoft amount={6}>
        <House x={-260} y={1600} w={520} h={1350} dim={0.72} lamp={0} />
        <House x={820} y={1580} w={520} h={1400} dim={0.72} lamp={0} />
        <House x={250} y={1300} w={260} h={560} dim={0.6} fog={0.3} lamp={0} />
        <House x={560} y={1290} w={240} h={520} dim={0.6} fog={0.3} lamp={0.4} />
      </CoverSoft>
      <Smoke x={540} y={760} s={2.5} />
      {/* the fallen, dark */}
      {[
        [140, 2050, 1.05, 30],
        [960, 2080, 1.1, -30],
      ].map(([x, y, s, yaw], i) => (
        <g key={i} style={{ filter: 'brightness(0.3)' }} opacity={0.9}>
          <RZPerson
            look={TOWN[i * 3] as Look}
            pose={SINK}
            yaw={yaw!}
            mood="sad"
            t={i}
            x={x!}
            ground={y!}
            s={s!}
          />
        </g>
      ))}
      <CoverMist y={1900} h={400} colour={RZ.bgLow} strength={0.55} />
      <CoverLight cx={her.x} cy={chest} r={760} colour={RZ.light} strength={0.6} />
      <CoverRim colour={RZ.lightSoft} size={7}>
        <RZPerson
          look={SURVIVOR}
          pose={{ ...POSES.hold, nod: -14, headTurn: 10 }}
          yaw={14}
          mood="worry"
          gaze={[0.6, -1.6]}
          t={0.3}
          x={her.x}
          ground={her.y}
          s={her.s}
          held={inArms(0.5, 0.7, WRAP_1348)}
        />
      </CoverRim>
      <Carried x={her.x - 40} y={chest} r={22} on={1} />
      <CoverFrame top={0.55} />
      <CoverWords
        lines={[{ text: 'SHE SURVIVED' }, { text: 'THE BLACK DEATH', gold: true }]}
        top={70}
        size={150}
      />
    </g>
  );
}

/** 3: the window on your chest: your immune cell with the plague's fingerprints. */
function Window() {
  const you = { x: 540, y: 3150, s: 2.6 };
  const win = { x: 540, y: 1590, r: 300 };
  return (
    <g>
      <Night horizon={1700} glow={0.25} />
      <CoverLight cx={540} cy={1000} r={900} colour={RZ.light} strength={0.35} />
      <CoverLight cx={540} cy={1300} r={800} colour={RZ.light} strength={0.25} />
      <CoverRim colour={RZ.lightSoft} size={8}>
        <RZPerson
          look={PEOPLE.son}
          pose={{ ...POSES.stand, nod: 14 }}
          yaw={0}
          mood="worry"
          gaze={[0, 1.4]}
          t={0.2}
          x={you.x}
          ground={you.y}
          s={you.s}
        />
      </CoverRim>
      <defs>
        <clipPath id="pcWin">
          <circle cx={win.x} cy={win.y} r={win.r} />
        </clipPath>
      </defs>
      <CoverLight cx={win.x} cy={win.y} r={win.r * 1.6} colour={RZ.glow} strength={0.7} />
      <circle cx={win.x} cy={win.y} r={win.r + 12} fill={RZ.glow} />
      <g clipPath="url(#pcWin)">
        <rect
          x={win.x - win.r}
          y={win.y - win.r}
          width={win.r * 2}
          height={win.r * 2}
          fill={RZ.cellsLow}
        />
        <CoverLight cx={win.x} cy={win.y} r={win.r * 1.4} colour={RZ.him} strength={0.55} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * 6.28 + 0.4;
          const d = win.r * (0.82 + 0.12 * rnd(i, 9301));
          return (
            <circle
              key={i}
              cx={win.x + Math.cos(a) * d}
              cy={win.y + Math.sin(a) * d}
              r={36 + 24 * rnd(i, 9302)}
              fill={RZ.himShade}
              opacity={0.45}
            />
          );
        })}
        <g transform={`translate(${win.x} ${win.y + 20}) rotate(-6) scale(1.05)`}>
          <ImmuneCell r={170} t={0.5} worried prints={1} prints2={1} />
        </g>
        <g opacity={0.85}>
          <DeathHand x={win.x + 150} y={win.y - 205} s={0.5} t={1} open={1} />
        </g>
      </g>
      <CoverFrame top={0.55} />
      <CoverWords
        lines={[{ text: 'YOUR CELLS REMEMBER' }, { text: 'THE BLACK DEATH', gold: true }]}
        top={70}
        size={150}
      />
    </g>
  );
}

export function PlagueCover({ option }: { option: 1 | 2 | 3 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.deep} />
        {option === 1 ? <Line /> : option === 2 ? <Her /> : <Window />}
      </g>
    </TonedContext.Provider>
  );
}
