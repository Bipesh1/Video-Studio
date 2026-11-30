import { useId } from 'react';
import tokens from '../../../styles/dilemma/tokens.json';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import {
  BabyFist,
  EMOTION_FIST as FIST,
  EMOTION_HAND as HAND,
  Newborn,
  PointingHand,
} from './EmotionDemo';
import { FacePerson, FaceToned as Toned } from './FaceLook';
import { smoothPath } from './SoilWorld';
import type { Tones } from './SoilWorld';
import { DemoCells as Cells } from './StoryDemo';

/**
 * Three candidate signature looks for Rule Zero (Biku, 2026-11-17: in Kurzgesagt "it has its own
 * world, a theme, like an attractive colour and drawing style"). One palette for every video, so a
 * frame is ours at a glance. Each on the same three subjects: the mother holding her newborn, the
 * cells inside (look B2), and a place (an evening landscape with the rule badge).
 */
const F = tokens.faces;
const LOOKS = tokens.ruleZeroLooks;
type LookName = 'dusk' | 'sea' | 'sun';
type Theme = (typeof LOOKS)['dusk'];
const W = 1080;
const H = 1920;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
const ADULT = { fill: F.skin, shade: F.skinShade, light: F.skinLight };
const capsule = (x1: number, y1: number, x2: number, y2: number, w: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const nx = (-Math.sin(a) * w) / 2;
  const ny = (Math.cos(a) * w) / 2;
  return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny} A ${w / 2} ${w / 2} 0 0 0 ${x2 - nx} ${y2 - ny} L ${x1 - nx} ${y1 - ny} A ${w / 2} ${w / 2} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};

const her = (T: Theme): Tones => ({
  body: T.her,
  shade: T.herShade,
  light: T.herLight,
  core: T.herCore,
});
const him = (T: Theme): Tones => ({
  body: T.him,
  shade: T.himShade,
  light: T.himLight,
  core: T.himCore,
});

