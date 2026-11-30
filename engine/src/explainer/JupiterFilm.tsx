import type { ReactNode } from 'react';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { JupiterNear, type GlobeView } from './Jupiter3D';
import { Bolt, CloudScene, DECKS, Wisps, type Deck, type DeckLook } from './JupiterCloudLook';
import { CineShip, Streaks } from './JupiterRocketShot';
import { RiseStreaks } from './JupiterClouds';
import { CloudRush, Fire, FireWindow } from './JupiterEntry';
import { CabinLight, Frost, GLASS_B, RainOnGlass, SeatCockpit } from './JupiterInsideLook';
import { Stars } from './JupiterKeyFrames';
import { MoonEarth } from './MoonWorld';
import { RZ } from './RuleZeroKit';

/**
 * Parts 3 and 4 of "What If You Fell Into Jupiter?" as a film (2026-11-29, treatment.md "Parts 3
 * and 4 again"): the camera lives in the pilot's seat (Biku picked framing B: one big curved
 * window), the world is what the glass shows, and what the narration names is marked on the glass
 * like a pilot's display or on the ship's screens. The cabin takes the light of what is outside.
 * It cuts outside only where that shows a moment best: the rocket bursting into fire, the air
 * holding it up, the dive through the cloud layers, the tiny rocket in the storm.
 */
const W = 1920;
const H = 1080;
type Pt = [number, number];
type On = (n: string, secs?: number, delay?: number) => number;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const HUD = RZ.himLight;
export const rad = (d: number) => (d * Math.PI) / 180;
/** A deck's colours with the wispy mist (Biku's pick, 2026-11-29). */
export const misty = (d: Deck): DeckLook => ({ ...(DECKS[d] as DeckLook), mist: 2 });
/** The light of the entry fire, for the rocket inside it. */
const FIRE_LOOK: DeckLook = {
  ...(DECKS[0] as DeckLook),
  lit: RZ.light,
  shade: mix(RZ.herCore, RZ.ink, 0.3),
  rim: RZ.light,
  haze: RZ.her,
  air: mix(RZ.her, RZ.light, 0.5),
};

// ---- the seat: everything inside the cabin ------------------------------------------------------

/** You in the pilot's seat: the world through the glass, the glass itself, the display on it, the
 * cockpit, the cabin's light; the view sways a little, shakes when the ship does. */
export function Seat({
  t,
  world,
  glass,
  hud,
  glow,
  dark,
  flash = 0,
  shake = 0,
  dip = 0,
  left,
  right,
  alarm = 0,
  front,
}: {
  t: number;
  world: ReactNode;
  glass?: ReactNode;
  hud?: ReactNode;
  glow: string;
  dark: number;
  flash?: number;
  shake?: number;
  /** The whole view dropping (the weight). */
  dip?: number;
  left: readonly [string, string];
  right: readonly [string, string];
  alarm?: number;
  /** Things in the cabin in front of the console (your arms). */
  front?: ReactNode;
}) {
  const sx = 6 * Math.sin(t * 0.4) + shake * (8 * Math.sin(t * 61) + 5 * Math.sin(t * 37));
  const sy = 4 * Math.sin(t * 0.55) + shake * (6 * Math.cos(t * 53) + 4 * Math.sin(t * 29)) + dip;
  return (
    <g>
      <g transform={`translate(${-sx * 2} ${-sy * 2})`}>{world}</g>
      <g transform={`translate(${sx} ${sy})`}>
        {glass && (
          <g>
            <defs>
              <clipPath id="filmGlass">
                <path d={GLASS_B} />
              </clipPath>
            </defs>
            <g clipPath="url(#filmGlass)">{glass}</g>
          </g>
        )}
        {hud && <Display>{hud}</Display>}
        <SeatCockpit t={t} glow={glow} left={left} right={right} alarm={alarm} />
        <CabinLight glass={GLASS_B} colour={glow} dark={dark} flash={flash} />
        {front}
      </g>
    </g>
  );
}

/** The pilot's display: what is drawn inside glows sky blue on the glass, a dark halo under it so
 * it reads on any sky. */
export function Display({ children }: { children: ReactNode }) {
  return (
    <g>
      <defs>
        <filter id="filmHalo" x="-20%" y="-50%" width="140%" height="200%">
          <feMorphology in="SourceAlpha" operator="dilate" radius={3} result="d" />
          <feGaussianBlur in="d" stdDeviation={4} result="b" />
          <feFlood floodColor={RZ.ink} floodOpacity={0.8} />
          <feComposite in2="b" operator="in" />
        </filter>
      </defs>
      <g filter="url(#filmHalo)">{children}</g>
      <g style={{ mixBlendMode: 'screen' }}>
        <CoverSoft amount={6}>
          <g opacity={0.6}>{children}</g>
        </CoverSoft>
      </g>
      <g>{children}</g>
    </g>
  );
}

