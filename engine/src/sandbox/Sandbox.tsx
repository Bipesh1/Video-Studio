import { CloudFullSheet, CloudOptionsSheet, MistOptionsSheet } from '../explainer/JupiterCloudLook';
import { InsideOptionsSheet } from '../explainer/JupiterInsideLook';
import { RocketShotSheet } from '../explainer/JupiterRocketShot';
import { DilemmaArenaVideo, DilemmaWorldVideo } from './part-v';
import { DrawingLookSheet, DrawingPeopleSheet } from './part-w';
import { SmallsTest } from './part-x';
import { AlaskaTest } from './part-y';
import { HaitiThumb } from '../explainer/HaitiWorld';
import { DilemmaCastLook } from './part-z';
import { DilemmaMoveTest } from './part-z2';
import { ChannelBrand } from './part-z4';
import { SoilThumb } from '../explainer/SoilWorld';
import { BiteThumb } from '../explainer/BiteWorld';
import { MotherCover } from '../explainer/MotherCover';
import { MoonCover } from '../explainer/MoonCover';
import { DrawLook } from '../explainer/DrawLook';
import { FaceLook } from '../explainer/FaceLook';
import { RuleZeroLook } from '../explainer/RuleZeroLook';
import { RZSheet } from '../explainer/RZSheets';
import { RZDiveDemo } from '../explainer/RZDiveDemo';
import { PlagueOpenTest } from '../explainer/PlagueOpenTest';
import { PlagueKeyFrames } from '../explainer/PlagueKeyFrames';
import { PoseTest } from '../explainer/PoseTest';
import { PlagueCover } from '../explainer/PlagueCover';
import { JupiterKeyFrames } from '../explainer/JupiterKeyFrames';
import { JupiterLook, JupiterLookSample } from '../explainer/JupiterLook';
import { JupiterShipOptions } from '../explainer/JupiterShipOptions';
import { Jupiter3DTest } from '../explainer/Jupiter3D';
import { MetalOptionsSheet } from '../explainer/JupiterMetal';
import { RZMotherDemo } from '../explainer/RZMotherDemo';
import { MoonLook } from '../explainer/MoonLook';
import { StoryDemo } from '../explainer/StoryDemo';
import { EmotionDemo } from '../explainer/EmotionDemo';
import { BiteCover } from '../explainer/BiteCover';
import { CellsTest } from './part-z3';
import { MemoryThumb } from '../explainer/MemoryWorld';
import { FinePrintLooksBSheet, FinePrintLooksSheet } from './part-o';
import { MotionLooksSheet } from './part-p';
import { IsoMotionVideo, IsoPalettesSheet } from './part-q';
import { JourneyTestVideo } from './part-r';
import { CatchLookThumb, CatchLookVideo } from './part-t';
import { MascotSheetVideo } from './part-u';
import { SunsetLookVideo } from './part-s';
import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { EXPRESSIONS, EXPRESSION_NAMES, faceAt } from '../face/expressions';
import type { ExpressionName } from '../face/expressions';
import { HEAD_TURNS } from '../face/layout';
import { talkAt } from '../face/talk';
import type { WordTiming } from '../face/talk';
import type { EyeStyle } from '../face/types';
import { body } from '../rig/body';
import { Character } from '../rig/Character';
import type { CharacterProps } from '../rig/Character';
import { Hand, handTransform } from '../rig/Hand';
import type { HandStyle } from '../rig/Hand';
import { blinkAt, gazeAt, withLife } from '../rig/life';
import { add, fromDown, mul, smoothstep, vec } from '../rig/math';
import { poseAt, resolvePose } from '../rig/pose';
import type { Pose } from '../rig/pose';
import { PHASE1_POSES, handsUp, holdObject, point, shrug, stand, wave } from '../rig/poses';
import { computeSkeleton } from '../rig/skeleton';
import type { Facing, HandShape } from '../rig/types';
import { walkAt } from '../rig/walk';
import { ink, lineWeights, palette, pick, tokens, white } from '../tokens';
import { Rod } from './Rod';
import { BG_SHEETS, CostumeSheet, AtmosVideo, HairTurnsSheet, IdentitySheet } from './part-b';
import { AgesSheet, ClothesSheet, CostumesBSheet, PeopleSheet, VillagersSheet } from './part-c';
import { PosesBSheet } from './part-d';
import { MoodsVideo, MouthsSheet, PolishVideo, TurnStepsSheet } from './part-e';
import { MovesASheet, MovesBSheet, ShoesSheet, SkirtsSheet } from './part-f';
import { EffectsSheet } from './part-g';
import { ActionVideo } from './part-h';
import { PropsInUseSheet, PropsSheet } from './part-i';
import { PlacesSheet } from './part-j';
import { BackViewsSheet, FramingSheet } from './part-k';
import { StoryVideo, TitlesSheet } from './part-l';
import { TableLooksBSheet, TableLooksSheet } from './part-m';
import { TableFacesSheet, TableRowsSheet, TableShotsSheet, TrainerLooksSheet } from './part-n';
import type { SandboxBg, SheetName } from './sheets';
import { WIDE_SHEETS } from './sheets';

