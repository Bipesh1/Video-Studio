import { useId } from 'react';
import type { Vec2 } from '../rig/math';
import { TONED_LIGHT, useFinish, useHatch, useToned } from '../rig/tone';
import { MASK_SHOW, ink, lighten, lineWeights, tokens } from '../tokens';
import type { TubeSpec } from './types';

/** How far toward the light the lit area is shifted, leaving a shadow band on the far side. */
export const lightOffset = (shadowSide: 1 | -1, k = 0.06): Vec2 => ({
  x: -shadowSide * k,
  y: -k * 0.8,
});

/**
 * A closed shape with a flat fill, one hard-edged shadow tone on the side away from the light,
 * and a full black outline (Style 3.3). The lit area is the shape intersected with itself
 * shifted toward the light, which leaves a crescent of shadow on the far edges.
 */
export const Shaded = ({
  id,
  d,
  fill,
  shadow,
  offset,
  strokeWidth = lineWeights.outline,
  outline = true,
}: {
  id: string;
  d: string;
  fill: string;
  shadow: string;
  offset: Vec2;
  strokeWidth?: number;
  outline?: boolean;
}) => {
  const toned = useToned();
  const hatch = useHatch();
  const finish = useFinish();
  if (toned && finish >= 1) {
    // The finer finish: the light and the shadow melt into each other instead of meeting at a
    // hard edge. The lit tones are blurred and kept inside the shape.
    const soft = Math.max(Math.hypot(offset.x, offset.y) * 0.7, 0.008);
    return (
      <g>
        <defs>
          <clipPath id={id}>
            <path d={d} />
          </clipPath>
          <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={soft} />
          </filter>
        </defs>
        <path d={d} fill={shadow} />
        <g clipPath={`url(#${id})`}>
          <g filter={`url(#${id}-soft)`}>
            <path
              d={d}
              fill={lighten(fill, TONED_LIGHT)}
              transform={`translate(${offset.x * 2} ${offset.y * 2})`}
            />
            <path d={d} fill={fill} transform={`translate(${offset.x * 1.3} ${offset.y * 1.3})`} />
          </g>
        </g>
      </g>
    );
  }
  return (
    <g>
      <defs>
        <clipPath id={id}>
          <path d={d} transform={`translate(${offset.x} ${offset.y})`} />
        </clipPath>
      </defs>
      <path d={d} fill={shadow} />
      {toned && hatch && (
        <path d={d} fill={`url(#${hatch})`} style={{ mixBlendMode: 'multiply' }} />
      )}
      {toned ? (
        // The toned look: the lit area has a lighter edge toward the light, and no outline.
        <g clipPath={`url(#${id})`}>
          <path d={d} fill={lighten(fill, TONED_LIGHT)} />
          <path
            d={d}
            fill={fill}
            transform={`translate(${-offset.x * 0.45} ${-offset.y * 0.45})`}
          />
        </g>
      ) : (
        <path d={d} fill={fill} clipPath={`url(#${id})`} />
      )}
      {outline && !toned && (
        <path
          d={d}
          fill="none"
          stroke={ink}
          strokeWidth={strokeWidth}
          strokeLinejoin={tokens.line.join}
          strokeLinecap={tokens.line.cap}
        />
      )}
    </g>
  );
};

const linePts = (pts: readonly Vec2[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

/**
 * A sleeve or trouser leg: an outlined tube that follows the limb's joints, with a lit stripe
 * shifted toward the light so the shadow tone shows on the far side.
 */
export const Tube = ({
  pts,
  spec,
  shadowSide,
}: {
  pts: readonly Vec2[];
  spec: TubeSpec;
  shadowSide: 1 | -1;
}) => {
  const toned = useToned();
  const hatch = useHatch();
  const finish = useFinish();
  const uid = `t${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  const o = lightOffset(shadowSide, 0.028);
  if (toned && finish >= 1)
    return <FineTube pts={pts} spec={spec} o={o} uid={uid} finish={finish} />;
  const common = {
    points: linePts(pts),
    fill: 'none',
    strokeLinecap: tokens.line.cap,
    strokeLinejoin: tokens.line.join,
  } as const;
  return (
    <g>
      {!toned && (
        <polyline {...common} stroke={ink} strokeWidth={spec.width + 2 * lineWeights.outline} />
      )}
      <polyline {...common} stroke={spec.shadow} strokeWidth={spec.width} />
      {toned && hatch && (
        <polyline
          {...common}
          stroke={`url(#${hatch})`}
          strokeWidth={spec.width}
          style={{ mixBlendMode: 'multiply' }}
        />
      )}
      <polyline
        {...common}
        transform={`translate(${o.x} ${o.y})`}
        stroke={spec.fill}
        strokeWidth={spec.width * 0.62}
      />
      {toned && (
        <polyline
          {...common}
          transform={`translate(${o.x * 2.2} ${o.y * 2.2})`}
          stroke={lighten(spec.fill, TONED_LIGHT)}
          strokeWidth={spec.width * 0.16}
        />
      )}
    </g>
  );
};

