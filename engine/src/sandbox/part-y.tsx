import { useId } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import words from '../../../runs/2026-10-28-history-map-test/words.json';
import fineTokens from '../../../styles/fine-print/tokens.json';
import { clamp, outBack, smooth, zoomPath } from '../explainer/Journey';
import type { Cam } from '../explainer/Journey';
import { VIEWER_FONT } from '../overlays/text';
import { lighten, shade } from '../tokens';

/**
 * A 15-second look test for What's the Catch?'s history kind, told over a map (2026-10-28, "try
 * this 15 second test now"). In 1867 Russia sold Alaska to the United States for $7.2 million,
 * under two cents an acre; after losing the Crimean War it feared Britain, which held the land
 * next door, would take it in the next war (Library of Congress, "Meeting of Frontiers: The
 * Alaska Purchase"). One continuous camera over a drawn map of the north Pacific in the toned
 * look: each country its own flat colour as old maps had them, lands raised like cut paper, a
 * price tag, Britain's pink filling in next door, the border drawing itself, and Alaska turning
 * American on "sold". The coasts are drawn by hand from latitudes and longitudes, simplified.
 * The voice and its word times are in runs/2026-10-28-history-map-test/.
 */

const M = fineTokens.map;
const font = `${VIEWER_FONT}, Arial, sans-serif`;
const FPS = 30;
type Word = { line: string; w: string; t: number; e: number };
const WORDS = words.words as Word[];
const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
/** The time a word of a line is said, in seconds (its first saying, or the `nth`). */
const when = (line: string, word: string, nth = 0): number =>
  WORDS.filter((x) => x.line === line && bare(x.w).startsWith(word))[nth]?.t ??
  WORDS.find((x) => x.line === line)?.t ??
  0;
const L1 = when('l1', 'in');
const L2 = when('l2', 'why');
const L3 = when('l3', 'russia');
const L4 = when('l4', 'so');
const T_CENTS = when('l1', 'two');
const T_BRITAIN = when('l3', 'britain');
const T_DOOR = when('l3', 'next');
const T_SOLD = when('l4', 'sold');
const T_TAKE = when('l4', 'take');
const T_FREE = when('l4', 'free');
export const ALASKA_SECONDS = Math.ceil(words.seconds + 1.2);

// ---- the map: longitude west negative (Russia's east beyond -180), latitude north

type LL = readonly [number, number];
const LON0 = -150;
/** A globe-like projection: meridians meet towards the pole, one unit a degree of latitude. */
const proj = ([lon, lat]: LL): [number, number] => [
  (lon - LON0) * Math.cos((lat * Math.PI) / 180),
  -(lat - 60),
];
const camOn = (lon: number, lat: number, w: number): Cam => {
  const [x, y] = proj([lon, lat]);
  return { x, y, w };
};

