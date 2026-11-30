import { useId } from 'react';
import type { ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import tokens from '../../../styles/dilemma/tokens.json';
import { mix } from '../tokens';
import { TonedContext } from '../rig/tone';
import { rnd } from './bodyKit';
import { CoverSoft } from './BiteCover';
import { FaceBehind, FaceNear, FacePerson } from './FaceLook';
import { clamp, smooth } from './Journey';
import { MOTHER, MOTHER_GUARD, MOTHER_HER, MOTHER_HIM } from './MotherWorld';
import { Amoeba, Label } from './SoilWorld';
import type { Tones } from './SoilWorld';

/**
 * A demo of "show what the story asks for" (Biku, 2026-11-17: "where you need to show human
 * beings show them and where you need to show cells like things show them, with good camera
 * movement"): the first three lines of "Your Mother Is Still Inside You", timed to the
 * narrator's words in part 1.
 *
 * - "Some of your mother's cells are still alive in your body": the mother and her son in the
 *   kitchen, real faces (style 2) in three planes of depth; an x-ray window opens on his chest on
 *   her orange cells among his blue ones.
 * - "And some of yours are still alive in her": the camera drifts to her, he looks at her, a
 *   window opens on her chest on his blue cells.
 * - "You'd think every cell in you is yours": the camera pushes through the window on his chest
 *   into his body, at the size of cells (look B2).
 * - "because your body attacks any cell that isn't": a grey stranger drifts in and the guards
 *   swarm it until it shrinks away; her orange cells glow, untouched.
 */
const C = MOTHER;
const L = tokens.drawLook;
const W = 1080;
const H = 1920;
const R_FULL = Math.hypot(W, H) / 2;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');
type Pt = [number, number];

// The narrator's words in part 1 (audio/timings.json), in seconds.
const AT = {
  mothers: 0.74,
  yours: 3.51,
  youd: 5.95,
  attacks: 8.51,
  end: 10.6,
};

const MUM = { x: 300, y: 860, s: 3.4 };
const SON = { x: 790, y: 820, s: 3.6 };
const SON_LENS = { x: SON.x + 8 * SON.s, y: SON.y + 122 * SON.s, r: 130 };
const MUM_LENS = { x: MUM.x - 4 * MUM.s, y: MUM.y + 124 * MUM.s, r: 115 };

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** A blink: shut for about a fifth of a second round `at`. */
const blinkAt = (t: number, times: number[]) =>
  Math.max(0, ...times.map((b) => 1 - Math.abs(t - b) / 0.09));

/** Where the camera looks and how close, over the whole demo. */
function cameraAt(t: number): { f: Pt; z: number } {
  if (t < AT.yours - 0.3) return { f: [560, 1000], z: 1 + 0.025 * t };
  if (t < AT.youd) {
    const u = smooth((t - (AT.yours - 0.3)) / 1.6);
    return { f: [lerp(560, 470, u), lerp(1000, 1060, u)], z: 1.07 + 0.04 * u };
  }
  // Push through the window on his chest: toward its middle, closer and closer.
  const u = smooth(clamp((t - AT.youd) / 1.15));
  const zEnd = R_FULL / SON_LENS.r;
  return {
    f: [lerp(470, SON_LENS.x, Math.min(1, u * 1.7)), lerp(1060, SON_LENS.y, Math.min(1, u * 1.7))],
    z: 1.11 * Math.pow(zEnd / 1.11, u),
  };
}

// ---- the cells, B2 depth, moving --------------------------------------------------------------

const FAR = Array.from({ length: 60 }, (_, i) => ({
  x: rnd(i, 961) * W,
  y: rnd(i, 962) * H,
  r: 26 + rnd(i, 963) * 22,
  i,
}));
const MID = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2 + rnd(i, 971);
  const d = 300 + rnd(i, 972) * 460;
  return {
    x: W * 0.5 + Math.cos(a) * d * 0.8,
    y: H * 0.47 + Math.sin(a) * d,
    r: 62 + rnd(i, 973) * 38,
    i,
  };
});
const GUESTS = new Set([3, 11, 17, 21]);

