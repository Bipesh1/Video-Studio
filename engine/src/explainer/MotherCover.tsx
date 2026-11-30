import type { JourneyThing } from '@studio/shared';
import { TonedContext } from '../rig/tone';
import { CoverBack, CoverFrame, CoverLight, CoverMist, CoverRim, CoverSoft } from './BiteCover';
import { viewOf } from './Journey';
import {
  MOTHER,
  MOTHER_BABY,
  MOTHER_HEAD,
  MOTHER_HER,
  MOTHER_HIM,
  MOTHER_MUM_SIZE,
  MOTHER_MUM_X,
  MOTHER_PLACENTA,
  MOTHER_SON_SIZE,
  MOTHER_SON_X,
  MOTHER_WOMB,
  MotherBrainWindow,
  MotherCap,
  MotherClimber,
  MotherFigure,
  MotherKitchenBack,
  MotherWombInside,
  motherFrontShape,
  motherSideShape,
} from './MotherWorld';
import type { MotherS } from './MotherWorld';
import { CoverWords } from './SoilWorld';

/**
 * Immersive covers for "Your Mother Is Still Inside You" (Rule Zero's cover style,
 * `knowledge/playbooks/thumbnails.md`): scenes from the video's own world lit like a film poster,
 * the words naming the subject.
 *
 * 1. YOUR MOTHER'S CELLS ARE IN YOU: the son close in the evening kitchen, a body of blue cells
 *    with her orange ones lit in his chest; his mother glowing behind him under the lamp.
 * 2. YOU SWAPPED CELLS BEFORE BIRTH: the window in her pregnant belly, the baby curled under the
 *    placenta, her orange cells drifting down to him and his blue ones rising into her.
 * 4. Biku's pick (2026-11-17): the picture of 2 with the words of 1.
 * 3. SONS' CELLS FOUND IN MOTHERS' BRAINS: her head close, a window on her brain with his blue
 *    cells and the Copycat in it; her son blurred behind her.
 */
const C = MOTHER;
const W = 1080;
const H = 1920;

/** A world frozen in a moment where the named things have all happened. */
const still = (on: string[]): MotherS => ({
  t: 0.6,
  local: 300,
  fps: 30,
  thing: (n: JourneyThing) => (on.includes(n) ? 1 : 0),
  since: (n: JourneyThing) => (on.includes(n) ? 99 : -1e9),
  has: (n: JourneyThing) => on.includes(n),
  word: (n: JourneyThing) => (on.includes(n) ? 1 : 0),
});

/** The far kitchen and its floor, for a camera `v` looking at the pair (as in the world). */
function KitchenBehind({ v }: { v: ReturnType<typeof viewOf> }) {
  const vb = viewOf({ x: v.cam.x * 0.8, y: (v.cam.y + 22) / 0.8, w: v.cam.w / 0.8 }, W, H);
  const [bx, by] = vb.P(0, 0);
  return (
    <g>
      <CoverBack src="textures/dilemma-mother-kitchen-back.png" lift={-200} />
      <g transform={`translate(${bx} ${by}) scale(${vb.k})`}>
        <MotherKitchenBack t={0.4} />
      </g>
      <rect x={0} y={by} width={W} height={Math.max(0, H - by)} fill={C.floorShade} />
    </g>
  );
}

function InYou() {
  const vm = viewOf({ x: MOTHER_MUM_X + 64, y: -150, w: 300 }, W, H);
  const vs = viewOf({ x: MOTHER_SON_X - 16, y: -150, w: 128 }, W, H);
  const [lx, ly] = vm.P(-10, -205);
  const [cx, cy] = vs.P(MOTHER_SON_X + 2, -128);
  return (
    <g>
      <CoverSoft amount={5}>
        <KitchenBehind v={vm} />
      </CoverSoft>
      <rect width={W} height={H} fill={C.wallTop} opacity={0.35} />
      <CoverLight cx={lx} cy={ly} r={700} colour={C.lampGlow} strength={0.5} />
      <CoverSoft amount={3}>
        <MotherFigure
          v={vm}
          x={MOTHER_MUM_X}
          tones={MOTHER_HER}
          shape={motherFrontShape(true)}
          size={MOTHER_MUM_SIZE}
          t={0.5}
          seed={11}
          guests={{ tones: MOTHER_HIM, u: 1 }}
        />
      </CoverSoft>
      <CoverMist y={H * 0.78} h={420} colour={C.wallLow} strength={0.4} />
      <CoverRim colour={C.himLight} size={6}>
        <MotherFigure
          v={vs}
          x={MOTHER_SON_X}
          tones={MOTHER_HIM}
          shape={motherFrontShape(false)}
          size={MOTHER_SON_SIZE}
          t={0.5}
          seed={23}
          guests={{ tones: MOTHER_HER, u: 1 }}
        />
      </CoverRim>
      <MotherCap v={vs} x={MOTHER_SON_X} size={MOTHER_SON_SIZE} />
      <CoverLight cx={cx} cy={cy} r={300} colour={C.her} strength={0.55} />
      <circle cx={cx} cy={cy} r={34} fill={C.her} stroke={C.herLight} strokeWidth={8} />
      <circle cx={cx - 10} cy={cy - 11} r={12} fill={C.herLight} />
      <CoverFrame />
      <CoverWords
        lines={[{ text: "YOUR MOTHER'S" }, { text: 'CELLS ARE' }, { text: 'IN YOU', gold: true }]}
        top={80}
        size={150}
      />
    </g>
  );
}

