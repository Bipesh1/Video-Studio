import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { JupiterCockpit } from './JupiterCockpit';
import { JupiterNear, type GlobeView } from './Jupiter3D';
import { Ship, Stars } from './JupiterKeyFrames';
import { Dust, Nebula } from './JupiterLook';
import { MoonEarth } from './MoonWorld';
import { RZ } from './RuleZeroKit';

/**
 * Part 3 of "What If You Fell Into Jupiter?" (l12 to l18, treatment.md "Part 3"): one camera
 * outside your ship going on from the fall, Jupiter the 3D globe filling the frame, the classic
 * rocket in front.
 *
 * - "The stripes below you are moving": the bands slide past each other, neighbours opposite;
 *   "faster than the strongest hurricane": a race, Earth's hurricane against Jupiter's wind;
 * - "Then you see it": the planet turns and the Great Red Spot slides in at the side, spinning;
 *   "wider than the whole Earth": an Earth pops up beside it and slides onto it, smaller; "about
 *   two hundred years": the years roll past while it spins;
 * - "closer. Bigger.": the camera pushes in, the curve flattening into a horizon;
 * - "sixty kilometres every second": the speed lands big on 60 km/s at the top of the sky;
 * - "bursts into fire": a sheath of fire blooms round the ship and streams back;
 * - "Your window glows white. The whole ship shakes": into the cockpit, the glass white with fire,
 *   shaking, HEAT; "Outside... hotter than the surface of the Sun": out again, the heat gauge
 *   climbing past the Sun's mark;
 * - "it's over": the fire snaps off, the hull cools from red, the pale haze of the sky.
 */
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const fmt = (n: number) => Math.max(0, Math.round(n / 1000) * 1000).toLocaleString('en-US');

type On = (n: string, secs?: number, delay?: number) => number;