function Cells({
  t,
  main,
  guest,
  bgTop,
  bgLow,
  stranger,
  push,
  guard = MOTHER_GUARD,
  strangerTones = {
    body: C.stranger,
    shade: C.strangerShade,
    light: C.strangerLight,
    core: C.strangerCore,
  },
}: {
  t: number;
  main: Tones;
  guest: Tones;
  bgTop: string;
  bgLow: string;
  /** Seconds since the stranger came in (negative: not yet). */
  stranger: number;
  /** A slow push in, 0 to 1. */
  push: number;
  /** The immune guards' colours (the Rule Zero world passes its own). */
  guard?: Tones;
  strangerTones?: Tones;
}) {
  const id = uid();
  const k = 1 + 0.08 * push;
  const P = (x: number, y: number): Pt => [W / 2 + (x - W / 2) * k, H / 2 + (y - H / 2) * k];
  const sx = W * 0.36;
  const sy = H * 0.3;
  const come = smooth(clamp(stranger / 1.2));
  const close = smooth(clamp((stranger - 0.5) / 1.0));
  const gone = smooth(clamp((stranger - 1.5) / 0.9));
  const [stx, sty] = P(lerp(-140, sx, come), lerp(sy + 80, sy, come));
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`} cx="0.45" cy="0.4" r="0.85">
          <stop offset="0" stopColor={bgTop} />
          <stop offset="1" stopColor={bgLow} />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id}g)`} />
      <CoverSoft amount={5}>
        {FAR.map((c) => {
          const [x, y] = P(c.x + 6 * Math.sin(t * 0.3 + c.i), c.y + 5 * Math.cos(t * 0.25 + c.i));
          return (
            <g key={c.i} opacity={0.55}>
              <circle cx={x} cy={y} r={c.r * k} fill={mix(main.body, bgTop, 0.4)} />
              <circle
                cx={x + c.r * 0.15}
                cy={y + c.r * 0.1}
                r={c.r * 0.35 * k}
                fill={mix(main.core, bgLow, 0.4)}
              />
            </g>
          );
        })}
      </CoverSoft>
      {MID.map((c) => {
        const tn = GUESTS.has(c.i) ? guest : main;
        const [x, y] = P(c.x + 4 * Math.sin(t * 0.6 + c.i), c.y + 4 * Math.cos(t * 0.5 + c.i));
        const r = c.r * k;
        return (
          <g key={c.i}>
            {GUESTS.has(c.i) && (
              <circle
                cx={x}
                cy={y}
                r={r * (1.55 + 0.08 * Math.sin(t * 2.4 + c.i))}
                fill={tn.light}
                opacity={0.28}
              />
            )}
            <circle cx={x + 6} cy={y + 8} r={r} fill={tn.shade} />
            <circle cx={x - 4} cy={y - 5} r={r * 0.94} fill={tn.body} />
            <circle
              cx={x - r * 0.35}
              cy={y - r * 0.38}
              r={r * 0.22}
              fill={tn.light}
              opacity={0.8}
            />
            <circle cx={x + r * 0.15} cy={y + r * 0.12} r={r * 0.3} fill={tn.core} opacity={0.85} />
          </g>
        );
      })}
      {/* guards on their rounds */}
      {[0, 1].map((j) => {
        const [x, y] = P(
          ((t * 60 + j * 520) % (W + 300)) - 150,
          H * (0.68 + 0.12 * j) + 20 * Math.sin(t + j),
        );
        return (
          <Amoeba
            key={j}
            cx={x}
            cy={y}
            R={58 * k}
            i={60 + j}
            t={t}
            tones={guard}
            dir={0}
            stretch={1.12}
          />
        );
      })}
      {/* the stranger, and the guards that close round it */}
      {stranger > 0 && gone < 1 && (
        <Amoeba
          cx={stx}
          cy={sty}
          R={70 * k * (1 - 0.8 * gone)}
          i={41}
          t={t}
          dir={0}
          stretch={1 + 0.15 * (1 - come)}
          tones={strangerTones}
          opacity={1 - gone}
        />
      )}
      {stranger > 0 &&
        [0, 1, 2, 3].map((j) => {
          const a = (j / 4) * Math.PI * 2 + 0.6;
          const r = lerp(700, 105 * (1 - 0.3 * gone), close);
          const [x, y] = P(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
          return (
            <Amoeba
              key={j}
              cx={x}
              cy={y}
              R={60 * k}
              i={50 + j}
              t={t}
              dir={a + Math.PI}
              stretch={1 + 0.2 * close}
              tones={guard}
            />
          );
        })}
      <CoverSoft amount={22}>
        <circle cx={-40} cy={H * 0.12} r={260 * k} fill={mix(main.shade, main.core, 0.4)} />
        <circle cx={W + 30} cy={H * 0.88} r={300 * k} fill={mix(main.shade, main.core, 0.4)} />
        <circle cx={W * 0.12} cy={H + 60} r={220 * k} fill={mix(main.body, main.shade, 0.5)} />
      </CoverSoft>
    </g>
  );
}