export const T = ({
  x,
  y,
  s,
  size = 30,
  anchor = 'middle',
  fill = HUD,
}: {
  x: number;
  y: number;
  s: string;
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  fill?: string;
}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={font}
    fontWeight={800}
    fontSize={size}
    fill={fill}
    letterSpacing={2}
  >
    {s}
  </text>
);

/** Brackets locking onto something on the glass. */
export function Brackets({
  x,
  y,
  w,
  h,
  k = 1,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  k?: number;
}) {
  const g = 1 + 0.4 * (1 - k);
  return (
    <g opacity={k}>
      {[0, 1, 2, 3].map((i) => {
        const dx = i % 2 ? 1 : -1;
        const dy = i < 2 ? -1 : 1;
        const bx = x + (dx * w * g) / 2;
        const by = y + (dy * h * g) / 2;
        return (
          <path
            key={i}
            d={`M ${bx - dx * 44} ${by} L ${bx} ${by} L ${bx} ${by - dy * 44}`}
            stroke={HUD}
            strokeWidth={4}
            fill="none"
          />
        );
      })}
    </g>
  );
}

/** A bar on the display, growing to `k` of its length. */
function Bar({
  x,
  y,
  len,
  k,
  label,
  colour = HUD,
}: {
  x: number;
  y: number;
  len: number;
  k: number;
  label: string;
  colour?: string;
}) {
  return (
    <g>
      <T x={x} y={y - 18} s={label} size={34} anchor="start" />
      <rect
        x={x}
        y={y}
        width={len}
        height={34}
        rx={17}
        fill="none"
        stroke={HUD}
        strokeWidth={2}
        opacity={0.5}
      />
      <rect x={x} y={y} width={Math.max(0, len * k)} height={34} rx={17} fill={colour} />
    </g>
  );
}

// ---- part 3: the winds, the Great Red Spot, the top of the sky, the fire -----------------------

