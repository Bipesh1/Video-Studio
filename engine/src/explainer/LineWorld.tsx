import type { Graphic } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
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
  WOAD,
  WRAP_1348,
  inArms,
  Lines as HighLines,
  old,
} from './PlagueKeyFrames';
import { DNA, DeathHand, House, ImmuneCell, blinkAt } from './PlagueWorld';
import type { JourneyShotBefore } from './PlagueWorld';
import { RZ, RZMotes } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';
import type { Limb, Look, Mood, Pose } from './RZPerson';

/**
 * The one-thread plague Short (2026-11-26, treatment.md of runs/2026-11-26-plague-line): ONE
 * place and ONE camera that never cuts, across the whole part. Biku found the first version
 * random; the opening test (one line, one camera) was "a bit better", and he approved the
 * rewritten story and its key frames.
 *
 * The place is the line of everyone you come from, laid out in depth: you at depth 0, each one
 * before you a step further back, each step `Q` times smaller, so flying along the line is one
 * smooth zoom. At its far end (depth 13 and on) is a town in 1348 at night, its crowd in the
 * street, and the smoke with red eyes behind the roofs. Under that street are the graves.
 *
 * Part 1 (l01 to l09):
 * - inside a window on your chest, one of your immune cells, the fingerprints of the Black Death
 *   pressed into it; out of the window to you in the dark; the line fades up behind you;
 * - the camera glides back along the line, the clothes growing older; each one turns and hands
 *   their light to the one in front;
 * - the town: the smoke rises; it rolls down the street and half of them sink and go dark, the
 *   windows behind them too; one woman still lit, holding her child; it passes over her;
 * - a window on her chest: one of her cells, a strand, one piece shining gold;
 * - down through the street into the ground: graves in three layers, read.
 *
 * The camera moves on the words (the shots' things): each move starts on its word and eases from
 * wherever the camera is to its own framing, so a word said early or late never makes it jump.
 */
type Journey = Extract<Graphic, { kind: 'journey' }>;
type Pt = [number, number];

const Q = 0.75;
const HORIZON = 560;
const NEAR = 1900;
const S = (d: number) => Q ** d;
/** The ground at depth d, in the frame's pixels when the camera is at rest at depth 0. */
const Y = (d: number) => HORIZON + (NEAR - HORIZON) * S(d);
const at = (d: number) => `translate(540 ${Y(d)}) scale(${S(d)})`;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// ---- the line ------------------------------------------------------------------------------------
/** From you back to 1348: today's clothes near you, coats, long dresses, veils at the far end. */
const ERAS: Look[] = [
  PEOPLE.son,
  PEOPLE.woman,
  PEOPLE.man,
  PEOPLE.grandmother,
  ERA_1900,
  { ...PEOPLE.mother, top: 'cardigan', bottom: 'skirt', long: true, bottomTone: MOSS },
  ERA_1700,
  old(PEOPLE.son, MOSS, undefined, false),
  old(PEOPLE.mother, WOAD, LINEN, true),
  ERA_1400,
  old(PEOPLE.woman, MOSS, LINEN, true),
  old(PEOPLE.son, BROWN, undefined, false),
  old(PEOPLE.grandmother, BROWN, LINEN, true),
];
const N = ERAS.length - 1;
const LINE = ERAS.map((look, i) => ({
  look,
  x: i === 0 ? 0 : (i % 2 ? -1 : 1) * 330 + 70 * Math.sin(i * 0.9),
}));
const chestY = (look: Look) => (look.age === 'old' ? -590 : look.sex === 'm' ? -640 : -615);
const YOU_CHEST = -640;

// ---- 1348 ----------------------------------------------------------------------------------------
const TOWN_D = 13.2;
/** The houses along the street: rows on both sides from the line's end back to the far roofs. */
const ROWS = Array.from({ length: 8 }, (_, i) => TOWN_D + 0.5 * i);
const STREET = 560;
/** Her: in the street, a little left of the middle. */
const HER = { d: 13.9, x: -150 };
const HER_CHEST: Pt = [HER.x + 6, -660];
const CROWD = [
  { d: 13.45, x: 480, falls: true },
  { d: 13.6, x: -470, falls: false },
  { d: 13.7, x: 300, falls: true },
  { d: 14.05, x: 360, falls: false },
  { d: 14.2, x: -380, falls: true },
  { d: 14.35, x: 60, falls: true },
  { d: 14.6, x: 280, falls: false },
  { d: 14.75, x: -200, falls: true },
  { d: 15.0, x: 420, falls: true },
  { d: 15.15, x: -60, falls: false },
  { d: 15.45, x: 200, falls: true },
  { d: 15.6, x: -400, falls: false },
  { d: 15.9, x: 40, falls: true },
  { d: 16.2, x: -220, falls: true },
  { d: 16.4, x: 330, falls: false },
].map((c, i) => ({
  ...c,
  look: TOWN[i % TOWN.length] as Look,
  yaw: (c.x < 0 ? 1 : -1) * (20 + 15 * rnd(i, 7701)),
}));
/** The smoke, behind the far roofs before it comes. */
const SMOKE_FAR = 18.2;

// ---- under the street ------------------------------------------------------------------------------
const BAND_Y = [400, 820, 1240];
const BAND_WORD = ['before', 'during', 'after'] as const;
const BAND_TEXT = ['BEFORE', 'DURING', 'AFTER'];
const GRAVE_X = [-960, -580, -200, 200, 580, 960];

// ---- poses ---------------------------------------------------------------------------------------
const L = (swing: number, spread: number, bend: number, across = 0): Limb => ({
  swing,
  spread,
  bend,
  across,
});
const lerpLimb = (a: Limb, b: Limb, u: number): Limb => ({
  swing: lerp(a.swing, b.swing, u),
  spread: lerp(a.spread, b.spread, u),
  bend: lerp(a.bend, b.bend, u),
  across: lerp(a.across ?? 0, b.across ?? 0, u),
});
const lerpPose = (a: Pose, b: Pose, u: number): Pose => ({
  lean: lerp(a.lean, b.lean, u),
  nod: lerp(a.nod, b.nod, u),
  headTurn: lerp(a.headTurn, b.headTurn, u),
  armNear: lerpLimb(a.armNear, b.armNear, u),
  armFar: lerpLimb(a.armFar, b.armFar, u),
  legNear: lerpLimb(a.legNear, b.legNear, u),
  legFar: lerpLimb(a.legFar, b.legFar, u),
  handNear: u < 0.5 ? a.handNear : b.handNear,
  handFar: u < 0.5 ? a.handFar : b.handFar,
});
/** Handing the light on: both hands out to the one in front. */
const GIVE: Pose = {
  ...POSES.stand,
  lean: 6,
  nod: 8,
  armNear: L(70, 10, 20),
  armFar: L(64, 6, 24),
  handNear: 'open',
  handFar: 'open',
};
const LOOK_UP: Pose = { ...POSES.stand, nod: -18 };
/** Lifting her child up to her face. */
const LIFT: Pose = {
  ...POSES.hold,
  nod: -2,
  armNear: L(46, 10, 72, 72),
  armFar: L(42, 12, 76, 66),
};
/** Turning to look back down the line. */
const LOOK_BACK: Pose = { ...POSES.stand, headTurn: 35, nod: -4 };
/** Your hand on your chest, looking down at the light. */
const HAND_ON_CHEST: Pose = {
  ...POSES.stand,
  nod: 20,
  armNear: L(30, 10, 100, 70),
  handNear: 'open',
};
/** Sinking to the knees, head down. */
const SINK: Pose = {
  ...POSES.stand,
  lean: 30,
  nod: 36,
  armNear: L(26, 12, 70),
  armFar: L(20, 10, 70),
  legNear: L(60, 4, 100),
  legFar: L(50, 6, 110),
};

