import { useId, type ReactNode } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { JupiterCockpit } from './JupiterCockpit';
import { CloudScene, type Deck } from './JupiterCloudLook';
import { JupiterNear } from './Jupiter3D';
import { Stars } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * The look test for the inside view (2026-11-29, Biku: "from part 3 it should be shown most of
 * the time from inside the rocket... like a movie"). Two framings of the cockpit, each at four
 * moments of parts 3 and 4:
 *
 * A "Wide cabin": the cockpit we have, three panes, the console and its screens, now lit by what
 *   is outside, the glass frosting or streaming with rain, your hands on the console.
 * B "Pilot's seat": closer in, one big curved window filling most of the frame, your hands on the
 *   throttle and the stick, the screens at the edges.
 *
 * In both, what the narration names is written on the glass like a pilot's display, never
 * floated over the sky.
 */
const W = 1920;
const H = 1080;
type Pt = [number, number];
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

export type InsideOption = 'A' | 'B';
/** 0 the Great Red Spot, 1 the pale freezing sky, 2 the brown layer, 3 the storm. */
export type InsideMoment = 0 | 1 | 2 | 3;

const GLASS_A = 'M 210 92 L 1710 92 L 1870 690 L 50 690 Z';
export const GLASS_B = 'M 100 46 Q 960 -6 1820 46 L 1890 770 Q 960 830 30 770 Z';

/** The light that comes in through the glass at each moment, and how dark the cabin is. */
const LIGHT: Array<{ colour: string; dark: number }> = [
  { colour: mix(RZ.light, RZ.herLight, 0.5), dark: 0.15 },
  { colour: mix(RZ.guardLight, RZ.haze, 0.4), dark: 0.05 },
  { colour: mix(RZ.light, RZ.herShade, 0.5), dark: 0.3 },
  { colour: RZ.haze, dark: 0.6 },
];

export function InsideView({
  option,
  moment,
  t,
}: {
  option: InsideOption;
  moment: InsideMoment;
  t: number;
}) {
  const glass = option === 'A' ? GLASS_A : GLASS_B;
  const ph = (t * 0.55) % 1;
  const flash =
    moment === 3 ? (ph < 0.08 ? 1 : Math.max(0, 1 - (ph - 0.08) / 0.2)) * (ph < 0.3 ? 1 : 0) : 0;
  const light = LIGHT[moment] as (typeof LIGHT)[number];
  // a slow drift of the head, and a little shake in the storm
  const sway: Pt = [
    6 * Math.sin(t * 0.4),
    4 * Math.sin(t * 0.55) + (moment === 3 ? 2 * Math.sin(t * 23) : 0),
  ];
  return (
    <g>
      <g transform={`translate(${-sway[0] * 2} ${-sway[1] * 2})`}>
        <Outside moment={moment} t={t} />
      </g>
      <g transform={`translate(${sway[0]} ${sway[1]})`}>
        <GlassEffects glass={glass} moment={moment} t={t} />
        <Hud moment={moment} t={t} />
        {option === 'A' ? (
          <JupiterCockpit
            t={t}
            gauge={{
              label: moment === 0 ? 'DISTANCE' : 'DEPTH',
              value: ['210,000 km', '8 km', '40 km', '82 km'][moment] as string,
            }}
            speed={moment === 0 ? '28 km/s' : '0.1 km/s'}
            heading={moment === 0 ? 0.6 : 1}
            glow={light.colour}
            sparks={false}
          />
        ) : (
          <SeatCockpit
            t={t}
            glow={light.colour}
            left={[
              ['DISTANCE', 'OUTSIDE', 'DEPTH', 'DEPTH'][moment] as string,
              ['210,000 km', '-120 °C', '40 km', '82 km'][moment] as string,
            ]}
            right={['SPEED', moment === 0 ? '28 km/s' : '0.1 km/s']}
          />
        )}
        <CabinLight glass={glass} colour={light.colour} dark={light.dark} flash={flash} />
      </g>
    </g>
  );
}

/** What is out there, behind the glass. */
function Outside({ moment, t }: { moment: InsideMoment; t: number }) {
  if (moment === 0)
    return (
      <g>
        <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={RZ.deep} />
        <Stars n={300} seed={21} />
        <g transform="translate(0 -170)">
          <JupiterNear
            t={t}
            view={{
              dist: 2.25,
              rise: 18,
              side: -2,
              turn: 0.55,
              wind: t,
              spin: 0.35 * t,
              lean: 0.32,
            }}
            width={W}
            height={H}
          >
            {(spot) => (spot.facing ? <SpotMarks x={spot.x} y={spot.y} r={spot.r} t={t} /> : null)}
          </JupiterNear>
        </g>
      </g>
    );
  return (
    <g transform="translate(-60 -60) scale(1.07)">
      <CloudScene style={1} deck={(moment - 1) as Deck} t={t} inside />
    </g>
  );
}

/** What the window shows on its own glass: frost creeping in from the frame in the cold, rain
 * streaming up it in the storm, a faint glare. */
function GlassEffects({ glass, moment, t }: { glass: string; moment: InsideMoment; t: number }) {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}g`}>
          <path d={glass} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}g)`}>
        {moment === 1 && <Frost glass={glass} t={t} />}
        {moment === 3 && <RainOnGlass t={t} />}
        {moment === 2 && (
          <CoverSoft amount={40}>
            <path
              d={glass}
              fill="none"
              stroke={mix(RZ.herCore, RZ.ink, 0.4)}
              strokeWidth={160}
              opacity={0.35}
            />
          </CoverSoft>
        )}
      </g>
    </g>
  );
}

