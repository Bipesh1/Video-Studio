import cheatCard from '../../../characters/cheat.json';
import copycatCard from '../../../characters/copycat.json';
import saintCard from '../../../characters/saint.json';
import trainerCard from '../../../characters/trainer.json';
import { Blended } from '../explainer/Blend';
import { EXPRESSIONS, faceAtStrength } from '../face/expressions';
import type { ExpressionName } from '../face/expressions';
import { VIEWER_FONT } from '../overlays/text';
import { Character } from '../rig/Character';
import type { CharacterProps } from '../rig/Character';
import { resolvePose } from '../rig/pose';
import { crossArms, headTilt, rubHands, stand } from '../rig/poses';
import type { Pose } from '../rig/pose';
import { FinishContext, HatchContext, TonedContext } from '../rig/tone';
import { accent, lighten, mix, pick, shade, tokens } from '../tokens';
import { outfitFrom } from '../wardrobe/garments';
import type { Clothes } from '../wardrobe/garments';
import type { Identity } from '../wardrobe/types';
import { HatchPattern } from './brushTex';

/**
 * A look test for the Dilemma Table's players redrawn (2026-11-07). Biku: the cast have no hair
 * and the drawings "aren't that good" next to What's the Catch? and the Black history test; of
 * three ways forward he chose to keep the three players and redraw them ("1 is better i guess"),
 * and "those drawings and movement shouldn't look AI". The players keep their clothes, colours
 * and what each is known by (the Cheat's red tie, the Copycat's orange hat, the Saint's blue
 * scarf and glasses) and are drawn in the toned look of What's the Catch? (no outlines, tones of
 * each colour, the scene's light on their edge), with faces, skin and hair. Three ways of giving
 * them faces, to be picked by eye. The hand-made checks are in knowledge/playbooks/kurzgesagt-study.md.
 */

const W = 1080;
const H = 1920;
const font = `${VIEWER_FONT}, Arial, sans-serif`;
const SKY: readonly string[] = tokens.palettes['clear-day'] ?? [];
const ROOM: readonly string[] = tokens.palettes['warm-interior'] ?? [];
const GOLD = accent('gold');
const RED = accent('crimson');
const GREEN = accent('forest');
const INK = pick(accent('denim'), 1);
const PAPER = pick(accent('cream'), 0);
const c = (a: readonly string[], i: number) => a[i] ?? a[0] ?? PAPER;

type Card = { outfit: { clothes: Clothes }; eyeStyle?: string };
const clothesOf = (card: unknown) => (card as Card).outfit.clothes;

type Who = 'cheat' | 'copycat' | 'saint' | 'trainer';
type Face = { identity: Identity; age?: CharacterProps['age'] };
/** The three ways of giving each of them a face. */
const FACES: Record<1 | 2 | 3, Record<Who, Face>> = {
  // 1: the same people, now with skin and hair.
  1: {
    cheat: { identity: { skinTone: 2, hair: 'short-crop', hairColor: 'black' } },
    copycat: { identity: { skinTone: 5, hair: 'locs', hairColor: 'black' } },
    saint: { identity: { skinTone: 3, hair: 'bun', hairColor: 'brown' } },
    trainer: { identity: { skinTone: 1, hair: 'short-crop', hairColor: 'black' } },
  },
  // 2: stronger shapes and ages, so each is known by outline alone.
  2: {
    cheat: {
      identity: { skinTone: 3, hair: 'short-crop', hairColor: 'black', facialHair: 'moustache' },
    },
    copycat: { identity: { skinTone: 6, hair: 'afro', hairColor: 'black' } },
    saint: { identity: { skinTone: 4, hair: 'bun', hairColor: 'gray' }, age: 'elder' },
    trainer: { identity: { skinTone: 2, hair: 'short-crop', hairColor: 'gray' } },
  },
  // 3: younger and lighter.
  3: {
    cheat: { identity: { skinTone: 1, hair: 'fade', hairColor: 'auburn' } },
    copycat: { identity: { skinTone: 4, hair: 'braids', hairColor: 'black' } },
    saint: { identity: { skinTone: 5, hair: 'straight-bob', hairColor: 'black' } },
    trainer: { identity: { skinTone: 3, hair: 'short-crop', hairColor: 'dark-brown' } },
  },
};
const CARDS: Record<Who, unknown> = {
  cheat: cheatCard,
  copycat: copycatCard,
  saint: saintCard,
  trainer: trainerCard,
};