// ---- the camera -------------------------------------------------------------------------------------
/** A framing: depth, the middle of the view in that depth's units, and the view's width there. */
type Key = [d: number, ox: number, oy: number, lw: number];
type Move = { on: string; delay: number; dur: number; to: Key };
/** The middle of your belly, for its window. */
const BELLY = -470;
const START: Key = [0, 0, YOU_CHEST, 36];
const MOVES: Move[] = [
  // out of the window on your chest to you, alone in the dark
  { on: 'pull', delay: 0, dur: 2.2, to: [0, 0, -620, 1000] },
  { on: 'line', delay: 0.2, dur: 3.2, to: [0, 0, -580, 1000] },
  // back along the line, over their shoulders
  { on: 'parents', delay: 0, dur: 4.0, to: [4.6, 0, -560, 950] },
  { on: 'centuries', delay: 0, dur: 3.4, to: [8.2, 0, -560, 950] },
  { on: 'child', delay: -0.6, dur: 3.6, to: [10.2, 0, -560, 980] },
  { on: 'broke', delay: 0.3, dur: 2.6, to: [11.2, 0, -560, 1050] },
  // 1348: the town at the line's end, up to the smoke, then wide as it rolls through
  { on: 'town', delay: -0.5, dur: 2.6, to: [12.6, 0, -580, 1300] },
  { on: 'smoke', delay: 0, dur: 1.8, to: [12.6, 0, -760, 1400] },
  { on: 'killed', delay: 0, dur: 2.6, to: [12.9, 0, -600, 1400] },
  // close on her; it passes over her
  { on: 'her', delay: 0, dur: 2.6, to: [HER.d, HER.x + 20, -560, 600] },
  { on: 'leave', delay: 0, dur: 2.4, to: [HER.d, HER.x + 10, -620, 470] },
  // into the window on her chest
  { on: 'window', delay: 0.15, dur: 1.9, to: [HER.d, HER_CHEST[0], HER_CHEST[1], 50] },
  // out of her window to her in the street, then down through it into the ground
  { on: 'ground', delay: 0, dur: 1.3, to: [HER.d, HER.x, -520, 760] },
  { on: 'ground', delay: 1.0, dur: 2.6, to: [HER.d, 0, 880, 1500] },
  { on: 'before', delay: 0, dur: 4.5, to: [HER.d, 0, 900, 1450] },
  // part 2: up out of the ground and back into her window, her cell at work
  { on: 'part2', delay: 0, dur: 1.1, to: [HER.d, HER.x + 6, -520, 700] },
  { on: 'part2', delay: 0.8, dur: 1.3, to: [HER.d, HER_CHEST[0], HER_CHEST[1], 55] },
  { on: 'two', delay: 0, dur: 1.6, to: [HER.d, HER_CHEST[0], HER_CHEST[1], 75] },
  // out to the street: the two rows of ten
  { on: 'rows', delay: 0, dur: 2.2, to: [13.3, 0, -600, 1400] },
  // dawn; close on her as the light goes into her child
  { on: 'dawn', delay: 0, dur: 2.6, to: [HER.d, HER.x + 30, -580, 900] },
  { on: 'lift', delay: 0, dur: 1.8, to: [HER.d, HER.x + 30, -610, 660] },
  // back down the line to you, ahead of the light
  { on: 'run', delay: 0, dur: 2.2, to: [0, 0, -700, 1150] },
  { on: 'front', delay: 0, dur: 2.0, to: [0, 0, -660, 900] },
  { on: 'chest', delay: -0.2, dur: 2.6, to: [0, 0, -640, 640] },
  // part 3: the price; back far enough to see the line and its far end
  { on: 'part3', delay: 0, dur: 2.0, to: [0, 0, -660, 760] },
  { on: 'price', delay: 0, dur: 2.2, to: [0, 0, -760, 1150] },
  // into the window on your belly: your own gut
  { on: 'crohns', delay: -0.2, dur: 1.9, to: [0, 0, BELLY, 52] },
  // close on one immune cell, its poster, and a gut cell
  { on: 'hunt', delay: -0.4, dur: 2.0, to: [0, 11, BELLY + 7, 30] },
  // out, and back down the line to the graves
  { on: 'agree', delay: 0, dur: 1.2, to: [0, 0, -700, 1100] },
  { on: 'agree', delay: 0.9, dur: 2.0, to: [HER.d - 0.4, 0, -620, 1300] },
  { on: 'agree', delay: 2.6, dur: 1.4, to: [HER.d, 0, 860, 1500] },
  { on: 'few', delay: -0.7, dur: 1.6, to: [HER.d, -600, 1000, 720] },
  { on: 'holds', delay: -1.5, dur: 1.6, to: [HER.d, 600, 620, 720] },
  // up and away, high over every line (the high view covers the climb)
  { on: 'rule', delay: 0, dur: 2.6, to: [HER.d, 0, -2600, 6000] },
  // under the high view, back to you; then it clears
  { on: 'look', delay: 0, dur: 0.05, to: [0, 0, -720, 1150] },
  { on: 'close', delay: -0.5, dur: 3.5, to: [0, 0, -700, 1000] },
];

function camAt(t: number, E: (name: string) => number): Key {
  let cur: Key = START;
  for (const m of MOVES) {
    const s0 = E(m.on) + m.delay;
    if (!(s0 <= t)) break;
    const u = smooth(clamp((t - s0) / m.dur));
    cur = [
      lerp(cur[0], m.to[0], u),
      lerp(cur[1], m.to[1], u),
      lerp(cur[2], m.to[2], u),
      Math.exp(lerp(Math.log(cur[3]), Math.log(m.to[3]), u)),
    ];
  }
  return cur;
}

/** The time of each thing's word, in seconds of the part (Infinity until it is said). */
function eventsOf(chain: readonly JourneyShotBefore[], fps: number) {
  const m = new Map<string, number>();
  chain.forEach((sh) =>
    sh.g.show.forEach((x, i) => {
      if (x.item !== 'begin') m.set(x.item, (sh.start + (sh.times[i] ?? 0)) / fps);
    }),
  );
  if (m.has('part2') || m.has('part3'))
    PART1.forEach((name) => {
      if (!m.has(name)) m.set(name, -1000);
    });
  if (m.has('part3'))
    PART2.forEach((name) => {
      if (!m.has(name)) m.set(name, -1000);
    });
  return (name: string) => m.get(name) ?? Infinity;
}
/** Part 2's things: in part 3 they happened long ago (dawn, the light in you, your hand on it). */
const PART2 = [
  'part2',
  'germ',
  'cut',
  'show',
  'immune',
  'poster',
  'two',
  'rows',
  'odds',
  'dawn',
  'lift',
  'run',
  'front',
  'chest',
];
/** Part 1's things: in part 2 they happened long ago (the town dark, her lit, the graves read). */
const PART1 = [
  'prints',
  'death',
  'pull',
  'line',
  'parents',
  'centuries',
  'child',
  'broke',
  'town',
  'smoke',
  'killed',
  'her',
  'lived',
  'leave',
  'window',
  'gene',
  'ground',
  'count',
  'london',
  'denmark',
  'before',
  'during',
  'after',
];