export type SandboxProps = { sheet: SheetName; bg: SandboxBg };

export type Colors = { base: string; ground: string; label: string };

/** Sandbox backgrounds are flat palette fields with no outlines (Style 5.1). */
const colorsFor = (bg: SandboxBg): Colors =>
  bg === 'dark'
    ? {
        base: pick(palette('storm-slate'), 1),
        ground: pick(palette('storm-slate'), 0),
        label: white,
      }
    : { base: pick(palette('cold-dawn'), 1), ground: pick(palette('cold-dawn'), 0), label: ink };

const W = 1080;
const H = 1920;
const SEED = 4182;

export const Label = ({
  x,
  y,
  c,
  children,
}: {
  x: number;
  y: number;
  c: Colors;
  children: ReactNode;
}) => (
  <text
    x={x}
    y={y}
    textAnchor="middle"
    fontFamily="Arial, Helvetica, sans-serif"
    fontWeight={700}
    fontSize={30}
    fill={c.label}
  >
    {children}
  </text>
);

const standHead = computeSkeleton(resolvePose(stand)).head;

/** A head-and-shoulders crop of a standing character, centered in a cell. */
export function Bust({
  id,
  cx,
  cy,
  w,
  h,
  head,
  expression,
  turn = 0,
  facing = 'right',
  eyeStyle = 'round',
  lookAt,
  extra: more = {},
}: {
  extra?: Partial<CharacterProps>;
  id: string;
  cx: number;
  cy: number;
  w: number;
  h: number;
  head: number;
  expression: ExpressionName;
  turn?: number;
  facing?: Facing;
  eyeStyle?: EyeStyle;
  lookAt?: CharacterProps['lookAt'];
}) {
  const sign = facing === 'left' ? -1 : 1;
  const extra: Partial<CharacterProps> = lookAt ? { lookAt } : {};
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <rect x={cx - w / 2} y={cy - h / 2} width={w} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <Character
          x={cx - standHead.x * head * sign}
          groundY={cy - 30 - standHead.y * head}
          head={head}
          facing={facing}
          pose={resolvePose(stand)}
          face={EXPRESSIONS[expression]}
          turn={turn}
          eyeStyle={eyeStyle}
          {...extra}
          {...more}
        />
      </g>
    </g>
  );
}