export function JupiterEntry({
  t,
  E,
  width,
  height,
}: {
  t: number;
  E: (n: string) => number;
  width: number;
  height: number;
}) {
  const since = (n: string) => t - E(n);
  const on: On = (n, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));

  // ---- the camera on the planet -----------------------------------------------------------------
  const view: GlobeView = (() => {
    let v = { dist: 3.4, rise: 14, side: 9, turn: 1.75, lean: 0 };
    const mv = (to: Partial<typeof v>, u: number) => {
      v = {
        dist: Math.exp(lerp(Math.log(v.dist), Math.log(to.dist ?? v.dist), u)),
        rise: lerp(v.rise, to.rise ?? v.rise, u),
        side: lerp(v.side, to.side ?? v.side, u),
        turn: lerp(v.turn, to.turn ?? v.turn, u),
        lean: lerp(v.lean, to.lean ?? v.lean, u),
      };
    };
    mv({ dist: 3.0, side: 4 }, smooth(clamp(t / 8)));
    // "Then you see it, off to one side": the planet turns the spot into view; the camera swings
    mv({ turn: 0.5, side: -3, dist: 2.7, lean: 0.32, rise: 22 }, on('spot', 3.0));
    // "A huge red eye... The Great Red Spot": a slow push toward it
    mv({ dist: 2.25, side: -7 }, smooth(clamp((since('spot') - 2.5) / 7)));
    mv({ turn: 0.35 }, on('earth', 3.0));
    // "closer. Bigger."
    mv({ dist: 1.4, rise: 9, side: 0, lean: 0.1 }, on('closer', 3.2));
    // the top of the sky
    mv({ dist: 1.06, rise: 5 }, on('speed', 2.5, -1.5));
    mv({ dist: 1.035, rise: 4 }, on('fire', 6.0));
    return {
      ...v,
      turn: v.turn + 0.01 * t,
      wind: t * (1 + 0.6 * on('winds', 1.5)),
      spin: 0.35 * t + 4 * on('years', 3.2),
    };
  })();

  // ---- the story's clock -------------------------------------------------------------------------
  const race = on('hurricane', 0.4) * (1 - on('spot', 0.6));
  const fire = on('fire', 0.25) * (1 - on('over', 0.2));
  const inside = on('glow', 0.25) * (1 - on('sun', 0.25));
  const flash = Math.max(
    clamp(1 - Math.abs(since('fire') - 0.05) / 0.3),
    clamp(1 - Math.abs(since('glow') - 0.1) / 0.25),
    clamp(1 - Math.abs(since('sun') - 0.1) / 0.25),
  );
  const shake = fire * (8 * Math.sin(t * 61) + 5 * Math.sin(t * 37 + 1));
  const shakeY = fire * (6 * Math.cos(t * 53) + 4 * Math.sin(t * 29));
  const cool = clamp(1 - since('over') / 3) * (E('over') < Infinity && since('over') > 0 ? 1 : 0);
  const haze = on('over', 3.0);
  // the gauges: the distance to the top of the sky runs out as the speed climbs to sixty
  const T = Math.max(1, E('speed') < Infinity ? E('speed') : t + 30);
  const p = clamp(t / T);
  const dist = 276000 * (1 - Math.pow(p, 1.8));
  const speed = 23 + 37 * p * p;
  // from "Outside" the gauge climbs and passes the Sun's mark about as "Sun" is said
  const heat = 0.3 + 0.7 * smooth(clamp(since('sun') / 3.2));

  // ---- your ship ---------------------------------------------------------------------------------
  // it never stops: one smooth path through the whole part, past the planet and down toward the
  // top of the sky, its nose always along the way it is going
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);
  const path: Array<[number, number, number]> = [
    [0, 520, 640],
    [at('hurricane', 5.8), 760, 500],
    [at('spot', 7.8) + 3, 950, 405],
    [at('years', 18.2), 1020, 325],
    [at('closer', 20.8) + 3, 1100, 410],
    [at('speed', 27.1), 1165, 515],
    [at('fire', 31.6) + 2, 1225, 590],
    [at('over', 41.6), 1285, 612],
    [at('over', 41.6) + 8, 1370, 628],
  ];
  const [px, py] = travel(path, t);
  const [ax, ay] = travel(path, t - 0.4);
  const [bx, by] = travel(path, t + 0.4);
  const shipX = px + shake;
  const shipY = py + shakeY;
  const shipRot = Math.max(-35, Math.min(32, (Math.atan2(by - ay, bx - ax) * 180) / Math.PI));
  const shipS = lerp(0.95, 0.8, smooth(clamp(t / 14)));
  const dir: [number, number] = [
    Math.cos((shipRot * Math.PI) / 180),
    Math.sin((shipRot * Math.PI) / 180),
  ];

  const outside = (
    <g>
      <rect width={width} height={height} fill={RZ.deep} />
      <Nebula />
      {/* the stars slide slowly past as you travel */}
      <g transform={`translate(${-((t * 12) % width)} ${-t * 2})`}>
        <Stars n={300} seed={21} />
        <g transform={`translate(${width} 0)`}>
          <Stars n={300} seed={21} />
        </g>
      </g>
      <CoverLight cx={-60} cy={80} r={900} colour={RZ.light} strength={0.28} />
      <JupiterNear t={t} view={view} width={width} height={height}>
        {(spot) => (
          <g>
            {/* "Then you see it": a soft ring draws the eye to the spot */}
            {spot.facing && E('spot') < Infinity && (
              <g opacity={on('spot', 0.6, 1.2) * (1 - on('earth', 0.6))}>
                <ellipse
                  cx={spot.x}
                  cy={spot.y}
                  rx={spot.r * (1.5 + 0.1 * Math.sin(t * 3))}
                  ry={spot.r * (0.85 + 0.06 * Math.sin(t * 3))}
                  fill="none"
                  stroke={RZ.lightSoft}
                  strokeWidth={3}
                  opacity={0.55}
                />
              </g>
            )}
            {/* "wider than the whole Earth": an Earth pops up beside it, then slides onto it */}
            {spot.facing && E('earth') < Infinity && (
              <g opacity={on('earth', 0.4) * (1 - on('years', 0.8, 1.5))}>
                <MoonEarth
                  x={lerp(spot.x + spot.r * 2.8, spot.x, on('earth', 1.0, 1.3))}
                  y={lerp(spot.y - spot.r * 0.2, spot.y, on('earth', 1.0, 1.3))}
                  r={
                    spot.r *
                    0.78 *
                    (on('earth', 0.35) < 1 ? 1 + 0.25 * Math.sin(Math.PI * on('earth', 0.35)) : 1)
                  }
                  tilt={23}
                  t={0.3 + t * 0.2}
                  axis={0}
                />
              </g>
            )}
            {/* "about two hundred years": the years rolling past while it spins */}
            {spot.facing && E('years') < Infinity && (
              <g opacity={on('years', 0.4) * (1 - on('closer', 0.6))}>
                <text
                  x={spot.x}
                  y={spot.y - spot.r * 1.3}
                  textAnchor="middle"
                  fontFamily={font}
                  fontWeight={800}
                  fontSize={92}
                  fill={RZ.lightSoft}
                >
                  {Math.round(lerp(1830, 2026, on('years', 3.2)))}
                </text>
              </g>
            )}
          </g>
        )}
      </JupiterNear>
      {/* the top of the sky: a pale glow along the horizon as you reach it */}
      <CoverSoft amount={30}>
        <rect
          y={0}
          width={width}
          height={height * 0.55}
          fill={mix(RZ.lightSoft, RZ.light, 0.3)}
          opacity={0.12 * on('speed', 2.0, -1.0) + 0.3 * haze}
        />
      </CoverSoft>
      <Dust t={t * 3} />
      {/* skimming the top of the sky: streaks of cloud rushing past beneath you */}
      <CloudRush
        t={t}
        o={on('closer', 2.0, 1.5)}
        horizon={
          height / 2 -
          (Math.tan((view.rise * Math.PI) / 180) / Math.tan((20 * Math.PI) / 180)) * (height / 2)
        }
        speed={1 + 3 * on('speed', 2.0)}
        width={width}
        height={height}
      />
      {/* the race: Earth's strongest hurricane against Jupiter's wind */}
      {race > 0 && <Race t={since('hurricane')} o={race} />}
      {/* your ship, and the fire round it */}
      <g>
        <AirStreaks
          x={shipX}
          y={shipY}
          rot={shipRot}
          s={shipS}
          t={t}
          o={0.25 + 0.5 * on('closer', 3.0)}
          fast={1 + 2 * on('speed', 2.0)}
        />
        {fire > 0 && <Fire x={shipX} y={shipY} rot={shipRot} s={shipS} t={t} o={fire} />}
        <Ship x={shipX} y={shipY} s={shipS} rot={shipRot + 1.2 * Math.sin(t * 0.8)} engine={0} />
        {cool > 0 && (
          <g opacity={cool}>
            <CoverLight cx={shipX} cy={shipY} r={240 * shipS} colour={RZ.her} strength={0.7} />
            <CoverLight
              cx={shipX + dir[0] * 120 * shipS}
              cy={shipY + dir[1] * 120 * shipS}
              r={120 * shipS}
              colour={RZ.light}
              strength={0.6}
            />
          </g>
        )}
      </g>
      {/* the whole sky lit orange while the fire burns */}
      {fire > 0 && <rect width={width} height={height} fill={RZ.her} opacity={0.12 * fire} />}
      {/* the gauge, top right */}
      <g opacity={1 - on('fire', 0.4) + on('over', 0.6, 1.0)}>
        <Gauge
          label={
            E('speed') < Infinity && since('speed') > -0.4 ? 'SPEED' : 'DISTANCE TO THE CLOUDS'
          }
          value={
            E('speed') < Infinity && since('speed') > -0.4
              ? `${speed.toFixed(0)} km/s`
              : `${fmt(dist)} km`
          }
          small={
            E('speed') < Infinity && since('speed') > -0.4 ? '' : `SPEED ${speed.toFixed(1)} km/s`
          }
          big={on('speed', 0.5) * (1 - on('fire', 0.4))}
        />
      </g>
      {/* "hotter than the surface of the Sun": the heat gauge climbing past the Sun's mark */}
      {E('fire') < Infinity && (
        <g opacity={on('sun', 0.4) * (1 - on('over', 0.8, 1.6))}>
          <HeatGauge level={heat} t={t} />
        </g>
      )}
    </g>
  );

  const cockpit =
    inside > 0 ? (
      <g opacity={inside} transform={`translate(${shake * 1.6} ${shakeY * 1.6})`}>
        <FireWindow t={t} />
        <JupiterCockpit
          t={t}
          gauge={{ label: 'SPEED', value: `${speed.toFixed(0)} km/s` }}
          speed={`${speed.toFixed(0)} km/s`}
          heading={1}
          alarm={1}
          warning="HEAT"
          glow={RZ.light}
          sparks={false}
        />
      </g>
    ) : null;

  return (
    <g>
      {outside}
      {cockpit}
      {flash > 0 && (
        <rect width={width} height={height} fill={RZ.lightSoft} opacity={0.85 * flash} />
      )}
    </g>
  );
}

