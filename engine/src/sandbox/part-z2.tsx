import { useCurrentFrame } from 'remotion';
import cheatCard from '../../../characters/cheat.json';
import copycatCard from '../../../characters/copycat.json';
import saintCard from '../../../characters/saint.json';
import words from '../../../runs/2026-11-08-dilemma-movement-test/words.json';
import { Blended } from '../explainer/Blend';
import { clamp, outBack, smooth } from '../explainer/Journey';
import { EXPRESSIONS, blendFace, faceAtStrength } from '../face/expressions';
import type { ExpressionName } from '../face/expressions';
import { VIEWER_FONT } from '../overlays/text';
import { Character } from '../rig/Character';
import type { CharacterProps } from '../rig/Character';
import { blinkAt, withLife } from '../rig/life';
import { poseAt } from '../rig/pose';
import type { Pace, Pose } from '../rig/pose';
import { ELBOW_DOWN } from '../rig/ik';
import { vec } from '../rig/math';
import { crossArms, headTilt, rubHands, stand } from '../rig/poses';
import { FinishContext, TonedContext } from '../rig/tone';
import dilemmaTokens from '../../../styles/dilemma/tokens.json';
import { accent, lighten, mix, pick, shade, tokens } from '../tokens';
import { outfitFrom } from '../wardrobe/garments';
import type { Clothes } from '../wardrobe/garments';
import type { Identity } from '../wardrobe/types';

/**
 * The Dilemma Table's movement test (2026-11-08). Biku chose to redraw the players (look 2) and
 * asked that "those drawings and movement shouldn't look AI", then "move on with the test". Twelve
 * seconds at the Table, told by the Trainer's studio voice, built to the ten hand-made checks of
 * knowledge/playbooks/kurzgesagt-study.md: one light from the upper left, every shadow the same
 * way; detail on the players and the cards, the world plain; moves in beats (a hold, a wind-up,
 * a quick move that settles, a hold); things that land stop dead; a camera that moves only to
 * what is being said and then rests; faces that change after their cause. The voice and its
 * word times are in runs/2026-11-08-dilemma-movement-test/.
 */

const FPS = 30;
const W = 1080;
const font = `${VIEWER_FONT}, Arial, sans-serif`;
const SKY: readonly string[] = tokens.palettes['clear-day'] ?? [];
const ROOM: readonly string[] = tokens.palettes['warm-interior'] ?? [];
const GOLD = accent('gold');
const RED = accent('crimson');
const GREEN = accent('forest');
const INK = pick(accent('denim'), 1);
const PAPER = pick(accent('cream'), 0);
const c = (a: readonly string[], i: number) => a[i] ?? a[0] ?? PAPER;
/** The one light of the scene: the sky's pale edge on everyone's upper left. */
const LIGHT = lighten(c(SKY, 1), 0.5);

type Word = { line: string; w: string; t: number; e: number };
const WORDS = words.words as Word[];
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const when = (line: string, word: string): number =>
  WORDS.find((x) => x.line === line && bare(x.w).startsWith(word))?.t ??
  WORDS.find((x) => x.line === line)?.t ??
  0;
const T_COINS = when('t1', 'coins');
const T_EACH = when('t2', 'each');
const T_SHARE = when('t2', 'share');
const T_KEEP = when('t2', 'keep');
const T3 = when('t3', 'if');
const T_KEEPS = when('t3', 'keeps');
const T_ALL = when('t3', 'all');
export const MOVE_TEST_SECONDS = Math.ceil(words.seconds + 1);

type Card = { outfit: { clothes: Clothes }; identity: Identity; age?: string };
const cardOf = (card: unknown) => card as Card;
/** Showing a card: held up by the shoulder on your own side of the Table, not reached across it. */
const showCard: Pose = {
  ...stand,
  id: 'show-card',
  arms: {
    front: { reach: vec(0.55, 0.18), bend: ELBOW_DOWN, hand: 'grip', gripAxis: -90, thumb: 1 },
    back: { upper: -12, lower: 8 },
  },
};
/** A pace between snappy and gentle: a clear wind-up, a soft settle. */
const PACE: Pace = { slower: 1.4, overshoot: 0.6 };
const f = (s: number) => Math.round(s * FPS);

// ---- the camera: it rests, moves to what is said in under a second, and rests again