export function LinePicture({
  g,
  local,
  duration,
  times,
  clock,
  fps,
  width,
  height,
  before = [],
}: {
  g: Journey;
  local: number;
  duration: number;
  times: number[];
  clock: number;
  fps: number;
  width: number;
  height: number;
  before?: readonly JourneyShotBefore[];
}) {
  const id = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const E = eventsOf([...before, { g, start: clock - local, duration, times }], fps);
  const t = clock / fps;
  /** Seconds since a thing's word (negative before it). */
  const since = (name: string) => t - E(name);
  const on = (name: string, secs = 0.5, delay = 0) => smooth(clamp((since(name) - delay) / secs));

  const [cd, cox, coy, clw] = camAt(t, E);
  // a slow breath of the camera, so nothing ever holds quite still
  const sway = Math.sin(t * 0.37) * 0.012 * clw;
  const cs = S(cd);
  const cam = { cx: 540 + (cox + sway) * cs, cy: Y(cd) + coy * cs, w: clw * cs };
  const k = width / cam.w;
  const view = `translate(${width / 2 - cam.cx * k} ${height / 2 - cam.cy * k}) scale(${k})`;
  const horizonY = height / 2 + (HORIZON - cam.cy) * k;
  /** A point in a depth's units, in the frame's pixels. */
  const toScreen = (d: number, x: number, y: number): Pt => [
    width / 2 + (540 + x * S(d) - cam.cx) * k,
    height / 2 + (Y(d) + y * S(d) - cam.cy) * k,
  ];

  // ---- the story's clock --------------------------------------------------------------------------
  // your window: the cell, the prints, the smoke's ghost leaving; it closes into a light as we pull out
  const prints = on('prints', 0.4);
  const ghost = clamp(since('death') / 0.3 + 0.3) * (1 - on('death', 0.9, 0.5));
  const yourLens = 40 * (1 - on('pull', 0.5, 1.4));
  // the line fading up, one after another back into the dark
  const seenAt = (i: number) => (i === 0 ? 1 : on('line', 0.6, 0.09 * i));
  // the hand-over: from the far end forward, one to the next, until it reaches you
  const HAND = 2.6;
  const handAt = (i: number) => E('child') - 0.5 + ((N - i) / N) * HAND;
  // 1348: the smoke rises, then rolls down the street toward us and over her
  const rise = on('smoke', 1.6);
  const roll1 = on('killed', 3.4);
  const roll2 = on('her', 4.2, 0.4);
  const smokeD = lerp(lerp(SMOKE_FAR, 14.0, roll1), 13.1, roll2);
  const smokeY = lerp(-250, -1550, rise) + 620 * roll1 - 900 * roll2;
  const smokeGone = smooth(clamp((13.7 - smokeD) / 0.5));
  const eyes = rise;
  /** How far the smoke has passed something at depth d: 0 before it, 1 well past. */
  const passed = (d: number) => smooth(clamp((d - smokeD) / 0.6));
  // her window, opening on "Maybe", the gene shining on "gene"; closing as we go down
  const herLens = 40 * on('window', 0.7) * (1 - on('ground', 0.6));
  const gene = on('gene', 0.6);
  // part 2: her window again, big enough to fill the frame while we are inside it
  const win2 = 120 * on('part2', 0.7, 0.9) * (1 - on('rows', 0.6, 0.5));
  const rowsOn = on('rows', 0.8, 0.6) * (1 - on('dawn', 0.8, 0.7));
  const dawn = on('dawn', 3.2) * (1 - 0.35 * on('price', 2.0));
  const lift = on('lift', 1.0) * (1 - on('run', 1.0, 0.6));
  /** Where the light is on its run down the line: from her child (her depth) to you (0). */
  const od = lerp(HER.d, 0, smooth(clamp((since('run') - 0.2) / 3.6)));
  const running = since('run') > 0.2 && since('run') < 3.9;
  const youGlow =
    on('front', 0.4) * Math.exp(-Math.max(0, since('front')) / 2) + 0.3 * on('chest', 1);
  const handOn = on('chest', 1.0) * (1 - on('look', 1.0));
  // part 3: the price on your light; the window on your belly; the graves again; the high view
  const priceOn = on('price', 0.5);
  // seen only while the camera is out at your end of the line (on "price", and from "look")
  const farEyes =
    on('price', 0.8, 0.3) *
    (1 - on('close', 1.4)) *
    Math.max(1 - on('crohns', 0.3, -0.3), on('look', 0.8, 1.2));
  const w3 = 130 * on('crohns', 0.5) * (1 - on('agree', 0.5, 0.6));
  const turn = on('look', 1.4, 0.6);
  const high = on('rule', 1.4, 0.6) * (1 - on('look', 1.3, 0.25));
  // under the street (gone again as part 2 rises out of it)
  const soil = Math.max(
    on('ground', 1.0, 0.4) * (1 - on('part2', 1.2, 0.5)),
    on('agree', 0.8, 2.6) * (1 - on('rule', 1.0, 1.0)),
  );
  const part3 = since('part3') > 0;
  const scan = since('ground') - 1.6;

  // ---- drawables, far to near -----------------------------------------------------------------------
  const items: { d: number; node: ReactNode }[] = [];
  /** Whether a box in a depth's units shows in the frame at a readable size. */
  const onScreen = (d: number, x0: number, x1: number, y0: number, y1: number) => {
    const a = toScreen(d, x0, y0);
    const b = toScreen(d, x1, y1);
    return b[0] > -80 && a[0] < width + 80 && b[1] > -80 && a[1] < height + 80 && b[1] - a[1] > 3;
  };
  const fadeNear = (d: number) => smooth(clamp((d - cd + 0.35) / 0.3));
  const farFade = (d: number) => 1 - 0.75 * clamp((d - cd - 3) / 8);

  // the far roofs and the church tower behind the street
  if (onScreen(18.6, -3400, 3800, -2400, 0))
    items.push({
      d: 18.6,
      node: (
        <g key="roofs" transform={at(18.6)} opacity={farFade(18.6)}>
          <path
            d="M 360 0 L 360 -1500 L 560 -2300 L 760 -1500 L 760 0 Z"
            fill={mix(RZ.ink, RZ.far, 0.28)}
          />
          {Array.from({ length: 11 }, (_, i) => {
            const w = 560 + 200 * rnd(i, 7801);
            const x = -3300 + i * 640;
            return (
              <House
                key={i}
                x={x}
                y={0}
                w={w}
                h={1000 + 500 * rnd(i, 7802)}
                fog={0.35}
                dim={0.55}
                lamp={i % 3 === 1 ? 0 : 0.7 * (1 - passed(18.6 - 2.5))}
              />
            );
          })}
        </g>
      ),
    });
  // the smoke
  if (rise > 0 && smokeGone < 1 && onScreen(smokeD, -900, 900, smokeY - 700, smokeY + 900)) {
    items.push({
      d: smokeD + 0.05,
      node: (
        <g key="smoke" transform={at(smokeD)} opacity={(1 - smokeGone) * clamp(rise * 3)}>
          <CoverLight cx={0} cy={smokeY} r={1500} colour={RZ.her} strength={0.18 * eyes} />
          <DeathHand
            x={60 * Math.sin(t * 0.3)}
            y={smokeY + 20 * Math.sin(t * 0.8)}
            s={2.6}
            t={t}
            open={0.3 + 0.7 * eyes}
          />
          {/* its trailing dark, low over the street as it rolls */}
          {roll1 > 0 && (
            <CoverSoft amount={60}>
              <ellipse
                cx={0}
                cy={smokeY + 500}
                rx={1300}
                ry={420}
                fill={RZ.ink}
                opacity={0.5 * roll1}
              />
            </CoverSoft>
          )}
        </g>
      ),
    });
  }
  // the houses, on both sides of the street
  ROWS.forEach((d, r) => {
    if (d < cd - 0.35 || !onScreen(d, -STREET - 700, STREET + 700, -1500, 0)) return;
    const dark = passed(d);
    const w = 640;
    const h = 1250 + 120 * rnd(r, 7811);
    items.push({
      d: d + 0.01,
      node: (
        <g key={`row${r}`} transform={at(d)} opacity={fadeNear(d) * farFade(d)}>
          <House x={-STREET - w} y={0} w={w} h={h} dim={0.55} lamp={0.9 * (1 - dark)} />
          <House
            x={STREET}
            y={0}
            w={w}
            h={h * 0.94}
            dim={0.55}
            lamp={(r % 2 ? 0.7 : 0.95) * (1 - dark)}
            door={r === 2 ? 0.8 * (1 - dark) : 0}
          />
        </g>
      ),
    });
  });
  // the crowd in the street
  CROWD.forEach((c, i) => {
    const sink = c.falls ? passed(c.d) : 0;
    const near = smooth(clamp((c.d - cd + 0.02) / 0.25));
    if (near <= 0 || !onScreen(c.d, c.x - 160, c.x + 160, -820, 20)) return;
    const afraid = rise > 0.3 && sink < 0.5;
    items.push({
      d: c.d,
      node: (
        <g
          key={`c${i}`}
          transform={at(c.d)}
          opacity={near * farFade(c.d) * (1 - 0.15 * sink) * (1 - dawn * sink)}
        >
          <g transform={`translate(0 ${110 * sink})`}>
            <g style={{ filter: `brightness(${1 - 0.72 * sink})` }}>
              <RZPerson
                look={c.look}
                pose={lerpPose(afraid ? LOOK_UP : POSES.stand, SINK, sink)}
                yaw={c.yaw}
                mood={sink > 0.3 ? 'sad' : afraid ? (i % 2 ? 'fear' : 'worry') : 'calm'}
                gaze={afraid ? [c.x < 0 ? 0.5 : -0.5, -1.5] : [c.x < 0 ? 0.4 : -0.4, 0.2]}
                blink={blinkAt(t, i * 0.17)}
                t={t + i}
                x={c.x}
                ground={0}
                s={1}
              />
            </g>
            <Carried x={c.x} y={chestY(c.look)} r={14} on={0.85 * (1 - sink)} />
          </g>
        </g>
      ),
    });
  });
  // her, still lit, holding her child; the smoke passes over her
  if (onScreen(HER.d, HER.x - 200, HER.x + 200, -820, 20)) {
    const near = fadeNear(HER.d);
    const over = smooth(clamp(1 - Math.abs(smokeD - HER.d) / 0.7)) * (1 - smokeGone);
    const afraid = rise > 0.3 && smokeGone < 0.6;
    const mood: Mood = afraid ? 'fear' : since('her') > 0 ? 'calm' : 'worry';
    items.push({
      d: HER.d,
      node: (
        <g key="her" transform={at(HER.d)} opacity={near * farFade(HER.d)}>
          <CoverLight
            cx={HER_CHEST[0]}
            cy={HER_CHEST[1]}
            r={520}
            colour={RZ.light}
            strength={0.25 + 0.35 * on('her', 1)}
          />
          <RZPerson
            look={SURVIVOR}
            pose={lerpPose(
              { ...POSES.hold, nod: afraid ? -14 : 10, headTurn: afraid ? 16 : 0 },
              LIFT,
              lift,
            )}
            yaw={18}
            mood={dawn > 0.4 ? 'smile' : mood}
            gaze={afraid ? [1.0, -1.7] : [0.5, 1.1]}
            blink={blinkAt(t, 0.31)}
            t={t}
            x={HER.x}
            ground={0}
            s={1}
            held={inArms(
              t,
              0.2 + 0.3 * on('leave', 1) + 0.6 * on('lift', 0.5, 0.8) * (1 - on('run', 0.6, 0.2)),
              WRAP_1348,
            )}
          />
          <Carried x={HER_CHEST[0] - 30} y={-600} r={16 + 6 * over} on={1} />
          {herLens > 0 && <HerWindow id={`${id}h`} r={herLens} t={t} gene={gene} />}
          {win2 > 0 && <HerCells id={`${id}c`} r={win2} t={t} since={since} on={on} />}
          {/* the light from her chest into her child */}
          {since('lift') > 0 &&
            since('lift') < 1.0 &&
            (() => {
              const u = smooth(clamp(since('lift') / 0.9));
              const x = lerp(HER_CHEST[0] - 30, HER.x + 46, u);
              const y = lerp(-600, -585, u) - 90 * Math.sin(Math.PI * u);
              return (
                <g>
                  <CoverLight cx={x} cy={y} r={110} colour={RZ.light} strength={1} />
                  <circle cx={x} cy={y} r={11} fill={RZ.guardLight} />
                </g>
              );
            })()}
        </g>
      ),
    });
  }
  // the line, and you at its front
  LINE.forEach((p, i) => {
    const near = i - cd;
    if (near < -0.35 || !onScreen(i, p.x - 170, p.x + 170, -820, 20)) return;
    const seen = seenAt(i);
    if (seen <= 0) return;
    const fade = smooth(clamp((near + 0.35) / 0.3)) * farFade(i) * seen;
    const ha = handAt(i);
    const giving =
      i > 0 ? smooth(clamp((t - ha + 0.5) / 0.4)) * (1 - smooth(clamp((t - ha - 0.7) / 0.6))) : 0;
    const got = t > handAt(i + 1) ? Math.exp(-(t - handAt(i + 1)) / 0.5) : 0;
    const chest = chestY(p.look);
    const L0 = i === 0 ? (since('pull') > 1.2 ? 1 : 0) : 0.8;
    const flare = running ? Math.exp(-((od - i) ** 2) / 0.12) : 0;
    const light =
      (L0 + 0.8 * got + 0.9 * flare + (i === 0 ? 1.2 * youGlow : 0)) * (i === 0 ? 1 : seen);
    const you = i === 0;
    const pose = you
      ? since('line') > 1.5 && since('parents') < 0
        ? { ...POSES.stand, headTurn: 0, nod: -4 }
        : POSES.stand
      : lerpPose(
          POSES.stand,
          GIVE,
          Math.max(giving, running ? smooth(clamp(1 - Math.abs(od - i + 0.4) / 0.7)) : 0),
        );
    const youPose = you
      ? lerpPose(handOn > 0 ? lerpPose(pose, HAND_ON_CHEST, handOn) : pose, LOOK_BACK, turn)
      : pose;
    items.push({
      d: i,
      node: (
        <g key={`p${i}`} transform={at(i)} opacity={fade}>
          <CoverLight
            cx={p.x}
            cy={20}
            r={330}
            colour={RZ.light}
            strength={0.22 * Math.min(1, light)}
          />
          <RZPerson
            look={p.look}
            pose={youPose}
            yaw={you ? 70 * turn : (i % 2 ? 1 : -1) * 12}
            mood={
              you
                ? turn > 0.3
                  ? 'calm'
                  : priceOn > 0.3
                    ? 'worry'
                    : handOn > 0.3
                      ? 'wonder'
                      : 'calm'
                : got > 0.3 || flare > 0.3
                  ? 'smile'
                  : 'calm'
            }
            gaze={
              you ? (turn > 0.3 ? [1.4, -0.4] : [0, 0.2 + 1.4 * handOn]) : [i % 2 ? 0.3 : -0.3, 0.2]
            }
            blink={blinkAt(t, i * 0.13)}
            t={t + i}
            x={p.x}
            ground={0}
            s={1}
          />
          {(!you || yourLens <= 0) && (
            <Carried x={p.x} y={chest} r={10 + 6 * Math.min(1, light)} on={Math.min(1, light)} />
          )}
          {you && priceOn > 0 && (
            <g>
              <circle
                cx={0}
                cy={chest}
                r={26 + 26 * (1 - priceOn)}
                fill="none"
                stroke={RZ.her}
                strokeWidth={5}
                opacity={0.85 * priceOn}
              />
              <CoverLight cx={0} cy={chest} r={90} colour={RZ.her} strength={0.35 * priceOn} />
            </g>
          )}
          {you && w3 > 0 && <GutWindow id={`${id}g`} r={w3} t={t} since={since} on={on} />}
          {you && yourLens > 0 && (
            <YourWindow
              id={`${id}y`}
              r={yourLens}
              t={t}
              prints={prints}
              prints2={clamp((since('prints') - 0.2) / 0.4)}
              ghost={ghost}
              ghostGo={on('death', 0.8, 0.3)}
            />
          )}
        </g>
      ),
    });
    // the light on its way from this one to the one in front
    if (i > 0 && t > ha && t < handAt(i - 1)) {
      const q = LINE[i - 1]!;
      const u = (t - ha) / (handAt(i - 1) - ha);
      const a: Pt = [540 + (p.x + 40) * S(i), Y(i) + (chest + 60) * S(i)];
      const b: Pt = [540 + q.x * S(i - 1), Y(i - 1) + chestY(q.look) * S(i - 1)];
      const x = lerp(a[0], b[0], u);
      const y = lerp(a[1], b[1], u) - 90 * S(i - u) * Math.sin(Math.PI * u);
      const r = 230 * S(i - u);
      items.push({
        d: i - u - 0.01,
        node: (
          <g key={`orb${i}`} opacity={fadeNear(i - u)}>
            <CoverLight cx={x} cy={y} r={r} colour={RZ.light} strength={1} />
            <circle cx={x} cy={y} r={r * 0.09} fill={RZ.guardLight} />
          </g>
        ),
      });
    }
  });

  if (running && od > cd - 0.3) {
    const xAt = (d: number) => {
      if (d >= N) return lerp(LINE[N]!.x, HER.x + 46, (d - N) / (HER.d - N));
      const i0 = Math.floor(d);
      return lerp(LINE[i0]!.x, LINE[i0 + 1]!.x, d - i0);
    };
    const hop = od >= N ? 0 : Math.sin(Math.PI * (od - Math.floor(od)));
    const x = 540 + xAt(od) * S(od);
    const y = Y(od) + (-640 - 110 * hop) * S(od);
    const r = 300 * S(od);
    items.push({
      d: od - 0.01,
      node: (
        <g key="run" opacity={fadeNear(od)}>
          <CoverLight cx={x} cy={y} r={r} colour={RZ.light} strength={1} />
          <circle cx={x} cy={y} r={r * 0.08} fill={RZ.guardLight} />
        </g>
      ),
    });
  }
  // the sun, coming up behind the far roofs
  if (dawn > 0) {
    items.push({
      d: 19.5,
      node: (
        <g key="sun" transform={at(19.5)}>
          <CoverLight
            cx={900}
            cy={lerp(300, -1500, dawn)}
            r={4200}
            colour={RZ.light}
            strength={0.55 * dawn}
          />
          <circle
            cx={900}
            cy={lerp(300, -1500, dawn)}
            r={260}
            fill={RZ.guardLight}
            opacity={dawn}
          />
        </g>
      ),
    });
  }

  // under the street: the ground cut open, graves in three layers, read
  const under =
    soil > 0 ? (
      <g transform={at(HER.d)} opacity={soil}>
        <Underground id={`${id}u`} t={t} scan={scan} since={since} on={on} />
        {part3 && <Scientists t={t} since={since} on={on} />}
      </g>
    ) : null;

  // ---- labels, in the frame's own pixels --------------------------------------------------------------
  const label = (
    key: string,
    p: Pt,
    text: string,
    size: number,
    o: number,
    colour: string = RZ.lightSoft,
  ) =>
    o > 0 ? (
      <text
        key={key}
        x={p[0]}
        y={p[1]}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={size}
        fill={colour}
        stroke={RZ.ink}
        strokeWidth={size * 0.13}
        paintOrder="stroke"
        strokeLinejoin="round"
        opacity={o}
      >
        {text}
      </text>
    ) : null;
  const labels = soil > 0 && !part3 && (
    <g>
      {label(
        'count',
        toScreen(HER.d, 0, 120),
        'OVER 200 PEOPLE',
        64,
        on('count', 0.5) * soil,
        RZ.light,
      )}
      {label('london', toScreen(HER.d, -560, 215), 'LONDON', 48, on('london', 0.4) * soil)}
      {label('denmark', toScreen(HER.d, 560, 215), 'DENMARK', 48, on('denmark', 0.4) * soil)}
      {BAND_Y.map((y, b) =>
        label(
          `band${b}`,
          toScreen(HER.d, 0, y - 125),
          BAND_TEXT[b]!,
          54,
          on(BAND_WORD[b]!, 0.4),
          b === 1 ? RZ.her : RZ.lightSoft,
        ),
      )}
    </g>
  );

  return (
    <TonedContext.Provider value>
      <g>
        <defs>
          <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={mix(RZ.deep, mix(RZ.bgTop, RZ.far, 0.3), dawn)} />
            <stop
              offset="0.7"
              stopColor={mix(mix(RZ.bgLow, RZ.far, 0.2), mix(RZ.herLight, RZ.far, 0.5), dawn)}
            />
            <stop
              offset="1"
              stopColor={mix(mix(RZ.bgLow, RZ.far, 0.3), mix(RZ.lightSoft, RZ.herLight, 0.4), dawn)}
            />
          </linearGradient>
          <linearGradient id={`${id}ground`} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0"
              stopColor={mix(mix(RZ.bgLow, RZ.far, 0.3), mix(RZ.lightSoft, RZ.herLight, 0.4), dawn)}
            />
            <stop
              offset="0.1"
              stopColor={mix(mix(RZ.bgLow, RZ.floor, 0.5), mix(RZ.lightSoft, RZ.far, 0.6), dawn)}
            />
            <stop
              offset="0.25"
              stopColor={mix(mix(RZ.floor, RZ.deep, 0.35), mix(RZ.floor, RZ.far, 0.5), dawn)}
            />
            <stop
              offset="1"
              stopColor={mix(mix(RZ.floor, RZ.deep, 0.6), mix(RZ.floor, RZ.far, 0.2), dawn)}
            />
          </linearGradient>
        </defs>
        <rect
          width={width}
          height={Math.max(0, Math.min(height, horizonY))}
          fill={`url(#${id}sky)`}
        />
        <rect
          y={Math.max(0, Math.min(height, horizonY) - 3)}
          width={width}
          height={height}
          fill={`url(#${id}ground)`}
        />
        <CoverLight cx={width / 2} cy={horizonY} r={width * 0.9} colour={RZ.far} strength={0.35} />
        {dawn > 0 && (
          <CoverLight
            cx={width * 0.6}
            cy={horizonY}
            r={width * 1.3}
            colour={RZ.light}
            strength={0.3 * dawn}
          />
        )}
        <g transform={view}>
          {/* the town's warm glow, before the smoke puts it out */}
          <g transform={at(15)}>
            <CoverLight
              cx={0}
              cy={-500}
              r={2400}
              colour={RZ.light}
              strength={0.16 * (1 - passed(15))}
            />
          </g>
          {items.sort((a, b) => b.d - a.d).map((x) => x.node)}
          {under}
        </g>
        <RZMotes t={t} n={16} seed={2661} colour={RZ.lightSoft} />
        {labels}
        {soil > 0 && part3 && (
          <g>
            {label(
              'few',
              toScreen(HER.d, -630, 790),
              'TOO FEW TO BE SURE?',
              46,
              on('few', 0.4) * soil * (1 - on('rule', 0.4)),
              RZ.guardShade,
            )}
            {label(
              'holds',
              toScreen(HER.d, 630, 370),
              'IT STILL HOLDS',
              46,
              on('holds', 0.4) * soil * (1 - on('rule', 0.4)),
              RZ.light,
            )}
          </g>
        )}
        {/* the far end of the line: the eyes open again on "price", and close at the end */}
        {farEyes > 0 &&
          [-1, 1].map((k) => {
            const [ex, ey] = toScreen(15.5, 0, -1700);
            const x = ex + k * 30;
            return (
              <g key={k}>
                {/* a patch of the smoke behind them, so they show against the bright dawn */}
                {k === -1 && (
                  <CoverSoft amount={14}>
                    <ellipse
                      cx={ex}
                      cy={ey}
                      rx={78}
                      ry={42}
                      fill={RZ.ink}
                      opacity={0.85 * farEyes}
                    />
                  </CoverSoft>
                )}
                <CoverLight cx={x} cy={ey} r={60} colour={RZ.her} strength={0.9 * farEyes} />
                <ellipse cx={x} cy={ey} rx={16} ry={6 * farEyes} fill={RZ.her} opacity={farEyes} />
                <ellipse
                  cx={x}
                  cy={ey}
                  rx={9}
                  ry={3 * farEyes}
                  fill={RZ.herLight}
                  opacity={farEyes}
                />
              </g>
            );
          })}
        {high > 0 && (
          <g opacity={high}>
            <g
              transform={`translate(540 960) scale(${1.18 - 0.18 * on('rule', 4.0, 0.6)}) translate(-540 -960)`}
            >
              <HighLines t={t} />
            </g>
            {/* "marks": a wave of light along every line, from the far end to the front */}
            {since('marks') > 0 && since('marks') < 2.0 && (
              <CoverLight
                cx={540}
                cy={lerp(470, 2100, smooth(clamp(since('marks') / 1.8)))}
                r={700}
                colour={RZ.light}
                strength={0.5 * (1 - on('marks', 1.0, 1.0))}
              />
            )}
          </g>
        )}
        {rowsOn > 0 && (
          <Rows t={t} since={since} on={on} o={rowsOn} width={width} height={height} />
        )}
      </g>
    </TonedContext.Provider>
  );
}