const ALASKA: LL[] = [
  [-141, 69.65],
  [-145, 70.1],
  [-148.5, 70.4],
  [-152, 70.9],
  [-156.8, 71.3],
  [-160, 70.6],
  [-163, 70.0],
  [-166.2, 68.9],
  [-163.8, 67.7],
  [-162.5, 67.0],
  [-164.5, 66.6],
  [-166.5, 66.3],
  [-168.0, 65.6],
  [-166.2, 64.6],
  [-163.5, 64.5],
  [-161.2, 64.4],
  [-161, 63.5],
  [-164.5, 63.1],
  [-165.5, 62.0],
  [-165.8, 61.0],
  [-164.5, 60.3],
  [-162, 59.9],
  [-162.4, 58.7],
  [-160, 58.6],
  [-157.5, 58.6],
  [-157.6, 57.4],
  [-159.5, 56.0],
  [-162, 55.0],
  [-163.5, 54.7],
  [-161.5, 55.3],
  [-158.5, 56.2],
  [-156, 57.3],
  [-154, 58.5],
  [-153.5, 59.4],
  [-152.5, 60.2],
  [-151, 61.0],
  [-150, 60.2],
  [-150.9, 59.3],
  [-149, 59.8],
  [-147.5, 60.6],
  [-145.5, 60.4],
  [-143, 60.0],
  [-141, 59.9],
  [-139.7, 59.5],
  [-136.6, 58.2],
  [-135.8, 57.2],
  [-134.6, 56.2],
  [-133.5, 55.2],
  [-132.5, 54.7],
  [-131.0, 54.75],
  [-130.6, 54.8],
  [-130.0, 55.9],
  [-131.0, 56.4],
  [-132.0, 57.0],
  [-133.4, 58.4],
  [-135.0, 59.5],
  [-136.5, 59.4],
  [-137.5, 59.0],
  [-138.7, 59.8],
  [-139.2, 60.3],
  [-141, 60.3],
];
/** The land border Britain shared with Russian Alaska, north to south. */
const BORDER: LL[] = [[-141, 69.65], ...ALASKA.slice(-11).reverse()];
const RUSSIA: LL[] = [
  [-169.7, 66.1],
  [-171.5, 67.0],
  [-175, 67.7],
  [-178, 68.4],
  [-180, 68.9],
  [-185, 69.7],
  [-190, 70.0],
  [-195, 69.7],
  [-200, 70.3],
  [-205, 71.0],
  [-210, 71.5],
  [-220, 72.5],
  [-240, 74],
  [-240, 50],
  [-222, 54],
  [-220, 57],
  [-217, 59.0],
  [-213, 59.2],
  [-209, 59.3],
  [-205, 59.6],
  [-202, 61.8],
  [-200.5, 60.5],
  [-203.5, 58],
  [-204, 55],
  [-203.3, 51],
  [-201.5, 52.8],
  [-200, 53.5],
  [-197.8, 55.5],
  [-197.5, 56.2],
  [-196.8, 57.8],
  [-194, 60],
  [-190, 60],
  [-185.5, 61.5],
  [-181, 62.5],
  [-183, 65],
  [-180, 64.8],
  [-178, 64.3],
  [-176, 65.3],
  [-173, 64.3],
  [-172, 65.3],
  [-170.5, 65.6],
];
const BRITAIN: LL[] = [
  [-141, 69.65],
  ...ALASKA.slice(-11).reverse(),
  [-130.4, 54.3],
  [-129.5, 53.3],
  [-128.3, 52.2],
  [-127.6, 51.2],
  [-126, 50.6],
  [-125, 50.0],
  [-123.8, 49.4],
  [-123.1, 49.0],
  [-110, 49],
  [-95, 49],
  [-75, 49],
  [-75, 69],
  [-95, 68.2],
  [-110, 68.3],
  [-117, 68.9],
  [-124, 69.4],
  [-129, 70.0],
  [-133, 69.6],
  [-136.5, 69.3],
];
const USA: LL[] = [
  [-123.1, 49.0],
  [-124.7, 48.4],
  [-124.1, 46.2],
  [-124.0, 44],
  [-124.5, 42.5],
  [-124.2, 40.4],
  [-123.7, 39],
  [-122.5, 37.8],
  [-121.9, 36.6],
  [-120.6, 34.6],
  [-118.5, 34.0],
  [-117.1, 32.6],
  [-110, 31.3],
  [-100, 29],
  [-75, 30],
  [-75, 49],
  [-95, 49],
  [-110, 49],
];
const MEXICO: LL[] = [
  [-117.1, 32.6],
  [-116, 29.5],
  [-114, 27],
  [-111, 24],
  [-105, 20],
  [-80, 15],
  [-75, 30],
  [-100, 29],
  [-110, 31.3],
];
/** Islands as [lon, lat, size in degrees, whose]: the Aleutians, Kodiak, St Lawrence. */
const ISLANDS: [number, number, number, 'alaska' | 'britain'][] = [
  [-165.5, 54.1, 0.55, 'alaska'],
  [-167.5, 53.6, 0.5, 'alaska'],
  [-169.5, 52.9, 0.4, 'alaska'],
  [-172, 52.4, 0.4, 'alaska'],
  [-174.5, 52.1, 0.35, 'alaska'],
  [-177, 51.8, 0.35, 'alaska'],
  [-179.5, 51.7, 0.3, 'alaska'],
  [-182, 51.9, 0.3, 'alaska'],
  [-184.5, 52.3, 0.3, 'alaska'],
  [-187, 52.8, 0.3, 'alaska'],
  [-153.5, 57.4, 0.9, 'alaska'],
  [-170, 63.4, 0.6, 'alaska'],
  [-166.3, 60.1, 0.45, 'alaska'],
  [-125.8, 49.7, 0.9, 'britain'],
  [-121, 72.5, 2.2, 'britain'],
  [-110, 70.8, 2.6, 'britain'],
];
/** The line of the 1867 treaty, through the Bering Strait and out between the islands. */
const TREATY: LL[] = [
  [-168.97, 73],
  [-168.97, 65.6],
  [-172.5, 62.6],
  [-180, 58.6],
  [-186, 55.0],
  [-193, 51],
];