export function Part3Film({ t, E }: { t: number; E: (n: string) => number }) {
  const since = (n: string) => t - E(n);
  const on: On = (n, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);
  const view: GlobeView = (() => {
    let v = { dist: 3.0, rise: 14, side: 6, turn: 1.75, lean: 0 };
    const mv = (to: Partial<typeof v>, u: number) => {
      v = {
        dist: Math.exp(lerp(Math.log(v.dist), Math.log(to.dist ?? v.dist), u)),
        rise: lerp(v.rise, to.rise ?? v.rise, u),
        side: lerp(v.side, to.side ?? v.side, u),
        turn: lerp(v.turn, to.turn ?? v.turn, u),
        lean: lerp(v.lean, to.lean ?? v.lean, u),
      };
    };
    mv({ dist: 2.6, side: 3 }, smooth(clamp(t / 8)));
    // "Then you see it, off to one side": the view turns; the spot slides in at the side
    mv({ turn: 0.5, side: -6, dist: 2.5, lean: 0.32, rise: 22 }, on('spot', 3.0));
    mv({ dist: 2.1, side: -9, lean: 0.46, rise: 25 }, smooth(clamp((since('spot') - 2.5) / 7)));
    mv({ dist: 1.4, rise: 9, side: 0, lean: 0.1 }, on('closer', 3.2));
    mv({ dist: 1.06, rise: 5 }, on('speed', 2.5, -1.5));
    mv({ dist: 1.035, rise: 4 }, on('fire', 6.0));
    return {
      ...v,
      turn: v.turn + 0.01 * t,
      wind: t * (1 + 0.6 * on('winds', 1.5)),
      spin: 0.35 * t + 4 * on('years', 3.2),
    };
  })();
  const horizonY = (rise: number) =>
    H / 2 - (Math.tan((rise * Math.PI) / 180) / Math.tan((20 * Math.PI) / 180)) * (H / 2);
  const speed = 23 + 37 * Math.pow(clamp(t / Math.max(1, at('speed', 27))), 2);
  const tFire = at('fire', 31.6);
  const tGlow = at('glow', 33.4);
  const tSun = at('sun', 36.6);
  const tHeat = at('heat', 37.5);
  const tOver = at('over', 40.5);

  // the planet through the glass (shifted up: the console hides the bottom of the frame)
  const planet = (mark: boolean, lift = 170) => (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={RZ.deep} />
      <Stars n={300} seed={21} />
      <g transform={`translate(0 ${-lift})`}>
        <JupiterNear t={t} view={view} width={W} height={H}>
          {(spot) => (mark && spot.facing ? <SpotMarks spot={spot} t={t} on={on} E={E} /> : null)}
        </JupiterNear>
        <CloudRush
          t={t}
          o={on('closer', 2.0, 1.5)}
          horizon={horizonY(view.rise)}
          speed={1 + 3 * on('speed', 2.0)}
          width={W}
          height={H}
        />
      </g>
      {/* the top of the sky: the haze along the horizon */}
      <CoverSoft amount={30}>
        <rect
          width={W}
          height={H * 0.4}
          fill={mix(RZ.lightSoft, RZ.light, 0.3)}
          opacity={0.12 * on('speed', 2.0, -1.0)}
        />
      </CoverSoft>
    </g>
  );

  // OUTSIDE: the air bursts into fire round the rocket
  if (t >= tFire && t < tGlow) {
    const s = t - tFire;
    const shake = 6 * Math.sin(t * 61);
    const fx = 980 + 90 * s + 8 * Math.sin(t * 9.1);
    const fy = 470 + 36 * s + 6 * Math.sin(t * 11.7);
    const fr = 22 + 2 * Math.sin(t * 7.3);
    return (
      <g transform={`translate(${shake} ${shake * 0.6})`}>
        {planet(false, 0)}
        <rect width={W} height={H} fill={RZ.her} opacity={0.14} />
        <Streaks t={t} dir={[0.93, 0.37]} o={0.7} />
        <Fire x={fx} y={fy} rot={fr} s={0.95} t={t} o={smooth(clamp(s / 0.25))} />
        <CineShip
          x={fx}
          y={fy}
          s={0.95}
          rot={fr}
          t={t}
          look={FIRE_LOOK}
          speed={1.4}
          trails={false}
        />
        <Flash k={clamp(1 - s / 0.35)} />
      </g>
    );
  }
  // OUTSIDE: a streak of fire across the top of the sky
  if (t >= tSun && t < tHeat) {
    const s = t - tSun;
    return (
      <g transform={`translate(960 540) scale(1.07) translate(-960 -540) translate(${-50 * s} 0)`}>
        {planet(false, 0)}
        <rect width={W + 400} height={H} fill={RZ.her} opacity={0.12} />
        <Streaks t={t} dir={[0.95, 0.3]} o={0.7} />
        <Fire
          x={900 + 260 * s}
          y={420 + 60 * s}
          rot={18 + 2 * Math.sin(t * 7)}
          s={0.6}
          t={t}
          o={1}
        />
        <CineShip
          x={900 + 260 * s}
          y={420 + 60 * s}
          s={0.6}
          rot={18 + 2 * Math.sin(t * 7)}
          t={t}
          look={FIRE_LOOK}
          speed={1.4}
          trails={false}
        />
      </g>
    );
  }

  // INSIDE
  const white = t >= tGlow && t < tOver ? 1 : 0;
  const preHeat = on('fire', 2.0, -2.0) * (1 - white);
  const glass = (
    <g>
      {white > 0 && <FireWindow t={t} />}
      {/* before the fire: the glass edges start to glow */}
      {preHeat > 0 && (
        <CoverSoft amount={40}>
          <path
            d={GLASS_B}
            fill="none"
            stroke={RZ.her}
            strokeWidth={220 * preHeat}
            opacity={0.6 * preHeat}
          />
        </CoverSoft>
      )}
      {/* after it: the scorch on the glass fading */}
      {t >= tOver && (
        <g>
          <rect
            x={-100}
            y={-100}
            width={W + 200}
            height={H + 200}
            fill={mix(RZ.lightSoft, RZ.guard, 0.5)}
            opacity={0.75 * (1 - on('over', 4.0, 0.8))}
          />
          <CoverSoft amount={44}>
            <path
              d={GLASS_B}
              fill="none"
              stroke={mix(RZ.herCore, RZ.ink, 0.3)}
              strokeWidth={180}
              opacity={0.6 * (1 - on('over', 3.5))}
            />
          </CoverSoft>
        </g>
      )}
    </g>
  );
  const hud = (
    <g>
      {/* "faster than the strongest hurricane on Earth" */}
      {E('hurricane') < Infinity && (
        <g opacity={on('hurricane', 0.4) * (1 - on('spot', 0.6))}>
          <Bar
            x={460}
            y={200}
            len={1000}
            k={0.36 * on('hurricane', 1.6)}
            label="STRONGEST HURRICANE ON EARTH"
            colour={RZ.guard}
          />
          <Bar
            x={460}
            y={320}
            len={1000}
            k={on('hurricane', 1.6, 0.4)}
            label="WIND ON JUPITER"
            colour={RZ.him}
          />
        </g>
      )}
      {/* "sixty kilometres every second" */}
      {E('speed') < Infinity && (
        <g opacity={on('speed', 0.3) * (1 - on('fire', 0.6, -1.5))}>
          <T x={960} y={250} s={`${Math.round(speed)} km/s`} size={96} />
          <T x={960} y={300} s="SPEED" size={26} />
        </g>
      )}
      {/* "hotter than the surface of the Sun": the heat climbing past the Sun's mark */}
      {t >= tHeat && t < tOver && (
        <g>
          <T x={460} y={200} s="HEAT OUTSIDE" size={36} anchor="start" />
          <rect
            x={460}
            y={226}
            width={1000}
            height={40}
            rx={20}
            fill="none"
            stroke={HUD}
            strokeWidth={3}
          />
          <rect
            x={460}
            y={226}
            width={1000 * lerp(0.35, 0.98, smooth(clamp((t - tHeat) / 2.2)))}
            height={40}
            rx={20}
            fill={RZ.her}
          />
          <line x1={1010} y1={206} x2={1010} y2={286} stroke={HUD} strokeWidth={5} />
          <T x={1010} y={330} s="SURFACE OF THE SUN" size={32} />
        </g>
      )}
    </g>
  );
  const fireOn = t >= tGlow && t < tOver;
  return (
    <g>
      <Seat
        t={t}
        world={planet(true)}
        glass={glass}
        hud={hud}
        glow={
          fireOn
            ? RZ.guardLight
            : t >= tOver
              ? mix(RZ.guard, RZ.haze, 0.4)
              : mix(RZ.light, RZ.herLight, 0.5)
        }
        dark={fireOn ? 0 : 0.15}
        shake={fireOn ? 1 : 0.25 * preHeat}
        alarm={fireOn ? 1 : 0}
        left={
          fireOn
            ? ['WARNING', 'HEAT']
            : t >= tOver
              ? ['STATUS', 'ALL OK']
              : E('speed') < Infinity && since('speed') > -0.5
                ? ['ALTITUDE', 'TOP OF SKY']
                : [
                    'DISTANCE',
                    `${Math.max(0, Math.round(276 * (1 - Math.pow(clamp(t / 27), 1.8))))},000 km`,
                  ]
        }
        right={[
          'SPEED',
          `${Math.round(fireOn || t >= tOver ? lerp(60, 2, smooth(clamp((t - tGlow) / 9))) : speed)} km/s`,
        ]}
      />
      <Flash
        k={Math.max(
          clamp(1 - Math.abs(t - tGlow - 0.05) / 0.25),
          clamp(1 - Math.abs(t - tHeat - 0.05) / 0.2),
        )}
      />
    </g>
  );
}

