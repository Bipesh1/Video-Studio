import { Img, staticFile } from 'remotion';
import cheatCard from '../../../characters/cheat.json';
import copycatCard from '../../../characters/copycat.json';
import saintCard from '../../../characters/saint.json';
import tokens from '../../../styles/dilemma/tokens.json';
import { Blended } from '../explainer/Blend';
import { EXPRESSIONS, faceAtStrength } from '../face/expressions';
import type { ExpressionName } from '../face/expressions';
import { VIEWER_FONT } from '../overlays/text';
import { Character } from '../rig/Character';
import type { CharacterProps } from '../rig/Character';
import { resolvePose } from '../rig/pose';
import { crossArms, headTilt, rubHands } from '../rig/poses';
import type { Pose } from '../rig/pose';
import { FinishContext, TonedContext } from '../rig/tone';
import { lighten, mix } from '../tokens';
import { outfitFrom } from '../wardrobe/garments';
import type { Clothes } from '../wardrobe/garments';
import type { Identity } from '../wardrobe/types';
import { CellShape } from './part-z3';

/**
 * The channel's new face (2026-11-08, Biku: "now based on this i need a new name profile pic
 * watermark and banner for my channel"): the two names he liked, Unwritten and Rule Zero, each
 * with its own mark, drawn in the channel's colours and its city of cells, the three players as
 * guides. Three pieces each: the profile picture (a 1080 square, shown as a circle), the
 * watermark (a 600 square, cut to a circle of 150) and the banner (drawn at 1080 by 607.5 and
 * rendered 2.37 times larger, 2560 by 1440). Original marks; nothing taken from another channel.
 */

const C = tokens.cells;
const font = `${VIEWER_FONT}, Arial, sans-serif`;

export type BrandName = 'unwritten' | 'rule-zero';
export type BrandPiece = 'profile' | 'watermark' | 'banner';

const NAMES: Record<BrandName, string> = { unwritten: 'UNWRITTEN', 'rule-zero': 'RULE ZERO' };
const TAGLINE = 'The hidden rules that shape everything alive';

/** A soft glow under a shape: the same shape blurred. */
function Glow({ id, blur, children }: { id: string; blur: number; children: React.ReactNode }) {
  return (
    <g>
      <defs>
        <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
}

/**
 * Unwritten's mark: a ring of cells holding to a gold ring nobody wrote down, and one red cell,
 * the cheater, leaning out of it.
 */
function UnwrittenMark({ cx, cy, s, id }: { cx: number; cy: number; s: number; id: string }) {
  const ringR = 0.3 * s;
  const n = 8;
  const cells = Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const cheat = i === 1;
    const out = cheat ? 0.06 * s : 0;
    return {
      x: cx + Math.cos(a) * (ringR + out),
      y: cy + Math.sin(a) * (ringR + out),
      cheat,
      i,
    };
  });
  return (
    <g>
      <Glow id={`${id}-g`} blur={0.03 * s}>
        <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={C.gold} strokeWidth={0.05 * s} />
      </Glow>
      <circle cx={cx} cy={cy} r={ringR} fill="none" stroke={C.gold} strokeWidth={0.022 * s} />
      {cells.map((c) =>
        c.cheat ? (
          <g key={c.i}>
            <Glow id={`${id}-cg`} blur={0.04 * s}>
              <circle cx={c.x} cy={c.y} r={0.11 * s} fill={C.cheatGlow} opacity={0.8} />
            </Glow>
            <CellShape
              x={c.x}
              y={c.y}
              r={0.11 * s}
              i={c.i + 40}
              t={0}
              colour={C.cheat}
              shadeC={C.cheatShade}
              light={C.cheatLight}
            />
          </g>
        ) : (
          <CellShape key={c.i} x={c.x} y={c.y} r={0.105 * s} i={c.i + 40} t={0} />
        ),
      )}
    </g>
  );
}