type V = { cam: Cam; W: number; Ht: number; k: number };
const P = (v: V, ll: LL): [number, number] => {
  const [x, y] = proj(ll);
  return [v.W / 2 + (x - v.cam.x) * v.k, v.Ht * 0.45 + (y - v.cam.y) * v.k];
};
/** A smooth closed (or open) coast through points: Catmull-Rom as curves. */
function coast(v: V, pts: LL[], closed = true): string {
  const s = pts.map((p) => P(v, p));
  const n = s.length;
  const at = (i: number) => s[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))] ?? [0, 0];
  let d = `M ${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]?.toFixed(1)} ${c1[1]?.toFixed(1)} ${c2[0]?.toFixed(1)} ${c2[1]?.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}
/** The first part `u` (0 to 1) of a line through points, by length. */
function partOf(pts: LL[], u: number): LL[] {
  const len = (a: LL, b: LL) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const total = pts.slice(1).reduce((s, p, i) => s + len(pts[i] ?? p, p), 0);
  let left = total * clamp(u);
  const out: LL[] = [pts[0] ?? [0, 0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] ?? [0, 0];
    const b = pts[i] ?? a;
    const l = len(a, b);
    if (left >= l) {
      out.push(b);
      left -= l;
    } else {
      const f = l ? left / l : 0;
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
      break;
    }
  }
  return out;
}
const blob = (v: V, lon: number, lat: number, r: number): string =>
  coast(
    v,
    Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      const wob = 1 + 0.25 * Math.sin(i * 2.3 + lon);
      const across = (Math.cos(a) * r * wob) / Math.cos((lat * Math.PI) / 180);
      return [lon + across, lat + Math.sin(a) * r * 0.55 * wob] as LL;
    }),
  );

/** A land of the map with no outline: raised like cut paper, its shadow on the sea, a lit rim. */
function Land({ d, fill, v }: { d: string; fill: string; v: V }) {
  const id = useId().replace(/:/g, '');
  const off = Math.max(2, v.k * 0.09);
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
        <mask id={`${id}m`}>
          <path d={d} fill={M.paper} />
          <path d={d} fill={M.ink} transform={`translate(${off * 0.6} ${off * 0.6})`} />
        </mask>
      </defs>
      <path d={d} fill={M.shadow} opacity={0.45} transform={`translate(${off * 1.4} ${off * 2})`} />
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id}c)`}>
        <path d={d} fill={shade(fill, 0.22)} />
        <path d={d} fill={fill} transform={`translate(${-off} ${-off})`} />
      </g>
      <path d={d} fill={lighten(fill, 0.3)} mask={`url(#${id}m)`} />
    </g>
  );
}

function Halo({
  x,
  y,
  r,
  colour,
  strength,
}: {
  x: number;
  y: number;
  r: number;
  colour: string;
  strength: number;
}) {
  const id = useId().replace(/:/g, '');
  if (r <= 0 || strength <= 0) return null;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}h`}>
          <stop offset="0" stopColor={colour} stopOpacity={strength} />
          <stop offset="0.45" stopColor={colour} stopOpacity={strength * 0.4} />
          <stop offset="1" stopColor={colour} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}h)`} />
    </g>
  );
}