function ExpressionsSheet({ c }: { c: Colors }) {
  const cols = 3;
  const cw = W / cols;
  const ch = 384;
  return (
    <>
      {EXPRESSION_NAMES.map((name, i) => {
        const cx = cw * (i % cols) + cw / 2;
        const top = ch * Math.floor(i / cols);
        return (
          <g key={name}>
            <Bust
              id={`x-${i}`}
              cx={cx}
              cy={top + 172}
              w={cw - 16}
              h={326}
              head={185}
              expression={name}
            />
            <Label x={cx} y={top + 366} c={c}>
              {name}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function TurnsSheet({ c }: { c: Colors }) {
  const turns = Object.entries(HEAD_TURNS).map(
    ([n, t]) => [n === 'three-quarter' ? '3/4' : n, t] as const,
  );
  const rows: Array<{
    label: string;
    expression: ExpressionName;
    facing: Facing;
    eyeStyle?: EyeStyle;
    look?: boolean;
  }> = [
    { label: 'facing right', expression: 'neutral', facing: 'right' },
    { label: 'facing left', expression: 'happy', facing: 'left' },
    { label: 'stern eyes', expression: 'angry', facing: 'right', eyeStyle: 'stern' },
    { label: 'look up-left', expression: 'afraid', facing: 'right', look: true },
  ];
  const cw = W / 3;
  const ch = 480;
  return (
    <>
      {rows.map((row, r) =>
        turns.map(([turnName, turn], k) => {
          const cx = cw * k + cw / 2;
          const top = ch * r;
          const look = row.look ? { lookAt: vec(-3, -6) } : {};
          return (
            <g key={`${r}-${k}`}>
              <Bust
                id={`t-${r}-${k}`}
                cx={cx}
                cy={top + 215}
                w={cw - 16}
                h={410}
                head={230}
                expression={row.expression}
                turn={turn}
                facing={row.facing}
                eyeStyle={row.eyeStyle ?? 'round'}
                {...look}
              />
              <Label x={cx} y={top + 455} c={c}>
                {`${turnName}, ${row.label}`}
              </Label>
            </g>
          );
        }),
      )}
    </>
  );
}

const POSE_FACES: Record<string, { expression: ExpressionName; turn: number }> = {
  stand: { expression: 'neutral', turn: 0 },
  wave: { expression: 'happy', turn: 0 },
  point: { expression: 'determined', turn: 0.5 },
  shrug: { expression: 'thinking', turn: 0 },
  'hands-up': { expression: 'afraid', turn: 0 },
  'hold-object': { expression: 'smug', turn: 0.5 },
  'hands-over-mouth': { expression: 'horrified', turn: 0 },
};

const rodProp: CharacterProps['prop'] = (hands) =>
  hands.front.hand.shape === 'grip' ? <Rod frame={hands.front} /> : null;

function PosesSheet({ c }: { c: Colors }) {
  const cw = W / 2;
  const ch = 480;
  return (
    <>
      {PHASE1_POSES.map((pose: Pose, i) => {
        const cx = cw * (i % 2) + cw / 2;
        const top = ch * Math.floor(i / 2);
        const groundY = top + 440;
        const f = POSE_FACES[pose.id] ?? { expression: 'neutral' as const, turn: 0 };
        return (
          <g key={pose.id}>
            <rect
              x={cw * (i % 2) + 8}
              y={groundY}
              width={cw - 16}
              height={ch - 450}
              fill={c.ground}
            />
            <Character
              x={cx}
              groundY={groundY}
              head={90}
              pose={resolvePose(pose)}
              face={EXPRESSIONS[f.expression]}
              turn={f.turn}
              prop={rodProp}
            />
            <Label x={cx} y={top + 36} c={c}>
              {pose.id}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function HandsSheet({ c }: { c: Colors }) {
  const shapes: Array<{ shape: HandShape; forearm: number; label: string }> = [
    { shape: 'mitten', forearm: 20, label: 'resting' },
    { shape: 'grip', forearm: 70, label: 'holding' },
    { shape: 'point', forearm: 90, label: 'pointing' },
  ];
  const styles: HandStyle[] = ['bare', 'glove'];
  const scale = 560;
  const cw = W / 3;
  return (
    <>
      {styles.map((style, r) =>
        shapes.map((s, k) => {
          const cx = cw * k + cw / 2;
          const cy = 420 + r * 700;
          const dir = fromDown(s.forearm);
          const center = vec(0, 0);
          const wrist = add(center, mul(dir, -body.handReach));
          const elbow = add(wrist, mul(dir, -0.22));
          const hand =
            s.shape === 'grip'
              ? { shape: s.shape, thumb: 1 as const, gripAxis: -90 }
              : { shape: s.shape, thumb: 1 as const };
          return (
            <g key={`${r}-${k}`}>
              <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
                <polyline
                  points={`${elbow.x},${elbow.y} ${wrist.x},${wrist.y}`}
                  fill="none"
                  stroke={ink}
                  strokeWidth={lineWeights.limb}
                  strokeLinecap={tokens.line.cap}
                />
                {s.shape === 'grip' && (
                  <Rod frame={{ center, forearm: s.forearm, hand }} length={0.9} />
                )}
                <Hand
                  shape={s.shape}
                  style={style}
                  thumb={1}
                  transform={handTransform(center, s.forearm, hand)}
                />
              </g>
              <Label x={cx} y={cy + 300} c={c}>
                {`${style}, ${s.label}`}
              </Label>
            </g>
          );
        }),
      )}
    </>
  );
}

function WalkStripSheet({ c }: { c: Colors }) {
  const cols = 4;
  const cw = W / cols;
  const head = 82;
  return (
    <>
      {Array.from({ length: 8 }, (_, i) => {
        const cx = cw * (i % cols) + cw / 2;
        const row = Math.floor(i / cols);
        const groundY = 620 + row * 760;
        const w = walkAt(i / 8);
        return (
          <g key={i}>
            <rect x={cw * (i % cols) + 6} y={groundY} width={cw - 12} height={90} fill={c.ground} />
            <Character
              x={cx - w.pose.rootX * head}
              groundY={groundY}
              head={head}
              pose={w.pose}
              face={EXPRESSIONS.determined}
              turn={1}
            />
            <Label x={cx} y={groundY + 150} c={c}>
              {`phase ${i}/8`}
            </Label>
          </g>
        );
      })}
    </>
  );
}

function WalkVideo({ c }: { c: Colors }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const groundY = 1350;
  const w = walkAt(frame / fps);
  return (
    <>
      <rect x={0} y={groundY} width={W} height={H - groundY} fill={c.ground} />
      <Character
        x={60}
        groundY={groundY}
        head={150}
        pose={w.pose}
        face={EXPRESSIONS.determined}
        turn={1}
        blink={blinkAt(frame, fps, SEED)}
      />
    </>
  );
}

const MOTION_POSES = [stand, wave, point, shrug, handsUp, holdObject, stand];
const MOTION_FACES: ExpressionName[] = [
  'neutral',
  'happy',
  'determined',
  'thinking',
  'afraid',
  'smug',
  'neutral',
];
const MOTION_TURNS = [0, 0, 0.5, 0, 0, 0.5, 0];
const MOTION_WORDS: WordTiming[] = [
  { startMs: 1100, endMs: 1450, text: 'Pay' },
  { startMs: 1550, endMs: 2050, text: 'me' },
  { startMs: 2150, endMs: 2500, text: 'for' },
  { startMs: 2600, endMs: 2950, text: 'moonlight' },
];

function MotionVideo({ c }: { c: Colors }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = 30;
  const poseKeys = MOTION_POSES.map((pose, i) => ({ frame: i * step, pose }));
  const faceKeys = MOTION_FACES.map((expression, i) => ({ frame: i * step, expression }));
  const k = Math.min(Math.floor(frame / step), MOTION_TURNS.length - 1);
  const prevTurn = MOTION_TURNS[k - 1] ?? MOTION_TURNS[0] ?? 0;
  const turnNow = MOTION_TURNS[k] ?? 0;
  const turn = prevTurn + (turnNow - prevTurn) * smoothstep((frame - k * step) / 4);
  const pose = withLife(poseAt(frame, poseKeys), frame, fps, SEED);
  const groundY = 1350;
  return (
    <>
      <rect x={0} y={groundY} width={W} height={H - groundY} fill={c.ground} />
      <Character
        x={540}
        groundY={groundY}
        head={190}
        pose={pose}
        face={faceAt(frame, faceKeys)}
        turn={turn}
        blink={blinkAt(frame, fps, SEED)}
        gaze={gazeAt(frame, fps, SEED)}
        talk={talkAt(frame, fps, MOTION_WORDS)}
        prop={rodProp}
      />
    </>
  );
}

/** One composition for drawing and checking assets (Part 2, section 5: src/sandbox). */
export const Sandbox = ({ sheet, bg }: SandboxProps) => {
  const c = colorsFor(bg);
  const content: Record<SheetName, ReactNode> = {
    expressions: <ExpressionsSheet c={c} />,
    turns: <TurnsSheet c={c} />,
    poses: <PosesSheet c={c} />,
    hands: <HandsSheet c={c} />,
    'walk-strip': <WalkStripSheet c={c} />,
    'bg-simple': <BG_SHEETS.Simple />,
    'bg-atmospheric': <BG_SHEETS.Atmospheric />,
    'bg-palettes': <BG_SHEETS.Palettes c={c} />,
    costume: <CostumeSheet c={c} />,
    identity: <IdentitySheet c={c} />,
    'hair-turns': <HairTurnsSheet c={c} />,
    atmos: <AtmosVideo />,
    'new-expressions': <BG_SHEETS.NewExpressions />,
    clothes: <ClothesSheet c={c} />,
    'costumes-b': <CostumesBSheet c={c} />,
    ages: <AgesSheet c={c} />,
    people: <PeopleSheet c={c} />,
    'poses-b': <PosesBSheet c={c} />,
    mouths: <MouthsSheet c={c} />,
    villagers: <VillagersSheet c={c} />,
    'moves-a': <MovesASheet c={c} />,
    'moves-b': <MovesBSheet c={c} />,
    effects: <EffectsSheet c={c} />,
    'turn-steps': <TurnStepsSheet c={c} />,
    shoes: <ShoesSheet c={c} />,
    skirts: <SkirtsSheet c={c} />,
    props: <PropsSheet c={c} />,
    'props-in-use': <PropsInUseSheet c={c} />,
    places: <PlacesSheet c={c} />,
    framing: <FramingSheet c={c} />,
    'back-views': <BackViewsSheet c={c} />,
    titles: <TitlesSheet />,
    'table-looks': <TableLooksSheet />,
    'table-looks-b': <TableLooksBSheet />,
    'table-faces': <TableFacesSheet />,
    'table-shots': <TableShotsSheet />,
    'trainer-looks': <TrainerLooksSheet />,
    'table-rows': <TableRowsSheet />,
    'fine-print-looks': <FinePrintLooksSheet />,
    'fine-print-looks-b': <FinePrintLooksBSheet />,
    'motion-looks': <MotionLooksSheet />,
    'iso-palettes': <IsoPalettesSheet />,
    walk: <WalkVideo c={c} />,
    motion: <MotionVideo c={c} />,
    polish: <PolishVideo c={c} />,
    moods: <MoodsVideo c={c} />,
    action: <ActionVideo />,
    story: <StoryVideo />,
    'iso-motion': <IsoMotionVideo palette="ocean" />,
    journey: <JourneyTestVideo />,
    'sunset-look-0': <SunsetLookVideo polish={0} />,
    'sunset-look-1': <SunsetLookVideo polish={1} />,
    'sunset-look-2': <SunsetLookVideo polish={2} />,
    'sunset-look-3': <SunsetLookVideo polish={3} />,
    'story-demo': <StoryDemo />,
    'emotion-demo': <EmotionDemo />,
    'rz-dive': <RZDiveDemo />,
    'plague-open-test': <PlagueOpenTest />,
    'plague-keyframes': <PlagueKeyFrames />,
    'pose-test': <PoseTest />,
    'jupiter-keyframes': <JupiterKeyFrames />,
    'jupiter-look': <JupiterLook />,
    'jupiter-look-sample': <JupiterLookSample />,
    'jupiter-ship-options': <JupiterShipOptions />,
    'jupiter-3d-test': null,
    'jupiter-metal-options': <MetalOptionsSheet />,
    'jupiter-cloud-options': <CloudOptionsSheet />,
    'jupiter-cloud-full': <CloudFullSheet />,
    'jupiter-inside-options': <InsideOptionsSheet />,
    'jupiter-mist-options': <MistOptionsSheet />,
    'jupiter-rocket-shot': <RocketShotSheet />,
    'rz-mother-demo': <RZMotherDemo />,
    'catch-look-a': <CatchLookVideo look="a" />,
    'catch-look-b': <CatchLookVideo look="b" />,
    'catch-look-c': <CatchLookVideo look="c" />,
    'catch-thumb-a': <CatchLookThumb look="a" />,
    'catch-thumb-b': <CatchLookThumb look="b" />,
    'catch-thumb-c': <CatchLookThumb look="c" />,
    'catch-mascots': <MascotSheetVideo />,
    'dilemma-look-world': <DilemmaWorldVideo />,
    'dilemma-look-arena': <DilemmaArenaVideo />,
    'smalls-test': <SmallsTest />,
    'alaska-test': <AlaskaTest />,
    'dilemma-move-test': <DilemmaMoveTest />,
    'dilemma-move-0-5': <DilemmaMoveTest atT={0.5} />,
    'dilemma-move-0-5-was': <DilemmaMoveTest atT={0.5} finish={0} />,
    'dilemma-move-2-5': <DilemmaMoveTest atT={2.5} />,
    'dilemma-move-2-5-was': <DilemmaMoveTest atT={2.5} finish={0} />,
    'dilemma-move-4-5': <DilemmaMoveTest atT={4.5} />,
    'dilemma-move-4-5-was': <DilemmaMoveTest atT={4.5} finish={0} />,
    'dilemma-move-6-5': <DilemmaMoveTest atT={6.5} />,
    'dilemma-move-6-5-was': <DilemmaMoveTest atT={6.5} finish={0} />,
    'dilemma-move-8-5': <DilemmaMoveTest atT={8.5} />,
    'dilemma-move-8-5-was': <DilemmaMoveTest atT={8.5} finish={0} />,
    'dilemma-move-10-0': <DilemmaMoveTest atT={10.0} />,
    'dilemma-move-10-0-was': <DilemmaMoveTest atT={10.0} finish={0} />,
    'cells-test': <CellsTest />,
    'cells-look-1a': <CellsTest look={1} atT={5.9} />,
    'cells-look-1b': <CellsTest look={1} atT={11.6} />,
    'cells-look-2a': <CellsTest look={2} atT={5.9} />,
    'cells-look-2b': <CellsTest look={2} atT={11.6} />,
    'cells-look-3a': <CellsTest look={3} atT={5.9} />,
    'cells-look-3b': <CellsTest look={3} atT={11.6} />,
    'cells-look-4a': <CellsTest look={4} atT={5.9} />,
    'cells-look-4b': <CellsTest look={4} atT={11.6} />,
    'cells-look-5a': <CellsTest look={5} atT={5.9} />,
    'cells-look-5b': <CellsTest look={5} atT={11.6} />,
    'drawing-look-1': <DrawingLookSheet look={1} />,
    'drawing-look-2': <DrawingLookSheet look={2} />,
    'drawing-look-3': <DrawingLookSheet look={3} />,
    'drawing-people-1': <DrawingPeopleSheet look={1} />,
    'drawing-people-2': <DrawingPeopleSheet look={2} />,
    'memory-thumb-1': <MemoryThumb option={1} />,
    'memory-thumb-2': <MemoryThumb option={2} />,
    'memory-thumb-3': <MemoryThumb option={3} />,
    'haiti-thumb-1': <HaitiThumb option={1} />,
    'haiti-thumb-2': <HaitiThumb option={2} />,
    'haiti-thumb-3': <HaitiThumb option={3} />,
    'dilemma-cast-1': <DilemmaCastLook option={1} />,
    'dilemma-cast-2': <DilemmaCastLook option={2} />,
    'dilemma-cast-2-hatch': <DilemmaCastLook option={2} hatch />,
    'dilemma-finish-0': <DilemmaCastLook option={2} finish={0} />,
    'dilemma-finish-1': <DilemmaCastLook option={2} finish={1} />,
    'dilemma-finish-2': <DilemmaCastLook option={2} finish={2} />,
    'dilemma-finish-3': <DilemmaCastLook option={2} finish={3} />,
    'dilemma-cast-3': <DilemmaCastLook option={3} />,
    'soil-thumb-1': <SoilThumb option={1} />,
    'soil-thumb-2': <SoilThumb option={2} />,
    'soil-thumb-3': <SoilThumb option={3} />,
    'bite-thumb-1': <BiteThumb words={1} />,
    'bite-thumb-2': <BiteThumb words={2} />,
    'bite-cover-1': <BiteCover option={1} />,
    'bite-cover-2': <BiteCover option={2} />,
    'bite-cover-3': <BiteCover option={3} />,
    'mother-cover-1': <MotherCover option={1} />,
    'mother-cover-2': <MotherCover option={2} />,
    'mother-cover-3': <MotherCover option={3} />,
    'mother-cover-4': <MotherCover option={4} />,
    'moon-cover-1': <MoonCover option={1} />,
    'moon-cover-2': <MoonCover option={2} />,
    'moon-cover-3': <MoonCover option={3} />,
    'plague-cover-1': <PlagueCover option={1} />,
    'plague-cover-2': <PlagueCover option={2} />,
    'plague-cover-3': <PlagueCover option={3} />,
    'draw-look-a-1': <DrawLook look="a" subject={1} />,
    'draw-look-a-2': <DrawLook look="a" subject={2} />,
    'draw-look-a-3': <DrawLook look="a" subject={3} />,
    'draw-look-b-1': <DrawLook look="b" subject={1} />,
    'draw-look-b-2': <DrawLook look="b" subject={2} />,
    'draw-look-b-3': <DrawLook look="b" subject={3} />,
    'draw-look-c-1': <DrawLook look="c" subject={1} />,
    'draw-look-c-2': <DrawLook look="c" subject={2} />,
    'draw-look-c-3': <DrawLook look="c" subject={3} />,
    'draw-look-d-1': <DrawLook look="d" subject={1} />,
    'draw-look-d-2': <DrawLook look="d" subject={2} />,
    'draw-look-d-3': <DrawLook look="d" subject={3} />,
    'draw-look-a-4': <DrawLook look="a" subject={4} />,
    'face-look-1-1': <FaceLook style={1} shot={1} />,
    'face-look-1-2': <FaceLook style={1} shot={2} />,
    'face-look-1-3': <FaceLook style={1} shot={3} />,
    'face-look-2-1': <FaceLook style={2} shot={1} />,
    'face-look-2-2': <FaceLook style={2} shot={2} />,
    'face-look-2-3': <FaceLook style={2} shot={3} />,
    'face-look-3-1': <FaceLook style={3} shot={1} />,
    'face-look-3-2': <FaceLook style={3} shot={2} />,
    'face-look-3-3': <FaceLook style={3} shot={3} />,
    'rz-look-dusk-1': <RuleZeroLook look="dusk" subject={1} />,
    'rz-look-dusk-2': <RuleZeroLook look="dusk" subject={2} />,
    'rz-look-dusk-3': <RuleZeroLook look="dusk" subject={3} />,
    'rz-look-sea-1': <RuleZeroLook look="sea" subject={1} />,
    'rz-look-sea-2': <RuleZeroLook look="sea" subject={2} />,
    'rz-look-sea-3': <RuleZeroLook look="sea" subject={3} />,
    'rz-look-sun-1': <RuleZeroLook look="sun" subject={1} />,
    'rz-look-sun-2': <RuleZeroLook look="sun" subject={2} />,
    'rz-look-sun-3': <RuleZeroLook look="sun" subject={3} />,
    'rz-people-views': <RZSheet sheet="views" />,
    'rz-people-poses': <RZSheet sheet="poses" />,
    'rz-people-faces': <RZSheet sheet="faces" />,
    'rz-people-turn': <RZSheet sheet="turn" />,
    'rz-people-heads': <RZSheet sheet="heads" />,
    'moon-look-1': <MoonLook frame={1} />,
    'moon-look-2': <MoonLook frame={2} />,
    'moon-look-3': <MoonLook frame={3} />,
    'moon-look-4': <MoonLook frame={4} />,
    'brand-unwritten-profile': <ChannelBrand name="unwritten" piece="profile" />,
    'brand-unwritten-watermark': <ChannelBrand name="unwritten" piece="watermark" />,
    'brand-unwritten-banner': <ChannelBrand name="unwritten" piece="banner" />,
    'brand-rule-zero-profile': <ChannelBrand name="rule-zero" piece="profile" />,
    'brand-rule-zero-watermark': <ChannelBrand name="rule-zero" piece="watermark" />,
    'brand-rule-zero-banner': <ChannelBrand name="rule-zero" piece="banner" />,
  };
  // a sheet with real 3D draws its own layers (a 3D canvas cannot sit inside the svg)
  if (sheet === 'jupiter-3d-test') return <Jupiter3DTest />;
  const wide = WIDE_SHEETS.has(sheet);
  const [w, h] = wide ? [H, W] : [W, H];
  return (
    <AbsoluteFill style={{ backgroundColor: c.base }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        {content[sheet]}
      </svg>
    </AbsoluteFill>
  );
};
