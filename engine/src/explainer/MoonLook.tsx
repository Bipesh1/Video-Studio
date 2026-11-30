import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { BiteToned as Toned, biteEll as ell } from './BiteWorld';
import { MoonBody, MoonEarth } from './MoonWorld';
import { RZ, RZDeep, RZMotes, RZNear, RZRoom } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';

/**
 * Four key frames for the rebuilt part 1 of "What If the Moon Never Formed?" (Biku, 2026-11-19:
 * part 1 "seems like an image turned to video ... way too unimmersive"). Each line gets its own
 * picture or place, with something near the camera, depth and light:
 *
 * 1. The opening: the Moon close in front of us, the Earth behind with its lean and counter.
 * 2. "Scientists still disagree": two scientists, each under a screen with their answer.
 * 3. The year: the camera beside the Earth on its way round the Sun.
 * 4. "You might think it is built in": a classroom globe on a desk.
 */
const W = 1080;
const H = 1920;
const DEG = Math.PI / 180;

function Stars({ n = 90, seed = 1, t = 0 }: { n?: number; seed?: number; t?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <circle
          key={i}
          cx={rnd(i, 4001 + seed) * W}
          cy={rnd(i, 4002 + seed) * H}
          r={0.8 + 2.2 * rnd(i, 4003 + seed) ** 3 * 2}
          fill={RZ.lightSoft}
          opacity={0.25 + 0.5 * rnd(i, 4004 + seed) * (0.8 + 0.2 * Math.sin(t * 1.3 + i))}
        />
      ))}
    </g>
  );
}

function Text({ x, y, s, text, colour = '#FFFFFF', weight = 800, o = 1 }: { x: number; y: number; s: number; text: string; colour?: string; weight?: number; o?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" fontFamily={font} fontWeight={weight} fontSize={s} fill={colour} stroke={RZ.ink} strokeWidth={s * 0.14} paintOrder="stroke" strokeLinejoin="round" opacity={o}>
      {text}
    </text>
  );
}

function Title({ text }: { text: string }) {
  return (
    <g transform="translate(540 150) rotate(-2)">
      <rect x={-330} y={-58} width={660} height={104} rx={14} fill={RZ.light} />
      <text x={0} y={22} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={66} fill={RZ.ink}>
        {text}
      </text>
    </g>
  );
}

function Caption({ text }: { text: string }) {
  return <Text x={540} y={1580} s={74} text={text} />;
}

/** 1. The Moon close in front of us; the Earth behind it, leaning, its counter. */
function Opening({ t }: { t: number }) {
  return (
    <g>
      <RZDeep t={t} light={[60, 700]} strength={0.4} seed={21} />
      <Stars n={110} seed={1} t={t} />
      {/* the Sun's light from far off to the left */}
      <CoverLight cx={-120} cy={760} r={900} colour={RZ.light} strength={0.45} />
      <MoonEarth x={500} y={800} r={300} tilt={23} t={t} />
      <Text x={300} y={420} s={120} text="23°" colour={RZ.light} />
      {/* the Moon, near: big, soft at its edge with nearness, lit from the left */}
      <MoonBody x={930} y={1580} r={360} face={0} t={t} />
      <CoverSoft amount={10}>
        {Array.from({ length: 6 }, (_, i) => (
          <circle key={i} cx={80 + rnd(i, 4101) * 920} cy={1100 + rnd(i, 4102) * 800} r={10 + 14 * rnd(i, 4103)} fill={RZ.lightSoft} opacity={0.25} />
        ))}
      </CoverSoft>
      <Title text="TAKE AWAY THE MOON" />
      <Caption text="Take away the Moon," />
    </g>
  );
}

