import { useCurrentFrame, useVideoConfig } from 'remotion';
import { mix } from '../tokens';
import { font } from './bodyKit';
import { CoverLight } from './BiteCover';
import { Jupiter, Ship, Stars } from './JupiterKeyFrames';
import type { ShipLook } from './JupiterShip';
import { RZ } from './RuleZeroKit';

/**
 * The rocket redrawn, three designs side by side for Biku to pick by eye (2026-11-28): each
 * large on top, and below it as it sits in the video (the drift shot: the ship pointing at
 * Jupiter, at the size the camera shows it).
 */
const COL = 640;

function Panel({ look, i, t }: { look: ShipLook; i: number; t: number }) {
  const x0 = i * COL;
  return (
    <g>
      <svg x={x0} y={0} width={COL} height={600} viewBox={`0 0 ${COL} 600`} overflow="hidden">
        <rect width={COL} height={600} fill={mix(RZ.bgLow, RZ.deep, 0.5)} />
        <g transform="scale(0.5)">
          <Stars n={120} seed={i + 3} />
        </g>
        <CoverLight cx={120} cy={80} r={500} colour={RZ.light} strength={0.18} />
        <Ship x={350} y={320} s={1.05} rot={-12} engine={1} t={t * 3} look={look} />
        <text x={28} y={70} fontFamily={font} fontWeight={800} fontSize={56} fill={RZ.lightSoft}>
          {i + 1}
        </text>
      </svg>
      <svg x={x0} y={600} width={COL} height={480} viewBox={`0 0 ${COL} 480`} overflow="hidden">
        <rect width={COL} height={480} fill={mix(RZ.bgLow, RZ.deep, 0.6)} />
        <g transform="scale(0.6)">
          <Stars n={160} seed={i + 9} />
        </g>
        <Jupiter cx={760} cy={170} r={420} t={t} />
        <Ship x={250} y={330} s={0.54} rot={-28} engine={1} t={t * 3} look={look} />
        <text x={24} y={450} fontFamily={font} fontWeight={700} fontSize={22} fill={RZ.lightSoft} opacity={0.7}>
          as it looks in the video
        </text>
      </svg>
      <rect x={x0 + COL - 2} y={0} width={4} height={1080} fill={RZ.deep} />
    </g>
  );
}

export function JupiterShipOptions() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = 2 + frame / fps;
  return (
    <g>
      <rect width={1920} height={1080} fill={RZ.deep} />
      {([1, 2, 3] as const).map((look, i) => (
        <Panel key={look} look={look} i={i} t={t} />
      ))}
    </g>
  );
}
