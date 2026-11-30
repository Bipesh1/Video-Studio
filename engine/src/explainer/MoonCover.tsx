import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverFrame, CoverLight, CoverMist, CoverRim, CoverSoft } from './BiteCover';
import { MoonBird, MoonBody, MoonEarth } from './MoonWorld';
import { RZ } from './RuleZeroKit';
import { CoverWords } from './SoilWorld';

/**
 * Covers for "What If the Moon Never Formed?" (Rule Zero's cover style,
 * `knowledge/playbooks/thumbnails.md`): scenes from the video's own world lit like a film poster,
 * the words naming the subject. Each a different layout.
 *
 * 1. NO MOON, EARTH COULD TIP OVER: a huge Earth leaning far over in the Sun's light, the ways its
 *    axis could swing fanned out behind it, the Moon fading away at the top.
 * 2. THE MOON HOLDS EARTH STEADY: the Moon close and huge with its calm face, a thread of light to
 *    the Earth's axis; the planets pulling at it from the corners. Biku's pick (2026-11-21).
 * 3. THE MOON KEEPS YOUR SEASONS: the swallow flying with last year's birds behind it, over the
 *    curve of the Earth, under a glowing Moon.
 */
const W = 1080;
const H = 1920;
const DEG = Math.PI / 180;

function Space({ light }: { light: [number, number] }) {
  return (
    <g>
      <rect width={W} height={H} fill={RZ.deep} />
      <rect width={W} height={H} fill={RZ.bgLow} opacity={0.7} />
      {Array.from({ length: 160 }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 7101) * W}
          cy={rnd(i, 7102) * H}
          r={0.8 + 3.2 * rnd(i, 7103) ** 3}
          fill={RZ.lightSoft}
          opacity={0.25 + 0.6 * rnd(i, 7104)}
        />
      ))}
      <CoverLight cx={light[0]} cy={light[1]} r={1300} colour={RZ.light} strength={0.45} />
    </g>
  );
}

/** 1: tipping over. */
function TipOver() {
  const [ex, ey, er] = [600, 1240, 380];
  return (
    <g>
      <Space light={[-200, 1100]} />
      {/* the Moon, going: faint, with the place it was a dashed ring */}
      <g opacity={0.45}>
        <MoonBody x={880} y={560} r={70} face={0} t={0} />
      </g>
      {/* every way the axis could swing: 0 to 85 */}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 17) * 85 * DEG;
        const L = er * 1.6;
        return (
          <line
            key={i}
            x1={ex - Math.sin(a) * L}
            y1={ey + Math.cos(a) * L}
            x2={ex + Math.sin(a) * L}
            y2={ey - Math.cos(a) * L}
            stroke={RZ.light}
            strokeWidth={5}
            opacity={0.14 + 0.1 * (i / 17)}
          />
        );
      })}
      <CoverRim colour={RZ.lightSoft} size={8}>
        <MoonEarth x={ex} y={ey} r={er} tilt={85} t={2.4} />
      </CoverRim>
      <CoverLight
        cx={ex - er * 0.6}
        cy={ey - er * 0.2}
        r={er * 1.2}
        colour={RZ.light}
        strength={0.3}
      />
      <CoverMist y={H * 0.8} h={420} colour={RZ.bgLow} strength={0.6} />
      <text
        x={860}
        y={800}
        textAnchor="middle"
        fontFamily="Fredoka, Arial, sans-serif"
        fontWeight={800}
        fontSize={120}
        fill={RZ.light}
        stroke={RZ.ink}
        strokeWidth={14}
        paintOrder="stroke"
      >
        85°
      </text>
      <CoverFrame />
      <CoverWords
        lines={[{ text: 'NO MOON,' }, { text: 'EARTH COULD' }, { text: 'TIP OVER', gold: true }]}
        top={80}
        size={150}
      />
    </g>
  );
}

const PLANETS: [number, number, number, string][] = [
  [90, 760, 60, mix(RZ.her, RZ.light, 0.35)],
  [1010, 640, 34, RZ.her],
  [980, 1060, 44, RZ.light],
];