function Flash({ k }: { k: number }) {
  return k > 0 ? <rect width={W} height={H} fill={RZ.lightSoft} opacity={0.8 * k} /> : null;
}

/** On the spot: brackets lock on ("The Great Red Spot"), an Earth slides onto it to scale
 * ("wider than the whole Earth"), the years roll ("about two hundred years"). */
function SpotMarks({
  spot,
  t,
  on,
  E,
}: {
  spot: { x: number; y: number; r: number };
  t: number;
  on: On;
  E: (n: string) => number;
}) {
  const R = Math.max(60, spot.r);
  const lock = E('mark') < Infinity ? on('mark', 0.5) : 0;
  const earth = E('earth') < Infinity ? on('earth', 0.4) : 0;
  const slide = E('earth') < Infinity ? on('earth', 1.0, 1.3) : 0;
  const years = E('years') < Infinity ? on('years', 0.4) * (1 - on('closer', 0.6)) : 0;
  const out = 1 - on('closer', 0.8);
  return (
    <g opacity={out}>
      <Display>
        <g>
          <Brackets x={spot.x} y={spot.y} w={R * 3.4} h={R * 2.2} k={lock} />
          <g opacity={lock}>
            <T x={spot.x} y={spot.y - R * 1.1 - 30} s="GREAT RED SPOT" size={32} />
          </g>
          {years > 0 && (
            <g opacity={years}>
              <T
                x={spot.x + R * 1.9}
                y={spot.y - 10}
                s={`${Math.round(lerp(1830, 2026, on('years', 3.2)))}`}
                size={64}
                anchor="start"
              />
              <T
                x={spot.x + R * 1.9}
                y={spot.y + 26}
                s="WATCHED SINCE 1830"
                size={20}
                anchor="start"
              />
            </g>
          )}
        </g>
      </Display>
      {earth > 0 && (
        <g opacity={earth * (1 - on('years', 0.8, 1.5))}>
          <MoonEarth
            x={lerp(spot.x + R * 2.7, spot.x, slide)}
            y={lerp(spot.y - R * 0.1, spot.y, slide)}
            r={R * 0.78}
            tilt={23}
            t={0.3 + t * 0.2}
            axis={0}
          />
          <Display>
            <T
              x={lerp(spot.x + R * 2.7, spot.x, slide)}
              y={lerp(spot.y - R * 0.1, spot.y, slide) + R * 0.78 + 34}
              s="EARTH"
              size={24}
            />
          </Display>
        </g>
      )}
    </g>
  );
}