export function Frost({ glass, t }: { glass: string; t: number }) {
  const grow = 0.85 + 0.15 * Math.sin(t * 0.3);
  const star = (x: number, y: number, r: number, k: number) =>
    [0, 60, 120].map((a) => {
      const c = Math.cos((a * Math.PI) / 180) * r;
      const d = Math.sin((a * Math.PI) / 180) * r;
      return <line key={`${k}-${a}`} x1={x - c} y1={y - d} x2={x + c} y2={y + d} />;
    });
  return (
    <g>
      {/* the glass frosted white toward its frame */}
      <CoverSoft amount={50}>
        <path d={glass} fill="none" stroke={RZ.guardLight} strokeWidth={260 * grow} opacity={0.5} />
      </CoverSoft>
      <CoverSoft amount={14}>
        <path d={glass} fill="none" stroke={RZ.guardLight} strokeWidth={70 * grow} opacity={0.55} />
      </CoverSoft>
      {/* tiny six-armed crystals, thick near the frame, thinning toward the middle */}
      <g stroke={RZ.guardLight} strokeWidth={1.6} strokeLinecap="round" opacity={0.8}>
        {Array.from({ length: 260 }, (_, i) => {
          const edge = i % 4;
          const u = rnd(i, 9501);
          const v = Math.pow(rnd(i, 9502), 2.2) * 170 * grow;
          const [x, y] =
            edge === 0
              ? [60 + u * 1800, 50 + v]
              : edge === 1
                ? [60 + u * 1800, 790 - v]
                : edge === 2
                  ? [50 + v, 60 + u * 720]
                  : [1880 - v, 60 + u * 720];
          return star(x, y, 3 + 7 * rnd(i, 9503), i);
        })}
      </g>
    </g>
  );
}

export function RainOnGlass({ t }: { t: number }) {
  return (
    <g>
      {/* streaks pushed up the glass by the air rushing past */}
      {Array.from({ length: 40 }, (_, i) => {
        const x = rnd(i, 9601) * W;
        const y = (((rnd(i, 9602) * 900 - t * 380 * (0.7 + 0.6 * rnd(i, 9603))) % 900) + 900) % 900;
        const len = 40 + 90 * rnd(i, 9604);
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + len * 0.35}
            y2={y + len}
            stroke={RZ.haze}
            strokeWidth={2.5}
            opacity={0.35}
            strokeLinecap="round"
          />
        );
      })}
      {/* drops sitting on the glass */}
      {Array.from({ length: 70 }, (_, i) => {
        const x = rnd(i, 9611) * W;
        const y = rnd(i, 9612) * 820;
        const r = 3 + 7 * rnd(i, 9613) ** 2;
        return (
          <g key={`d${i}`} opacity={0.75}>
            <circle cx={x} cy={y} r={r} fill={RZ.deep} opacity={0.35} />
            <circle
              cx={x - r * 0.3}
              cy={y - r * 0.3}
              r={r * 0.4}
              fill={RZ.guardLight}
              opacity={0.7}
            />
          </g>
        );
      })}
    </g>
  );
}