const rnd = (i: number, j = 0) => {
  const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The camera through the 15 seconds: one move, no cuts. */
function cameraAt(t: number): Cam {
  const open = camOn(-155, 62.4, 22 - 1.2 * clamp(t / Math.max(1, L2)));
  const wide = camOn(-143, 58.5, 28);
  const door = camOn(-143, 61.5, 22.5);
  const sold = camOn(-150, 61.6, 22);
  const leg = (a: Cam, b: Cam, from: number, to: number) =>
    zoomPath(a, b).at(smooth(clamp((t - from) / (to - from))));
  if (t < L2 - 0.2) return open;
  if (t < T_BRITAIN) return leg(open, wide, L2 - 0.2, L2 + 1.6);
  if (t < L4) return leg(wide, door, T_BRITAIN, T_DOOR + 0.9);
  const c = leg(door, sold, L4, T_SOLD + 1.2);
  return { ...c, w: c.w * (1 - 0.05 * clamp((t - T_SOLD - 1.2) / 4)) };
}

// ---- the sea

function Sea({ v, t }: { v: V; t: number }) {
  const id = useId().replace(/:/g, '');
  const lines: string[] = [];
  for (let lon = -240; lon <= -70; lon += 10) {
    lines.push(
      coast(
        v,
        Array.from({ length: 9 }, (_, i) => [lon, 30 + i * 6] as LL),
        false,
      ),
    );
  }
  for (let lat = 30; lat <= 80; lat += 10) {
    lines.push(
      coast(
        v,
        Array.from({ length: 18 }, (_, i) => [-240 + i * 10, lat] as LL),
        false,
      ),
    );
  }
  return (
    <g>
      <defs>
        <radialGradient id={`${id}s`} cx="0.5" cy="0.42" r="0.75">
          <stop offset="0" stopColor={M.sea} />
          <stop offset="1" stopColor={M.seaDeep} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.Ht} fill={`url(#${id}s)`} />
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={M.seaLine} strokeWidth={2} opacity={0.55} />
      ))}
      {Array.from({ length: 60 }, (_, i) => {
        const lon = -200 + rnd(i, 1) * 90 - ((t * 0.25 + rnd(i, 3) * 4) % 4);
        const lat = 36 + rnd(i, 2) * 26;
        const [x, y] = P(v, [lon, lat]);
        if (x < -40 || x > v.W + 40 || y < -20 || y > v.Ht + 20) return null;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={v.k * (0.6 + rnd(i, 4) * 0.8)}
            height={Math.max(2, v.k * 0.07)}
            rx={2}
            fill={M.wave}
            opacity={0.25 + 0.2 * Math.sin(t * 1.5 + i)}
          />
        );
      })}
    </g>
  );
}

/** The frozen sea at the top of the world: pack ice raised like the lands, cracked into floes. */
function Ice({ v }: { v: V }) {
  const edge = Array.from(
    { length: 35 },
    (_, i) => [-240 + i * 5, 73.6 + 0.7 * Math.sin(i * 1.7) + 0.4 * Math.sin(i * 4.1)] as LL,
  );
  const d = `${coast(v, edge, false)} L ${v.W + 400} -400 L -400 -400 Z`;
  return (
    <g>
      <Land d={d} fill={M.ice} v={v} />
      {Array.from({ length: 14 }, (_, i) => {
        const lon = -215 + i * 9 + rnd(i, 5) * 4;
        const crack = coast(
          v,
          [
            [lon, 74.5],
            [lon + 1.5 * rnd(i, 6), 77],
            [lon - 1 + 2 * rnd(i, 7), 80],
          ],
          false,
        );
        return (
          <path
            key={i}
            d={crack}
            fill="none"
            stroke={shade(M.ice, 0.12)}
            strokeWidth={Math.max(2, v.k * 0.06)}
          />
        );
      })}
      {Array.from({ length: 10 }, (_, i) => {
        const lon = -205 + i * 11 + rnd(i, 8) * 5;
        const lat = 72.3 + rnd(i, 9) * 0.8;
        return (
          <Land key={`f${i}`} d={blob(v, lon, lat, 0.35 + rnd(i, 10) * 0.3)} fill={M.ice} v={v} />
        );
      })}
    </g>
  );
}

// ---- the lands