/** The width of each segment of a limb: even, or (finish 3) fuller above and slimmer below. */
const segWidths = (n: number, finish: number): number[] =>
  Array.from({ length: n }, (_, i) =>
    finish < 3 ? 1 : n === 1 ? 1.05 : i === 0 ? 1.12 : i === n - 1 ? 0.9 : 1,
  );

/** A tube in the finer finish: soft light inside, creases at the joint (2), tapering (3). */
function FineTube({
  pts,
  spec,
  o,
  uid,
  finish,
}: {
  pts: readonly Vec2[];
  spec: TubeSpec;
  o: Vec2;
  uid: string;
  finish: number;
}) {
  const segs = pts.slice(1).map((b, i) => [pts[i] as Vec2, b] as const);
  const widths = segWidths(segs.length, finish);
  const cap = {
    fill: 'none',
    strokeLinecap: tokens.line.cap,
    strokeLinejoin: tokens.line.join,
  } as const;
  const layer = (stroke: string, k: number, key: string, dx = 0, dy = 0) => (
    <g key={key} transform={`translate(${dx} ${dy})`}>
      {segs.map(([a, b], i) => (
        <line
          key={i}
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          {...cap}
          stroke={stroke}
          strokeWidth={spec.width * k * (widths[i] ?? 1)}
        />
      ))}
    </g>
  );
  // Creases where the limb bends: two short marks across it, just below the joint.
  const creases: { x1: number; y1: number; x2: number; y2: number }[] = [];
  if (finish >= 2 && pts.length >= 3) {
    const p = pts[1] as Vec2;
    const b = pts[2] as Vec2;
    const len = Math.hypot(b.x - p.x, b.y - p.y) || 1;
    const u = { x: (b.x - p.x) / len, y: (b.y - p.y) / len };
    const n = { x: -u.y, y: u.x };
    const w = spec.width * (widths[1] ?? 1);
    for (const at of [0.035, 0.08]) {
      const c = { x: p.x + u.x * at, y: p.y + u.y * at };
      creases.push({
        x1: c.x - n.x * w * 0.32,
        y1: c.y - n.y * w * 0.32,
        x2: c.x + n.x * w * 0.12,
        y2: c.y + n.y * w * 0.12,
      });
    }
  }
  const soft = spec.width * 0.18;
  return (
    <g>
      <defs>
        <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={40} height={40}>
          {layer(MASK_SHOW, 1, 'm')}
        </mask>
        <filter id={`${uid}-s`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={soft} />
        </filter>
      </defs>
      {layer(spec.shadow, 1, 'shadow')}
      <g mask={`url(#${uid}-m)`}>
        <g filter={`url(#${uid}-s)`}>
          {layer(spec.fill, 0.7, 'fill', o.x, o.y)}
          {layer(lighten(spec.fill, TONED_LIGHT), 0.22, 'lit', o.x * 2.4, o.y * 2.4)}
        </g>
        {creases.map((c, i) => (
          <line
            key={i}
            {...c}
            stroke={spec.shadow}
            strokeWidth={spec.width * 0.08}
            strokeLinecap={tokens.line.cap}
            opacity={0.9}
          />
        ))}
      </g>
    </g>
  );
}

/** A path string from points, closed. */
export const closed = (pts: readonly Vec2[]) =>
  `M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')} Z`;
