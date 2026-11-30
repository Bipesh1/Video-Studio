import { useCurrentFrame, useVideoConfig } from 'remotion';
import tokens from '../../../styles/dilemma/tokens.json';
import { TonedContext } from '../rig/tone';
import { CoverLight, CoverSoft } from './BiteCover';
import { FaceBehind, FaceNear, FacePerson, FaceToned as Toned } from './FaceLook';
import { clamp, smooth } from './Journey';
import { MOTHER, MOTHER_HER, MOTHER_HIM } from './MotherWorld';
import { Label, smoothPath } from './SoilWorld';
import { DemoCells as Cells, DemoWindow as Window } from './StoryDemo';

/**
 * The immersion demo (Biku, 2026-11-17: "if it's talking about a mother and a baby there should be
 * a baby ... maybe the immersive experience that attracts the audience"; the research is in
 * `knowledge/playbooks/immersion-research.md`). The first three lines of "Your Mother Is Still
 * Inside You", timed to the narrator's words in part 1:
 *
 * - "Some of your mother's cells are still alive in your body": a mother holding her newborn; he
 *   looks up at her, his tiny hand closes round her finger; a window on his chest shows her cells.
 * - "And some of yours are still alive in her": the camera rises to her; a window on her shoulder.
 * - "You'd think every cell in you is yours": the hands close, his fist round her finger; then,
 *   thirty years later, his grown hand holding her older hand.
 * - "because your body attacks any cell that isn't": through the back of his hand into his cells,
 *   where the guards swarm a stranger.
 */
const C = MOTHER;
const F = tokens.faces;
const L = tokens.drawLook;
const W = 1080;
const H = 1920;
type Pt = [number, number];