/** A screen on the wall showing an Earth and its answer: a wide fan or a narrow one. */
function WallScreen({ x, y, w, h, wide, t }: { x: number; y: number; w: number; h: number; wide: boolean; t: number }) {
  const cx = x + w / 2;
  const cy = y + h * 0.6;
  const r = h * 0.22;
  const fan = (a0: number, a1: number, rr: number, c: string, o: number) => {
    const p0 = [cx + Math.sin(a0 * DEG) * rr, cy - Math.cos(a0 * DEG) * rr];
    const p1 = [cx + Math.sin(a1 * DEG) * rr, cy - Math.cos(a1 * DEG) * rr];
    return <path d={`M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${rr} ${rr} 0 0 1 ${p1[0]} ${p1[1]} Z`} fill={c} opacity={o} />;
  };
  return (
    <g>
      <CoverLight cx={cx} cy={cy} r={w * 0.9} colour={wide ? RZ.light : RZ.him} strength={0.35} />
      <rect x={x - 10} y={y - 10} width={w + 20} height={h + 20} rx={14} fill={RZ.ink} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill={mix(RZ.deep, RZ.mid, 0.5)} />
      {wide ? fan(0, 85, r * 2.3, RZ.light, 0.35) : fan(12, 38, r * 2.3, RZ.him, 0.55)}
      <MoonEarth x={cx} y={cy} r={r} tilt={wide ? 23 + 30 * Math.sin(t * 2) : 23 + 6 * Math.sin(t * 2)} t={t} />
      <Text x={cx} y={y + 54} s={40} text={wide ? '0° TO 85°' : '12° TO 38°'} colour={wide ? RZ.light : RZ.him} />
    </g>
  );
}

/** 2. Two scientists, each under a screen with their answer, turned to each other. */
function Scientists({ t }: { t: number }) {
  return (
    <g>
      <RZRoom t={t} floorY={H * 0.74} />
      <WallScreen x={50} y={330} w={460} h={380} wide t={t} />
      <WallScreen x={570} y={330} w={460} h={380} wide={false} t={t} />
      <RZPerson look={PEOPLE.woman} pose={POSES.point} yaw={38} mood="focus" gaze={[1.2, 0]} t={t} x={290} ground={1800} s={1.12} />
      <RZPerson look={PEOPLE.man} pose={{ ...POSES.stand, nod: 4 }} yaw={-36} mood="worry" gaze={[-1, 0]} t={t + 2} x={800} ground={1810} s={1.1} />
      {/* near: the blurred edge of a desk and a mug */}
      <CoverSoft amount={16}>
        <path d={`M -40 ${H + 40} L -40 1660 Q 260 1620 520 1700 L 560 ${H + 40} Z`} fill={RZ.ink} />
        <rect x={360} y={1560} width={90} height={120} rx={14} fill={RZ.her} opacity={0.9} />
      </CoverSoft>
      <RZMotes t={t} n={20} seed={3} />
      <Caption text="Scientists still disagree" />
    </g>
  );
}

/** 3. Beside the Earth on its way round the Sun: the Sun far, the path curving behind it. */
function Year({ t }: { t: number }) {
  const sun = { x: 300, y: 620 };
  return (
    <g>
      <RZDeep t={t} light={[sun.x, sun.y]} strength={0.55} seed={31} />
      <Stars n={80} seed={2} t={t} />
      {/* the path round the Sun, in perspective: far behind it, near past us */}
      <path d={ell(560, 820, 560, 210)} stroke={RZ.lightSoft} strokeWidth={4} strokeDasharray="14 16" fill="none" opacity={0.45} transform="rotate(-8 560 820)" />
      {/* the Sun */}
      <CoverLight cx={sun.x} cy={sun.y} r={900} colour={RZ.light} strength={0.7} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.1;
        return (
          <path key={i} d={`M ${sun.x + Math.cos(a) * 150} ${sun.y + Math.sin(a) * 150} L ${sun.x + Math.cos(a) * 260} ${sun.y + Math.sin(a) * 260}`} stroke={RZ.light} strokeWidth={10} strokeLinecap="round" opacity={0.35} />
        );
      })}
      <circle cx={sun.x} cy={sun.y} r={130} fill={RZ.light} />
      <circle cx={sun.x} cy={sun.y} r={100} fill={RZ.lightSoft} />
      {/* the trail of where the Earth has come from */}
      <path d="M 1120 1180 Q 1000 1240 860 1215" stroke={RZ.him} strokeWidth={46} strokeLinecap="round" fill="none" opacity={0.18} />
      {/* the Earth, near, lit from the Sun, its top half leaning toward it: summer up top */}
      <MoonEarth x={760} y={1150} r={230} tilt={-23} t={t} />
      <Text x={760} y={830} s={78} text="SUMMER" colour={RZ.light} />
      <Text x={760} y={880} s={34} text="FOR YOUR HALF" colour={RZ.lightSoft} weight={700} />
      {/* near: dust in the light, soft */}
      <CoverSoft amount={12}>
        {Array.from({ length: 8 }, (_, i) => (
          <circle key={i} cx={rnd(i, 4201) * W} cy={1300 + rnd(i, 4202) * 600} r={8 + 16 * rnd(i, 4203)} fill={RZ.lightSoft} opacity={0.22} />
        ))}
      </CoverSoft>
      <Caption text="leans toward the Sun in summer" />
    </g>
  );
}