/** The pilot's display on the glass: thin lines and words in sky blue, glowing. */
function Hud({ moment, t }: { moment: InsideMoment; t: number }) {
  const c = RZ.himLight;
  const text = (
    x: number,
    y: number,
    s: string,
    size = 30,
    anchor: 'start' | 'middle' | 'end' = 'middle',
  ) => (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={font}
      fontWeight={800}
      fontSize={size}
      fill={c}
      letterSpacing={2}
    >
      {s}
    </text>
  );
  const id = uid();
  const blink = 0.75 + 0.25 * Math.sin(t * 4);
  let body: ReactNode = null;
  if (moment === 0) {
    body = null;
  } else if (moment === 1) {
    body = (
      <g>
        {text(960, 170, 'OUTSIDE  -120 °C', 40)}
        {text(960, 214, 'COLDEST ON EARTH  -89 °C', 22)}
      </g>
    );
  } else if (moment === 2) {
    body = <g>{text(960, 170, 'BROWN CLOUDS  ·  DEPTH 40 km', 32)}</g>;
  } else {
    body = <g opacity={blink}>{text(960, 170, 'LIGHTNING', 36)}</g>;
  }
  return (
    <g>
      <defs>
        <filter id={`${id}h`} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur in="SourceAlpha" stdDeviation={7} result="b" />
          <feFlood floodColor={RZ.ink} floodOpacity={0.55} />
          <feComposite in2="b" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#${id}h)`}>{body}</g>
      <g style={{ mixBlendMode: 'screen' }}>
        <CoverSoft amount={6}>
          <g opacity={0.7}>{body}</g>
        </CoverSoft>
        <g opacity={0.9}>{body}</g>
        {/* the sight in the middle of the glass */}
        <g opacity={0.35}>
          <circle cx={960} cy={400} r={34} fill="none" stroke={c} strokeWidth={2} />
          <line x1={890} y1={400} x2={920} y2={400} stroke={c} strokeWidth={2} />
          <line x1={1000} y1={400} x2={1030} y2={400} stroke={c} strokeWidth={2} />
        </g>
      </g>
    </g>
  );
}

/** The display's marks on the Great Red Spot: brackets round it, and an Earth drawn to the same
 * scale inside it (the spot is wider than the Earth). */
export function SpotMarks({ x, y, r, t }: { x: number; y: number; r: number; t: number }) {
  const c = RZ.himLight;
  const blink = 0.75 + 0.25 * Math.sin(t * 4);
  const R = Math.max(r, 60);
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {[0, 1, 2, 3].map((k) => {
        const dx = k % 2 ? 1 : -1;
        const dy = k < 2 ? -1 : 1;
        const bx = x + dx * R * 1.7;
        const by = y + dy * R * 1.1;
        return (
          <path
            key={k}
            d={`M ${bx - dx * 40} ${by} L ${bx} ${by} L ${bx} ${by - dy * 40}`}
            stroke={c}
            strokeWidth={4}
            fill="none"
          />
        );
      })}
      <circle
        cx={x}
        cy={y}
        r={R * 0.8}
        fill="none"
        stroke={c}
        strokeWidth={3}
        strokeDasharray="10 8"
        opacity={blink}
      />
      <text
        x={x}
        y={y + 9}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={24}
        fill={c}
        letterSpacing={2}
      >
        EARTH
      </text>
      <text
        x={x}
        y={y - R * 1.1 - 22}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={30}
        fill={c}
        letterSpacing={2}
      >
        GREAT RED SPOT
      </text>
    </g>
  );
}

/** The cabin takes the colour of the light outside, darker away from the glass; a lightning flash
 * lights it all at once. */
export function CabinLight({
  glass,
  colour,
  dark,
  flash,
}: {
  glass: string;
  colour: string;
  dark: number;
  flash: number;
}) {
  const cabin = `M -50 -50 L ${W + 50} -50 L ${W + 50} ${H + 50} L -50 ${H + 50} Z ${glass}`;
  return (
    <g>
      <path
        d={cabin}
        fill={colour}
        fillRule="evenodd"
        opacity={0.22}
        style={{ mixBlendMode: 'multiply' }}
      />
      <path d={cabin} fill={RZ.ink} fillRule="evenodd" opacity={dark * (1 - flash)} />
      {flash > 0 && (
        <g style={{ mixBlendMode: 'screen' }}>
          <path d={cabin} fill={RZ.haze} fillRule="evenodd" opacity={0.14 * flash} />
          <CoverLight cx={960} cy={500} r={1100} colour={RZ.guardLight} strength={0.28 * flash} />
        </g>
      )}
    </g>
  );
}