/** Rule Zero's mark: a cell drawn as a zero, its gold nucleus the rule before all rules. */
function ZeroMark({ cx, cy, s, id }: { cx: number; cy: number; s: number; id: string }) {
  const rx = 0.24 * s;
  const ry = 0.32 * s;
  const w = 0.13 * s;
  return (
    <g>
      <Glow id={`${id}-g`} blur={0.05 * s}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={C.cell} strokeWidth={w} />
      </Glow>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={C.cellShade} strokeWidth={w} />
      <ellipse
        cx={cx - 0.015 * s}
        cy={cy - 0.015 * s}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={C.cell}
        strokeWidth={w * 0.78}
      />
      <path
        d={`M ${cx - rx * 0.92} ${cy - ry * 0.3} A ${rx} ${ry} 0 0 1 ${cx - rx * 0.2} ${cy - ry * 0.99}`}
        fill="none"
        stroke={C.cellLight}
        strokeWidth={w * 0.22}
        strokeLinecap="round"
      />
      <Glow id={`${id}-n`} blur={0.045 * s}>
        <circle cx={cx - 0.03 * s} cy={cy - 0.04 * s} r={0.1 * s} fill={C.gold} opacity={0.9} />
      </Glow>
      <circle cx={cx - 0.03 * s} cy={cy - 0.04 * s} r={0.07 * s} fill={C.gold} />
      <circle cx={cx - 0.055 * s} cy={cy - 0.065 * s} r={0.022 * s} fill={lighten(C.gold, 0.5)} />
    </g>
  );
}

function Mark({
  name,
  cx,
  cy,
  s,
  id,
}: {
  name: BrandName;
  cx: number;
  cy: number;
  s: number;
  id: string;
}) {
  return name === 'unwritten' ? (
    <UnwrittenMark cx={cx} cy={cy} s={s} id={id} />
  ) : (
    <ZeroMark cx={cx} cy={cy} s={s} id={id} />
  );
}

/** A stable number from 0 to 1, so the same picture comes out every time. */
const rnd = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** The deep of the body: dark violet, a glow in the middle, far cells drifting. */
function Deep({ w, h, id, cells = 14 }: { w: number; h: number; id: string; cells?: number }) {
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-v`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.voidTop} />
          <stop offset="1" stopColor={C.voidLow} />
        </linearGradient>
        <radialGradient id={`${id}-r`} cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={C.farCell} stopOpacity={0.55} />
          <stop offset="1" stopColor={C.voidTop} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-v)`} />
      <rect width={w} height={h} fill={`url(#${id}-r)`} />
      {Array.from({ length: cells }, (_, i) => {
        // Scattered, not in a row: a stable random place for each far cell.
        const x = rnd(i, 1) * w;
        const y = rnd(i, 2) * h;
        return (
          <CellShape
            key={i}
            x={x}
            y={y}
            r={(0.04 + rnd(i, 3) * 0.05) * Math.min(w, h)}
            i={i + 200}
            t={0}
            colour={C.farCell}
            shadeC={mix(C.farCell, C.voidTop, 0.4)}
            light={mix(C.farCell, C.cellLight, 0.3)}
            opacity={0.35}
          />
        );
      })}
    </g>
  );
}

type Card = {
  identity: Identity;
  age?: CharacterProps['age'];
  outfit: { clothes: Clothes };
};

function Player({
  card,
  who,
  x,
  ground,
  head,
  face,
  pose,
  facing,
}: {
  card: unknown;
  who: string;
  x: number;
  ground: number;
  head: number;
  face: ExpressionName;
  pose: Pose;
  facing: 'left' | 'right';
}) {
  const c = card as Card;
  return (
    <Blended id={`brand-${who}`} u={head / 120} light={C.light}>
      <Character
        x={x}
        groundY={ground}
        head={head}
        facing={facing}
        pose={resolvePose(pose)}
        face={faceAtStrength(EXPRESSIONS[face], 0.5)}
        eyeStyle="round"
        turn={0.3}
        identity={c.identity}
        outfit={outfitFrom(c.outfit.clothes, who)}
        {...(c.age ? { age: c.age } : {})}
      />
    </Blended>
  );
}

/** The profile picture: the mark alone, big, on the deep of the body. Shown as a circle. */
function Profile({ name }: { name: BrandName }) {
  return (
    <g>
      <Deep w={1080} h={1080} id={`pf-${name}`} cells={9} />
      <Mark name={name} cx={540} cy={540} s={1000} id={`pf-m-${name}`} />
    </g>
  );
}

/** The watermark: the mark on a dark round badge, light enough to read over any video. */
function Watermark({ name }: { name: BrandName }) {
  return (
    <g>
      <rect width={600} height={600} fill={C.voidTop} />
      <circle cx={300} cy={300} r={292} fill={C.voidLow} />
      <circle
        cx={300}
        cy={300}
        r={280}
        fill="none"
        stroke={C.membrane}
        strokeWidth={10}
        opacity={0.6}
      />
      <Mark name={name} cx={300} cy={300} s={560} id={`wm-m-${name}`} />
    </g>
  );
}