/** A round x-ray window at (x, y), radius r, onto `children` drawn full frame (scaled in). */
function Window({
  x,
  y,
  r,
  children,
  open,
  fill,
  ring = C.warmLight,
}: {
  x: number;
  y: number;
  r: number;
  children: ReactNode;
  open: number;
  /** The colour behind the cells, so the window is never empty at its edges. */
  fill: string;
  /** The window's rim and its glow. */
  ring?: string;
}) {
  const id = uid();
  if (open <= 0) return null;
  const rs = r * smooth(open);
  // The cells fill the window's width; full frame once the window is as wide as the screen.
  const q = Math.min(1, rs / (W / 2));
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={x} cy={y} r={rs} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={rs * 1.12} fill={ring} opacity={0.35} />
      <g clipPath={`url(#${id}c)`}>
        <circle cx={x} cy={y} r={rs} fill={fill} />
        <g transform={`translate(${x} ${y}) scale(${q}) translate(${-W / 2} ${-H / 2})`}>
          {children}
        </g>
      </g>
      <circle
        cx={x}
        cy={y}
        r={rs}
        fill="none"
        stroke={ring}
        strokeWidth={Math.max(3, 9 * (1 - q))}
        opacity={0.9}
      />
    </g>
  );
}

export { Cells as DemoCells, Window as DemoWindow };

export function StoryDemo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const { f, z } = cameraAt(t);
  const view = (zz: number) =>
    `translate(${W / 2} ${H / 2}) scale(${zz}) translate(${-f[0]} ${-f[1]})`;
  const zb = 1 + (z - 1) * 0.5;
  const inside = t >= AT.youd + 1.15;
  const breathe = (seed: number) => 3 * Math.sin(t * 1.8 + seed);
  // Her son looks at us, then at her when the line turns to her.
  const turn = smooth(clamp((t - (AT.yours - 0.2)) / 0.4));
  const sonGaze: Pt = [lerp(0, -2.3, turn), lerp(0.3, 0.3, turn)];
  const hisCells = (
    <Cells
      t={t}
      main={MOTHER_HIM}
      guest={MOTHER_HER}
      bgTop={L.insideTop}
      bgLow={L.insideLow}
      stranger={t - AT.attacks + 0.3}
      push={clamp((t - AT.youd - 1.15) / 3.5)}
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
  const sl: Pt = [W / 2 + (SON_LENS.x - f[0]) * z, H / 2 + (SON_LENS.y - f[1]) * z];
  const ml: Pt = [W / 2 + (MUM_LENS.x - f[0]) * z, H / 2 + (MUM_LENS.y - f[1]) * z];
  const sonOpen = clamp((t - AT.mothers - 0.2) / 0.6);
  const mumOpen = clamp((t - AT.yours - 0.1) / 0.6);
  return (
    <TonedContext.Provider value>
      <g>
        {!inside && (
          <g>
            <g transform={view(zb)}>
              <FaceBehind blur={9} />
            </g>
            <g transform={view(z)}>
              <g transform={`translate(0 ${breathe(1)})`}>
                <FacePerson
                  who="mum"
                  style={2}
                  mood="smile"
                  gaze={[2.3, 0.3]}
                  x={MUM.x}
                  y={MUM.y}
                  s={MUM.s}
                  blink={blinkAt(t, [2.2, 5.1])}
                />
              </g>
              <g transform={`translate(0 ${breathe(2)})`}>
                <FacePerson
                  who="son"
                  style={2}
                  mood="smile"
                  gaze={sonGaze}
                  x={SON.x}
                  y={SON.y}
                  s={SON.s}
                  blink={blinkAt(t, [1.5, 4.4])}
                />
              </g>
            </g>
            <Window x={ml[0]} y={ml[1]} r={MUM_LENS.r * z} open={mumOpen} fill={C.herCore}>
              {herCells}
            </Window>
            <Window x={sl[0]} y={sl[1]} r={SON_LENS.r * z} open={sonOpen} fill={L.insideLow}>
              {hisCells}
            </Window>
            {t < AT.youd && (
              <g>
                <Label
                  x={sl[0]}
                  y={sl[1] + SON_LENS.r * z}
                  tx={sl[0] - 30}
                  ty={sl[1] + SON_LENS.r * z + 90}
                  text="HER CELLS IN YOU"
                  show={clamp((t - 1.5) / 0.4)}
                  pu={1}
                />
                <Label
                  x={ml[0]}
                  y={ml[1] + MUM_LENS.r * z}
                  tx={ml[0] + 40}
                  ty={ml[1] + MUM_LENS.r * z + 90}
                  text="YOUR CELLS IN HER"
                  show={clamp((t - 4.2) / 0.4)}
                  pu={1}
                />
              </g>
            )}
            <g transform={view(1 + (z - 1) * 1.4)}>
              <FaceNear />
            </g>
          </g>
        )}
        {inside && hisCells}
      </g>
    </TonedContext.Provider>
  );
}