/** B: the pilot's seat: one big curved window, a slim console, screens at the edges. */
export function SeatCockpit({
  t,
  glow,
  left,
  right,
  alarm = 0,
}: {
  t: number;
  glow: string;
  left: readonly [string, string];
  right: readonly [string, string];
  /** Red lamps flashing and the screens warning. */
  alarm?: number;
}) {
  const id = uid();
  const panel = mix(RZ.ink, RZ.deep, 0.35);
  const edge = mix(RZ.ink, RZ.far, 0.55);
  const screen = mix(RZ.deep, RZ.himCore, 0.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(panel, glow, 0.18)} />
          <stop offset="1" stopColor={mix(RZ.ink, RZ.deep, 0.6)} />
        </linearGradient>
      </defs>
      {/* the frame round the glass */}
      <path
        d={`M -50 -50 L ${W + 50} -50 L ${W + 50} ${H + 50} L -50 ${H + 50} Z ${GLASS_B}`}
        fill={panel}
        fillRule="evenodd"
      />
      <path d={GLASS_B} fill="none" stroke={edge} strokeWidth={30} strokeLinejoin="round" />
      <path d={GLASS_B} fill="none" stroke={glow} strokeWidth={3} opacity={0.5} />
      {/* a glare across the glass */}
      <path d="M 1300 50 L 1380 50 L 1250 770 L 1170 770 Z" fill={RZ.guardLight} opacity={0.04} />
      {/* the console: its top lit by the window */}
      <path d="M -50 800 Q 960 860 1970 800 L 1970 1130 L -50 1130 Z" fill={`url(#${id}c)`} />
      <CoverLight cx={960} cy={820} r={900} colour={glow} strength={0.22} />
      <path
        d="M -50 800 Q 960 860 1970 800"
        stroke={glow}
        strokeWidth={3}
        fill="none"
        opacity={0.4}
      />
      {alarm > 0 && (
        <CoverLight
          cx={960}
          cy={900}
          r={1000}
          colour={RZ.her}
          strength={0.35 * alarm * (0.6 + 0.4 * Math.sin(t * 9))}
        />
      )}
      {/* small lights along the console top */}
      {Array.from({ length: 30 }, (_, i) => {
        const x = 80 + i * 60;
        if (x > 640 && x < 1280) return null;
        const y = 836 + 18 * Math.sin((x / W) * Math.PI);
        const on = (t * 2 + rnd(i, 9701) * 4) % 4 < 2.6;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={5}
            fill={
              alarm > 0
                ? Math.sin(t * 9 + i) > 0
                  ? RZ.her
                  : edge
                : on
                  ? i % 5
                    ? RZ.him
                    : RZ.light
                  : edge
            }
          />
        );
      })}
      {/* the screens at the edges */}
      {(
        [
          [-40, 880, -8, left[0], left[1]],
          [1580, 880, 8, right[0], right[1]],
        ] as const
      ).map(([x, y, rot, l, v], k) => (
        <g key={k} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <rect x={0} y={0} width={380} height={170} rx={16} fill={mix(RZ.ink, RZ.far, 0.45)} />
          <rect x={14} y={13} width={352} height={144} rx={10} fill={screen} />
          <CoverLight cx={190} cy={85} r={180} colour={RZ.him} strength={0.25} />
          <text
            x={k ? 40 : 70}
            y={58}
            fontFamily={font}
            fontWeight={700}
            fontSize={20}
            fill={RZ.himLight}
            opacity={0.85}
          >
            {l}
          </text>
          <text
            x={k ? 40 : 70}
            y={112}
            fontFamily={font}
            fontWeight={800}
            fontSize={44}
            fill={RZ.him}
          >
            {v}
          </text>
        </g>
      ))}
    </g>
  );
}

/** Your hands: sky-blue sleeves, white gloves; on the console edge (A) or on the throttle and the
 * stick (B). */
export function Hands({ option, t, shake }: { option: InsideOption; t: number; shake: number }) {
  const j = shake * 3 * Math.sin(t * 31);
  const pairs: Array<{ from: Pt; at: Pt; flip: 1 | -1; grip: boolean }> =
    option === 'A'
      ? [
          { from: [300, 1180], at: [610, 800], flip: 1, grip: false },
          { from: [1620, 1180], at: [1310, 800], flip: -1, grip: false },
        ]
      : [
          { from: [260, 1180], at: [560, 905], flip: 1, grip: true },
          { from: [1660, 1180], at: [1360, 905], flip: -1, grip: true },
        ];
  return (
    <g transform={`translate(${j} ${j * 0.6})`}>
      {pairs.map((p, i) => (
        <Hand key={i} {...p} />
      ))}
    </g>
  );
}