/** The round window on your chest: one of your immune cells, the Black Death's fingerprints on it. */
function YourWindow({
  id,
  r,
  t,
  prints,
  prints2,
  ghost,
  ghostGo,
}: {
  id: string;
  r: number;
  t: number;
  prints: number;
  prints2: number;
  ghost: number;
  ghostGo: number;
}) {
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={YOU_CHEST} r={r} />
        </clipPath>
      </defs>
      <circle cx={0} cy={YOU_CHEST} r={r + 1.6} fill={RZ.glow} />
      <g clipPath={`url(#${id})`}>
        <rect x={-60} y={YOU_CHEST - 60} width={120} height={120} fill={RZ.cellsLow} />
        <CoverLight cx={0} cy={YOU_CHEST} r={70} colour={RZ.him} strength={0.5} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * 6.28 + 0.4 + 0.05 * t;
          const d = 30 + 6 * rnd(i, 6621);
          return (
            <circle
              key={i}
              cx={Math.cos(a) * d}
              cy={YOU_CHEST + Math.sin(a) * d * 1.25}
              r={6 + 3 * rnd(i, 6622)}
              fill={RZ.himShade}
              opacity={0.45}
            />
          );
        })}
        <g
          transform={`translate(${0.8 * Math.sin(t * 0.7)} ${YOU_CHEST + 0.8 * Math.sin(t * 1.1)}) rotate(${4 * Math.sin(t * 0.5)}) scale(0.085)`}
        >
          <ImmuneCell r={170} t={t} worried={ghost > 0.2} prints={prints} prints2={prints2} />
        </g>
        {ghost > 0 && (
          <g opacity={ghost}>
            <DeathHand x={12 + 14 * ghostGo} y={YOU_CHEST - 14 - 10 * ghostGo} s={0.03} t={t} />
          </g>
        )}
      </g>
    </g>
  );
}