/** 2: the Moon holding the Earth steady. */
function HoldsSteady() {
  const [ex, ey, er] = [700, 900, 210];
  const tilt = 23;
  const tip: [number, number] = [
    ex + Math.sin(tilt * DEG) * er * 1.45,
    ey - Math.cos(tilt * DEG) * er * 1.45,
  ];
  const [mx, my, mr] = [300, 1580, 420];
  return (
    <g>
      <Space light={[-100, 700]} />
      {PLANETS.map(([x, y, r, c], i) => (
        <g key={i}>
          <path
            d={`M ${x} ${y} Q ${(x + tip[0]) / 2 + 40} ${(y + tip[1]) / 2 - 60} ${i % 2 ? ex - (tip[0] - ex) : tip[0]} ${i % 2 ? ey + (ey - tip[1]) : tip[1]}`}
            stroke={c}
            strokeWidth={4}
            strokeDasharray="12 14"
            fill="none"
            opacity={0.7}
          />
          <circle cx={x} cy={y} r={r} fill={c} />
          <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.45} fill="#FFFFFF" opacity={0.25} />
        </g>
      ))}
      <CoverRim colour={RZ.lightSoft} size={6}>
        <MoonEarth x={ex} y={ey} r={er} tilt={tilt} t={1.2} />
      </CoverRim>
      {/* the thread of light from the Moon to the Earth */}
      <CoverSoft amount={6}>
        <line
          x1={mx + 120}
          y1={my - 300}
          x2={ex - er * 0.55}
          y2={ey + er * 0.75}
          stroke={RZ.light}
          strokeWidth={18}
          opacity={0.6}
        />
      </CoverSoft>
      <line
        x1={mx + 120}
        y1={my - 300}
        x2={ex - er * 0.55}
        y2={ey + er * 0.75}
        stroke={RZ.lightSoft}
        strokeWidth={6}
      />
      <CoverLight cx={mx} cy={my} r={900} colour={RZ.lightSoft} strength={0.4} />
      <CoverRim colour={RZ.light} size={10}>
        <MoonBody x={mx} y={my} r={mr} face={1} t={0} />
      </CoverRim>
      <text
        x={tip[0] + 60}
        y={tip[1] - 20}
        textAnchor="middle"
        fontFamily="Fredoka, Arial, sans-serif"
        fontWeight={800}
        fontSize={96}
        fill={RZ.light}
        stroke={RZ.ink}
        strokeWidth={12}
        paintOrder="stroke"
      >
        23°
      </text>
      <CoverFrame top={0.55} />
      <CoverWords
        lines={[{ text: 'THE MOON' }, { text: 'HOLDS EARTH' }, { text: 'STEADY', gold: true }]}
        top={70}
        size={150}
      />
    </g>
  );
}

/** 3: the bird that keeps time, over the Earth, under the Moon. */
function KeepsSeasons() {
  const ghosts: [number, number, number][] = [
    [-330, 120, 0.85],
    [-600, 230, 0.72],
    [-830, 320, 0.6],
  ];
  const [bx, by] = [700, 1120];
  return (
    <g>
      <Space light={[880, 640]} />
      <CoverLight cx={880} cy={640} r={700} colour={RZ.lightSoft} strength={0.55} />
      <CoverRim colour={RZ.lightSoft} size={10}>
        <MoonBody x={880} y={640} r={150} face={0} t={0} />
      </CoverRim>
      {/* the curve of the Earth below, its air glowing */}
      <CoverSoft amount={30}>
        <circle cx={540} cy={2950} r={1430} fill={RZ.haze} opacity={0.45} />
      </CoverSoft>
      <MoonEarth
        x={540}
        y={2950}
        r={1380}
        tilt={23}
        t={3.3}
        axis={0}
        lightFrom={0.3}
        lightY={-1}
        ice={0}
      />
      <CoverMist y={H * 0.72} h={500} colour={RZ.bgLow} strength={0.35} />
      {ghosts.map(([dx, dy, k], i) => (
        <g key={i} opacity={0.55 - i * 0.12}>
          <CoverLight
            cx={bx + dx}
            cy={by + dy - 30}
            r={220 * k}
            colour={RZ.lightSoft}
            strength={0.35}
          />
          <MoonBird x={bx + dx} y={by + dy} size={3.4 * k} t={0.12} flying ghost />
        </g>
      ))}
      <CoverRim colour={RZ.lightSoft} size={8}>
        <MoonBird x={bx} y={by} size={3.4} t={0.12} flying />
      </CoverRim>
      <text
        x={bx + 60}
        y={by + 170}
        textAnchor="middle"
        fontFamily="Fredoka, Arial, sans-serif"
        fontWeight={800}
        fontSize={56}
        fill={RZ.him}
        stroke={RZ.ink}
        strokeWidth={8}
        paintOrder="stroke"
      >
        THIS YEAR
      </text>
      <text
        x={bx - 330}
        y={by + 310}
        textAnchor="middle"
        fontFamily="Fredoka, Arial, sans-serif"
        fontWeight={800}
        fontSize={48}
        fill={RZ.lightSoft}
        stroke={RZ.ink}
        strokeWidth={7}
        paintOrder="stroke"
        opacity={0.85}
      >
        LAST YEAR
      </text>
      <CoverFrame top={0.55} />
      <CoverWords
        lines={[{ text: 'THE MOON' }, { text: 'KEEPS YOUR' }, { text: 'SEASONS', gold: true }]}
        top={80}
        size={150}
      />
    </g>
  );
}

export function MoonCover({ option }: { option: 1 | 2 | 3 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.deep} />
        {option === 1 ? <TipOver /> : option === 2 ? <HoldsSteady /> : <KeepsSeasons />}
      </g>
    </TonedContext.Provider>
  );
}