const AT = { mothers: 0.74, yours: 3.51, youd: 5.95, years: 6.9, push: 7.55, attacks: 8.51 };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const capsule = (x1: number, y1: number, x2: number, y2: number, w: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const nx = (-Math.sin(a) * w) / 2;
  const ny = (Math.cos(a) * w) / 2;
  return `M ${x1 + nx} ${y1 + ny} L ${x2 + nx} ${y2 + ny} A ${w / 2} ${w / 2} 0 0 0 ${x2 - nx} ${y2 - ny} L ${x1 - nx} ${y1 - ny} A ${w / 2} ${w / 2} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};
const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
const blinkAt = (t: number, times: number[], len = 0.09) =>
  Math.max(0, ...times.map((b) => 1 - Math.abs(t - b) / len));

// ---- hands ---------------------------------------------------------------------------------------

type Skin = { fill: string; shade: string; light: string };
const ADULT: Skin = { fill: F.skin, shade: F.skinShade, light: F.skinLight };
const OLD: Skin = { fill: F.oldSkin, shade: F.oldSkinShade, light: F.skinLight };
const BABY: Skin = { fill: F.babySkin, shade: F.babySkinShade, light: F.babySkinLight };

/**
 * A grown hand from the side, pointing right, the wrist at (0, 0), about 100 long: the index
 * finger out (for a baby to hold), the other fingers curled, the thumb along the top; a sleeve.
 */
function PointingHand({
  skin,
  sleeve,
  old = false,
}: {
  skin: Skin;
  sleeve: string;
  old?: boolean;
}) {
  const thin = old ? 0.9 : 1;
  return (
    <g>
      <Toned
        d={smoothPath([
          [0, -16],
          [30, -20],
          [52, -15],
          [58, 2],
          [50, 18],
          [22, 21],
          [0, 15],
        ])}
        fill={skin.fill}
        shade={skin.shade}
        light={skin.light}
        size={30}
      />
      {[
        [55, 5, 9, 7],
        [53, 13.5, 8, 6.5],
        [46, 20, 7, 6],
      ].map(([x, y, rx, ry], i) => (
        <Toned
          key={i}
          d={ell(x as number, y as number, rx as number, ry as number)}
          fill={skin.fill}
          shade={skin.shade}
          light={skin.light}
          size={8}
        />
      ))}
      <Toned
        d={capsule(48, -9, 98, -11, 13 * thin)}
        fill={skin.fill}
        shade={skin.shade}
        light={skin.light}
        size={12}
      />
      <path d={ell(93, -12.5, 4, 3)} fill={F.nail} opacity={0.9} />
      <Toned
        d={capsule(18, -14, 46, -24, 12 * thin)}
        fill={skin.fill}
        shade={skin.shade}
        light={skin.light}
        size={11}
      />
      <path d="M 70 -16 Q 72 -10 70 -5" stroke={skin.shade} strokeWidth={1.2} fill="none" />
      {old && (
        <g>
          {['M 64 -16 Q 66 -11 64 -6', 'M 78 -17 Q 80 -12 78 -7', 'M 30 -6 Q 36 -2 42 -6'].map(
            (d, i) => (
              <path key={i} d={d} stroke={F.wrinkle} strokeWidth={1} fill="none" opacity={0.7} />
            ),
          )}
          <circle cx={28} cy={-2} r={2.2} fill={F.wrinkle} opacity={0.35} />
          <circle cx={38} cy={6} r={1.6} fill={F.wrinkle} opacity={0.35} />
          <path d={capsule(44, 15, 48, 25, 3.2)} fill={F.ring} />
        </g>
      )}
      <rect x={-70} y={-24} width={74} height={46} rx={8} fill={sleeve} />
      <rect x={-6} y={-25} width={10} height={48} rx={4} fill={sleeve} opacity={0.75} />
    </g>
  );
}

/** A newborn's fist closed round a finger at (0, 0): four tiny fingers over it, a chubby wrist. */
function BabyFist({ grip, sleeve = F.blanket }: { grip: number; sleeve?: string }) {
  const g = smooth(grip);
  return (
    <g>
      <Toned
        d={capsule(-2, 34, 2, 12, 17)}
        fill={BABY.fill}
        shade={BABY.shade}
        light={BABY.light}
        size={12}
      />
      <path d="M -8 26 Q 0 29 9 26" stroke={BABY.shade} strokeWidth={1.2} fill="none" />
      <Toned
        d={ell(0, 6, 13, 11)}
        fill={BABY.fill}
        shade={BABY.shade}
        light={BABY.light}
        size={12}
      />
      {[-7.5, -2.5, 2.5, 7.5].map((x, i) => (
        <path
          key={i}
          d={capsule(x, 8 - 8 * g, x + 1, -6 - 2 * g + (i % 2), 5.2)}
          fill={BABY.fill}
          stroke={BABY.shade}
          strokeWidth={0.6}
        />
      ))}
      <path d={capsule(-11, 8, -14, -2, 5.5)} fill={BABY.shade} />
      <path d={capsule(-10, 40, 10, 40, 26)} fill={sleeve} />
    </g>
  );
}

/**
 * A hand seen from above, pointing right, the wrist at (0, 0), about 100 long: the back of the hand,
 * four fingers, the thumb along the top; an older hand has lines, spots and a ring.
 */
function TopHand({ skin, sleeve, old = false }: { skin: Skin; sleeve: string; old?: boolean }) {
  const w = old ? 0.9 : 1;
  const fingers: [number, number][] = [
    [-15, 40],
    [-5, 46],
    [5, 44],
    [15, 35],
  ];
  return (
    <g>
      {fingers.map(([y, len], i) => (
        <g key={i}>
          <Toned
            d={capsule(44, y, 44 + len, y * 1.12, 10.5 * w)}
            fill={skin.fill}
            shade={skin.shade}
            light={skin.light}
            size={10}
          />
          <path d={ell(40 + len, y * 1.12, 3.2, 2.6)} fill={F.nail} opacity={0.85} />
          <path
            d={`M ${60 + len * 0.3} ${y * 1.05 - 3} Q ${62 + len * 0.3} ${y * 1.05} ${60 + len * 0.3} ${y * 1.05 + 3}`}
            stroke={skin.shade}
            strokeWidth={1}
            fill="none"
          />
        </g>
      ))}
      <Toned
        d={smoothPath([
          [0, -17],
          [24, -21],
          [48, -21],
          [55, -8],
          [55, 10],
          [48, 21],
          [22, 20],
          [0, 17],
        ])}
        fill={skin.fill}
        shade={skin.shade}
        light={skin.light}
        size={30}
      />
      {fingers.map(([y], i) => (
        <path key={`k${i}`} d={ell(51, y, 4, 3)} fill={skin.light} opacity={0.5} />
      ))}
      <Toned
        d={capsule(10, -17, 36, -34, 12 * w)}
        fill={skin.fill}
        shade={skin.shade}
        light={skin.light}
        size={11}
      />
      {old && (
        <g>
          {['M 18 -8 Q 26 -10 34 -6', 'M 16 4 Q 26 2 36 6', 'M 20 12 Q 28 14 38 12'].map((d, i) => (
            <path key={i} d={d} stroke={F.wrinkle} strokeWidth={0.9} fill="none" opacity={0.6} />
          ))}
          <circle cx={26} cy={-2} r={1.8} fill={F.wrinkle} opacity={0.35} />
          <circle cx={36} cy={9} r={1.4} fill={F.wrinkle} opacity={0.35} />
          <path d={capsule(58, 2.5, 58, 8.5, 3.4)} fill={F.ring} />
        </g>
      )}
      <rect x={-80} y={-24} width={84} height={48} rx={8} fill={sleeve} />
      <rect x={-6} y={-25} width={10} height={50} rx={4} fill={sleeve} opacity={0.75} />
    </g>
  );
}

// ---- a newborn in a blanket ----------------------------------------------------------------------

/** A newborn swaddled in a soft blue blanket, his face up toward his mother; units round the face. */
function Newborn({
  t,
  gaze,
  blink,
  wrap = { fill: F.blanket, shade: F.blanketShade, light: F.blanketLight },
}: {
  t: number;
  gaze: Pt;
  blink: number;
  wrap?: { fill: string; shade: string; light: string };
}) {
  const breath = 1 + 0.015 * Math.sin(t * 2.6);
  return (
    <g>
      {/* the blanket: a soft bundle with a hood round his face */}
      <g transform={`scale(1 ${breath})`}>
        <Toned
          d={smoothPath([
            [-46, -10],
            [-30, -44],
            [10, -50],
            [44, -30],
            [86, 30],
            [92, 78],
            [60, 104],
            [10, 100],
            [-30, 70],
            [-50, 30],
          ])}
          fill={wrap.fill}
          shade={wrap.shade}
          light={wrap.light}
          size={60}
        />
        {['M -20 40 Q 20 52 60 40', 'M 0 70 Q 30 78 70 66', 'M 30 20 Q 50 40 80 44'].map((d, i) => (
          <path key={i} d={d} stroke={wrap.shade} strokeWidth={2} fill="none" opacity={0.7} />
        ))}
      </g>
      {/* his face: round, big eyes, a tiny nose, round cheeks (the baby schema: a big head) */}
      <g transform="translate(-4 -6) scale(1.3)">
        <Toned
          d={ell(0, 0, 28, 27)}
          fill={F.babySkin}
          shade={F.babySkinShade}
          light={F.babySkinLight}
          size={28}
        />
        <path
          d="M -6 -26 Q -2 -32 4 -27"
          stroke={F.hairShade}
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
        <circle cx={-15} cy={9} r={6} fill={F.blush} opacity={0.45} />
        <circle cx={15} cy={9} r={6} fill={F.blush} opacity={0.45} />
        {[-10, 10].map((x) => {
          const ry = 6.4 * (1 - 0.9 * blink);
          return (
            <g key={x}>
              <path d={ell(x, -2, 6, ry)} fill={F.eyeWhite} />
              {blink < 0.6 && (
                <g>
                  <circle cx={x + gaze[0]} cy={-2 + gaze[1]} r={4.6} fill={F.iris} />
                  <circle cx={x + gaze[0]} cy={-2 + gaze[1]} r={2.6} fill={F.pupil} />
                  <circle cx={x + gaze[0] - 1.6} cy={-3.6 + gaze[1]} r={1.5} fill={F.eyeWhite} />
                  <circle cx={x + gaze[0] + 1.6} cy={-0.6 + gaze[1]} r={0.7} fill={F.eyeWhite} />
                </g>
              )}
              <path
                d={`M ${x - 6.4} ${-2} Q ${x} ${-2 - ry * 1.5} ${x + 6.4} ${-2}`}
                stroke={F.lid}
                strokeWidth={1.6}
                fill="none"
                strokeLinecap="round"
              />
            </g>
          );
        })}
        <path d={ell(0, 7, 2.6, 2)} fill={F.babySkinShade} />
        <path
          d="M -4 14 Q 0 17.5 4 14"
          stroke={F.mouth}
          strokeWidth={1.6}
          fill={F.lips}
          strokeLinecap="round"
        />
      </g>
    </g>
  );
}

/** Her hand in the holding scene: where its wrist is, its angle; and where his fist closes on it. */
const HAND = { x: 875, y: 1115, a: 165 };
const FIST: Pt = (() => {
  const a = (HAND.a * Math.PI) / 180;
  const [fx, fy] = [82, -11];
  return [
    HAND.x + (fx * Math.cos(a) - fy * Math.sin(a)) * 3.6,
    HAND.y + (fx * Math.sin(a) + fy * Math.cos(a)) * 3.6,
  ];
})();

// ---- the scenes ----------------------------------------------------------------------------------

/** A warm room behind them, soft. */
function Room() {
  return (
    <g>
      <FaceBehind blur={12} />
      <rect width={W} height={H} fill={F.warmRoom} opacity={0.25} />
      <CoverLight cx={W * 0.15} cy={H * 0.25} r={900} colour={C.lampGlow} strength={0.5} />
    </g>
  );
}

function Holding({ t }: { t: number }) {
  const grip = clamp((t - 0.45) / 0.5);
  // Her finger reaches toward his hand, and his fist closes round it.
  const fingerX = lerp(30, 0, smooth(clamp(t / 0.6)));
  return (
    <g>
      <Room />
      <g transform="rotate(-5 520 760)">
        <FacePerson
          who="mum"
          style={2}
          mood="smile"
          gaze={[0.8, 1.4]}
          x={500}
          y={700}
          s={4}
          blink={Math.max(0.42, blinkAt(t, [2.3, 4.9], 0.12))}
        />
      </g>
      {/* her arm under the bundle */}
      <path d={capsule(150, 1700, 640, 1560, 150)} fill={C.her} />
      <path
        d={capsule(150, 1700, 640, 1560, 150)}
        fill={C.herShade}
        opacity={0.25}
        transform="translate(0 14)"
      />
      <g transform="translate(470 1150) scale(5)">
        <Newborn t={t} gaze={[1.2, -2.4]} blink={blinkAt(t, [3.2], 0.1)} />
      </g>
      {/* her other hand: a finger he holds (the fist sits on the finger, whatever its angle) */}
      <g transform={`translate(${HAND.x + fingerX} ${HAND.y}) rotate(${HAND.a}) scale(3.6)`}>
        <PointingHand skin={ADULT} sleeve={C.her} />
      </g>
      <g
        transform={`translate(${FIST[0] + fingerX} ${FIST[1]}) rotate(${HAND.a - 180}) scale(3.6)`}
      >
        <BabyFist grip={grip} />
      </g>
    </g>
  );
}

function Hands({ t }: { t: number }) {
  // His newborn fist round her finger, then (dissolving) his grown hand holding her old hand.
  const later = smooth(clamp((t - AT.years + 0.35) / 0.7));
  return (
    <g>
      <rect width={W} height={H} fill={F.warmRoomLow} />
      <CoverSoft amount={30}>
        <circle
          cx={W * 0.25}
          cy={H * 0.3}
          r={420}
          fill={F.blanketLight}
          opacity={0.5 * (1 - later)}
        />
        <circle cx={W * 0.8} cy={H * 0.75} r={460} fill={C.lampGlow} opacity={0.5} />
      </CoverSoft>
      <CoverLight cx={W * 0.4} cy={H * 0.35} r={900} colour={C.lampGlow} strength={0.45} />
      <g opacity={1 - later}>
        <g transform="translate(120 820) scale(7.5)">
          <PointingHand skin={ADULT} sleeve={C.her} />
        </g>
        <g transform={`translate(${120 + 74 * 7.5} ${820 - 11 * 7.5}) scale(7.5)`}>
          <BabyFist grip={1} />
        </g>
      </g>
      <g opacity={later}>
        {/* her older hand, and his grown hand resting on it */}
        <g transform="translate(150 960) scale(7)">
          <TopHand skin={OLD} sleeve={C.her} old />
        </g>
        <g transform="translate(1000 930) scale(-7 7)">
          <TopHand skin={ADULT} sleeve={C.him} />
        </g>
      </g>
      {later > 0 && (
        <g opacity={later}>
          <rect
            x={W / 2 - 230}
            y={H * 0.16 - 40}
            width={460}
            height={80}
            rx={40}
            fill={C.face}
            opacity={0.85}
          />
          <text
            x={W / 2}
            y={H * 0.16 + 14}
            textAnchor="middle"
            fontFamily="Fredoka, Arial, sans-serif"
            fontWeight={800}
            fontSize={44}
            letterSpacing={3}
            fill={C.light}
          >
            30 YEARS LATER
          </text>
        </g>
      )}
    </g>
  );
}

export { BabyFist, FIST as EMOTION_FIST, HAND as EMOTION_HAND, Newborn, PointingHand };
export type { Skin as EmotionSkin };

export function EmotionDemo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const R_FULL = Math.hypot(W, H) / 2;
  const cells = (
    <Cells
      t={t}
      main={MOTHER_HIM}
      guest={MOTHER_HER}
      bgTop={L.insideTop}
      bgLow={L.insideLow}
      stranger={t - AT.attacks + 0.3}
      push={clamp((t - AT.push - 0.8) / 3)}
    />
  );
  const herCells = (
    <Cells
      t={t + 3}
      main={MOTHER_HER}
      guest={MOTHER_HIM}
      bgTop={C.herShade}
      bgLow={C.herCore}
      stranger={-1}
      push={0}
    />
  );
  // Scene 1: holding him (0 to the start of line 3), the camera rising to her on line 2.
  if (t < AT.youd) {
    const rise = smooth(clamp((t - AT.yours + 0.4) / 1.4));
    const z = 1 + 0.03 * t;
    const fy = lerp(1150, 950, rise);
    const view = `translate(${W / 2} ${H / 2}) scale(${z}) translate(${-540} ${-fy})`;
    const P = (x: number, y: number): Pt => [W / 2 + (x - 540) * z, H / 2 + (y - fy) * z];
    const babyWin = P(720, 1470);
    const mumWin = P(285, 905);
    return (
      <TonedContext.Provider value>
        <g>
          <g transform={view}>
            <Holding t={t} />
          </g>
          <Window
            x={babyWin[0]}
            y={babyWin[1]}
            r={105 * z}
            open={clamp((t - 1.0) / 0.6)}
            fill={L.insideLow}
          >
            {cells}
          </Window>
          <Window
            x={mumWin[0]}
            y={mumWin[1]}
            r={92 * z}
            open={clamp((t - AT.yours - 0.1) / 0.6)}
            fill={C.herCore}
          >
            {herCells}
          </Window>
          <Label
            x={babyWin[0] + 70}
            y={babyWin[1] + 80}
            tx={babyWin[0] + 150}
            ty={babyWin[1] + 200}
            text="HER CELLS IN YOU"
            show={clamp((t - 1.5) / 0.4)}
            pu={1}
          />
          <Label
            x={mumWin[0] - 40}
            y={mumWin[1] - 80}
            tx={mumWin[0] - 20}
            ty={mumWin[1] - 190}
            text="YOUR CELLS IN HER"
            show={clamp((t - 4.2) / 0.4)}
            pu={1}
          />
          <FaceNear />
        </g>
      </TonedContext.Provider>
    );
  }
  // Scene 2: the hands, then through the back of his hand into his cells.
  const win: Pt = [812, 930];
  const u = smooth(clamp((t - AT.push) / 1.0));
  const z = Math.pow(R_FULL / 90, u);
  const inside = t > AT.push + 1.0;
  if (inside)
    return (
      <TonedContext.Provider value>
        <g>{cells}</g>
      </TonedContext.Provider>
    );
  const fx = lerp(W / 2, win[0], Math.min(1, u * 1.6));
  const fy = lerp(H / 2, win[1], Math.min(1, u * 1.6));
  const push = 1 + 0.03 * (t - AT.youd);
  const view = `translate(${W / 2} ${H / 2}) scale(${z * push}) translate(${-fx} ${-fy})`;
  const ws: Pt = [W / 2 + (win[0] - fx) * z * push, H / 2 + (win[1] - fy) * z * push];
  return (
    <TonedContext.Provider value>
      <g>
        <g transform={view}>
          <Hands t={t} />
        </g>
        <Window
          x={ws[0]}
          y={ws[1]}
          r={90 * z * push}
          open={clamp((t - AT.push + 0.35) / 0.35)}
          fill={L.insideLow}
        >
          {cells}
        </Window>
      </g>
    </TonedContext.Provider>
  );
}