// ---- part 4: the pale freezing sky, the weight, the decks, the storm ---------------------------

export function Part4Film({ t, E }: { t: number; E: (n: string) => number }) {
  const since = (n: string) => t - E(n);
  const on: On = (n, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);
  const tHeld = at('held', 16.9);
  const tPull = at('pull', 19.2);
  const tSand = at('sand', 22.3);
  const tSink = at('sink', 25.3);
  const tHear = at('hear', 32.2);
  const tWide = at('below', 37.2) + 0.9;

  // lightning: four round you, then above, then below
  const bolts = [0.1, 0.5, 0.9, 1.25]
    .map((d) => at('flash', 99) + d)
    .concat([at('above', 99), at('below', 99)]);
  const lit = bolts.map((b, k) => {
    const s = t - b;
    const hold = k >= 4 ? 0.3 : 0.12;
    return s < 0 ? 0 : s < hold ? 1 : clamp(1 - (s - hold) / 0.5) * (0.6 + 0.4 * Math.sin(s * 70));
  });
  const flash = Math.max(0, ...lit);
  const thunder = clamp(1 - Math.abs(since('thunder') - 0.3) / 0.9);

  // OUTSIDE: the air holding your ship up: the clouds rushing past slow down, the rocket bucks
  if (t >= tHeld && t < tPull) {
    const s = t - tHeld;
    const slow = 2.4 - 1.2 * smooth(clamp(s / 2));
    const x = 930 + 60 * Math.sin(t * 0.55) + 6 * Math.sin(t * 9.1);
    const y = 540 - 50 * smooth(clamp(s / 2)) + 6 * Math.sin(t * 11.7);
    const rot = 16 + 4 * Math.sin(t * 1.3) + 2 * Math.sin(t * 7.3);
    return (
      <g transform={`translate(${3 * Math.sin(t * 13)} ${3 * Math.cos(t * 15)})`}>
        <CloudScene style={1} deck={0} t={tHeld + slow * s} inside mist={2} />
        <Streaks t={t * (slow / 2)} dir={[0, 1]} o={0.7} />
        <RiseStreaks t={t} x={x} y={y} s={1.2} o={0.6} fast={1.6} />
        <CineShip x={x} y={y} s={0.85} rot={rot} t={t} look={misty(0)} speed={slow / 2} />
        <Wisps t={t * 1.6} look={misty(0)} o={0.6} up={1.3} />
      </g>
    );
  }
  // OUTSIDE: down through the white, the brown, the water clouds, the camera chasing the rocket
  if (t >= tSink && t < tHear) {
    const s = t - tSink;
    const tt = tSink + 3 * s;
    const b = on('brown', 0.8, -0.4);
    const w = on('water', 0.8, -0.4);
    const deckNow: Deck = w > 0.5 ? 2 : b > 0.5 ? 1 : 0;
    const x = 900 + 70 * Math.sin(s * 0.6) + 7 * Math.sin(t * 9.1);
    const y = 480 + 35 * Math.sin(s * 0.9 + 1) + 6 * Math.sin(t * 11.7);
    const rot = 28 + 3 * Math.sin(t * 1.3) + 2 * Math.sin(t * 7.3);
    return (
      <g transform={`translate(${3 * Math.sin(t * 13)} ${3 * Math.cos(t * 15)})`}>
        <CloudScene style={1} deck={0} t={tt} inside mist={2} />
        {b > 0 && (
          <g opacity={b}>
            <CloudScene style={1} deck={1} t={tt} inside mist={2} />
          </g>
        )}
        {w > 0 && (
          <g opacity={w}>
            <CloudScene style={1} deck={2} t={tt} inside mist={2} flashAt={0} />
          </g>
        )}
        <Streaks t={t * 1.4} dir={[Math.cos(rad(rot)), Math.sin(rad(rot))]} o={0.8} />
        <CineShip
          x={x}
          y={y}
          s={lerp(0.78, 0.66, w)}
          rot={rot}
          t={t}
          look={misty(deckNow)}
          speed={1.3}
        />
        <Wisps t={t * 2} look={misty(deckNow)} o={0.6} up={1.6} />
        <DepthTag
          km={Math.round(
            lerp(12, 40, clamp((t - tSink) / Math.max(0.5, at('brown', 27) - tSink))) +
              35 * w +
              5 * clamp((t - at('water', 29)) / 3),
          )}
        />
      </g>
    );
  }
  // OUTSIDE: your tiny rocket among the storm towers, lit by a bolt
  if (t >= tWide) {
    const s = t - tWide;
    const f = s < 0.15 ? 1 : clamp(1 - (s - 0.15) / 0.6);
    const x = 960 + 40 * s + 3 * Math.sin(t * 9);
    const y = 330 + 14 * s + 3 * Math.sin(t * 11);
    return (
      <g>
        <CloudScene style={2} deck={2} t={t} inside mist={2} flashAt={f} />
        <CineShip
          x={x}
          y={y}
          s={0.32}
          rot={26 + 2 * Math.sin(t * 7)}
          t={t}
          look={misty(2)}
          speed={1}
          flash={f}
        />
        <Wisps t={t} look={misty(2)} o={0.5} />
      </g>
    );
  }

  // INSIDE
  const storm = t >= tHear;
  const sand = t >= tSand && t < tSink;
  const deck: Deck = storm ? 2 : 0;
  const dip =
    34 * clamp(1 - Math.abs(since('heavy') - 0.25) / 0.6) + (sand ? 18 * on('sand', 2.5, 0.4) : 0);
  const frost = E('pale') < Infinity ? on('pale', 4.0) : 0;
  const world = (
    <g transform="translate(-60 -100) scale(1.07)">
      <CloudScene
        style={1}
        deck={deck}
        t={t}
        inside
        mist={2}
        flashAt={storm ? Math.max(flash, 0.4 * thunder) : 0}
      />
      {storm && (
        <g>
          {/* far clouds glowing from inside as the thunder rolls */}
          <CoverLight
            cx={360}
            cy={330}
            r={460}
            colour={RZ.haze}
            strength={0.45 * thunder + 0.15 * Math.max(0, Math.sin(t * 2.3) * Math.sin(t * 5.1))}
          />
          {/* the bolts in the window */}
          {(
            [
              [
                [260, 80],
                [420, 700],
              ],
              [
                [1640, 60],
                [1500, 720],
              ],
              [
                [640, 300],
                [520, 760],
              ],
              [
                [1320, 260],
                [1420, 760],
              ],
              [
                [200, 110],
                [1700, 140],
              ],
              [
                [1750, 760],
                [240, 790],
              ],
            ] as Array<[Pt, Pt]>
          ).map(([a, b], i) =>
            (lit[i] ?? 0) > 0 ? (
              <Bolt key={i} a={a} b={b} seed={9800 + i * 7} o={lit[i] ?? 0} />
            ) : null,
          )}
        </g>
      )}
    </g>
  );
  const glass = (
    <g>
      {/* the scorch of the fire fading from the glass */}
      <CoverSoft amount={44}>
        <path
          d={GLASS_B}
          fill="none"
          stroke={mix(RZ.herCore, RZ.ink, 0.3)}
          strokeWidth={180}
          opacity={0.55 * (1 - smooth(clamp(t / 3.5)))}
        />
      </CoverSoft>
      {frost > 0 && !storm && (
        <g opacity={frost}>
          <Frost glass={GLASS_B} t={t} />
        </g>
      )}
      {storm && <RainOnGlass t={t} />}
    </g>
  );
  const hud = (
    <g>
      {/* "white clouds of frozen ammonia" */}
      {E('ammonia') < Infinity && !storm && (
        <g opacity={on('ammonia', 0.4) * (1 - on('cold', 0.6))}>
          <Brackets x={1560} y={420} w={420} h={360} k={on('ammonia', 0.5)} />
          <T x={1560} y={210} s="AMMONIA ICE" size={32} />
        </g>
      )}
      {/* "the sharp-smelling chemical in some cleaning liquids" */}
      {E('bottle') < Infinity && !storm && (
        <g opacity={on('bottle', 0.4) * (1 - on('cold', 0.6))}>
          <BottleOutline x={1120} y={430} k={on('bottle', 0.6)} />
          <T x={1120} y={620} s="ALSO IN CLEANING LIQUIDS" size={24} />
        </g>
      )}
      {/* "colder here than anywhere on Earth" */}
      {E('cold') < Infinity && !storm && (
        <g opacity={on('cold', 0.4) * (1 - on('heavy', 0.5, 0.6))}>
          <ColdScale k={on('cold', 2.4, 0.2)} />
        </g>
      )}
      {/* "two and a half times harder than Earth" */}
      {t >= tPull && t < tSand && <Pull jupiter={on('pull', 0.7)} earth={on('times', 0.6)} />}
    </g>
  );
  return (
    <Seat
      t={t}
      world={world}
      glass={glass}
      hud={hud}
      glow={storm ? RZ.haze : mix(RZ.guardLight, RZ.haze, 0.4)}
      dark={storm ? 0.62 : 0.05}
      flash={storm ? flash : 0}
      shake={
        storm
          ? 0.15 + 0.5 * thunder + 0.4 * flash
          : 0.3 * clamp(1 - Math.abs(since('heavy') - 0.2) / 0.4)
      }
      dip={dip}
      left={
        storm
          ? ['DEPTH', `${Math.round(82 + (t - tHear) * 1.2)} km`]
          : sand || t >= tPull
            ? ['PULL', '2.5 × EARTH']
            : t < 3.2
              ? ['TIME', '+1 MIN']
              : ['OUTSIDE', `${Math.round(lerp(-60, -120, on('cold', 2.4, 0.2)))} °C`]
      }
      right={['FALL', storm ? '0.2 km/s' : '0.1 km/s']}
      front={
        sand ? (
          <Arms s={t - tSand} />
        ) : E('heavy') < Infinity && !storm ? (
          <Pen s={since('heavy')} />
        ) : null
      }
    />
  );
}