function Person({
  who,
  option,
  x,
  ground,
  head,
  pose,
  face,
  strength,
  facing,
  look,
  light,
}: {
  who: Who;
  option: 1 | 2 | 3;
  x: number;
  ground: number;
  head: number;
  pose: Pose;
  face: ExpressionName;
  strength: number;
  facing: 'left' | 'right';
  look?: { x: number; y: number };
  light: string;
}) {
  const f = FACES[option][who];
  return (
    <Blended
      id={`dz-${who}-${option}-${Math.round(x)}`}
      u={Math.min(2.2, head / 120)}
      light={light}
    >
      <Character
        x={x}
        groundY={ground}
        head={head}
        facing={facing}
        pose={resolvePose(pose)}
        face={faceAtStrength(EXPRESSIONS[face], strength)}
        eyeStyle="round"
        turn={0.3}
        identity={f.identity}
        outfit={outfitFrom(clothesOf(CARDS[who]), who)}
        {...(f.age ? { age: f.age } : {})}
        {...(look ? { lookAt: look } : {})}
      />
    </Blended>
  );
}

/** A choice card on the table, in plain words. */
function ChoiceCard({
  x,
  y,
  word,
  colour,
  turn,
}: {
  x: number;
  y: number;
  word: string;
  colour: string;
  turn: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect
        x={-62}
        y={-40}
        width={124}
        height={80}
        rx={10}
        fill={shade(colour, 0.35)}
        transform="translate(4 6)"
      />
      <rect x={-62} y={-40} width={124} height={80} rx={10} fill={colour} />
      <rect x={-54} y={-32} width={108} height={14} rx={6} fill={lighten(colour, 0.25)} />
      <text
        x={0}
        y={14}
        fontFamily={font}
        fontWeight={800}
        fontSize={28}
        fill={PAPER}
        textAnchor="middle"
      >
        {word}
      </text>
    </g>
  );
}
function Coins({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y - i * 11})`}>
          <ellipse cx={0} cy={4} rx={34} ry={12} fill={pick(GOLD, 1)} />
          <ellipse cx={0} cy={0} rx={34} ry={12} fill={pick(GOLD, 0)} />
          <ellipse cx={-8} cy={-3} rx={14} ry={4} fill={lighten(pick(GOLD, 0), 0.4)} />
        </g>
      ))}
    </g>
  );
}

/** The players behind the Table in a bright world, a calm light from the upper left. */
function Table({ option, light }: { option: 1 | 2 | 3; light: string }) {
  const g = 1090;
  const head = 205;
  const top = g - 1.3 * head;
  return (
    <g>
      <defs>
        <linearGradient id={`dz-sky${option}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c(SKY, 0)} />
          <stop offset="1" stopColor={c(SKY, 1)} />
        </linearGradient>
        <radialGradient id={`dz-sun${option}`} cx="0.2" cy="0.15" r="0.7">
          <stop offset="0" stopColor={lighten(c(SKY, 1), 0.6)} stopOpacity={0.9} />
          <stop offset="1" stopColor={c(SKY, 1)} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={W} height={1130} fill={`url(#dz-sky${option})`} />
      <rect width={W} height={1130} fill={`url(#dz-sun${option})`} />
      {/* soft hills far off, paler with distance */}
      <path
        d="M 0 600 Q 240 500 520 570 Q 800 490 1080 560 L 1080 1130 L 0 1130 Z"
        fill={mix(c(SKY, 2), c(SKY, 1), 0.55)}
      />
      <path
        d="M 0 720 Q 300 650 600 710 Q 860 660 1080 700 L 1080 1130 L 0 1130 Z"
        fill={c(SKY, 2)}
      />
      <rect y={860} width={W} height={270} fill={c(SKY, 3)} />
      {/* the three players, behind the Table */}
      <Person
        who="copycat"
        option={option}
        x={540}
        ground={g - 20}
        head={head}
        pose={crossArms}
        face="thinking"
        strength={0.45}
        facing="right"
        look={{ x: -0.5, y: 0.3 }}
        light={light}
      />
      <Person
        who="cheat"
        option={option}
        x={225}
        ground={g}
        head={head}
        pose={rubHands}
        face="sly-grin"
        strength={0.55}
        facing="right"
        light={light}
      />
      <Person
        who="saint"
        option={option}
        x={855}
        ground={g}
        head={head}
        pose={headTilt}
        face="happy"
        strength={0.4}
        facing="left"
        light={light}
      />
      {/* the Table, in front of them */}
      <ellipse cx={540} cy={g + 8} rx={500} ry={30} fill={shade(c(SKY, 3), 0.3)} opacity={0.5} />
      <path
        d={`M 90 ${top} L 990 ${top} L 1030 ${top + 46} L 50 ${top + 46} Z`}
        fill={c(ROOM, 1)}
      />
      <path
        d={`M 120 ${top + 8} L 960 ${top + 8}`}
        stroke={lighten(c(ROOM, 1), 0.35)}
        strokeWidth={6}
      />
      <rect x={50} y={top + 46} width={980} height={30} fill={shade(c(ROOM, 1), 0.25)} />
      <rect x={100} y={top + 76} width={34} height={g - top - 76} fill={shade(c(ROOM, 2), 0.1)} />
      <rect x={946} y={top + 76} width={34} height={g - top - 76} fill={shade(c(ROOM, 2), 0.3)} />
      <Coins x={540} y={top + 26} n={6} />
      <ChoiceCard x={330} y={top + 22} word="SHARE" colour={pick(GREEN, 0)} turn={-6} />
      <ChoiceCard x={750} y={top + 22} word="KEEP" colour={pick(RED, 0)} turn={7} />
    </g>
  );
}