/** The gauge top right: what it measures, the number, the speed under it; `big` swells it. */
function Gauge({
  label,
  value,
  small,
  big,
}: {
  label: string;
  value: string;
  small: string;
  big: number;
}) {
  const k = 1 + 0.45 * big;
  return (
    <g transform={`translate(1880 40) scale(${k}) translate(-380 0)`}>
      <rect width={380} height={130} rx={14} fill={mix(RZ.deep, RZ.himCore, 0.45)} opacity={0.85} />
      <rect
        width={380}
        height={130}
        rx={14}
        fill="none"
        stroke={RZ.himShade}
        strokeWidth={2}
        opacity={0.6}
      />
      <text
        x={24}
        y={36}
        fontFamily={font}
        fontWeight={700}
        fontSize={18}
        fill={RZ.himLight}
        opacity={0.85}
      >
        {label}
      </text>
      <text x={24} y={86} fontFamily={font} fontWeight={800} fontSize={44} fill={RZ.him}>
        {value}
      </text>
      {small && (
        <text
          x={24}
          y={118}
          fontFamily={font}
          fontWeight={700}
          fontSize={18}
          fill={RZ.himLight}
          opacity={0.85}
        >
          {small}
        </text>
      )}
    </g>
  );
}

/** A tall thermometer at the right edge, the Sun's surface marked on it, the heat rising past. */
function HeatGauge({ level, t }: { level: number; t: number }) {
  const [x, y0, y1] = [1800, 860, 220];
  const mark = lerp(y0, y1, 0.62);
  const top = lerp(y0, y1, 0.15 + 0.82 * level);
  return (
    <g>
      <rect
        x={x - 22}
        y={y1 - 10}
        width={44}
        height={y0 - y1 + 20}
        rx={22}
        fill={mix(RZ.deep, RZ.ink, 0.4)}
        opacity={0.85}
      />
      <rect x={x - 12} y={top} width={24} height={y0 - top} rx={12} fill={RZ.her} />
      <rect
        x={x - 6}
        y={top + 6}
        width={8}
        height={Math.max(0, y0 - top - 12)}
        rx={4}
        fill={RZ.light}
        opacity={0.6}
      />
      <circle cx={x} cy={y0 + 20} r={34} fill={RZ.her} />
      <CoverLight
        cx={x}
        cy={top}
        r={70}
        colour={RZ.light}
        strength={0.6 + 0.2 * Math.sin(t * 12)}
      />
      {/* the Sun's surface */}
      <line x1={x - 40} y1={mark} x2={x + 30} y2={mark} stroke={RZ.lightSoft} strokeWidth={3} />
      <circle cx={x - 70} cy={mark} r={20} fill={RZ.light} />
      <CoverLight cx={x - 70} cy={mark} r={50} colour={RZ.light} strength={0.6} />
      <text
        x={x - 104}
        y={mark - 2}
        textAnchor="end"
        fontFamily={font}
        fontWeight={800}
        fontSize={26}
        fill={RZ.lightSoft}
      >
        SURFACE OF
      </text>
      <text
        x={x - 104}
        y={mark + 28}
        textAnchor="end"
        fontFamily={font}
        fontWeight={800}
        fontSize={26}
        fill={RZ.lightSoft}
      >
        THE SUN
      </text>
      <text
        x={x}
        y={y1 - 26}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={24}
        fill={RZ.her}
      >
        HEAT
      </text>
    </g>
  );
}