function Swapped({ inYou = false }: { inYou?: boolean }) {
  const v = viewOf({ x: MOTHER_WOMB.x - 2, y: MOTHER_WOMB.y - 8, w: 58 }, W, H);
  const s = still(['placenta', 'food']);
  const [px, py] = v.P(MOTHER_PLACENTA.x, MOTHER_PLACENTA.y);
  const [bx, by] = v.P(MOTHER_BABY.x - 7, MOTHER_BABY.y + 2);
  const [wx, wy] = v.P(MOTHER_WOMB.x, MOTHER_WOMB.y);
  // Her cells drifting down from the placenta to the baby; his rising up out of the window into her.
  const down = Array.from({ length: 5 }, (_, i) => {
    const u = (i + 0.6) / 5.4;
    return [px + (bx - px) * u - 110 * Math.sin(u * Math.PI), py + (by - py) * u] as const;
  });
  const up = [
    [px - 120, py - 150],
    [px + 60, py - 230],
    [px + 190, py - 110],
  ] as const;
  return (
    <g>
      <CoverBack src="textures/dilemma-mother-kitchen-back.png" lift={-200} />
      <rect width={W} height={H} fill={C.wallTop} opacity={0.55} />
      <MotherFigure v={v} x={0} tones={MOTHER_HER} shape={motherSideShape(1)} t={0.5} seed={11} />
      <CoverLight cx={wx} cy={wy} r={700} colour={C.fluidLight} strength={0.45} />
      <CoverRim colour={C.herLight} size={8}>
        <MotherWombInside v={v} s={s} />
      </CoverRim>
      {down.map(([x, y], i) => (
        <g key={`d${i}`}>
          <CoverLight cx={x} cy={y} r={60} colour={C.herLight} strength={0.7} />
          <circle cx={x} cy={y} r={15} fill={C.her} stroke={C.herLight} strokeWidth={4} />
        </g>
      ))}
      {(inYou ? [] : up).map(([x, y], i) => (
        <g key={`u${i}`}>
          <CoverLight cx={x} cy={y} r={70} colour={C.himLight} strength={0.7} />
          <circle cx={x} cy={y} r={22} fill={C.him} stroke={C.himLight} strokeWidth={5} />
        </g>
      ))}
      <CoverFrame />
      <CoverWords
        lines={
          inYou
            ? [{ text: "YOUR MOTHER'S" }, { text: 'CELLS ARE' }, { text: 'IN YOU', gold: true }]
            : [{ text: 'YOU SWAPPED' }, { text: 'CELLS BEFORE' }, { text: 'BIRTH', gold: true }]
        }
        top={80}
        size={150}
      />
    </g>
  );
}

function InHerBrain() {
  const vh = viewOf({ x: MOTHER_HEAD.x + 3, y: MOTHER_HEAD.y - 9, w: 40 }, W, H);
  const vs = viewOf({ x: MOTHER_SON_X - 46, y: -150, w: 150 }, W, H);
  const s = still(['brain', 'climb']);
  const [hx, hy] = vh.P(MOTHER_HEAD.x, MOTHER_HEAD.y);
  return (
    <g>
      <CoverSoft amount={6}>
        <KitchenBehind v={vs} />
        <MotherFigure
          v={vs}
          x={MOTHER_SON_X}
          tones={MOTHER_HIM}
          shape={motherFrontShape(false)}
          size={MOTHER_SON_SIZE}
          t={0.5}
          seed={23}
          guests={{ tones: MOTHER_HER, u: 1 }}
        />
        <MotherCap v={vs} x={MOTHER_SON_X} size={MOTHER_SON_SIZE} />
      </CoverSoft>
      <rect width={W} height={H} fill={C.wallTop} opacity={0.45} />
      <CoverLight cx={hx} cy={hy} r={720} colour={C.herLight} strength={0.35} />
      <CoverRim colour={C.herLight} size={7}>
        <MotherFigure
          v={vh}
          x={MOTHER_MUM_X}
          tones={MOTHER_HER}
          shape={motherFrontShape(true)}
          size={MOTHER_MUM_SIZE}
          t={0.5}
          seed={11}
          guests={{ tones: MOTHER_HIM, u: 0 }}
        />
      </CoverRim>
      <MotherBrainWindow v={vh} s={s} />
      <CoverLight cx={hx} cy={hy} r={260} colour={C.himLight} strength={0.35} />
      <MotherClimber v={vh} s={s} />
      <CoverFrame />
      <CoverWords
        lines={[
          { text: "SONS' CELLS" },
          { text: 'FOUND IN' },
          { text: "MOTHERS'" },
          { text: 'BRAINS', gold: true },
        ]}
        top={70}
        size={135}
      />
    </g>
  );
}

export function MotherCover({ option }: { option: 1 | 2 | 3 | 4 }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={C.face} />
        {option === 1 ? (
          <InYou />
        ) : option === 2 ? (
          <Swapped />
        ) : option === 3 ? (
          <InHerBrain />
        ) : (
          <Swapped inYou />
        )}
      </g>
    </TonedContext.Provider>
  );
}