/** A land filled in a sweep: the new colour over the old, from one side, over `u`. */
function Sweep({
  d,
  from,
  to,
  u,
  v,
  rightToLeft = true,
}: {
  d: string;
  from: string;
  to: string;
  u: number;
  v: V;
  rightToLeft?: boolean;
}) {
  const id = useId().replace(/:/g, '');
  const edge = rightToLeft ? v.W * (1.05 - 1.25 * u) : v.W * (-0.05 + 1.25 * u);
  return (
    <g>
      <Land d={d} fill={from} v={v} />
      {u > 0 && (
        <g>
          <defs>
            <clipPath id={`${id}w`}>
              {rightToLeft ? (
                <rect x={edge} y={-500} width={v.W * 2 + 500} height={v.Ht + 1000} />
              ) : (
                <rect x={-v.W - 500} y={-500} width={v.W + 500 + edge} height={v.Ht + 1000} />
              )}
            </clipPath>
          </defs>
          <g clipPath={`url(#${id}w)`}>
            <Land d={d} fill={to} v={v} />
          </g>
        </g>
      )}
    </g>
  );
}

/** Tiny squares over Alaska, each an acre's stand-in, sweeping across it on "acre". */
function Acres({ v, d, t }: { v: V; d: string; t: number }) {
  const id = useId().replace(/:/g, '');
  const on = clamp((t - T_CENTS + 0.3) / 1.2) * (1 - clamp((t - L3) / 0.6));
  if (on <= 0) return null;
  const s = Math.max(6, v.k * 0.32);
  return (
    <g opacity={0.55 * on}>
      <defs>
        <pattern id={`${id}p`} width={s} height={s} patternUnits="userSpaceOnUse">
          <rect
            x={s * 0.12}
            y={s * 0.12}
            width={s * 0.76}
            height={s * 0.76}
            rx={s * 0.12}
            fill="none"
            stroke={lighten(M.russia, 0.45)}
            strokeWidth={1.5}
          />
        </pattern>
        <clipPath id={`${id}c`}>
          <path d={d} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={0} y={0} width={v.W * on} height={v.Ht} fill={`url(#${id}p)`} />
      </g>
    </g>
  );
}