/** "faster than the strongest hurricane on Earth": two lanes across the clouds, the hurricane
 * drifting along one, Jupiter's wind racing past in the other. */
function Race({ t, o }: { t: number; o: number }) {
  const [x0, x1] = [200, 1700];
  const hx = x0 + 60 + 250 * t;
  const wx = Math.min(x1, x0 + 700 * t);
  const lane = (y: number) => (
    <rect
      x={x0 - 60}
      y={y - 70}
      width={x1 - x0 + 140}
      height={140}
      rx={70}
      fill={RZ.deep}
      opacity={0.55}
    />
  );
  return (
    <g opacity={o}>
      {lane(720)}
      {lane(880)}
      {/* Earth's strongest hurricane: a white spiral turning as it drifts */}
      <g transform={`translate(${hx} 720) rotate(${-t * 220}) scale(1.4)`}>
        {[0, 1, 2].map((k) => (
          <path
            key={k}
            d="M 0 0 C 14 -8 30 -10 40 4 C 46 14 40 30 26 34"
            stroke={RZ.lightSoft}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(${k * 120})`}
          />
        ))}
        <circle r={7} fill={RZ.lightSoft} />
      </g>
      <text
        x={hx + 90}
        y={734}
        fontFamily={font}
        fontWeight={800}
        fontSize={38}
        fill={RZ.lightSoft}
        opacity={0.9}
      >
        Strongest hurricane on Earth
      </text>
      {/* Jupiter's wind: a streak of cloud racing ahead */}
      <CoverSoft amount={4}>
        <path
          d={`M ${Math.max(x0 - 30, wx - 520)} 880 L ${wx} 880`}
          stroke={mix(RZ.lightSoft, RZ.light, 0.4)}
          strokeWidth={30}
          strokeLinecap="round"
        />
      </CoverSoft>
      {Array.from({ length: 4 }, (_, i) => (
        <path
          key={i}
          d={`M ${Math.max(x0 - 30, wx - 380 - 60 * i)} ${856 + 16 * i} L ${wx - 40 - 30 * i} ${856 + 16 * i}`}
          stroke={RZ.lightSoft}
          strokeWidth={3}
          opacity={0.6}
          strokeLinecap="round"
        />
      ))}
      <text
        x={x1 + 40}
        y={893}
        textAnchor="end"
        fontFamily={font}
        fontWeight={800}
        fontSize={38}
        fill={RZ.lightSoft}
        opacity={0.9}
      >
        Wind on Jupiter
      </text>
    </g>
  );
}

/** The fire round the ship: a bright cap of burning air ahead of the nose, streaming back past
 * the hull in tongues of orange, embers flying off behind. */
export function Fire({
  x,
  y,
  rot,
  s,
  t,
  o,
}: {
  x: number;
  y: number;
  rot: number;
  s: number;
  t: number;
  o: number;
}) {
  const f = (k: number) => 1 + 0.12 * Math.sin(t * 29 + k) + 0.08 * Math.sin(t * 47 + k * 2);
  const sheath = (front: number, half: number, back: number, k: number) => {
    const b = back * f(k);
    return `M ${front * f(k + 1)} 0 C ${front} ${-half} ${front - 260} ${-half * f(k + 2)} ${-b} ${-half * 0.18} L ${-b} ${half * 0.18} C ${front - 260} ${half * f(k + 3)} ${front} ${half} ${front * f(k + 1)} 0 Z`;
  };
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <CoverLight cx={100} cy={0} r={800} colour={RZ.her} strength={0.7} />
      <CoverLight cx={210} cy={0} r={320} colour={RZ.light} strength={0.95} />
      <CoverSoft amount={22}>
        <path d={sheath(300, 200, 900, 0)} fill={RZ.herShade} opacity={0.55} />
      </CoverSoft>
      <CoverSoft amount={12}>
        <path d={sheath(270, 165, 700, 3)} fill={RZ.her} opacity={0.8} />
      </CoverSoft>
      <CoverSoft amount={7}>
        <path d={sheath(245, 130, 480, 6)} fill={RZ.light} opacity={0.85} />
      </CoverSoft>
      <CoverSoft amount={4}>
        <path d={sheath(225, 100, 260, 9)} fill={RZ.guardLight} opacity={0.9} />
      </CoverSoft>
      {/* embers streaming off behind */}
      {Array.from({ length: 26 }, (_, i) => {
        const along = ((rnd(i, 9101) + t * (1.2 + rnd(i, 9102))) % 1) * 1300;
        const side = (rnd(i, 9103) - 0.5) * (200 + along * 0.4);
        return (
          <line
            key={i}
            x1={-200 - along}
            y1={side}
            x2={-200 - along - 40 - 60 * rnd(i, 9104)}
            y2={side}
            stroke={i % 3 ? RZ.light : RZ.guardLight}
            strokeWidth={4 + 6 * rnd(i, 9105)}
            strokeLinecap="round"
            opacity={0.8 * (1 - along / 1300)}
          />
        );
      })}
    </g>
  );
}

/** The view through the windshield during the fire: white-hot in the middle, orange at the
 * edges, streaks of fire rushing out from the centre. */
export function FireWindow({ t }: { t: number }) {
  const flick = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
  return (
    <g>
      <rect width={1920} height={1080} fill={RZ.herShade} />
      <CoverLight cx={960} cy={380} r={1300} colour={RZ.her} strength={0.9} />
      <CoverLight cx={960} cy={380} r={800} colour={RZ.light} strength={0.95 * flick} />
      <CoverLight cx={960} cy={380} r={900} colour={RZ.guardLight} strength={1} />
      <CoverLight cx={960} cy={380} r={500} colour={RZ.lightSoft} strength={1} />
      {Array.from({ length: 36 }, (_, i) => {
        const a = rnd(i, 9201) * Math.PI * 2;
        const d = ((rnd(i, 9202) + t * (1.5 + rnd(i, 9203))) % 1) * 1100;
        const len = 80 + d * 0.4;
        return (
          <line
            key={i}
            x1={960 + Math.cos(a) * d}
            y1={380 + Math.sin(a) * d * 0.7}
            x2={960 + Math.cos(a) * (d + len)}
            y2={380 + Math.sin(a) * (d + len) * 0.7}
            stroke={i % 2 ? RZ.guardLight : RZ.light}
            strokeWidth={3 + 5 * (d / 1100)}
            strokeLinecap="round"
            opacity={0.7}
          />
        );
      })}
    </g>
  );
}

/** Near the top of the sky: soft streaks of cloud below the horizon rushing toward you, faster
 * as the speed climbs, nearer ones lower and bigger. */
export function CloudRush({
  t,
  o,
  horizon,
  speed,
  width,
  height,
}: {
  t: number;
  o: number;
  horizon: number;
  speed: number;
  width: number;
  height: number;
}) {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <CoverSoft amount={6}>
        {Array.from({ length: 48 }, (_, i) => {
          const u = (rnd(i, 9301) + t * 0.22 * speed * (0.6 + 0.8 * rnd(i, 9302))) % 1;
          const d = u * u;
          const y = horizon + 14 + (height + 80 - horizon) * d;
          const cx = width * (0.08 + 0.84 * rnd(i, 9303)) + (rnd(i, 9304) - 0.5) * width * d;
          const len = (60 + 500 * d) * (0.6 + 0.6 * rnd(i, 9305));
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={y}
              rx={len}
              ry={3 + 30 * d}
              fill={i % 3 ? mix(RZ.lightSoft, RZ.light, 0.2) : mix(RZ.herShade, RZ.herCore, 0.3)}
              opacity={0.6 * Math.min(1, u * 4)}
            />
          );
        })}
      </CoverSoft>
    </g>
  );
}

/** A smooth path through timed points [time, x, y]: it passes each point on time without ever
 * stopping (each point's speed taken from its neighbours) and runs on past the last one. */
export function travel(pts: Array<[number, number, number]>, t: number): [number, number] {
  const n = pts.length;
  const pt = (i: number) => pts[Math.max(0, Math.min(n - 1, i))] as [number, number, number];
  const tan = (i: number, k: 1 | 2) =>
    (pt(i + 1)[k] - pt(i - 1)[k]) / Math.max(0.001, pt(i + 1)[0] - pt(i - 1)[0]);
  const last = pt(n - 1);
  if (t >= last[0]) {
    const d = t - last[0];
    return [last[1] + tan(n - 1, 1) * d, last[2] + tan(n - 1, 2) * d];
  }
  let i = 0;
  while (i < n - 2 && t >= pt(i + 1)[0]) i++;
  const [t0, x0, y0] = pt(i);
  const [t1, x1, y1] = pt(i + 1);
  const h = Math.max(0.001, t1 - t0);
  const u = clamp((t - t0) / h);
  const h00 = 2 * u ** 3 - 3 * u ** 2 + 1;
  const h10 = u ** 3 - 2 * u ** 2 + u;
  const h01 = -2 * u ** 3 + 3 * u ** 2;
  const h11 = u ** 3 - u ** 2;
  return [
    h00 * x0 + h10 * h * tan(i, 1) + h01 * x1 + h11 * h * tan(i + 1, 1),
    h00 * y0 + h10 * h * tan(i, 2) + h01 * y1 + h11 * h * tan(i + 1, 2),
  ];
}

/** Thin streaks of air flowing off behind the ship, so it reads as moving even while the camera
 * keeps it in frame; `fast` speeds them up as the ship does. */
function AirStreaks({
  x,
  y,
  rot,
  s,
  t,
  o,
  fast,
}: {
  x: number;
  y: number;
  rot: number;
  s: number;
  t: number;
  o: number;
  fast: number;
}) {
  return (
    <g opacity={o} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {Array.from({ length: 9 }, (_, i) => {
        const u = (rnd(i, 7711) + t * 0.9 * fast * (0.7 + 0.6 * rnd(i, 7712))) % 1;
        const x0 = -170 - u * 700;
        const len = 90 + 140 * rnd(i, 7713) * fast;
        const yy = (rnd(i, 7714) - 0.5) * (80 + 160 * u);
        return (
          <line
            key={i}
            x1={x0}
            y1={yy}
            x2={x0 - len}
            y2={yy}
            stroke={RZ.lightSoft}
            strokeWidth={2 + 2 * rnd(i, 7715)}
            strokeLinecap="round"
            opacity={0.6 * Math.min(1, u * 5) * (1 - u)}
          />
        );
      })}
    </g>
  );
}