/**
 * The banner, drawn in a box of 1080 by 607.5 (2560 by 1440 at 2.37 times). Every screen shows
 * the middle 1546 by 423 (here 652 by 178): the mark, the name and the line. A computer shows the
 * full width of that strip, where the players stand; a television shows it all.
 */
function Banner({ name }: { name: BrandName }) {
  const w = 1080;
  const h = 607.5;
  const k = w / 2560;
  const safe = { x: (w - 1546 * k) / 2, y: (h - 423 * k) / 2, w: 1546 * k, h: 423 * k };
  const mid = h / 2;
  const ground = safe.y + safe.h - 12;
  const head = 24;
  return (
    <g>
      <Deep w={w} h={h} id={`bn-${name}`} cells={22} />
      <foreignObject x={0} y={-180} width={w} height={1920 * (w / 1080)} opacity={0.55}>
        <Img src={staticFile('textures/dilemma-cells-back.png')} style={{ width: '100%' }} />
      </foreignObject>
      {/* near cells at the edges, big and soft, for depth */}
      <Glow id={`bn-near-${name}`} blur={6}>
        <CellShape x={40} y={120} r={110} i={301} t={0} opacity={0.55} />
        <CellShape x={1050} y={520} r={120} i={302} t={0} opacity={0.5} />
        <CellShape x={120} y={560} r={90} i={303} t={0} opacity={0.45} />
      </Glow>
      {/* a few cells of the body around the strip */}
      {[
        [150, 250, 34, 1],
        [60, 430, 26, 2],
        [70, 330, 22, 3],
        [190, 165, 20, 4],
        [880, 180, 22, 5],
        [1010, 210, 30, 6],
      ].map(([x, y, r, i]) => (
        <CellShape
          key={i}
          x={x as number}
          y={y as number}
          r={r as number}
          i={(i as number) + 320}
          t={0}
        />
      ))}
      {/* the cheater, red among them, on the left of the strip */}
      <Glow id={`bn-cg-${name}`} blur={8}>
        <circle cx={115} cy={290} r={30} fill={C.cheatGlow} opacity={0.7} />
      </Glow>
      <CellShape
        x={115}
        y={290}
        r={28}
        i={330}
        t={0}
        colour={C.cheat}
        shadeC={C.cheatShade}
        light={C.cheatLight}
      />
      {/* the three players, the guides, at the right of the strip, on a lit floor */}
      <ellipse cx={985} cy={ground + 2} rx={95} ry={7} fill={C.voidTop} opacity={0.6} />
      <TonedContext.Provider value>
        <FinishContext.Provider value={tokens.figures.finish}>
          <Player
            card={copycatCard}
            who="copycat"
            x={985}
            ground={ground - 4}
            head={head}
            face="thinking"
            pose={crossArms}
            facing="left"
          />
          <Player
            card={cheatCard}
            who="cheat"
            x={935}
            ground={ground}
            head={head}
            face="sly-grin"
            pose={rubHands}
            facing="right"
          />
          <Player
            card={saintCard}
            who="saint"
            x={1040}
            ground={ground}
            head={head}
            face="happy"
            pose={headTilt}
            facing="left"
          />
        </FinishContext.Provider>
      </TonedContext.Provider>
      {/* the name, the mark and the line, inside the strip every screen shows */}
      <Mark name={name} cx={safe.x + 70} cy={mid} s={150} id={`bn-m-${name}`} />
      <text
        x={safe.x + 160}
        y={mid + 8}
        fontFamily={font}
        fontWeight={800}
        fontSize={name === 'unwritten' ? 66 : 70}
        letterSpacing={4}
        fill={C.labelText}
      >
        {NAMES[name]}
      </text>
      <text
        x={safe.x + 163}
        y={mid + 44}
        fontFamily={font}
        fontWeight={700}
        fontSize={19}
        fill={C.cellLight}
      >
        {TAGLINE}
      </text>
    </g>
  );
}

export function ChannelBrand({ name, piece }: { name: BrandName; piece: BrandPiece }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={1080} height={1920} fill={C.voidTop} />
        {piece === 'profile' && <Profile name={name} />}
        {piece === 'watermark' && <Watermark name={name} />}
        {piece === 'banner' && <Banner name={name} />}
      </g>
    </TonedContext.Provider>
  );
}