type Shot = { at: number; x: number; y: number; z: number };
const SHOTS: Shot[] = [
  { at: 0, x: 540, y: 1060, z: 1 },
  { at: T_COINS - 0.15, x: 540, y: 1190, z: 1.25 },
  { at: T_EACH - 0.1, x: 540, y: 1070, z: 1.02 },
  { at: T_KEEPS - 0.25, x: 380, y: 1090, z: 1.2 },
  { at: T_ALL + 0.15, x: 480, y: 1080, z: 1.08 },
];
const MOVE = 0.75;
function camera(t: number) {
  let cam = SHOTS[0] as Shot;
  for (let i = 1; i < SHOTS.length; i++) {
    const s = SHOTS[i] as Shot;
    if (t < s.at) break;
    const u = smooth(clamp((t - s.at) / MOVE));
    cam = {
      at: s.at,
      x: cam.x + (s.x - cam.x) * u,
      y: cam.y + (s.y - cam.y) * u,
      z: cam.z + (s.z - cam.z) * u,
    };
  }
  return cam;
}

// ---- the people

function Player({
  card,
  id,
  x,
  ground,
  head,
  keys,
  face,
  facing,
  look,
  frame,
  seed,
  prop,
}: {
  card: unknown;
  id: string;
  x: number;
  ground: number;
  head: number;
  keys: { frame: number; pose: Pose }[];
  face: CharacterProps['face'];
  facing: 'left' | 'right';
  look?: { x: number; y: number };
  frame: number;
  seed: number;
  prop?: CharacterProps['prop'];
}) {
  const k = cardOf(card);
  return (
    <Blended id={id} u={Math.min(2.2, head / 120)} light={LIGHT}>
      <Character
        x={x}
        groundY={ground}
        head={head}
        facing={facing}
        pose={withLife(poseAt(frame, keys, PACE), frame, FPS, seed)}
        face={face}
        eyeStyle="round"
        turn={0.3}
        blink={blinkAt(frame, FPS, seed)}
        identity={k.identity}
        outfit={outfitFrom(k.outfit.clothes, id)}
        {...(k.age === 'elder' ? { age: 'elder' as const } : {})}
        {...(look ? { lookAt: look } : {})}
        {...(prop ? { prop } : {})}
      />
    </Blended>
  );
}

/** A face held, then changed over half a second, a moment after its cause. */
const faceFrom = (a: ExpressionName, sa: number, b: ExpressionName, sb: number, u: number) =>
  blendFace(
    faceAtStrength(EXPRESSIONS[a], sa),
    faceAtStrength(EXPRESSIONS[b], sb),
    smooth(clamp(u)),
  );

