import { useId } from 'react';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { RZ } from './RuleZeroKit';

/**
 * The cockpit of your ship, seen from the pilot's seat (2026-11-28, after Biku: "the cockpit
 * doesn't look that good, make it seem like a real cockpit"). Wide, 1920 by 1080, drawn over the
 * view outside:
 *
 * - a wraparound windshield of three panes, split by two angled struts, a thick frame round it;
 * - a ceiling panel overhead with rows of switches and small lights;
 * - the console below in perspective: a sloping top lit by the planet's glow, a curved front edge,
 *   three angled screens (a radar on the left, a picture of Jupiter with your path in the middle,
 *   the depth gauge on the right), rows of buttons and toggle switches, a control stick and a
 *   throttle lever;
 * - faint reflections of the screens on the glass.
 *
 * The middle of the console under the captions carries no words. `glow` is the colour of the light
 * coming in through the glass (the planet's), `alarm` washes everything red and lights the lamps.
 */
const W = 1920;
const H = 1080;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

/** The windshield's opening and its two struts, in frame pixels. */
const GLASS = 'M 210 92 L 1710 92 L 1870 690 L 50 690 Z';
const STRUTS: [number, number, number, number][] = [
  [690, 92, 600, 690],
  [1230, 92, 1320, 690],
];