/** A British steam warship of the 1860s, small on the map, sailing in from the south. */
function Warship({ v, t, i }: { v: V; t: number; i: number }) {
  const shown = clamp((t - L3 - i * 0.25) / 0.6);
  if (shown <= 0) return null;
  const go = t - L3;
  const lon = -136 - i * 4.2 - go * 0.6;
  const lat = 52.6 + i * 1.5 + go * 0.2;
  const [x, y] = P(v, [lon, lat]);
  const k = v.k * 1.05;
  const bob = Math.sin(t * 2 + i) * k * 0.03;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k})`} opacity={shown}>
      {Array.from({ length: 5 }, (_, j) => {
        const life = (t * 0.5 + j / 5) % 1;
        return (
          <circle
            key={j}
            cx={0.25 + life * 1.4}
            cy={-1.5 - life * 0.8}
            r={0.12 + life * 0.3}
            fill={M.smoke}
            opacity={0.5 * (1 - life)}
          />
        );
      })}
      <path d="M -1.3 -0.3 L 1.2 -0.3 Q 1.0 0.15 0.7 0.2 L -1.0 0.2 Z" fill={M.hull} />
      <rect x={-1.2} y={-0.36} width={2.4} height={0.07} fill={shade(M.sail, 0.2)} />
      <rect x={-0.6} y={-1.6} width={0.06} height={1.3} fill={M.hull} />
      <rect x={0.55} y={-1.45} width={0.06} height={1.15} fill={M.hull} />
      <rect x={0.05} y={-1.2} width={0.22} height={0.9} rx={0.04} fill={M.hull} />
      <path d="M -0.57 -1.45 Q -0.2 -1.0 -0.57 -0.55 Z" fill={M.sail} />
      <path d="M 0.58 -1.3 Q 0.9 -0.95 0.58 -0.6 Z" fill={M.sail} />
      <path d="M -0.54 -1.6 L -0.1 -1.52 L -0.54 -1.44 Z" fill={M.britain} />
    </g>
  );
}

/** Britain's arrows pressing on the border, stopped by the sale. */
function Push({ v, t }: { v: V; t: number }) {
  const shown = clamp((t - T_TAKE + 0.2) / 0.3);
  if (shown <= 0) return null;
  const hit = clamp((t - T_FREE) / 0.4);
  const fade = 1 - clamp((t - T_FREE - 0.8) / 0.6);
  return (
    <g opacity={shown * fade}>
      {[67.5, 64.5, 61.8].map((lat, i) => {
        const go = smooth(clamp((t - T_TAKE - i * 0.08) / 0.6));
        const lon = -131 - 8.6 * go + 2.2 * Math.sin(hit * Math.PI) * hit;
        const [x, y] = P(v, [lon, lat]);
        const s = v.k * 0.9;
        return (
          <g key={lat} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              d="M 0 0 L 0.9 -0.55 L 0.9 -0.22 L 2.0 -0.22 L 2.0 0.22 L 0.9 0.22 L 0.9 0.55 Z"
              fill={shade(M.britain, 0.35)}
            />
          </g>
        );
      })}
    </g>
  );
}

// ---- words on the map and the screen

function MapLabel({
  x,
  y,
  text,
  shown,
  size = 44,
}: {
  x: number;
  y: number;
  text: string;
  shown: number;
  size?: number;
}) {
  if (shown <= 0) return null;
  const half = (text.length * size * 0.86) / 2 + 40;
  return (
    <text
      x={Math.min(1080 - half, Math.max(half, x))}
      y={y + (1 - outBack(clamp(shown))) * 18}
      opacity={clamp(shown * 2)}
      fontFamily={font}
      fontWeight={800}
      fontSize={size}
      letterSpacing={size * 0.18}
      fill={M.paper}
      stroke={M.ink}
      strokeWidth={size * 0.2}
      paintOrder="stroke"
      strokeLinejoin="round"
      textAnchor="middle"
    >
      {text}
    </text>
  );
}

function Pill({
  x,
  y,
  text,
  shown,
  gold,
}: {
  x: number;
  y: number;
  text: string;
  shown: number;
  gold?: boolean;
}) {
  if (shown <= 0) return null;
  const s = 0.75 + 0.25 * outBack(clamp(shown));
  const w = text.length * 25 + 56;
  return (
    <g
      transform={`translate(${Math.min(1080 - w / 2 - 70, Math.max(w / 2 + 70, x))} ${y}) scale(${s})`}
      opacity={clamp(shown * 3)}
    >
      <rect x={-w / 2} y={-34} width={w} height={62} rx={31} fill={gold ? M.gold : M.ink} />
      <text
        x={0}
        y={12}
        fontFamily={font}
        fontWeight={800}
        fontSize={38}
        fill={gold ? M.ink : M.paper}
        textAnchor="middle"
      >
        {text}
      </text>
    </g>
  );
}

/** The price tag hung on Alaska on "two cents", swinging, gone when the war is told. */
function PriceTag({ x, y, t }: { x: number; y: number; t: number }) {
  const u = t - T_CENTS + 0.1;
  const shown = clamp(u / 0.35) * (1 - clamp((t - L3 - 0.2) / 0.4));
  if (shown <= 0) return null;
  const swing = 14 * Math.exp(-u * 1.6) * Math.sin(u * 7);
  const s = 0.6 + 0.4 * outBack(clamp(u / 0.4));
  const q = clamp((t - L2) / 0.3) * (1 - clamp((t - L3) / 0.3));
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`} opacity={shown}>
      <line x1={0} y1={-70} x2={0} y2={0} stroke={M.paper} strokeWidth={4} />
      <circle cx={0} cy={-70} r={8} fill={M.paper} />
      <path
        d="M -110 30 L -60 0 L 110 0 Q 125 0 125 15 L 125 135 Q 125 150 110 150 L -60 150 L -110 120 Z"
        fill={shade(M.gold, 0.25)}
        transform="translate(6 8)"
      />
      <path
        d="M -110 30 L -60 0 L 110 0 Q 125 0 125 15 L 125 135 Q 125 150 110 150 L -60 150 L -110 120 Z"
        fill={M.gold}
      />
      <circle cx={-70} cy={75} r={11} fill={M.ink} />
      <text
        x={30}
        y={88}
        fontFamily={font}
        fontWeight={800}
        fontSize={86}
        fill={M.ink}
        textAnchor="middle"
      >
        2¢
      </text>
      <text
        x={30}
        y={132}
        fontFamily={font}
        fontWeight={800}
        fontSize={30}
        letterSpacing={3}
        fill={M.ink}
        textAnchor="middle"
      >
        AN ACRE
      </text>
      {q > 0 && (
        <text
          x={150}
          y={20}
          fontFamily={font}
          fontWeight={800}
          fontSize={90}
          fill={M.paper}
          stroke={M.ink}
          strokeWidth={14}
          paintOrder="stroke"
          opacity={q}
          transform={`rotate(${12 * Math.sin(t * 6)} 160 -10)`}
        >
          ?
        </text>
      )}
    </g>
  );
}