function Hand({ from, at, flip, grip }: { from: Pt; at: Pt; flip: 1 | -1; grip: boolean }) {
  const [hx, hy] = at;
  const d = `M ${from[0]} ${from[1]} Q ${(from[0] + hx) / 2 + 80 * flip} ${(from[1] + hy) / 2 + 60} ${hx} ${hy + 60}`;
  return (
    <g>
      {grip && (
        <g>
          {/* the grip of the throttle or the stick */}
          <rect
            x={hx - 26}
            y={hy - 70}
            width={52}
            height={220}
            rx={24}
            fill={mix(RZ.ink, RZ.deep, 0.2)}
          />
          <rect
            x={hx - 26 + 30 * (flip > 0 ? 0 : 1)}
            y={hy - 70}
            width={10}
            height={220}
            rx={5}
            fill={RZ.far}
            opacity={0.5}
          />
        </g>
      )}
      {/* the sleeve */}
      <path d={d} stroke={RZ.himCore} strokeWidth={168} fill="none" strokeLinecap="round" />
      <path d={d} stroke={RZ.him} strokeWidth={146} fill="none" strokeLinecap="round" />
      <path
        d={d}
        stroke={RZ.himLight}
        strokeWidth={40}
        fill="none"
        strokeLinecap="round"
        opacity={0.25}
        transform={`translate(${-30 * flip} -10)`}
      />
      {/* the cuff */}
      <ellipse cx={hx} cy={hy + 58} rx={82} ry={40} fill={RZ.guardShade} />
      <ellipse cx={hx} cy={hy + 50} rx={76} ry={34} fill={RZ.guardCore} opacity={0.5} />
      {/* the glove: the back of the hand, the fingers curled over, the thumb */}
      <ellipse cx={hx} cy={hy + 6} rx={74} ry={62} fill={RZ.guardShade} />
      <ellipse cx={hx - 6 * flip} cy={hy} rx={68} ry={56} fill={RZ.guard} />
      <path
        d={`M ${hx - 70} ${hy - 30} Q ${hx} ${hy - 92} ${hx + 70} ${hy - 30} L ${hx + 66} ${hy - 8} Q ${hx} ${hy - 50} ${hx - 66} ${hy - 8} Z`}
        fill={RZ.guard}
        stroke={RZ.guardShade}
        strokeWidth={4}
      />
      {[-1, 0, 1].map((k) => (
        <path
          key={k}
          d={`M ${hx + k * 34} ${hy - 62 + Math.abs(k) * 10} L ${hx + k * 30} ${hy - 30 + Math.abs(k) * 6}`}
          stroke={RZ.guardShade}
          strokeWidth={4}
          strokeLinecap="round"
        />
      ))}
      <ellipse
        cx={hx + 60 * flip}
        cy={hy + 4}
        rx={24}
        ry={40}
        fill={RZ.guard}
        stroke={RZ.guardShade}
        strokeWidth={4}
        transform={`rotate(${-30 * flip} ${hx + 60 * flip} ${hy + 4})`}
      />
      <ellipse
        cx={hx - 20 * flip}
        cy={hy - 14}
        rx={30}
        ry={14}
        fill={RZ.guardLight}
        opacity={0.6}
      />
    </g>
  );
}

// ---- the sheet: each option at each moment, three seconds each ----------------------------------

const MOMENTS = ['the Great Red Spot', 'the pale freezing sky', 'the brown layer', 'the storm'];

export function InsideOptionsSheet() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = Math.min(7, Math.floor(frame / (3 * fps)));
  const option: InsideOption = k < 4 ? 'A' : 'B';
  const moment = (k % 4) as InsideMoment;
  const t = 3 + (frame % (3 * fps)) / fps;
  return (
    <g>
      <InsideView option={option} moment={moment} t={t} />
      <rect x={24} y={980} width={620} height={56} rx={28} fill={RZ.label} opacity={0.8} />
      <text x={48} y={1018} fontFamily={font} fontWeight={800} fontSize={28} fill={RZ.labelText}>
        {`${option === 'A' ? 'A  Wide cabin' : 'B  Pilot’s seat'}: ${MOMENTS[moment]}`}
      </text>
    </g>
  );
}