/** The depth, small, in the corner of the dive (outside, a film's caption of place). */
function DepthTag({ km }: { km: number }) {
  return (
    <g>
      <rect x={1640} y={40} width={240} height={70} rx={35} fill={RZ.label} opacity={0.7} />
      <text
        x={1760}
        y={88}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={34}
        fill={RZ.labelText}
      >
        {`${km} km`}
      </text>
    </g>
  );
}

/** A cleaning bottle drawn in the display's lines. */
function BottleOutline({ x, y, k }: { x: number; y: number; k: number }) {
  const sc = 1.3 * (k < 1 ? 1 + 0.2 * Math.sin(Math.PI * k) : 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} fill="none" stroke={HUD} strokeWidth={3}>
      <rect x={-16} y={-150} width={32} height={26} rx={5} />
      <path d="M -24 -124 L 24 -124 L 28 -100 Q 58 -86 58 -48 L 58 96 Q 58 112 42 112 L -42 112 Q -58 112 -58 96 L -58 -48 Q -58 -86 -28 -100 Z" />
      <rect x={-42} y={-16} width={84} height={56} rx={6} />
      <text
        x={0}
        y={20}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={15}
        fill={HUD}
        stroke="none"
      >
        AMMONIA
      </text>
    </g>
  );
}

/** The cold on the display: a scale from 0 °C down, Earth's coldest marked, the reading sliding
 * past it to -120 °C. */