export function JupiterCockpit({
  t,
  gauge,
  speed,
  alarm = 0,
  glow = RZ.light,
  heading = 0.4,
  warning,
  sparks = true,
}: {
  t: number;
  gauge: { label: string; value: string };
  speed: string;
  alarm?: number;
  glow?: string;
  /** Where Jupiter sits on the middle screen's path, 0 (far) to 1 (arrived). */
  heading?: number;
  /** A warning shown big and red on the left screen in place of the speed. */
  warning?: string;
  /** Radiation pricking the glass while the alarm sounds (part 2); off for the fire. */
  sparks?: boolean;
}) {
  const id = uid();
  const flash = alarm * (0.6 + 0.4 * Math.sin(t * 9));
  const panel = mix(RZ.ink, RZ.deep, 0.35);
  const panelLight = mix(RZ.ink, RZ.far, 0.3);
  const edge = mix(RZ.ink, RZ.far, 0.55);
  const screen = mix(RZ.deep, RZ.himCore, 0.5);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}top`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(panelLight, glow, 0.1)} />
          <stop offset="1" stopColor={panel} />
        </linearGradient>
        <linearGradient id={`${id}front`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.ink, RZ.far, 0.22)} />
          <stop offset="1" stopColor={mix(RZ.ink, RZ.deep, 0.6)} />
        </linearGradient>
        <linearGradient id={`${id}ceil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(RZ.ink, RZ.deep, 0.5)} />
          <stop offset="1" stopColor={panelLight} />
        </linearGradient>
      </defs>

      {/* the glass: a faint tint, reflections of the screens, a streak of glare */}
      <path d={GLASS} fill={RZ.him} opacity={0.035} />
      <CoverSoft amount={30}>
        <ellipse cx={420} cy={620} rx={200} ry={60} fill={RZ.him} opacity={0.06} />
        <ellipse cx={960} cy={640} rx={240} ry={60} fill={RZ.him} opacity={0.05} />
        <ellipse cx={1500} cy={620} rx={200} ry={60} fill={RZ.him} opacity={0.06} />
      </CoverSoft>
      <path d="M 820 92 L 905 92 L 790 690 L 705 690 Z" fill={RZ.guardLight} opacity={0.035} />
      <path d="M 1400 92 L 1430 92 L 1560 690 L 1530 690 Z" fill={RZ.guardLight} opacity={0.04} />

      {/* the frame round the glass: everything that is not glass is the cabin */}
      <path d={`M 0 0 L ${W} 0 L ${W} ${H} L 0 ${H} Z ${GLASS}`} fill={panel} fillRule="evenodd" />
      {/* side pillars, lit along their inner edges by the planet */}
      <path d="M 0 0 L 210 92 L 50 690 L 0 760 Z" fill={mix(RZ.ink, RZ.deep, 0.15)} />
      <path d={`M ${W} 0 L 1710 92 L 1870 690 L ${W} 760 Z`} fill={mix(RZ.ink, RZ.deep, 0.15)} />
      <path d={GLASS} fill="none" stroke={edge} strokeWidth={22} strokeLinejoin="round" />
      <path d={GLASS} fill="none" stroke={glow} strokeWidth={3} opacity={0.35} />
      {STRUTS.map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={panel} strokeWidth={34} />
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={edge} strokeWidth={34} opacity={0.6} />
          <line
            x1={x1 + (i ? -14 : 14)}
            y1={y1}
            x2={x2 + (i ? -14 : 14)}
            y2={y2}
            stroke={glow}
            strokeWidth={3}
            opacity={0.4}
          />
        </g>
      ))}

      {/* the ceiling panel: switches and small lights */}
      <path d="M 0 0 L 1920 0 L 1710 92 L 210 92 Z" fill={`url(#${id}ceil)`} />
      {Array.from({ length: 24 }, (_, i) => {
        const x = 420 + i * 45;
        return (
          <g key={i}>
            <rect x={x} y={40} width={14} height={26} rx={4} fill={mix(RZ.ink, RZ.far, 0.6)} />
            <circle
              cx={x + 7}
              cy={78}
              r={3.5}
              fill={i % 5 === 0 ? RZ.green : i % 7 === 0 ? RZ.light : RZ.him}
              opacity={(t * 1.3 + rnd(i, 7001) * 3) % 3 < 2 ? 0.85 : 0.2}
            />
          </g>
        );
      })}

      {/* the console: its sloping top, lit by the light through the glass, and its curved front */}
      <path
        d="M 0 760 L 50 690 L 1870 690 L 1920 760 L 1920 840 Q 960 790 0 840 Z"
        fill={`url(#${id}top)`}
      />
      <CoverLight cx={960} cy={700} r={900} colour={glow} strength={0.16} />
      <path d={`M 0 840 Q 960 790 1920 840 L 1920 ${H} L 0 ${H} Z`} fill={`url(#${id}front)`} />
      <path d="M 0 840 Q 960 790 1920 840" stroke={edge} strokeWidth={6} fill="none" />
      <path
        d="M 0 842 Q 960 792 1920 842"
        stroke={glow}
        strokeWidth={2}
        fill="none"
        opacity={0.3}
      />

      {/* rows of buttons along the sloping top */}
      {Array.from({ length: 34 }, (_, i) => {
        const x = 140 + i * 48;
        if (x > 560 && x < 1360) return null;
        const lit = (t * 2 + rnd(i, 7011) * 4) % 4 < 2.6;
        return (
          <rect
            key={i}
            x={x}
            y={718}
            width={30}
            height={16}
            rx={4}
            fill={lit ? (i % 4 === 0 ? RZ.light : RZ.him) : mix(RZ.ink, RZ.far, 0.5)}
            opacity={lit ? 0.85 : 1}
          />
        );
      })}

      {/* left screen: a radar, the planet ahead */}
      <g transform="translate(330 905) rotate(-4)">
        <rect x={-210} y={-95} width={420} height={190} rx={16} fill={mix(RZ.ink, RZ.far, 0.45)} />
        <rect x={-196} y={-82} width={392} height={164} rx={10} fill={screen} />
        <CoverLight cx={0} cy={0} r={200} colour={RZ.him} strength={0.25} />
        <circle cx={-80} cy={0} r={66} fill="none" stroke={RZ.himShade} strokeWidth={2} />
        <circle
          cx={-80}
          cy={0}
          r={36}
          fill="none"
          stroke={RZ.himShade}
          strokeWidth={1.5}
          opacity={0.6}
        />
        <line x1={-146} y1={0} x2={-14} y2={0} stroke={RZ.himShade} strokeWidth={1} opacity={0.5} />
        <line
          x1={-80}
          y1={-66}
          x2={-80}
          y2={66}
          stroke={RZ.himShade}
          strokeWidth={1}
          opacity={0.5}
        />
        <line
          x1={-80}
          y1={0}
          x2={-80 + 64 * Math.cos(t * 2.2)}
          y2={64 * Math.sin(t * 2.2)}
          stroke={RZ.him}
          strokeWidth={3}
        />
        <circle cx={-56} cy={-22} r={12} fill={mix(RZ.light, RZ.herShade, 0.4)} />
        {warning && (
          <text
            x={0}
            y={16}
            textAnchor="middle"
            fontFamily={font}
            fontWeight={800}
            fontSize={52}
            fill={RZ.her}
            opacity={0.6 + 0.4 * Math.sin(t * 9)}
          >
            {warning}
          </text>
        )}
        {!warning && (
          <g>
            <text
              x={20}
              y={-30}
              fontFamily={font}
              fontWeight={700}
              fontSize={18}
              fill={RZ.himLight}
              opacity={0.8}
            >
              SPEED
            </text>
            <text x={20} y={8} fontFamily={font} fontWeight={800} fontSize={34} fill={RZ.him}>
              {speed}
            </text>
            {Array.from({ length: 6 }, (_, i) => (
              <rect
                key={i}
                x={20 + i * 26}
                y={34}
                width={18}
                height={30}
                rx={3}
                fill={RZ.him}
                opacity={0.25 + 0.6 * ((Math.sin(t * 3 + i) + 1) / 2)}
              />
            ))}
          </g>
        )}
      </g>

      {/* middle screen, low: Jupiter and your path to it (no words: the captions sit here) */}
      <g transform="translate(960 965)">
        <rect x={-150} y={-64} width={300} height={128} rx={14} fill={mix(RZ.ink, RZ.far, 0.45)} />
        <rect x={-138} y={-53} width={276} height={106} rx={8} fill={screen} />
        <circle
          cx={70}
          cy={0}
          r={34}
          fill="none"
          stroke={mix(RZ.light, RZ.herShade, 0.4)}
          strokeWidth={3}
        />
        <line
          x1={-120}
          y1={0}
          x2={36}
          y2={0}
          stroke={RZ.himShade}
          strokeWidth={2}
          strokeDasharray="8 8"
        />
        <circle cx={-120 + 156 * heading} cy={0} r={7} fill={RZ.him} />
        <CoverLight cx={-120 + 156 * heading} cy={0} r={30} colour={RZ.him} strength={0.8} />
      </g>

      {/* right screen: the depth gauge */}
      <g transform="translate(1590 905) rotate(4)">
        <rect x={-210} y={-95} width={420} height={190} rx={16} fill={mix(RZ.ink, RZ.far, 0.45)} />
        <rect x={-196} y={-82} width={392} height={164} rx={10} fill={screen} />
        <CoverLight cx={0} cy={0} r={200} colour={RZ.him} strength={0.25} />
        <text
          x={-176}
          y={-38}
          fontFamily={font}
          fontWeight={700}
          fontSize={20}
          fill={RZ.himLight}
          opacity={0.85}
        >
          {gauge.label}
        </text>
        <text x={-176} y={26} fontFamily={font} fontWeight={800} fontSize={54} fill={RZ.him}>
          {gauge.value}
        </text>
        <rect x={-176} y={46} width={352} height={10} rx={5} fill={mix(RZ.deep, RZ.himCore, 0.2)} />
        <rect x={-176} y={46} width={352 * heading} height={10} rx={5} fill={RZ.him} />
      </g>

      {/* toggle switches on the front face, both sides */}
      {[
        [120, 1030],
        [1500, 1030],
      ].map(([x0, y0], k) =>
        Array.from({ length: 8 }, (_, i) => {
          const x = x0! + i * 40;
          const up = rnd(i + 10 * k, 7021) > 0.4;
          return (
            <g key={`${k}-${i}`}>
              <rect
                x={x}
                y={y0! - 14}
                width={22}
                height={28}
                rx={4}
                fill={mix(RZ.ink, RZ.far, 0.5)}
              />
              <line
                x1={x + 11}
                y1={y0!}
                x2={x + 11}
                y2={y0! + (up ? -20 : 20)}
                stroke={RZ.guardShade}
                strokeWidth={5}
                strokeLinecap="round"
              />
            </g>
          );
        }),
      )}

      {/* the control stick and the throttle, dark against the console, lit on one side */}
      <g transform="translate(-150 0)">
        <path
          d="M 740 1080 L 752 960 Q 760 930 790 928 Q 820 930 826 960 L 838 1080 Z"
          fill={mix(RZ.ink, RZ.deep, 0.2)}
        />
        <path
          d="M 752 960 Q 760 930 790 928"
          stroke={glow}
          strokeWidth={3}
          fill="none"
          opacity={0.35}
        />
        <rect x={772} y={918} width={36} height={14} rx={6} fill={RZ.her} opacity={0.85} />
      </g>
      <g transform="translate(110 0)">
        <path
          d="M 1150 1080 L 1170 990 L 1236 990 L 1250 1080 Z"
          fill={mix(RZ.ink, RZ.deep, 0.2)}
        />
        <rect x={1162} y={972} width={82} height={26} rx={12} fill={mix(RZ.ink, RZ.far, 0.55)} />
        <path d="M 1164 976 L 1240 976" stroke={glow} strokeWidth={2} opacity={0.35} />
      </g>

      {/* the alarm */}
      {alarm > 0 && (
        <g>
          {sparks && Array.from({ length: 26 }, (_, i) => {
            const x = 120 + rnd(i, 7041) * 1680;
            const y = 110 + rnd(i, 7042) * 560;
            const lit = (t * 3.1 + rnd(i, 7043)) % 1 < 0.22 ? 1 : 0;
            if (!lit) return null;
            return (
              <g key={`s${i}`}>
                <CoverLight cx={x} cy={y} r={34} colour={RZ.himLight} strength={0.9 * alarm} />
                <path
                  d={`M ${x - 10} ${y - 10} L ${x + 10} ${y + 10} M ${x + 10} ${y - 10} L ${x - 10} ${y + 10}`}
                  stroke={RZ.guardLight}
                  strokeWidth={2.5}
                  opacity={alarm}
                />
              </g>
            );
          })}
          {[600, 660, 720, 1200, 1260, 1320].map((x) => (
            <g key={x}>
              <circle cx={x} cy={56} r={11} fill={RZ.her} />
              <CoverLight cx={x} cy={56} r={60} colour={RZ.her} strength={0.9 * flash} />
            </g>
          ))}
          <rect width={W} height={H} fill={RZ.her} opacity={0.1 * flash} />
          <CoverLight cx={W / 2} cy={H} r={W * 0.7} colour={RZ.her} strength={0.2 * flash} />
        </g>
      )}
    </g>
  );
}