/** "SOLD TO THE USA" stamped on Alaska on "sold"; Alaska takes the colour of the United States. */
function Stamp({ x, y, t }: { x: number; y: number; t: number }) {
  const u = t - T_SOLD - 0.35;
  if (u < 0) return null;
  const s = 1 + 1.4 * (1 - outBack(clamp(u / 0.3)));
  return (
    <g transform={`translate(${x} ${y}) rotate(-12) scale(${s})`} opacity={clamp(u / 0.15)}>
      <rect x={-170} y={-70} width={340} height={150} rx={18} fill={M.gold} />
      <rect
        x={-156}
        y={-56}
        width={312}
        height={122}
        rx={12}
        fill="none"
        stroke={M.ink}
        strokeWidth={5}
      />
      <text
        x={0}
        y={10}
        fontFamily={font}
        fontWeight={800}
        fontSize={66}
        letterSpacing={6}
        fill={M.ink}
        textAnchor="middle"
      >
        SOLD
      </text>
      <text
        x={0}
        y={50}
        fontFamily={font}
        fontWeight={800}
        fontSize={30}
        letterSpacing={3}
        fill={M.ink}
        textAnchor="middle"
      >
        TO THE USA
      </text>
    </g>
  );
}

/** The opening line in big words over the map, then the captions, two or three words at a time. */
function Words({ t }: { t: number }) {
  if (t < L2 - 0.1) {
    const lines = ['RUSSIA SOLD', 'ALASKA FOR', '2 CENTS AN ACRE'];
    const shown = clamp((t - L1 + 0.2) / 0.3);
    return (
      <g opacity={shown * (1 - clamp((t - L2 + 0.4) / 0.3))}>
        {lines.map((l, i) => (
          <text
            key={i}
            x={540}
            y={1230 + i * 112}
            fontFamily={font}
            fontWeight={800}
            fontSize={92}
            fill={i === 2 ? M.gold : M.paper}
            stroke={M.ink}
            strokeWidth={16}
            paintOrder="stroke"
            strokeLinejoin="round"
            textAnchor="middle"
            transform={`translate(0 ${(1 - outBack(clamp((t - L1 - i * 0.25) / 0.35))) * 40})`}
          >
            {l}
          </text>
        ))}
      </g>
    );
  }
  const spoken = WORDS.filter((w) => w.line !== 'l1');
  const pages: Word[][] = [];
  for (const w of spoken) {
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
  const page = [...pages].reverse().find((p) => (p[0]?.t ?? 0) <= t + 0.05);
  if (!page) return null;
  const end = page.at(-1)?.e ?? 0;
  if (t > end + 0.6) return null;
  const gold = ['cheap', 'war', 'next', 'door', 'sold', 'free'];
  return (
    <text
      x={540}
      y={1360}
      fontFamily={font}
      fontWeight={800}
      fontSize={78}
      textAnchor="middle"
      stroke={M.ink}
      strokeWidth={14}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {page.map((w, i) => (
        <tspan key={i} fill={gold.includes(bare(w.w)) ? M.gold : M.paper}>
          {`${i ? ' ' : ''}${w.w.replace(/[.,?]$/, '')}`}
        </tspan>
      ))}
    </text>
  );
}

export function AlaskaTest() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = frame / FPS;
  const cam = cameraAt(t);
  const v: V = { cam, W: width, Ht: height, k: width / cam.w };
  const alaska = coast(v, ALASKA);
  const britainIn = smooth(clamp((t - T_BRITAIN + 0.1) / 0.9));
  const soldIn = smooth(clamp((t - T_SOLD - 0.05) / 0.9));
  const border = partOf(BORDER, (t - T_DOOR + 0.15) / 0.9);
  const treaty = partOf(TREATY, (t - T_SOLD - 0.3) / 1.0);
  const [ax, ay] = P(v, [-152, 64.6]);
  const [tx, ty] = P(v, [-150.5, 63.2]);
  const [rx, ry] = P(v, [-176, 66.4]);
  const [bx, by] = P(v, [-131, 63]);
  const [gx, gy] = P(v, [-141, 65]);
  const glow = clamp((t - T_DOOR) / 0.4) * (1 - clamp((t - L4 + 0.2) / 0.5));
  return (
    <g>
      <Sea v={v} t={t} />
      <Ice v={v} />
      <Land d={coast(v, MEXICO)} fill={M.other} v={v} />
      <Land d={coast(v, USA)} fill={M.america} v={v} />
      <Sweep d={coast(v, BRITAIN)} from={M.other} to={M.britain} u={britainIn} v={v} />
      <Land d={coast(v, RUSSIA)} fill={M.russia} v={v} />
      {ISLANDS.map(([lon, lat, r, whose], i) =>
        whose === 'alaska' ? (
          <Sweep key={i} d={blob(v, lon, lat, r)} from={M.russia} to={M.america} u={soldIn} v={v} />
        ) : (
          <Sweep
            key={i}
            d={blob(v, lon, lat, r)}
            from={M.other}
            to={M.britain}
            u={britainIn}
            v={v}
          />
        ),
      )}
      <Sweep d={alaska} from={M.russia} to={M.america} u={soldIn} v={v} />
      <Acres v={v} d={alaska} t={t} />
      <Halo x={gx} y={gy} r={v.k * 7} colour={M.gold} strength={0.35 * glow} />
      {border.length > 1 && (
        <path
          d={coast(v, border, false)}
          fill="none"
          stroke={M.border}
          strokeWidth={Math.max(4, v.k * 0.16)}
          strokeDasharray={`${v.k * 0.5} ${v.k * 0.3}`}
          strokeLinecap="round"
        />
      )}
      {treaty.length > 1 && (
        <path
          d={coast(v, treaty, false)}
          fill="none"
          stroke={M.border}
          strokeWidth={Math.max(3, v.k * 0.12)}
          strokeDasharray={`${v.k * 0.45} ${v.k * 0.3}`}
          strokeLinecap="round"
          opacity={0.85}
        />
      )}
      {[0, 1].map((i) => (
        <Warship key={i} v={v} t={t} i={i} />
      ))}
      <Push v={v} t={t} />
      <MapLabel x={rx} y={ry} text="RUSSIA" shown={clamp((t - 0.2) / 0.4)} />
      <MapLabel
        x={ax}
        y={ay}
        text="ALASKA"
        shown={clamp((t - when('l1', 'alaska')) / 0.4)}
        size={50}
      />
      <MapLabel x={bx} y={by} text="BRITAIN" shown={britainIn * 1.5} />
      <PriceTag x={tx} y={ty} t={t} />
      <Stamp x={tx + 20} y={ty + 40} t={t} />
      <Pill
        x={540}
        y={250}
        text="1867"
        shown={clamp((t - 0.2) / 0.3) * (1 - clamp((t - L3 + 0.2) / 0.3)) + clamp((t - L4) / 0.3)}
        gold
      />
      <Pill
        x={540}
        y={250}
        text="AFTER THE CRIMEAN WAR, 1853-56"
        shown={clamp((t - L3) / 0.3) * (1 - clamp((t - L4 + 0.3) / 0.3))}
      />
      <Words t={t} />
    </g>
  );
}