function ColdScale({ k }: { k: number }) {
  const [x0, x1, y] = [520, 1400, 250];
  const xOf = (c: number) => lerp(x0, x1, -c / 140);
  const now = lerp(-40, -120, k);
  return (
    <g>
      <T x={960} y={140} s={`OUTSIDE ${Math.round(now)} °C`} size={52} />
      <line x1={x0} y1={y} x2={x1} y2={y} stroke={HUD} strokeWidth={3} />
      {[0, -20, -40, -60, -80, -100, -120, -140].map((c) => (
        <line
          key={c}
          x1={xOf(c)}
          y1={y - 10}
          x2={xOf(c)}
          y2={y + 10}
          stroke={HUD}
          strokeWidth={2}
          opacity={0.6}
        />
      ))}
      <line x1={xOf(-89)} y1={y - 30} x2={xOf(-89)} y2={y + 30} stroke={RZ.guard} strokeWidth={4} />
      <T x={xOf(-89)} y={y + 64} s="COLDEST ON EARTH -89 °C" size={22} fill={RZ.guard} />
      <path
        d={`M ${xOf(now)} ${y - 14} L ${xOf(now) - 16} ${y - 40} L ${xOf(now) + 16} ${y - 40} Z`}
        fill={HUD}
      />
    </g>
  );
}

/** The pull on the display: Jupiter's arrow, then Earth's beside it, two and a half times
 * shorter. */
function Pull({ jupiter, earth }: { jupiter: number; earth: number }) {
  const arrow = (x: number, len: number, k: number, colour: string, label: string, sub: string) => {
    const L = len * k;
    return (
      <g opacity={clamp(k * 3)}>
        <T x={x} y={150} s={label} size={30} />
        <rect x={x - 14} y={170} width={28} height={Math.max(0, L - 34)} rx={8} fill={colour} />
        <path
          d={`M ${x - 38} ${170 + L - 40} L ${x + 38} ${170 + L - 40} L ${x} ${170 + L + 12} Z`}
          fill={colour}
        />
        <T x={x} y={170 + L + 60} s={sub} size={40} />
      </g>
    );
  };
  return (
    <g>
      {arrow(820, 420, jupiter, RZ.her, 'JUPITER', earth > 0.5 ? '× 2.5' : '')}
      {arrow(1100, 168, earth, RZ.green, 'EARTH', '× 1')}
    </g>
  );
}