/** The window on her chest: one of her cells, a strand in its middle, one piece of it gold. */
function HerWindow({ id, r, t, gene }: { id: string; r: number; t: number; gene: number }) {
  const [cx, cy] = HER_CHEST;
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 1.6} fill={RZ.glow} />
      <g clipPath={`url(#${id})`}>
        <rect x={cx - 60} y={cy - 60} width={120} height={120} fill={RZ.cellsLow} />
        <CoverLight cx={cx} cy={cy} r={70} colour={RZ.him} strength={0.4} />
        {/* the cell, its middle, and the strand in it */}
        <circle cx={cx} cy={cy} r={31} fill={mix(RZ.far, RZ.haze, 0.3)} />
        <circle cx={cx - 6} cy={cy - 6} r={27} fill={mix(RZ.far, RZ.haze, 0.5)} opacity={0.5} />
        <circle cx={cx} cy={cy} r={18} fill={mix(RZ.himCore, RZ.far, 0.3)} />
        <g transform={`translate(${cx} ${cy}) rotate(${-30 + 4 * Math.sin(t * 0.6)}) scale(0.1)`}>
          <DNA cx={0} cy={0} h={420} w={44} t={t * 0.5} />
          {gene > 0 && (
            <g>
              <CoverLight cx={0} cy={0} r={220} colour={RZ.light} strength={gene} />
              <rect
                x={-60}
                y={-34}
                width={120}
                height={68}
                rx={20}
                fill={RZ.light}
                opacity={gene}
              />
              <rect
                x={-44}
                y={-20}
                width={88}
                height={40}
                rx={14}
                fill={RZ.guardLight}
                opacity={gene}
              />
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

/** Under the street, in her depth's units: the ground cut open below the cobbles, graves in three
 * layers (before, during, after), a light reading along each, strands rising from the bones. */
function Underground({
  id,
  t,
  scan,
  since,
  on,
}: {
  id: string;
  t: number;
  scan: number;
  since: (name: string) => number;
  on: (name: string, secs?: number, delay?: number) => number;
}) {
  const edge = Array.from({ length: 41 }, (_, i) => {
    const x = -2400 + i * 120;
    return `${i ? 'L' : 'M'} ${x} ${10 + 14 * Math.sin(i * 1.7) + 8 * rnd(i, 7901)}`;
  }).join(' ');
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.herCore, RZ.deep, 0.45)} />
          <stop offset="0.5" stopColor={mix(RZ.herCore, RZ.deep, 0.62)} />
          <stop offset="1" stopColor={mix(RZ.herCore, RZ.deep, 0.78)} />
        </linearGradient>
      </defs>
      <path d={`${edge} L 2400 2600 L -2400 2600 Z`} fill={`url(#${id}s)`} />
      <path d={edge} fill="none" stroke={mix(RZ.herCore, RZ.stranger, 0.4)} strokeWidth={14} />
      {/* stones in the earth */}
      {Array.from({ length: 50 }, (_, i) => (
        <ellipse
          key={i}
          cx={-2200 + 4400 * rnd(i, 7911)}
          cy={120 + 2300 * rnd(i, 7912)}
          rx={14 + 22 * rnd(i, 7913)}
          ry={9 + 12 * rnd(i, 7914)}
          fill={mix(RZ.herCore, RZ.stranger, 0.25)}
          opacity={0.45}
        />
      ))}
      {BAND_Y.map((y, b) => {
        const lit = on(BAND_WORD[b]!, 0.5);
        // the reading light passes along this layer, one layer after another
        const sx = -1500 + 1000 * (scan - 1.1 * b);
        return (
          <g key={b}>
            <rect
              x={-1300}
              y={y - 110}
              width={2600}
              height={220}
              rx={60}
              fill={b === 1 ? RZ.herCore : RZ.floor}
              opacity={0.25 + 0.25 * lit}
            />
            {GRAVE_X.map((x, j) => {
              const read = scan > 0 ? smooth(clamp((sx - x) / 300)) : 0;
              const better = rnd(j + 10 * b, 7921) < (b === 2 ? 0.6 : 0.3);
              return (
                <g key={j}>
                  <Grave x={x + 30 * Math.sin(j + b)} y={y} flip={(j + b) % 2 === 0} />
                  {read > 0 && (
                    <g opacity={read}>
                      <g transform={`translate(${x} ${y - 100 - 50 * read}) scale(0.5)`}>
                        <DNA cx={0} cy={0} h={260} w={34} t={t + j} />
                      </g>
                      {better && since('after') > 0 && b === 2 && (
                        <CoverLight cx={x} cy={y - 140} r={160} colour={RZ.light} strength={0.6} />
                      )}
                    </g>
                  )}
                </g>
              );
            })}
            {scan > 1.1 * b && sx < 1600 && (
              <g>
                <CoverLight cx={sx} cy={y} r={360} colour={RZ.him} strength={0.55} />
                <rect
                  x={sx - 6}
                  y={y - 130}
                  width={12}
                  height={260}
                  rx={6}
                  fill={RZ.himLight}
                  opacity={0.8}
                />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** One grave seen from the side, in the earth: the cut, and the bones lying in it. */
function Grave({ x, y, flip }: { x: number; y: number; flip: boolean }) {
  const bone = RZ.guardShade;
  const f = flip ? -1 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${1.4 * f} 1.4)`}>
      <rect x={-125} y={-42} width={250} height={84} rx={36} fill={mix(RZ.herCore, RZ.ink, 0.55)} />
      <circle cx={-88} cy={0} r={20} fill={bone} />
      <circle cx={-94} cy={-4} r={5} fill={RZ.ink} />
      <path d="M -66 0 L 70 0" stroke={bone} strokeWidth={10} strokeLinecap="round" />
      {[-46, -30, -14].map((rx) => (
        <path
          key={rx}
          d={`M ${rx} -16 L ${rx} 16`}
          stroke={bone}
          strokeWidth={6}
          strokeLinecap="round"
        />
      ))}
      <path
        d="M 70 0 L 104 -12 M 70 0 L 106 12"
        stroke={bone}
        strokeWidth={8}
        strokeLinecap="round"
      />
      <path
        d="M -56 -8 L 10 -22 M -56 8 L 10 22"
        stroke={bone}
        strokeWidth={6}
        strokeLinecap="round"
        opacity={0.8}
      />
    </g>
  );
}

// ---- part 2: inside her cell ----------------------------------------------------------------------

type On = (name: string, secs?: number, delay?: number) => number;

/** One body cell in the cell world's units: its skin, its middle, the strand in the middle; the
 * better version's piece shines gold, the other's is grey. */
function CellBody({
  x,
  y,
  r,
  gold,
  t,
  wobble = 0,
}: {
  x: number;
  y: number;
  r: number;
  gold: boolean;
  t: number;
  wobble?: number;
}) {
  const wx = wobble * 14 * Math.sin(t * 9);
  return (
    <g transform={`translate(${x + wx} ${y})`}>
      <CoverLight
        cx={0}
        cy={0}
        r={r * 1.5}
        colour={gold ? RZ.light : RZ.him}
        strength={gold ? 0.3 : 0.18}
      />
      <circle cx={0} cy={0} r={r} fill={mix(RZ.far, RZ.haze, 0.3)} />
      <circle
        cx={-r * 0.12}
        cy={-r * 0.12}
        r={r * 0.86}
        fill={mix(RZ.far, RZ.haze, 0.5)}
        opacity={0.5}
      />
      <circle
        cx={0}
        cy={0}
        r={r}
        fill="none"
        stroke={mix(RZ.haze, RZ.guard, 0.5)}
        strokeWidth={10}
        opacity={0.7}
      />
      <circle cx={0} cy={0} r={r * 0.45} fill={mix(RZ.himCore, RZ.far, 0.3)} />
      <g transform={`rotate(${-30 + 4 * Math.sin(t * 0.6)})`}>
        <DNA cx={0} cy={0} h={r * 0.75} w={r * 0.08} t={t * 0.5} />
        {gold ? (
          <g>
            <CoverLight cx={0} cy={0} r={r * 0.4} colour={RZ.light} strength={0.9} />
            <rect
              x={-r * 0.1}
              y={-r * 0.055}
              width={r * 0.2}
              height={r * 0.11}
              rx={r * 0.03}
              fill={RZ.light}
            />
          </g>
        ) : (
          <rect
            x={-r * 0.1}
            y={-r * 0.055}
            width={r * 0.2}
            height={r * 0.11}
            rx={r * 0.03}
            fill={RZ.strangerShade}
          />
        )}
      </g>
    </g>
  );
}

/** A germ's piece pinned up on a cell like a wanted poster. */
function Wanted({
  x,
  y,
  s,
  o,
  rot = 0,
}: {
  x: number;
  y: number;
  s: number;
  o: number;
  rot?: number;
}) {
  if (o <= 0 || s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-95} y={-120} width={190} height={240} rx={10} fill={RZ.guard} />
      <rect
        x={-95}
        y={-120}
        width={190}
        height={240}
        rx={10}
        fill="none"
        stroke={RZ.guardShade}
        strokeWidth={8}
      />
      <text
        x={0}
        y={-72}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={900}
        fontSize={38}
        fill={RZ.herCore}
      >
        WANTED
      </text>
      <ellipse cx={0} cy={20} rx={52} ry={42} fill={RZ.ink} />
      <path d="M -34 10 L -8 20 L -34 26 Z" fill={RZ.her} />
      <path d="M 34 10 L 8 20 L 34 26 Z" fill={RZ.her} />
      <circle cx={0} cy={-126} r={10} fill={RZ.herShade} />
    </g>
  );
}

/** l10 and l11, inside the window on her chest (in her depth's units; the cell world inside is
 * 20 times finer). Her cell catches a germ, cuts it into pieces and pins one up like a wanted
 * poster; her immune cells come, read it, and race off after the germ. Then two cells side by
 * side: hers, the better version, cutting fast and covered in posters; the other one slow. */
function HerCells({
  id,
  r,
  t,
  since,
  on,
}: {
  id: string;
  r: number;
  t: number;
  since: (n: string) => number;
  on: On;
}) {
  const [cx, cy] = HER_CHEST;
  const settle = on('part2', 1.4, 0.6);
  const two = on('two', 1.2);
  // her cell: from filling the window (as in part 1) to its place, then to the right
  const herX = lerp(0, 330, two);
  const herY = lerp(0, 250, settle);
  const herR = lerp(lerp(620, 400, settle), 300, two);
  const scene1 = 1 - on('two', 0.6);
  // the germ, caught on its skin, then cut into pieces
  const grab = on('germ', 1.0);
  const cut = on('cut', 0.4);
  const surface: Pt = [herX + herR * 0.68, herY - herR * 0.68];
  const germAt: Pt = [lerp(760, surface[0], grab), lerp(-1050, surface[1], grab)];
  const show = on('show', 0.7);
  const posterAt: Pt = [herX, herY - herR - 135];
  // her immune cells: up from below to the poster, then away after the germ
  const come = on('immune', 1.3);
  const chase = smooth(clamp((since('poster') - 0.3) / 1.2));
  const police: Pt[] = [
    [-230, posterAt[1] + 40],
    [0, posterAt[1] - 230],
    [230, posterAt[1] + 40],
  ];
  const from: Pt[] = [
    [-560, 1300],
    [0, 1450],
    [560, 1300],
  ];
  // the other version, beside hers
  const otherX = lerp(-1300, -330, two);
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={r + 1.6} fill={RZ.glow} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${cx} ${cy}) scale(0.05)`}>
          <rect x={-3000} y={-3000} width={6000} height={6000} fill={RZ.cellsLow} />
          <CoverLight cx={0} cy={0} r={1800} colour={RZ.him} strength={0.35} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * 6.28 + 0.03 * t;
            const d = 1300 + 500 * rnd(i, 8101);
            return (
              <circle
                key={i}
                cx={Math.cos(a) * d}
                cy={Math.sin(a) * d * 1.4}
                r={120 + 90 * rnd(i, 8102)}
                fill={RZ.himShade}
                opacity={0.3}
              />
            );
          })}
          {two > 0 && <CellBody x={otherX} y={250} r={300} gold={false} t={t} wobble={0.6 * two} />}
          <CellBody x={herX} y={herY} r={herR} gold t={t} />
          {/* scene 1: one germ caught, cut, posted, and the police */}
          {scene1 > 0 && (
            <g opacity={scene1}>
              {grab > 0 && cut < 1 && (
                <g opacity={1 - cut}>
                  <DeathHand x={germAt[0]} y={germAt[1]} s={0.22} t={t} open={1} />
                </g>
              )}
              {cut > 0 && (
                <g>
                  <CoverLight
                    cx={surface[0]}
                    cy={surface[1]}
                    r={260}
                    colour={RZ.guardLight}
                    strength={0.9 * (1 - on('cut', 0.8, 0.2))}
                  />
                  {[0, 1, 2, 3].map((j) => {
                    const to: Pt =
                      j === 0 && show > 0
                        ? [
                            lerp(herX - 60, posterAt[0], show),
                            lerp(herY - herR * 0.3, posterAt[1] + 20, show),
                          ]
                        : [herX - 150 + j * 90, herY - herR * 0.3 + 30 * Math.sin(j * 2)];
                    const px = lerp(surface[0], to[0], cut);
                    const py = lerp(surface[1], to[1], cut);
                    return j === 0 && show > 0.6 ? null : (
                      <g key={j}>
                        <ellipse cx={px} cy={py} rx={26} ry={20} fill={RZ.ink} />
                        <circle cx={px + 8} cy={py - 4} r={5} fill={RZ.her} />
                      </g>
                    );
                  })}
                </g>
              )}
              <Wanted
                x={posterAt[0]}
                y={posterAt[1]}
                s={0.6 + 0.4 * show}
                o={smooth(clamp((show - 0.4) / 0.4))}
              />
              {/* the next germ, that the police go after */}
              {come > 0 && (
                <g opacity={come}>
                  <DeathHand
                    x={lerp(380, 1500, chase)}
                    y={lerp(-820, -1900, chase)}
                    s={0.2}
                    t={t + 2}
                    open={1}
                  />
                </g>
              )}
              {come > 0 &&
                police.map((q, j) => {
                  const x = lerp(from[j]![0], q[0], come) + chase * (1700 - q[0]) * (0.8 + 0.2 * j);
                  const y = lerp(from[j]![1], q[1], come) + chase * (-1900 - q[1]);
                  return (
                    <g
                      key={j}
                      transform={`translate(${x} ${y}) rotate(${8 * Math.sin(t * 2 + j)}) scale(0.55)`}
                    >
                      <ImmuneCell r={170} t={t + j} worried={chase > 0} prints={0} prints2={0} />
                    </g>
                  );
                })}
            </g>
          )}
          {/* scene 2: hers, quick and covered in posters; the other, slow, a germ still whole on it */}
          {two > 0 && (
            <g opacity={two}>
              {[0, 1, 2].map((j) => {
                const a = -2.3 + j * 0.8;
                const o = on('two', 0.3, 0.6 + 0.45 * j);
                return (
                  <Wanted
                    key={j}
                    x={herX + Math.cos(a) * (herR + 95)}
                    y={herY + Math.sin(a) * (herR + 95)}
                    s={0.55}
                    o={o}
                    rot={(a + Math.PI / 2) * 30}
                  />
                );
              })}
              <DeathHand x={otherX + 230} y={250 - 230} s={0.2} t={t} open={1} />
              <Wanted x={otherX} y={250 - 300 - 90} s={0.55} o={on('two', 0.4, 2.8)} />
              {[
                ['BETTER VERSION', herX, RZ.light] as const,
                ['OTHER VERSION', otherX, RZ.guardShade] as const,
              ].map(([text, x, colour]) => (
                <text
                  key={text}
                  x={x}
                  y={250 - 300 - 300}
                  textAnchor="middle"
                  fontFamily={font}
                  fontWeight={800}
                  fontSize={70}
                  fill={colour}
                  stroke={RZ.ink}
                  strokeWidth={9}
                  paintOrder="stroke"
                  opacity={on('two', 0.5, 0.4)}
                >
                  {text}
                </text>
              ))}
            </g>
          )}
        </g>
      </g>
    </g>
  );
}

// ---- part 2: two rows of ten ------------------------------------------------------------------------

/** Who dies in each row as the smoke passes: 5 of 10 without the better version, 3 of 10 with a
 * copy from both parents (about forty percent more of them live: 7 against 5). */
const ROW_DIES = [
  [0, 2, 3, 6, 8],
  [1, 5, 8],
];

/** l11, in the frame's own pixels over the dimmed street: a row of ten without the better
 * version, a row of ten with a copy from both parents (two gold sparks each); the smoke passes
 * through both; 5 of 10 live in the first, 7 of 10 in the second. */
function Rows({
  t,
  since,
  on,
  o,
  width,
  height,
}: {
  t: number;
  since: (n: string) => number;
  on: On;
  o: number;
  width: number;
  height: number;
}) {
  const s = 0.42;
  const feet = [770, 1220];
  const xs = Array.from({ length: 10 }, (_, i) => 108 + i * 96);
  const smokeX = lerp(width + 450, -550, smooth(clamp(since('odds') / 2.8)));
  const smokeOn = since('odds') > 0 && since('odds') < 3.2;
  const badge = on('odds', 0.4, 1.9);
  const sparks = on('rows', 0.6, 1.0);
  const text = (
    x: number,
    y: number,
    str: string,
    anchor: 'start' | 'end',
    size: number,
    colour: string,
    op: number,
  ) => (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={font}
      fontWeight={800}
      fontSize={size}
      fill={colour}
      stroke={RZ.ink}
      strokeWidth={size * 0.13}
      paintOrder="stroke"
      strokeLinejoin="round"
      opacity={op}
    >
      {str}
    </text>
  );
  return (
    <g opacity={o}>
      <rect width={width} height={height} fill={RZ.deep} opacity={0.82} />
      {feet.map((fy, r) => (
        <g key={r}>
          {text(
            56,
            fy - 370,
            r === 0 ? 'NO COPY' : 'A COPY FROM BOTH PARENTS',
            'start',
            40,
            r === 0 ? RZ.guardShade : RZ.light,
            1,
          )}
          {text(
            width - 56,
            fy - 370,
            r === 0 ? '5 OF 10 LIVE' : '7 OF 10 LIVE',
            'end',
            52,
            r === 0 ? RZ.lightSoft : RZ.light,
            badge,
          )}
          {xs.map((x, i) => {
            const dies = ROW_DIES[r]!.includes(i);
            const sink = dies ? smooth(clamp((x - smokeX - 40) / 160)) : 0;
            const near = smokeOn && Math.abs(x - smokeX) < 260;
            const look = TOWN[(i + 3 * r) % TOWN.length] as Look;
            const chest = fy + chestY(look) * s;
            return (
              <g key={i} opacity={1 - 0.15 * sink}>
                <g transform={`translate(0 ${46 * sink})`}>
                  <g style={{ filter: `brightness(${1 - 0.72 * sink})` }}>
                    <RZPerson
                      look={look}
                      pose={lerpPose(near ? LOOK_UP : POSES.stand, SINK, sink)}
                      yaw={(i % 2 ? 1 : -1) * 12}
                      mood={sink > 0.3 ? 'sad' : near ? 'fear' : 'calm'}
                      gaze={near ? [0.4, -1.2] : [0, 0.3]}
                      blink={blinkAt(t, i * 0.19 + r * 0.4)}
                      t={t + i}
                      x={x}
                      ground={fy}
                      s={s}
                    />
                  </g>
                  <Carried x={x} y={chest} r={6} on={0.8 * (1 - sink)} />
                  {r === 1 && sparks > 0 && (
                    <g opacity={1 - sink}>
                      {[-1, 1].map((k) => {
                        const sy = lerp(chest - 140, chest, sparks);
                        return (
                          <g key={k}>
                            <CoverLight
                              cx={x + 13 * k}
                              cy={sy}
                              r={26}
                              colour={RZ.light}
                              strength={1}
                            />
                            <circle cx={x + 13 * k} cy={sy} r={5} fill={RZ.light} />
                          </g>
                        );
                      })}
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      ))}
      {smokeOn && (
        <g>
          <CoverSoft amount={30}>
            <ellipse
              cx={smokeX + 250}
              cy={(feet[0]! + feet[1]!) / 2 - 150}
              rx={420}
              ry={560}
              fill={RZ.ink}
              opacity={0.55}
            />
          </CoverSoft>
          <DeathHand x={smokeX} y={(feet[0]! + feet[1]!) / 2 - 230} s={1.1} t={t} open={1} />
        </g>
      )}
    </g>
  );
}

// ---- part 3: inside your gut ------------------------------------------------------------------------

const FOLD_X = [-650, -390, -130, 130, 390, 650];
/** The folds your immune cells strike on "attacks"; the one the searcher mistakes on "wrong". */
const STRUCK = [0, 2, 5];
const MISTAKEN = 4;
const FOLD_TIP = 150;

/** A burst where a blow lands. */
function Hit({ x, y, o }: { x: number; y: number; o: number }) {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <CoverLight cx={x} cy={y} r={190} colour={RZ.guardLight} strength={0.9} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * 6.28 + 0.3;
        return (
          <path
            key={i}
            d={`M ${x + Math.cos(a) * 60} ${y + Math.sin(a) * 60} L ${x + Math.cos(a) * 120} ${y + Math.sin(a) * 120}`}
            stroke={RZ.guardLight}
            strokeWidth={12}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
}

/** One fold of your gut lining, with a face: worried, then hurt when it is struck. */
function Fold({ x, sore, t, k }: { x: number; sore: number; t: number; k: number }) {
  const tip = FOLD_TIP + 14 * Math.sin(t * 1.3 + k);
  const sway = 8 * Math.sin(t * 1.1 + k * 0.7);
  const fill = mix(mix(RZ.herLight, RZ.her, 0.35), RZ.herShade, 0.7 * sore);
  const d = `M ${x - 105} 1150 L ${x - 105 + sway * 0.3} ${tip + 105} Q ${x - 105 + sway} ${tip} ${x + sway} ${tip} Q ${x + 105 + sway} ${tip} ${x + 105 + sway * 0.3} ${tip + 105} L ${x + 105} 1150 Z`;
  const fx = x + sway;
  const ey = tip + 120;
  return (
    <g>
      {sore > 0 && (
        <CoverLight cx={fx} cy={tip + 160} r={260} colour={RZ.her} strength={0.7 * sore} />
      )}
      <path d={d} fill={fill} />
      <path
        d={`M ${x - 70 + sway * 0.5} ${tip + 120} Q ${x - 80 + sway} ${tip + 40} ${fx - 20} ${tip + 30}`}
        stroke={mix(RZ.herLight, RZ.guardLight, 0.5)}
        strokeWidth={14}
        strokeLinecap="round"
        fill="none"
        opacity={0.45}
      />
      {sore < 0.5 ? (
        <g>
          <ellipse cx={fx - 30} cy={ey} rx={11} ry={14} fill={RZ.ink} />
          <ellipse cx={fx + 30} cy={ey} rx={11} ry={14} fill={RZ.ink} />
          <path
            d={`M ${fx - 48} ${ey - 30} L ${fx - 16} ${ey - 40}`}
            stroke={RZ.herCore}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d={`M ${fx + 48} ${ey - 30} L ${fx + 16} ${ey - 40}`}
            stroke={RZ.herCore}
            strokeWidth={7}
            strokeLinecap="round"
          />
        </g>
      ) : (
        <g stroke={RZ.ink} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d={`M ${fx - 44} ${ey - 8} L ${fx - 18} ${ey} L ${fx - 44} ${ey + 8}`} />
          <path d={`M ${fx + 44} ${ey - 8} L ${fx + 18} ${ey} L ${fx + 44} ${ey + 8}`} />
          <path d={`M ${fx - 20} ${ey + 50} Q ${fx} ${ey + 36} ${fx + 20} ${ey + 50}`} />
        </g>
      )}
    </g>
  );
}

/** l15 and l16, inside a window on your belly (its world 20 times finer): the folds of your gut
 * lining; your immune cells dive at them and strike, and they turn sore; then one immune cell
 * holds its wanted poster up beside a gut cell, looks from one to the other, and pounces on the
 * gut cell, while the real germ slips away behind it. */
function GutWindow({
  id,
  r,
  t,
  since,
  on,
}: {
  id: string;
  r: number;
  t: number;
  since: (n: string) => number;
  on: On;
}) {
  const searchIn = on('hunt', 1.2);
  const pounce = on('wrong', 0.45, 0.2);
  const look = searchIn * (1 - pounce);
  const sx = lerp(lerp(-700, 60, searchIn), 300, pounce);
  const sy = lerp(lerp(-200, 110, searchIn), 230, pounce);
  const slip = smooth(clamp((since('wrong') - 0.1) / 1.4));
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <circle cx={0} cy={BELLY} r={r} />
        </clipPath>
      </defs>
      <circle cx={0} cy={BELLY} r={r + 1.6} fill={RZ.glow} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(0 ${BELLY}) scale(0.05)`}>
          <rect
            x={-3000}
            y={-3000}
            width={6000}
            height={6000}
            fill={mix(RZ.herCore, RZ.deep, 0.45)}
          />
          <CoverLight cx={0} cy={300} r={1600} colour={RZ.her} strength={0.3} />
          {/* bits drifting in the gut above the folds */}
          <CoverSoft amount={10}>
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse
                key={i}
                cx={-800 + 1600 * rnd(i, 8301) + 40 * Math.sin(t * 0.5 + i)}
                cy={-850 + 850 * rnd(i, 8302) + 30 * Math.cos(t * 0.4 + i)}
                rx={40 + 50 * rnd(i, 8303)}
                ry={30 + 30 * rnd(i, 8304)}
                fill={mix(RZ.herLight, RZ.her, 0.5)}
                opacity={0.22}
              />
            ))}
          </CoverSoft>
          {FOLD_X.map((x, k) => {
            const j = STRUCK.indexOf(k);
            const sore =
              j >= 0
                ? on('attack', 0.5, 0.55 + 0.25 * j)
                : k === MISTAKEN
                  ? on('wrong', 0.4, 0.5)
                  : 0;
            return <Fold key={k} x={x} sore={sore} t={t} k={k} />;
          })}
          {/* your immune cells, diving at the folds */}
          {STRUCK.map((k, j) => {
            const u = on('attack', 0.55 + 0.25 * j);
            if (u <= 0) return null;
            const x = FOLD_X[k]!;
            const y = lerp(-1000, FOLD_TIP - 70, u) - 30 * Math.sin(t * 3 + j) * u;
            const hitO = clamp(1 - (since('attack') - 0.55 - 0.25 * j) / 0.5) * (u >= 1 ? 1 : 0);
            return (
              <g key={k}>
                <g
                  transform={`translate(${x} ${y}) rotate(${10 * Math.sin(t * 4 + j)}) scale(0.5)`}
                >
                  <ImmuneCell r={170} t={t + j} worried={false} prints={0} prints2={0} />
                </g>
                <Hit x={x} y={FOLD_TIP + 40} o={hitO} />
              </g>
            );
          })}
          {/* the real germ, slipping away while it looks the other way */}
          {searchIn > 0 && (
            <g opacity={searchIn * (1 - 0.6 * slip)}>
              <DeathHand
                x={lerp(80, -800, slip)}
                y={lerp(-260, -950, slip)}
                s={0.18}
                t={t}
                open={1}
              />
            </g>
          )}
          {/* the searcher with its poster, looking from the poster to the gut cell, then pouncing */}
          {searchIn > 0 && (
            <g>
              <Wanted
                x={lerp(sx + 170, sx + 60, pounce)}
                y={sy + 60}
                s={0.5}
                o={1 - pounce}
                rot={-8 + 10 * look * Math.sin(t * 3)}
              />
              <g
                transform={`translate(${sx} ${sy}) rotate(${look * 14 * Math.sin(t * 3)}) scale(0.5)`}
              >
                <ImmuneCell r={170} t={t + 5} worried={pounce > 0.5} prints={0} prints2={0} />
              </g>
              <Hit
                x={FOLD_X[MISTAKEN]!}
                y={FOLD_TIP + 110}
                o={clamp(1 - (since('wrong') - 0.65) / 0.5) * (pounce >= 1 ? 1 : 0)}
              />
            </g>
          )}
          <text
            x={0}
            y={-640}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={74}
            fill={RZ.herLight}
            stroke={RZ.ink}
            strokeWidth={10}
            paintOrder="stroke"
            opacity={on('crohns', 0.5, 0.6) * (1 - on('attack', 0.4))}
          >
            YOUR GUT
          </text>
        </g>
      </g>
    </g>
  );
}

// ---- part 3: the scientists in the graves -----------------------------------------------------------

const COAT = { fill: RZ.guard, shade: RZ.guardShade, light: RZ.guardLight };
const SCI: Look[] = [
  { ...PEOPLE.woman, top: 'coat', topTone: COAT },
  { ...PEOPLE.man, top: 'coat', topTone: COAT },
  { ...PEOPLE.son, top: 'coat', topTone: COAT },
  { ...PEOPLE.mother, top: 'coat', topTone: COAT, bottom: 'trousers' },
];

/** l17, among the graves (her depth's units): two small groups with lamps. On the left, over a
 * small tray of bones, two shake their heads; on the right, one points at a strand rising from a
 * grave. */
function Scientists({ t, since, on }: { t: number; since: (n: string) => number; on: On }) {
  const o = on('agree', 0.8, 1.8);
  if (o <= 0) return null;
  const shake = on('few', 0.3) * (1 - on('few', 0.5, 2.4));
  const point = on('holds', 0.5);
  const lamp = (x: number, y: number) => (
    <g>
      <CoverLight cx={x} cy={y - 40} r={260} colour={RZ.light} strength={0.8} />
      <rect x={x - 16} y={y - 64} width={32} height={46} rx={6} fill={RZ.lightSoft} />
      <rect x={x - 20} y={y - 70} width={40} height={10} rx={4} fill={RZ.ink} />
      <rect x={x - 20} y={y - 20} width={40} height={10} rx={4} fill={RZ.ink} />
    </g>
  );
  const s = 0.42;
  return (
    <g opacity={o}>
      {/* left: a tray of a few bones, and doubt */}
      {lamp(-850, 1150)}
      <rect x={-680} y={1128} width={110} height={22} rx={6} fill={mix(RZ.herCore, RZ.ink, 0.3)} />
      <circle cx={-660} cy={1122} r={10} fill={RZ.guardShade} />
      <path
        d="M -640 1124 L -590 1120"
        stroke={RZ.guardShade}
        strokeWidth={7}
        strokeLinecap="round"
      />
      {[-760, -500].map((x, j) => (
        <RZPerson
          key={x}
          look={SCI[j]!}
          pose={{ ...POSES.stand, nod: 10, headTurn: 28 * shake * Math.sin(t * 7 + j) }}
          yaw={j ? -30 : 30}
          mood={since('few') > 0 ? 'worry' : 'focus'}
          gaze={[j ? -0.6 : 0.6, 0.8]}
          blink={blinkAt(t, 0.4 + j * 0.3)}
          t={t + j}
          x={x}
          ground={1150}
          s={s}
        />
      ))}
      {/* right: one points at the glowing strand */}
      {lamp(850, 740)}
      {[540, 720].map((x, j) => (
        <RZPerson
          key={x}
          look={SCI[2 + j]!}
          pose={j === 0 ? lerpPose(POSES.stand, POSES.point, point) : POSES.stand}
          yaw={j === 0 ? 35 : -30}
          mood={since('holds') > 0 ? 'smile' : 'focus'}
          gaze={[j ? -0.6 : 0.6, -0.6]}
          blink={blinkAt(t, 0.9 + j * 0.3)}
          t={t + 3 + j}
          x={x}
          ground={740}
          s={s}
        />
      ))}
    </g>
  );
}