/** One face close, head and shoulders, in a round frame. */
function Portrait({
  who,
  option,
  cx,
  cy,
  face,
  strength,
  pose,
  light,
}: {
  who: Who;
  option: 1 | 2 | 3;
  cx: number;
  cy: number;
  face: ExpressionName;
  strength: number;
  pose: Pose;
  light: string;
}) {
  const r = 150;
  const head = 150;
  const id = `dz-p-${who}-${option}`;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx + 6} cy={cy + 10} r={r + 8} fill={INK} opacity={0.25} />
      <circle cx={cx} cy={cy} r={r} fill={lighten(c(SKY, 0), 0.25)} />
      <g clipPath={`url(#${id})`}>
        <Person
          who={who}
          option={option}
          x={cx}
          ground={cy + head * 3.0}
          head={head}
          pose={pose}
          face={face}
          strength={strength}
          facing="right"
          light={light}
        />
      </g>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={PAPER} strokeWidth={8} />
    </g>
  );
}

const NAMES: Record<1 | 2 | 3, string> = {
  1: 'THE SAME PEOPLE, WITH SKIN AND HAIR',
  2: 'STRONGER SHAPES AND AGES',
  3: 'YOUNGER AND LIGHTER',
};

/** `hatch`: pencil hatching from p5.brush in the shadows of the clothes (look test, 2026-11-08). */
/** The drawing-finish test (2026-11-08, Biku: "lets try"): the same players, drawn finer. */
const FINISH_NAMES = [
  'AS THEY ARE NOW',
  'SOFT LIGHT AND SHADE',
  'PLUS HAIR, FACES AND CLOTHES',
  'PLUS FULLER BODIES',
] as const;

export function DilemmaCastLook({
  option,
  hatch = false,
  finish,
}: {
  option: 1 | 2 | 3;
  hatch?: boolean;
  /** Set: the drawing-finish test at this level (0 to 3), with its own label. */
  finish?: 0 | 1 | 2 | 3;
}) {
  const light = lighten(c(SKY, 1), 0.5);
  const row: [Who, ExpressionName, number, Pose][] = [
    ['cheat', 'sly-grin', 0.55, stand],
    ['copycat', 'thinking', 0.45, stand],
    ['saint', 'happy', 0.45, stand],
  ];
  return (
    <TonedContext.Provider value>
      <FinishContext.Provider value={finish ?? 0}>
        <HatchContext.Provider value={hatch ? 'p5-hatch-cast' : null}>
          {hatch && <HatchPattern id="p5-hatch-cast" w={12} h={21.33} />}
          <rect width={W} height={H} fill={c(ROOM, 0)} />
          <Table option={option} light={light} />
          <rect y={1130} width={W} height={790} fill={c(ROOM, 0)} />
          {row.map(([who, face, k, pose], i) => (
            <Portrait
              key={who}
              who={who}
              option={option}
              cx={190 + i * 350}
              cy={1360}
              face={face}
              strength={k}
              pose={pose}
              light={light}
            />
          ))}
          {(['THE CHEAT', 'THE COPYCAT', 'THE SAINT'] as const).map((n, i) => (
            <text
              key={n}
              x={190 + i * 350}
              y={1560}
              fontFamily={font}
              fontWeight={800}
              fontSize={34}
              fill={INK}
              textAnchor="middle"
            >
              {n}
            </text>
          ))}
          <rect x={70} y={1640} width={940} height={170} rx={24} fill={INK} />
          <text
            x={540}
            y={1712}
            fontFamily={font}
            fontWeight={800}
            fontSize={74}
            fill={pick(GOLD, 0)}
            textAnchor="middle"
          >
            {finish === undefined ? option : finish === 0 ? 'NOW' : finish}
          </text>
          <text
            x={540}
            y={1775}
            fontFamily={font}
            fontWeight={800}
            fontSize={34}
            fill={PAPER}
            textAnchor="middle"
          >
            {finish === undefined ? NAMES[option] : FINISH_NAMES[finish]}
          </text>
        </HatchContext.Provider>
      </FinishContext.Provider>
    </TonedContext.Provider>
  );
}