/** 4. A classroom globe on a desk, a chalkboard behind, evening light. */
function Classroom({ t }: { t: number }) {
  const g = { x: 540, y: 1000, r: 190 };
  const brass = mix(RZ.light, RZ.her, 0.3);
  return (
    <g>
      <RZRoom t={t} floorY={H * 0.7} />
      {/* the chalkboard: a little Earth, its lean and 23° in chalk */}
      <CoverSoft amount={3}>
        <rect x={150} y={330} width={780} height={420} rx={12} fill={mix(RZ.ink, RZ.green, 0.18)} stroke={RZ.far} strokeWidth={14} />
        <g stroke={RZ.lightSoft} strokeWidth={4} fill="none" opacity={0.7}>
          <circle cx={360} cy={540} r={90} />
          <line x1={330} y1={420} x2={390} y2={660} />
          <path d="M 360 420 A 120 120 0 0 1 392 424" />
        </g>
        <text x={640} y={560} fontFamily={font} fontWeight={700} fontSize={90} fill={RZ.lightSoft} opacity={0.7}>
          23°
        </text>
      </CoverSoft>
      {/* the desk */}
      <Toned d={`M 60 1290 L 1020 1290 L 1060 1400 L 20 1400 Z`} fill={mix(RZ.her, RZ.farShade, 0.55)} shade={mix(RZ.herShade, RZ.deep, 0.5)} light={mix(RZ.herLight, RZ.far, 0.4)} size={600} />
      <rect x={20} y={1400} width={1040} height={70} fill={mix(RZ.herCore, RZ.deep, 0.4)} />
      {/* books */}
      <rect x={130} y={1210} width={190} height={34} rx={4} fill={RZ.him} />
      <rect x={145} y={1176} width={170} height={34} rx={4} fill={RZ.her} />
      <rect x={160} y={1246} width={200} height={44} rx={4} fill={RZ.green} />
      {/* the globe on its stand: a half ring along its axis, a post and a foot */}
      <ellipse cx={g.x} cy={1292} rx={150} ry={22} fill={RZ.deep} opacity={0.45} />
      <MoonEarth x={g.x} y={g.y} r={g.r} tilt={23} t={t} axis={0.4} />
      <g transform={`translate(${g.x} ${g.y}) rotate(23)`}>
        <path d={`M 6 ${-g.r * 1.12} A ${g.r * 1.12} ${g.r * 1.12} 0 0 1 6 ${g.r * 1.12}`} stroke={brass} strokeWidth={16} fill="none" />
        <circle cx={0} cy={-g.r * 1.12} r={10} fill={brass} />
      </g>
      <path d={`M ${g.x - 12} ${g.y + g.r * 1.08} L ${g.x + 12} ${g.y + g.r * 1.08} L ${g.x + 14} 1270 L ${g.x - 14} 1270 Z`} fill={brass} />
      <Toned d={ell(g.x, 1275, 120, 22)} fill={RZ.far} shade={RZ.farShade} light={RZ.haze} size={240} />
      {/* near: a blurred chair back */}
      <RZNear side="right" colour={mix(RZ.ink, RZ.far, 0.3)} />
      <RZMotes t={t} n={22} seed={5} />
      <Caption text="You might think it's built in." />
    </g>
  );
}

export function MoonLook({ frame }: { frame: 1 | 2 | 3 | 4 }) {
  const t = 1.3;
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.ink} />
        {frame === 1 && <Opening t={t} />}
        {frame === 2 && <Scientists t={t} />}
        {frame === 3 && <Year t={t} />}
        {frame === 4 && <Classroom t={t} />}
      </g>
    </TonedContext.Provider>
  );
}