/** The far room behind them: a wall in the look's colours, a glowing window, soft shapes. */
function Room({ T }: { T: Theme }) {
  const id = uid();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T.bgTop} />
          <stop offset="1" stopColor={T.bgLow} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}w)`} />
      <CoverSoft amount={14}>
        <rect x={60} y={260} width={330} height={460} rx={20} fill={T.window} opacity={0.85} />
        <rect x={215} y={260} width={20} height={460} fill={T.far} />
        <rect x={60} y={480} width={330} height={20} fill={T.far} />
        <rect x={700} y={200} width={300} height={260} rx={14} fill={T.far} opacity={0.6} />
        <rect x={0} y={1180} width={W} height={60} fill={T.farShade} opacity={0.7} />
        {Array.from({ length: 8 }, (_, i) => (
          <circle
            key={i}
            cx={rnd(i, 1201) * W}
            cy={150 + rnd(i, 1202) * 700}
            r={30 + 40 * rnd(i, 1203)}
            fill={T.lightSoft}
            opacity={0.25}
          />
        ))}
      </CoverSoft>
      <CoverLight cx={220} cy={480} r={950} colour={T.light} strength={0.5} />
    </g>
  );
}

function Holding({ T }: { T: Theme }) {
  return (
    <g>
      <Room T={T} />
      <g transform="rotate(-5 520 760)">
        <FacePerson
          who="mum"
          style={2}
          mood="smile"
          gaze={[0.8, 1.4]}
          x={500}
          y={700}
          s={4}
          blink={0.42}
          outfit={her(T)}
        />
      </g>
      <path d={capsule(150, 1700, 640, 1560, 150)} fill={T.her} />
      <g transform="translate(470 1150) scale(5)">
        <Newborn
          t={0.3}
          gaze={[1.2, -2.4]}
          blink={0}
          wrap={{ fill: T.wrap, shade: T.wrapShade, light: T.wrapLight }}
        />
      </g>
      <g transform={`translate(${HAND.x} ${HAND.y}) rotate(${HAND.a}) scale(3.6)`}>
        <PointingHand skin={ADULT} sleeve={T.her} />
      </g>
      <g transform={`translate(${FIST[0]} ${FIST[1]}) rotate(${HAND.a - 180}) scale(3.6)`}>
        <BabyFist grip={1} sleeve={T.wrap} />
      </g>
      <CoverLight cx={300} cy={700} r={700} colour={T.light} strength={0.18} />
      <CoverSoft amount={18}>
        <path
          d={`M ${-60} ${H + 60} Q ${-20} ${H * 0.7} ${W * 0.22} ${H * 0.62} Q ${W * 0.06} ${H * 0.82} ${W * 0.12} ${H + 60} Z`}
          fill={T.leaf}
        />
      </CoverSoft>
    </g>
  );
}

function Inside({ T }: { T: Theme }) {
  return (
    <Cells
      t={1.2}
      main={him(T)}
      guest={her(T)}
      bgTop={T.cellsTop}
      bgLow={T.cellsLow}
      stranger={-1}
      push={0.3}
    />
  );
}

/** An evening landscape: sky, a low sun, far and near hills, a tree, a house with a lit window. */
function Place({ T }: { T: Theme }) {
  const id = uid();
  const hill = (y: number, amp: number, f: number, seed: number) => {
    let d = `M -20 ${H + 20} L -20 ${y}`;
    for (let x = -20; x <= W + 40; x += 40)
      d += ` L ${x} ${y - amp * (0.5 + 0.5 * Math.sin(x * f + seed))}`;
    return `${d} L ${W + 40} ${H + 20} Z`;
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={T.bgTop} />
          <stop offset="0.75" stopColor={T.bgLow} />
          <stop offset="1" stopColor={T.lightSoft} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}s)`} />
      {Array.from({ length: 50 }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 1301) * W}
          cy={rnd(i, 1302) * H * 0.4}
          r={1.5 + 2.5 * rnd(i, 1303)}
          fill={T.lightSoft}
          opacity={0.3 + 0.5 * rnd(i, 1304)}
        />
      ))}
      <CoverLight cx={W * 0.68} cy={H * 0.5} r={900} colour={T.light} strength={0.55} />
      <circle cx={W * 0.68} cy={H * 0.5} r={110} fill={T.light} />
      <CoverSoft amount={6}>
        <path d={hill(H * 0.56, 90, 0.006, 1)} fill={T.far} />
      </CoverSoft>
      <CoverSoft amount={2}>
        <path d={hill(H * 0.64, 70, 0.009, 3)} fill={T.farShade} />
      </CoverSoft>
      <path d={hill(H * 0.72, 50, 0.004, 5)} fill={T.mid} />
      {/* a house with its window lit, a tree beside it */}
      <g transform={`translate(${W * 0.3} ${H * 0.69})`}>
        <path d="M -90 0 L -90 -120 L 0 -200 L 90 -120 L 90 0 Z" fill={T.ink} />
        <rect x={-30} y={-100} width={60} height={56} rx={4} fill={T.window} />
        <CoverLight cx={0} cy={-72} r={160} colour={T.window} strength={0.6} />
      </g>
      <g transform={`translate(${W * 0.78} ${H * 0.71})`}>
        <rect x={-10} y={-160} width={20} height={160} fill={T.ink} />
        <Toned
          d={smoothPath([
            [-90, -170],
            [-60, -280],
            [0, -320],
            [70, -280],
            [95, -180],
            [40, -130],
            [-40, -130],
          ])}
          fill={T.ink}
          shade={T.ink}
          light={T.mid}
          size={120}
        />
      </g>
      <CoverSoft amount={20}>
        <path d={hill(H * 0.86, 60, 0.012, 7)} fill={T.ink} />
      </CoverSoft>
      {/* the rule badge, in the look's own type */}
      <g transform={`translate(${W / 2} ${H * 0.16})`}>
        <rect x={-210} y={-62} width={420} height={124} rx={62} fill={T.ink} opacity={0.9} />
        <text
          x={0}
          y={22}
          textAnchor="middle"
          fontFamily="Fredoka, Arial, sans-serif"
          fontWeight={800}
          fontSize={72}
          letterSpacing={6}
          fill={T.light === '#FFFFFF' ? T.window : T.light}
        >
          RULE 3
        </text>
      </g>
    </g>
  );
}

export function RuleZeroLook({ look, subject }: { look: LookName; subject: 1 | 2 | 3 }) {
  const T = LOOKS[look] as Theme;
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={T.ink} />
        {subject === 1 ? <Holding T={T} /> : subject === 2 ? <Inside T={T} /> : <Place T={T} />}
      </g>
    </TonedContext.Provider>
  );
}