/** A choice card, flat on the table or held up. */
function ChoiceCard({ word, colour, glow = 0 }: { word: string; colour: string; glow?: number }) {
  return (
    <g>
      {glow > 0 && (
        <rect
          x={-72}
          y={-48}
          width={144}
          height={96}
          rx={16}
          fill={pick(GOLD, 0)}
          opacity={0.55 * glow}
        />
      )}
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
/** The card in a hand: drawn in head units at the hand. */
const inHand =
  (word: string, colour: string, flip: boolean): CharacterProps['prop'] =>
  (hands) => (
    <g
      transform={`translate(${hands.front.center.x} ${hands.front.center.y - 0.2}) scale(${flip ? -0.0052 : 0.0052} 0.0052)`}
    >
      <ChoiceCard word={word} colour={colour} />
    </g>
  );

function Coin({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={5} rx={34} ry={12} fill={pick(GOLD, 1)} />
      <ellipse cx={0} cy={0} rx={34} ry={12} fill={pick(GOLD, 0)} />
      <ellipse cx={-8} cy={-3} rx={14} ry={4} fill={lighten(pick(GOLD, 0), 0.45)} />
    </g>
  );
}

// ---- the captions: two or three words a page, the stressed one gold

function Captions({ t }: { t: number }) {
  const pages: Word[][] = [];
  for (const w of WORDS) {
    const page = pages.at(-1);
    if (
      !page ||
      page.length >= 3 ||
      page[0]?.line !== w.line ||
      /[,.?]$/.test(page.at(-1)?.w ?? '')
    )
      pages.push([w]);
    else page.push(w);
  }
  const page = pages.filter((p) => (p[0]?.t ?? 0) - 0.05 <= t).at(-1);
  if (!page) return null;
  const end = (page.at(-1)?.e ?? 0) + 0.5;
  if (t > end) return null;
  return (
    <text
      x={540}
      y={1560}
      fontFamily={font}
      fontWeight={800}
      fontSize={64}
      textAnchor="middle"
      fill={PAPER}
      stroke={INK}
      strokeWidth={13}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {page.map((w, i) => (
        <tspan key={i} fill={/coins|share|keep|all/.test(bare(w.w)) ? pick(GOLD, 0) : PAPER}>
          {`${i ? ' ' : ''}${w.w}`}
        </tspan>
      ))}
    </text>
  );
}

/** `atT`: one still at that second; `finish`: the drawing level, the channel's own by default. */
export function DilemmaMoveTest({
  atT,
  finish = dilemmaTokens.figures.finish,
}: { atT?: number; finish?: number } = {}) {
  const current = useCurrentFrame();
  const frame = atT === undefined ? current : Math.round(atT * FPS);
  const t = frame / FPS;
  const cam = camera(t);
  const g = 1400;
  const head = 240;
  const top = g - 1.3 * head;

  // The Saint picks up SHARE as the line begins; the Cheat picks up KEEP on "keeps".
  const saintUp = t >= T3 + 0.15;
  const cheatUp = t >= T_KEEPS + 0.1;
  const saintKeys = [
    { frame: -1000, pose: headTilt },
    { frame: f(T3 + 0.15), pose: showCard },
  ];
  const cheatKeys = [
    { frame: -1000, pose: rubHands },
    { frame: f(T_KEEPS + 0.1), pose: showCard },
  ];
  // Faces after their causes: the Cheat's grin once the coins come; the Saint's fall a beat later.
  const cheatFace = faceFrom('neutral', 1, 'sly-grin', 0.7, (t - T_ALL - 0.2) / 0.5);
  const saintFace = faceFrom('happy', 0.4, 'sad', 0.55, (t - T_ALL - 0.55) / 0.5);
  const copyLook =
    t > T_ALL ? { x: -1, y: 0.4 } : t > T_KEEPS ? { x: -1, y: 0.1 } : { x: 0.3, y: 0.4 };

  // The two choices light up as they are named.
  const shareGlow = clamp((t - T_SHARE) / 0.25) * (1 - clamp((t - T_KEEP) / 0.3));
  const keepGlow = clamp((t - T_KEEP) / 0.25) * (1 - clamp((t - T3) / 0.3));

  // The coins: six in the middle; on "all" they slide to the Cheat one by one, hop and stop dead.
  const coins = Array.from({ length: 6 }, (_, i) => {
    const start = T_ALL + i * 0.07;
    const u = clamp((t - start) / 0.38);
    const e = 1 - (1 - u) ** 3;
    const x0 = 540;
    const y0 = top + 22 - i * 11;
    const x1 = 395;
    const y1 = top + 22 - i * 11;
    return { x: x0 + (x1 - x0) * e, y: y0 + (y1 - y0) * e - Math.sin(Math.PI * u) * 34, i };
  });
  const score = clamp((t - T_ALL - 0.45) / 0.3);

  return (
    <TonedContext.Provider value>
      <FinishContext.Provider value={finish}>
        <g>
          <defs>
            <linearGradient id="mt-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c(SKY, 0)} />
              <stop offset="1" stopColor={c(SKY, 1)} />
            </linearGradient>
            <radialGradient id="mt-sun" cx="0.15" cy="0.1" r="0.75">
              <stop offset="0" stopColor={lighten(c(SKY, 1), 0.6)} stopOpacity={0.9} />
              <stop offset="1" stopColor={c(SKY, 1)} stopOpacity={0} />
            </radialGradient>
          </defs>
          <rect width={W} height={1920} fill={c(SKY, 3)} />
          <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
            <rect x={-600} y={-400} width={2280} height={1700} fill="url(#mt-sky)" />
            <rect x={-600} y={-400} width={2280} height={1700} fill="url(#mt-sun)" />
            <path
              d="M -600 760 Q 240 640 560 720 Q 860 640 1680 700 L 1680 1300 L -600 1300 Z"
              fill={mix(c(SKY, 2), c(SKY, 1), 0.55)}
            />
            <path
              d="M -600 900 Q 300 830 620 880 Q 880 840 1680 880 L 1680 1300 L -600 1300 Z"
              fill={c(SKY, 2)}
            />
            <rect x={-600} y={1120} width={2280} height={1200} fill={c(SKY, 3)} />
            <rect x={-600} y={1560} width={2280} height={700} fill={shade(c(SKY, 3), 0.12)} />
            {/* tufts of grass near the camera, darker and bigger than the far ones */}
            {Array.from({ length: 26 }, (_, i) => {
              const x = -120 + ((i * 137) % 1320);
              const y = 1500 + ((i * 89) % 420);
              const k = 0.7 + ((i * 53) % 10) / 10;
              return (
                <path
                  key={i}
                  d={`M ${x - 18 * k} ${y} Q ${x - 10 * k} ${y - 30 * k} ${x - 4 * k} ${y - 46 * k} Q ${x} ${y - 20 * k} ${x + 4 * k} ${y} Q ${x + 12 * k} ${y - 34 * k} ${x + 22 * k} ${y - 40 * k} Q ${x + 16 * k} ${y - 12 * k} ${x + 14 * k} ${y} Z`}
                  fill={shade(c(SKY, 3), 0.18 + (i % 3) * 0.06)}
                />
              );
            })}
            {/* the shadows all fall to the right of the light */}
            <ellipse
              cx={560}
              cy={g + 10}
              rx={520}
              ry={30}
              fill={shade(c(SKY, 3), 0.3)}
              opacity={0.45}
            />
            {/* the Copycat watches from behind */}
            <Player
              card={copycatCard}
              id="mt-copycat"
              x={590}
              ground={g - 470}
              head={head * 0.48}
              keys={[{ frame: -1000, pose: crossArms }]}
              face={faceAtStrength(EXPRESSIONS.thinking, 0.4)}
              facing="right"
              look={copyLook}
              frame={frame}
              seed={7}
            />
            <Player
              card={cheatCard}
              id="mt-cheat"
              x={215}
              ground={g}
              head={head}
              keys={cheatKeys}
              face={cheatFace}
              facing="right"
              frame={frame}
              seed={3}
              {...(cheatUp ? { prop: inHand('KEEP', pick(RED, 0), false) } : {})}
            />
            <Player
              card={saintCard}
              id="mt-saint"
              x={865}
              ground={g}
              head={head}
              keys={saintKeys}
              face={saintFace}
              facing="left"
              look={t > T_ALL + 0.3 ? { x: 1, y: 0.5 } : { x: 1, y: 0.1 }}
              frame={frame}
              seed={11}
              {...(saintUp ? { prop: inHand('SHARE', pick(GREEN, 0), true) } : {})}
            />
            {/* the Table */}
            <path
              d={`M 330 ${top} L 750 ${top} L 790 ${top + 50} L 290 ${top + 50} Z`}
              fill={c(ROOM, 1)}
            />
            <path
              d={`M 350 ${top + 8} L 730 ${top + 8}`}
              stroke={lighten(c(ROOM, 1), 0.35)}
              strokeWidth={6}
            />
            <rect x={290} y={top + 50} width={500} height={32} fill={shade(c(ROOM, 1), 0.25)} />
            <rect
              x={330}
              y={top + 82}
              width={34}
              height={g - top - 82}
              fill={shade(c(ROOM, 2), 0.1)}
            />
            <rect
              x={716}
              y={top + 82}
              width={34}
              height={g - top - 82}
              fill={shade(c(ROOM, 2), 0.3)}
            />
            {/* each player's two cards; one leaves the table when it is picked up */}
            <g transform={`translate(348 ${top + 22}) rotate(-5) scale(0.8)`}>
              <ChoiceCard word="SHARE" colour={pick(GREEN, 0)} glow={shareGlow} />
            </g>
            {!cheatUp && (
              <g transform={`translate(450 ${top + 26}) rotate(4) scale(0.8)`}>
                <ChoiceCard word="KEEP" colour={pick(RED, 0)} glow={keepGlow} />
              </g>
            )}
            {!saintUp && (
              <g transform={`translate(630 ${top + 26}) rotate(-4) scale(0.8)`}>
                <ChoiceCard word="SHARE" colour={pick(GREEN, 0)} glow={shareGlow} />
              </g>
            )}
            <g transform={`translate(732 ${top + 22}) rotate(5) scale(0.8)`}>
              <ChoiceCard word="KEEP" colour={pick(RED, 0)} glow={keepGlow} />
            </g>
            {coins.map((co) => (
              <Coin key={co.i} x={co.x} y={co.y} />
            ))}
            {/* the score over each player, once the coins have landed */}
            {score > 0 && (
              <g opacity={score}>
                {[
                  { x: 215, n: '6', col: pick(GOLD, 0) },
                  { x: 865, n: '0', col: PAPER },
                ].map((s) => (
                  <g
                    key={s.x}
                    transform={`translate(${s.x} ${g - 3.75 * head}) scale(${0.8 + 0.2 * outBack(score)})`}
                  >
                    <rect x={-58} y={-44} width={116} height={78} rx={39} fill={INK} />
                    <text
                      x={0}
                      y={14}
                      fontFamily={font}
                      fontWeight={800}
                      fontSize={48}
                      fill={s.col}
                      textAnchor="middle"
                    >
                      {s.n}
                    </text>
                  </g>
                ))}
              </g>
            )}
          </g>
          <Captions t={t} />
        </g>
      </FinishContext.Provider>
    </TonedContext.Provider>
  );
}