/** "You feel heavy": a pen on the console drops with the weight and rattles still. */
function Pen({ s }: { s: number }) {
  if (s < -0.1) return <PenAt x={720} y={824} rot={-8} />;
  const fall = smooth(clamp(s / 0.25));
  const bounce =
    Math.max(0, Math.sin(clamp((s - 0.25) / 0.5) * Math.PI)) * 14 * (1 - clamp((s - 0.25) / 0.5));
  return <PenAt x={720} y={lerp(824, 850, fall) - bounce} rot={lerp(-8, 4, fall)} />;
}
function PenAt({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={14} rx={70} ry={7} fill={RZ.ink} opacity={0.4} />
      <rect x={-70} y={-7} width={130} height={14} rx={7} fill={RZ.himShade} />
      <rect x={40} y={-7} width={20} height={14} rx={4} fill={RZ.guardShade} />
      <path d="M 60 -7 L 80 0 L 60 7 Z" fill={RZ.guard} />
      <rect x={-60} y={-5} width={60} height={3} rx={1.5} fill={RZ.himLight} opacity={0.6} />
    </g>
  );
}

/** "Your arms feel like they're full of sand": your arms on the console, sky-blue sleeves and
 * white gloves, sand filling the sleeves from the elbows, both sinking under it. */
function Arms({ s }: { s: number }) {
  const fill = smooth(clamp((s - 0.3) / 2.2));
  const sink = 40 * fill;
  const arm = (ex: number, hx: number, flip: 1 | -1) => {
    const hy = 900 + sink;
    const d = `M ${ex} 1180 Q ${(ex + hx) / 2 - 20 * flip} ${(1180 + hy) / 2 + 10} ${hx} ${hy + 30}`;
    const len = 330;
    return (
      <g>
        <path d={d} stroke={RZ.himCore} strokeWidth={150} fill="none" strokeLinecap="round" />
        <path d={d} stroke={RZ.him} strokeWidth={128} fill="none" strokeLinecap="round" />
        {/* the sand: a darker gold rising up the sleeve, grains at its top */}
        <path
          d={d}
          stroke={mix(RZ.light, RZ.herShade, 0.4)}
          strokeWidth={96}
          fill="none"
          strokeDasharray={`${len * fill} ${len * 3}`}
          opacity={0.9}
        />
        {Array.from({ length: 24 }, (_, i) => {
          const u = rnd(i, 9901 + flip) * fill * 0.8;
          return (
            <circle
              key={i}
              cx={lerp(ex, hx, u) + (rnd(i, 9902 + flip) - 0.5) * 60}
              cy={lerp(1180, hy, u) + (rnd(i, 9903 + flip) - 0.5) * 40}
              r={4}
              fill={RZ.herShade}
              opacity={0.7 * fill}
            />
          );
        })}
        <path
          d={d}
          stroke={RZ.himLight}
          strokeWidth={28}
          fill="none"
          strokeLinecap="round"
          opacity={0.22}
          transform={`translate(${-24 * flip} -4)`}
        />
        {/* the cuff */}
        <ellipse cx={hx} cy={hy + 34} rx={74} ry={30} fill={RZ.guardShade} />
        {/* the glove resting flat: the back of the hand, the fingers forward, the thumb inward */}
        <ellipse cx={hx} cy={hy + 4} rx={78} ry={44} fill={RZ.guardShade} />
        <ellipse cx={hx - 3 * flip} cy={hy} rx={72} ry={38} fill={RZ.guard} />
        {[-1.5, -0.5, 0.5, 1.5].map((k) => (
          <ellipse
            key={k}
            cx={hx + k * 30}
            cy={hy - 34 + Math.abs(k) * 4}
            rx={16}
            ry={20}
            fill={RZ.guard}
            stroke={RZ.guardShade}
            strokeWidth={3}
          />
        ))}
        <ellipse
          cx={hx + 70 * flip}
          cy={hy + 8}
          rx={30}
          ry={18}
          fill={RZ.guard}
          stroke={RZ.guardShade}
          strokeWidth={3}
          transform={`rotate(${-25 * flip} ${hx + 70 * flip} ${hy + 8})`}
        />
        <ellipse
          cx={hx - 20 * flip}
          cy={hy - 10}
          rx={30}
          ry={12}
          fill={RZ.guardLight}
          opacity={0.7}
        />
      </g>
    );
  };
  return (
    <g>
      {arm(520, 700, 1)}
      {arm(1400, 1220, -1)}
    </g>
  );
}
