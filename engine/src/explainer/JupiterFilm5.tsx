import { useId, type ReactNode } from 'react';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight, CoverSoft } from './BiteCover';
import { clamp, smooth } from './Journey';
import { CloudScene, Wisps, type DeckLook } from './JupiterCloudLook';
import { Brackets, HUD, misty, rad, Seat, T } from './JupiterFilm';
import { RainOnGlass } from './JupiterInsideLook';
import { CineShip, Streaks } from './JupiterRocketShot';
import { RZ } from './RuleZeroKit';

/**
 * Part 5 of "What If You Fell Into Jupiter?" (l25 to l30, treatment.md "Part 5"), a film like
 * parts 3 and 4: inside the pilot's seat as slush hailstones smack the glass and the display
 * names them; outside as they fall with you into the dark; inside again in the dark, the air
 * thick and hot and pressing in; then a flashback: Galileo's probe in 1995 under its parachute,
 * beeping home, silent, melting, gone.
 */
const W = 1920;
const H = 1080;
type Pt = [number, number];
type On = (n: string, secs?: number, delay?: number) => number;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const uid = () => useId().replace(/[^A-Za-z0-9_-]/g, '');

const SLUSH = mix(RZ.guard, RZ.haze, 0.35);
const SLUSH_SHADE = mix(RZ.guardShade, RZ.far, 0.45);

export function Part5Film({ t, E }: { t: number; E: (n: string) => number }) {
  const since = (n: string) => t - E(n);
  const on: On = (n, secs = 0.5, delay = 0) => smooth(clamp((since(n) - delay) / secs));
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);
  const tWith = at('with', 16);
  const tHour = at('hour', 22);
  const tGalileo = at('galileo', 40);

  // OUTSIDE: they fall with you, down into the dark
  if (t >= tWith && t < tHour) return <FallingWith t={t} on={on} />;
  // FLASHBACK: Galileo, 1995
  if (t >= tGalileo) return <Galileo t={t} on={on} since={since} E={E} />;

  // INSIDE, the storm: the hail hits
  if (t < tWith) {
    const jolt = (n: string) => clamp(1 - Math.abs(since(n) - 0.1) / 0.35);
    const shake = 0.2 + 0.9 * Math.max(jolt('hit'), jolt('again'));
    const flash = (() => {
      const ph = (t * 0.4) % 1;
      return ph < 0.05 ? 0.5 : clamp(0.5 - (ph - 0.05) * 2);
    })();
    const hero: Pt = [1260 + 20 * Math.sin(t * 0.7), 400 + 14 * Math.sin(t * 0.9)];
    const world = (
      <g transform="translate(-60 -100) scale(1.07)">
        <CloudScene style={1} deck={2} t={t} inside mist={2} flashAt={flash} />
        {/* hailstones tumbling past outside, near and far */}
        {Array.from({ length: 9 }, (_, i) => {
          const far = 0.35 + 0.65 * rnd(i, 5101);
          const x = ((rnd(i, 5102) * 2200 + t * 30 * far) % 2200) - 140;
          const y = ((((rnd(i, 5103) * 1100 - t * 60 * far) % 1100) + 1100) % 1100) - 60;
          return (
            <Mushball
              key={i}
              x={x}
              y={y}
              r={22 + 40 * far}
              t={t}
              seed={i}
              blur={far < 0.6 ? 4 : 0}
            />
          );
        })}
        {E('hail') < Infinity && (
          <Mushball x={hero[0] / 1.07 + 56} y={hero[1] / 1.07 + 93} r={66} t={t} seed={42} />
        )}
      </g>
    );
    const glass = (
      <g>
        <RainOnGlass t={t} />
        {E('hit') < Infinity && <Splat x={760} y={330} s={since('hit')} seed={1} />}
        {E('again') < Infinity && <Splat x={1180} y={470} s={since('again')} seed={2} />}
        {E('mush') < Infinity && <Splat x={420} y={560} s={since('mush') - 0.2} seed={3} />}
      </g>
    );
    const hud = (
      <g>
        {E('hail') < Infinity && (
          <g opacity={on('hail', 0.4)}>
            <Brackets x={hero[0]} y={hero[1]} w={200} h={200} k={on('hail', 0.5)} />
            <T
              x={hero[0]}
              y={hero[1] - 140}
              s={E('mush') < Infinity && since('mush') > 0 ? 'MUSHBALL' : 'HAILSTONE'}
              size={E('mush') < Infinity && since('mush') > 0 ? 44 : 32}
            />
          </g>
        )}
        {/* "as big as a softball": a softball drawn beside it, the same size */}
        {E('softball') < Infinity && (
          <g opacity={on('softball', 0.4) * (1 - on('slush', 0.4))}>
            <Softball x={hero[0] + 290} y={hero[1]} r={66} />
            <T x={hero[0] + 290} y={hero[1] + 120} s="SOFTBALL" size={28} />
          </g>
        )}
        {/* "made of slush: water and ammonia mixed together": the ball cut open */}
        {E('slush') < Infinity && (
          <g opacity={on('slush', 0.4) * (1 - on('mush', 0.5, 0.6))}>
            <CutBall x={hero[0] + 290} y={hero[1]} r={80} t={t} k={on('slush', 1.2)} />
            <T x={hero[0] + 290} y={hero[1] + 136} s="WATER + AMMONIA" size={26} />
            <T x={hero[0] + 290} y={hero[1] - 112} s="SLUSH" size={26} />
          </g>
        )}
      </g>
    );
    return (
      <Seat
        t={t}
        world={world}
        glass={glass}
        hud={hud}
        glow={RZ.haze}
        dark={0.55}
        flash={flash * 0.6}
        shake={shake}
        left={['DEPTH', `${Math.round(92 + t * 0.5)} km`]}
        right={['FALL', '0.2 km/s']}
      />
    );
  }

  // INSIDE, the dark: an hour later, thick, hot, pressing in; the deepest signal ever
  const glowAbove = 0.5 * (1 - on('hour', 4.0, 0.5));
  const heat = E('hot') < Infinity ? on('hot', 3.0) : 0;
  const tempC = Math.round(lerp(20, 140, heat));
  const deepFrom = at('deepest', 39) - 2.2;
  const world = (
    <g>
      <rect x={-100} y={-100} width={W + 200} height={H + 200} fill={mix(RZ.ink, RZ.deep, 0.5)} />
      {/* the last of the light from above */}
      <CoverLight
        cx={960}
        cy={-260}
        r={1100}
        colour={mix(RZ.haze, RZ.far, 0.5)}
        strength={glowAbove}
      />
      {/* thick air drifting past, warmed as it heats */}
      <CoverSoft amount={60}>
        <g opacity={0.55 + 0.45 * on('thick', 1.5)}>
          {Array.from({ length: 10 }, (_, i) => {
            const y =
              ((((rnd(i, 5201) * 1500 - t * 40 * (0.6 + 0.6 * rnd(i, 5202))) % 1500) + 1500) %
                1500) -
              200;
            return (
              <ellipse
                key={i}
                cx={rnd(i, 5203) * W}
                cy={y}
                rx={420 + 300 * rnd(i, 5204)}
                ry={120 + 80 * rnd(i, 5205)}
                fill={mix(mix(RZ.far, RZ.haze, 0.25), RZ.herShade, 0.55 * heat)}
                opacity={0.75}
              />
            );
          })}
        </g>
      </CoverSoft>
    </g>
  );
  const glass = (
    <g>
      {/* the glass warming at its edges */}
      {heat > 0 && (
        <CoverSoft amount={50}>
          <rect
            x={-100}
            y={-100}
            width={W + 200}
            height={H + 200}
            fill="none"
            stroke={RZ.her}
            strokeWidth={260}
            opacity={0.25 * heat}
          />
        </CoverSoft>
      )}
    </g>
  );
  const pressK =
    E('press') < Infinity
      ? clamp(since('press') / Math.max(0.6, at('twenty', 0) - at('press', 0) + 0.3))
      : 0;
  const hud = (
    <g>
      {heat > 0 && t < deepFrom && (
        <g opacity={on('hot', 0.4) * (1 - on('press', 0.4))}>
          <T x={960} y={190} s={`OUTSIDE +${tempC} °C`} size={60} />
        </g>
      )}
      {/* "pressing on your ship twenty times harder than the air on Earth" */}
      {E('press') < Infinity && t < deepFrom + 0.4 && (
        <g opacity={on('press', 0.4) * (1 - smooth(clamp((t - deepFrom) / 0.4)))}>
          <Pressure k={pressK} t={t} twenty={on('twenty', 0.5)} />
        </g>
      )}
      {/* "No machine has ever sent us a message from deeper than this" */}
      {t >= deepFrom && (
        <g opacity={smooth(clamp((t - deepFrom) / 0.5))}>
          <DepthLine k={smooth(clamp((t - deepFrom) / 2.4))} t={t} />
        </g>
      )}
    </g>
  );
  return (
    <Seat
      t={t}
      world={world}
      glass={glass}
      hud={hud}
      glow={mix(RZ.himCore, RZ.deep, 0.3)}
      dark={0.72}
      shake={
        0.1 +
        0.5 * clamp(1 - Math.abs(since('twenty') - 0.2) / 0.5) +
        0.3 * clamp(1 - Math.abs(since('thick') - 0.2) / 0.5)
      }
      left={t >= deepFrom ? ['RADIO', 'NO SIGNAL'] : ['TIME', '+1 HOUR']}
      right={heat > 0 ? ['OUTSIDE', `+${tempC} °C`] : ['DEPTH', '140 km']}
    />
  );
}

// ---- outside: falling with them into the dark ---------------------------------------------------

function FallingWith({ t, on }: { t: number; on: On }) {
  const dark = on('dark', 2.6);
  const x = 920 + 60 * Math.sin(t * 0.55) + 6 * Math.sin(t * 9.1);
  const y = 460 + 40 * Math.sin(t * 0.8 + 1) + 5 * Math.sin(t * 11.7) + 140 * dark;
  const rot = 30 + 3 * Math.sin(t * 1.3) + 2 * Math.sin(t * 7.3);
  // the camera tips down as they sink: the clouds slide up and away, the dark rises
  return (
    <g transform={`translate(${3 * Math.sin(t * 13)} ${3 * Math.cos(t * 15)})`}>
      <g transform={`translate(0 ${-320 * dark})`}>
        <CloudScene style={1} deck={2} t={2 * t} inside mist={2} flashAt={0} />
      </g>
      <Streaks t={t} dir={[Math.cos(rad(rot)), Math.sin(rad(rot))]} o={0.6 * (1 - 0.6 * dark)} />
      {/* mushballs keeping pace all round you: far ones small and hazy, middle ones sharp */}
      {Array.from({ length: 10 }, (_, i) => {
        const far = i < 5;
        const a = (i / 5) * Math.PI * 2 + (far ? 0.9 : 0.3);
        const d = far ? 420 + 220 * rnd(i, 5301) : 250 + 140 * rnd(i, 5301);
        return (
          <Mushball
            key={i}
            x={x + Math.cos(a) * d * 1.6 + 22 * Math.sin(t * 0.9 + i)}
            y={y + Math.sin(a) * d * 0.75 + 16 * Math.cos(t * 1.1 + i)}
            r={far ? 16 + 10 * rnd(i, 5302) : 40 + 24 * rnd(i, 5302)}
            t={t}
            seed={i + 10}
            blur={far ? 2.5 : 0}
            haze={far ? 0.4 : 0}
          />
        );
      })}
      <CineShip x={x} y={y} s={0.75} rot={rot} t={t} look={misty(2)} speed={1.1} />
      {/* near ones, big and out of focus, drifting across in front */}
      {[0, 1].map((i) => (
        <Mushball
          key={`n${i}`}
          x={((i ? 1500 : 300) + t * (i ? -70 : 60)) % 2400}
          y={i ? 820 + 30 * Math.sin(t) : 180 + 30 * Math.cos(t)}
          r={i ? 120 : 90}
          t={t}
          seed={60 + i}
          blur={12}
        />
      ))}

      {/* the dark below rising over everything */}
      <defs>
        <linearGradient id="p5dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={RZ.ink} stopOpacity={0.4} />
          <stop offset="1" stopColor={RZ.ink} stopOpacity={1} />
        </linearGradient>
      </defs>
      <rect
        x={-50}
        y={-50}
        width={W + 100}
        height={H + 100}
        fill="url(#p5dark)"
        opacity={0.92 * dark}
      />
    </g>
  );
}

// ---- the flashback: Galileo, 1995 ---------------------------------------------------------------

function Galileo({
  t,
  on,
  since,
  E,
}: {
  t: number;
  on: On;
  since: (n: string) => number;
  E: (n: string) => number;
}) {
  const at = (n: string, d: number) => (E(n) < Infinity ? E(n) : d);
  const chute = E('chute') < Infinity ? on('chute', 0.6) : 0;
  const melt = E('melt') < Infinity ? on('melt', 0.9) : 0;
  const gas = E('gas') < Infinity ? on('gas', 1.6) : 0;
  const deep = smooth(
    clamp((t - at('galileo', 40)) / Math.max(1, at('silent', 50) - at('galileo', 40))),
  );
  // close on the probe: it falls fast in its shell, then hangs under its parachute
  const px = 960 + 30 * Math.sin(t * 0.6);
  const py = 600 + 12 * Math.sin(t * 1.3) - 40 * chute;
  const fast = 1 - 0.7 * chute;
  const tMsg = at('messages', 44);
  const tSil = at('silent', 50);
  const mins = Math.round(57 * clamp((t - tMsg) / Math.max(0.5, tSil - tMsg)));
  const silent = E('silent') < Infinity && since('silent') > 0;
  return (
    <g>
      <CloudScene
        style={1}
        deck={1}
        t={at('galileo', 40) + 2.4 * fast * (t - at('galileo', 40))}
        inside
        mist={2}
      />
      {/* deeper and hotter: the light going, the heat glowing */}
      <rect x={0} y={0} width={W} height={H} fill={RZ.ink} opacity={0.15 + 0.5 * deep} />
      <CoverLight
        cx={px}
        cy={py + 200}
        r={900}
        colour={RZ.her}
        strength={0.25 * deep + 0.5 * melt * (1 - gas)}
      />
      {/* radio pulses rising home, until it falls silent */}
      {E('messages') < Infinity && (
        <g>
          {Array.from({ length: 4 }, (_, i) => {
            const u = ((t - tMsg) * 0.9 + i / 4) % 1;
            const born = t - u / 0.9;
            if (born < tMsg || (silent && born > tSil)) return null;
            return (
              <ellipse
                key={i}
                cx={px + 70}
                cy={py - 170 - u * 520}
                rx={50 + u * 320}
                ry={16 + u * 80}
                fill="none"
                stroke={RZ.himLight}
                strokeWidth={5 * (1 - u)}
                opacity={0.8 * (1 - u)}
              />
            );
          })}
        </g>
      )}
      <SceneLit look={misty(1)} top={py - 200} bottom={py + 120} haze={0.12 + 0.15 * deep}>
        <Probe x={px} y={py} chute={chute} melt={melt} gas={gas} t={t} />
      </SceneLit>
      {/* the air rushing up past it, slower under the parachute */}
      <Streaks t={t * (1.4 - chute)} dir={[0, 1]} o={0.5} />
      <Wisps t={t * 1.4} look={misty(1)} o={0.55} up={1.2} />
      {/* the probe turning to vapour */}
      {gas > 0 && (
        <CoverSoft amount={30}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            const d = 20 + 220 * gas * (0.6 + 0.6 * rnd(i, 5401));
            return (
              <ellipse
                key={i}
                cx={px + Math.cos(a) * d}
                cy={py + Math.sin(a) * d * 0.6 - 120 * gas}
                rx={50 + 120 * gas}
                ry={30 + 60 * gas}
                fill={mix(RZ.herLight, RZ.guard, 0.5)}
                opacity={0.55 * Math.sin(Math.PI * Math.min(1, gas * 1.1))}
              />
            );
          })}
        </CoverSoft>
      )}
      {/* the film's captions of time: the year, the signal's clock */}
      <FilmTag x={60} y={50} text="1995" o={on('galileo', 0.5)} />
      {E('messages') < Infinity && (
        <FilmTag
          x={60}
          y={130}
          text={silent ? 'SIGNAL LOST' : `SIGNAL ${mins} MIN`}
          o={on('messages', 0.5)}
          warn={silent}
        />
      )}
    </g>
  );
}

function FilmTag({
  x,
  y,
  text,
  o,
  warn = false,
}: {
  x: number;
  y: number;
  text: string;
  o: number;
  warn?: boolean;
}) {
  const w = text.length * 22 + 60;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={60} rx={30} fill={RZ.label} opacity={0.75} />
      <text
        x={x + w / 2}
        y={y + 41}
        textAnchor="middle"
        fontFamily={font}
        fontWeight={800}
        fontSize={32}
        fill={warn ? RZ.her : RZ.labelText}
        letterSpacing={2}
      >
        {text}
      </text>
    </g>
  );
}

/** Galileo's probe, close: the descent module (a squat drum wrapped in gold foil, a dark band, its
 * instruments and antenna on top, a boom out to one side) hanging on its lines from a striped
 * parachute just above the frame, swinging a little. Before the parachute it is sealed in its
 * entry shell: a blunt heat shield glowing underneath and a back cover; on "parachute" the back
 * cover is pulled away up and the heat shield drops off. Then it glows, sags and drips as it
 * melts. */
function Probe({
  x,
  y,
  chute,
  melt,
  gas,
  t,
}: {
  x: number;
  y: number;
  chute: number;
  melt: number;
  gas: number;
  t: number;
}) {
  const id = uid();
  const hot = melt;
  const gold = mix(mix(RZ.light, RZ.herShade, 0.35), RZ.lightSoft, hot);
  const goldShade = mix(mix(RZ.herShade, RZ.herCore, 0.5), RZ.her, hot);
  const metal = mix(mix(RZ.guard, RZ.stranger, 0.4), RZ.lightSoft, hot);
  const band = mix(mix(RZ.ink, RZ.herCore, 0.3), RZ.her, hot);
  const line = mix(RZ.guardShade, RZ.stranger, 0.3);
  const sag = 1 - 0.5 * melt;
  const spread = 1 + 0.3 * melt;
  const swing = 4 * Math.sin(t * 0.9) * chute;
  const hem = -470;
  const canopy = chute * (1 - 0.8 * melt);
  const c = chute;
  const module = (
    <g transform={`scale(${spread} ${sag}) translate(0 ${60 * melt})`}>
      <defs>
        <linearGradient id={`${id}side`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={mix(gold, RZ.lightSoft, 0.3)} />
          <stop offset="0.45" stopColor={gold} />
          <stop offset="1" stopColor={goldShade} />
        </linearGradient>
      </defs>
      {[-110, 0, 110].map((bx) => (
        <line key={bx} x1={bx} y1={-78} x2={0} y2={-300} stroke={line} strokeWidth={3} />
      ))}
      <line
        x1={120}
        y1={-40}
        x2={230}
        y2={-70}
        stroke={metal}
        strokeWidth={7}
        strokeLinecap="round"
      />
      <rect
        x={222}
        y={-90}
        width={34}
        height={26}
        rx={5}
        fill={metal}
        stroke={goldShade}
        strokeWidth={2}
      />
      <path d="M -130 -70 L 130 -70 L 130 40 Q 0 76 -130 40 Z" fill={`url(#${id}side)`} />
      {/* the foil's crinkles: short bright and dark creases every which way */}
      {Array.from({ length: 46 }, (_, i) => {
        const cx = -118 + 236 * rnd(i, 5701);
        const cy = -60 + 92 * rnd(i, 5702);
        const a = rnd(i, 5703) * Math.PI;
        const l = 8 + 14 * rnd(i, 5704);
        return (
          <line
            key={i}
            x1={cx - Math.cos(a) * l}
            y1={cy - Math.sin(a) * l * 0.6}
            x2={cx + Math.cos(a) * l}
            y2={cy + Math.sin(a) * l * 0.6}
            stroke={i % 3 ? mix(gold, RZ.lightSoft, 0.6) : goldShade}
            strokeWidth={2}
            strokeLinecap="round"
            opacity={0.45}
          />
        );
      })}
      {/* the shine down the lit side of the drum */}
      <path d="M -96 -66 L -70 -66 L -70 50 L -96 46 Z" fill={RZ.lightSoft} opacity={0.25} />
      <path d="M -130 -14 L 130 -14 L 130 6 Q 0 32 -130 6 Z" fill={band} />
      <ellipse cx={0} cy={-70} rx={130} ry={30} fill={mix(metal, RZ.guardLight, 0.4)} />
      <ellipse cx={0} cy={-70} rx={130} ry={30} fill="none" stroke={goldShade} strokeWidth={3} />
      <rect
        x={-70}
        y={-104}
        width={44}
        height={34}
        rx={6}
        fill={metal}
        stroke={mix(RZ.stranger, RZ.ink, 0.3)}
        strokeWidth={2}
      />
      <circle cx={-48} cy={-90} r={8} fill={mix(RZ.ink, RZ.far, 0.4)} />
      <rect
        x={18}
        y={-96}
        width={30}
        height={22}
        rx={5}
        fill={gold}
        stroke={goldShade}
        strokeWidth={2}
      />
      <line x1={70} y1={-80} x2={70} y2={-150} stroke={metal} strokeWidth={6} />
      <ellipse
        cx={70}
        cy={-154}
        rx={30}
        ry={9}
        fill={mix(metal, RZ.guardLight, 0.3)}
        stroke={mix(RZ.stranger, RZ.ink, 0.2)}
        strokeWidth={2}
      />
      <path d="M -130 40 Q 0 76 130 40 Q 0 94 -130 40 Z" fill={mix(goldShade, RZ.ink, 0.4)} />
    </g>
  );
  return (
    <g opacity={1 - gas} transform={`translate(${x} ${y}) rotate(${swing} 0 -300)`}>
      {canopy > 0.02 && (
        <g opacity={canopy}>
          {[-320, -190, -64, 64, 190, 320].map((cx) => (
            <line
              key={cx}
              x1={cx * c}
              y1={hem + 8}
              x2={0}
              y2={-300}
              stroke={line}
              strokeWidth={2.5}
            />
          ))}
          <path
            d={`M ${-360 * c} ${hem} Q ${-300 * c} ${hem - 260} 0 ${hem - 300} Q ${300 * c} ${hem - 260} ${360 * c} ${hem} Q ${180 * c} ${hem + 26} 0 ${hem + 14} Q ${-180 * c} ${hem + 26} ${-360 * c} ${hem} Z`}
            fill={RZ.her}
          />
          {[-1, 1].map((k) => (
            <path
              key={k}
              d={`M ${k * 90 * c} ${hem - 300} Q ${k * 150 * c} ${hem - 150} ${k * 140 * c} ${hem + 18} L ${k * 250 * c} ${hem + 16} Q ${k * 270 * c} ${hem - 120} ${k * 200 * c} ${hem - 290} Z`}
              fill={RZ.guard}
            />
          ))}
          <path
            d={`M ${-360 * c} ${hem} Q 0 ${hem + 30} ${360 * c} ${hem}`}
            stroke={mix(RZ.herCore, RZ.ink, 0.2)}
            strokeWidth={6}
            fill="none"
            opacity={0.6}
          />
          <line x1={0} y1={-300} x2={0} y2={-330} stroke={line} strokeWidth={4} />
        </g>
      )}
      {c > 0.05 && module}
      {c < 1 && (
        <g>
          <g transform={`translate(0 ${-520 * c})`} opacity={1 - c}>
            <path
              d="M -205 46 L -120 -150 Q 0 -178 120 -150 L 205 46 Z"
              fill={mix(RZ.stranger, RZ.ink, 0.2)}
            />
            <path
              d="M -205 46 L -120 -150 Q -40 -168 -20 -166 L -60 46 Z"
              fill={mix(RZ.strangerLight, RZ.stranger, 0.4)}
              opacity={0.55}
            />
          </g>
          <g transform={`translate(0 ${640 * c * c}) rotate(${50 * c})`} opacity={1 - c}>
            <CoverLight cx={0} cy={110} r={300} colour={RZ.her} strength={0.7} />
            <path
              d="M -230 46 Q 0 30 230 46 Q 150 150 0 170 Q -150 150 -230 46 Z"
              fill={mix(RZ.herCore, RZ.ink, 0.35)}
            />
            <path
              d="M -200 120 Q 0 180 200 120"
              stroke={RZ.her}
              strokeWidth={10}
              fill="none"
              opacity={0.7}
            />
          </g>
        </g>
      )}
      {melt > 0.2 &&
        Array.from({ length: 7 }, (_, i) => {
          const u = ((t * 0.9 + i / 7) % 1) * melt;
          return (
            <ellipse
              key={i}
              cx={-90 + i * 30}
              cy={70 + u * 260}
              rx={8}
              ry={14}
              fill={RZ.lightSoft}
              opacity={0.85 * (1 - u)}
            />
          );
        })}
      {hot > 0 && (
        <g>
          <CoverLight cx={0} cy={0} r={420} colour={RZ.her} strength={0.9 * hot * (1 - gas)} />
          <CoverLight
            cx={0}
            cy={-10}
            r={200}
            colour={RZ.lightSoft}
            strength={0.9 * hot * (1 - gas)}
          />
        </g>
      )}
    </g>
  );
}

// ---- the pieces of the hail ---------------------------------------------------------------------

/** A mushball: a lumpy, wet clump of slush (never a smooth ball), icy and a little see-through at
 * its edges, bubbles and grains inside, a wet shine on top and a darker underside, droplets
 * shedding off it as it tumbles. `haze` fades it into the air (far ones), `blur` softens it (near
 * or far, out of focus). */
function Mushball({
  x,
  y,
  r,
  t,
  seed,
  blur = 0,
  haze = 0,
}: {
  x: number;
  y: number;
  r: number;
  t: number;
  seed: number;
  blur?: number;
  haze?: number;
}) {
  const id = uid();
  const spin = t * (0.5 + 0.8 * rnd(seed, 5501)) + seed;
  // the outline: a clump, with one or two smaller lumps stuck on
  const blob = (cx: number, cy: number, rr: number, k: number, n = 18) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const wob = 0.78 + 0.3 * rnd(seed * 37 + i + k * 101, 5502) + 0.08 * Math.sin(a * 3 + k);
      return `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rr * wob} ${cy + Math.sin(a) * rr * wob * 0.92}`;
    }).join(' ') + ' Z';
  const lumps = [
    blob(0, 0, r, 0),
    blob(r * 0.62, -r * 0.35, r * 0.45, 1, 12),
    blob(-r * 0.5, r * 0.45, r * 0.38, 2, 12),
  ];
  const ice = mix(SLUSH, RZ.haze, 0.25);
  const ball = (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.4" cy="0.32" r="0.85">
          <stop offset="0" stopColor={mix(RZ.guardLight, SLUSH, 0.3)} />
          <stop offset="0.55" stopColor={SLUSH} />
          <stop offset="1" stopColor={mix(SLUSH_SHADE, RZ.far, 0.4)} />
        </radialGradient>
        <clipPath id={`${id}c`}>
          {lumps.map((d, i) => (
            <path key={i} d={d} transform={`rotate(${(spin * 40) % 360})`} />
          ))}
        </clipPath>
      </defs>
      {/* droplets shed as it tumbles, trailing up */}
      {Array.from({ length: 6 }, (_, i) => {
        const u = (t * 1.3 + rnd(i, 5510 + seed)) % 1;
        return (
          <ellipse
            key={`d${i}`}
            cx={(rnd(i, 5511 + seed) - 0.5) * r * 1.4}
            cy={-r * 0.6 - u * r * 2.4}
            rx={r * 0.05 + 2}
            ry={r * 0.11 + 3}
            fill={ice}
            opacity={0.7 * (1 - u)}
          />
        );
      })}
      <g transform={`rotate(${(spin * 40) % 360})`} opacity={0.94}>
        {lumps.map((d, i) => (
          <path key={i} d={d} fill={`url(#${id}g)`} />
        ))}
      </g>
      <g clipPath={`url(#${id}c)`}>
        {/* icy, see-through rim */}
        <circle
          cx={0}
          cy={0}
          r={r * 1.3}
          fill="none"
          stroke={RZ.haze}
          strokeWidth={r * 0.35}
          opacity={0.35}
        />
        {/* grains of ice and bubbles inside */}
        {Array.from({ length: 14 }, (_, i) => (
          <circle
            key={i}
            cx={(rnd(i, 5520 + seed) - 0.5) * r * 1.6}
            cy={(rnd(i, 5521 + seed) - 0.5) * r * 1.6}
            r={r * (0.03 + 0.06 * rnd(i, 5522 + seed))}
            fill={i % 3 ? RZ.guardLight : mix(RZ.far, RZ.haze, 0.5)}
            opacity={i % 3 ? 0.55 : 0.35}
          />
        ))}
        {/* the darker, wetter underside */}
        <ellipse
          cx={r * 0.1}
          cy={r * 0.75}
          rx={r * 1.1}
          ry={r * 0.55}
          fill={mix(SLUSH_SHADE, RZ.ink, 0.25)}
          opacity={0.45}
        />
      </g>
      {/* the wet shine on top */}
      <path
        d={`M ${-r * 0.62} ${-r * 0.2} Q ${-r * 0.45} ${-r * 0.7} ${r * 0.05} ${-r * 0.78}`}
        stroke={RZ.guardLight}
        strokeWidth={Math.max(2, r * 0.09)}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
      <circle cx={r * 0.2} cy={-r * 0.62} r={Math.max(1.5, r * 0.05)} fill={RZ.guardLight} />
      {haze > 0 && (
        <circle cx={0} cy={0} r={r * 1.25} fill={mix(RZ.far, RZ.stranger, 0.4)} opacity={haze} />
      )}
    </g>
  );
  return blur ? <CoverSoft amount={blur}>{ball}</CoverSoft> : ball;
}

/** A mushball smashing on the glass: a slushy splat, then smearing up the glass in the rushing air
 * and thinning away. */
function Splat({ x, y, s, seed }: { x: number; y: number; s: number; seed: number }) {
  if (s < 0) return null;
  const o = clamp(1 - (s - 1.2) / 1.6);
  if (o <= 0) return null;
  const grow = smooth(clamp(s / 0.12));
  const up = 70 * s * s;
  const arms = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + seed;
    const l = (60 + 90 * rnd(i, 5600 + seed)) * grow;
    return `M ${Math.cos(a + 0.12) * 20} ${Math.sin(a + 0.12) * 20} L ${Math.cos(a) * l} ${Math.sin(a) * l} L ${Math.cos(a - 0.12) * 20} ${Math.sin(a - 0.12) * 20} Z`;
  });
  return (
    <g opacity={0.85 * o} transform={`translate(${x} ${y - up})`}>
      {/* the smear trailing up */}
      <CoverSoft amount={6}>
        <path
          d={`M -40 0 Q -30 ${up * 0.5 + 40} 0 ${up + 60} Q 30 ${up * 0.5 + 40} 40 0 Z`}
          fill={SLUSH}
          opacity={0.5}
          transform="scale(1 -1)"
        />
      </CoverSoft>
      <circle cx={0} cy={0} r={48 * grow} fill={SLUSH} />
      {arms.map((d, i) => (
        <path key={i} d={d} fill={SLUSH} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <circle
          key={`d${i}`}
          cx={Math.cos(i * 2.1 + seed) * (90 + 50 * rnd(i, 5610 + seed)) * grow}
          cy={Math.sin(i * 2.1 + seed) * (70 + 50 * rnd(i, 5611 + seed)) * grow}
          r={5 + 8 * rnd(i, 5612 + seed)}
          fill={SLUSH}
        />
      ))}
      <ellipse cx={-14} cy={-14} rx={18} ry={9} fill={RZ.guardLight} opacity={0.8} />
    </g>
  );
}

/** A softball in the display's lines: the ball and its two stitched seams. */
function Softball({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g fill="none" stroke={HUD} strokeWidth={3}>
      <circle cx={x} cy={y} r={r} />
      <path
        d={`M ${x - r * 0.55} ${y - r * 0.8} Q ${x - r * 0.1} ${y} ${x - r * 0.55} ${y + r * 0.8}`}
        strokeDasharray="6 6"
      />
      <path
        d={`M ${x + r * 0.55} ${y - r * 0.8} Q ${x + r * 0.1} ${y} ${x + r * 0.55} ${y + r * 0.8}`}
        strokeDasharray="6 6"
      />
    </g>
  );
}

/** The ball cut open on the display: water and ammonia swirled together. */
function CutBall({ x, y, r, t, k }: { x: number; y: number; r: number; t: number; k: number }) {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`} opacity={k}>
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={RZ.him} opacity={0.55} />
        {Array.from({ length: 3 }, (_, i) => (
          <path
            key={i}
            d={`M ${x - r} ${y + (i - 1) * r * 0.55} Q ${x - r * 0.3} ${y + (i - 1) * r * 0.55 - r * 0.5 * Math.sin(t + i)} ${x} ${y + (i - 1) * r * 0.55} T ${x + r} ${y + (i - 1) * r * 0.55}`}
            stroke={RZ.green}
            strokeWidth={r * 0.28}
            fill="none"
            opacity={0.8}
          />
        ))}
      </g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={HUD} strokeWidth={3} />
      <line
        x1={x - r * 1.15}
        y1={y}
        x2={x + r * 1.15}
        y2={y}
        stroke={HUD}
        strokeWidth={2}
        strokeDasharray="8 6"
        opacity={0.7}
      />
    </g>
  );
}

/** "twenty times harder": your ship drawn on the display, arrows pressing in from every side,
 * appearing one by one to twenty. */
function Pressure({ k, t, twenty }: { k: number; t: number; twenty: number }) {
  const n = Math.min(20, Math.floor(1 + 19 * k));
  const [cx, cy] = [960, 430];
  return (
    <g>
      <T x={960} y={150} s="PRESSURE" size={36} />
      {/* the ship, outlined */}
      <g transform={`translate(${cx} ${cy}) scale(0.9)`} fill="none" stroke={HUD} strokeWidth={4}>
        <path d="M -166 -44 L -150 -54 L 60 -54 C 120 -54 168 -30 192 0 C 168 30 120 54 60 54 L -150 54 L -166 44 Z" />
        <path d="M -40 -52 L -150 -52 L -190 -128 L -150 -128 Z" />
        <path d="M -40 52 L -150 52 L -190 128 L -150 128 Z" />
      </g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / 20) * Math.PI * 2;
        const push = 8 * Math.sin(t * 6 + i);
        const ox = cx + Math.cos(a) * (360 + push);
        const oy = cy + Math.sin(a) * (220 + push * 0.6);
        const ix = cx + Math.cos(a) * 250;
        const iy = cy + Math.sin(a) * 150;
        const ang = (Math.atan2(iy - oy, ix - ox) * 180) / Math.PI;
        return (
          <g key={i}>
            <line
              x1={ox}
              y1={oy}
              x2={ix}
              y2={iy}
              stroke={RZ.her}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d="M 0 0 L -18 -10 L -18 10 Z"
              fill={RZ.her}
              transform={`translate(${ix} ${iy}) rotate(${ang})`}
            />
          </g>
        );
      })}
      <g opacity={twenty}>
        <T x={960} y={735} s="20 × THE AIR ON EARTH" size={44} />
      </g>
    </g>
  );
}

/** "No machine has ever sent us a message from deeper than this": a depth line, the deepest
 * signal ever marked on it, your mark reaching it. */
function DepthLine({ k, t }: { k: number; t: number }) {
  const [x, top, bottom] = [960, 160, 720];
  const deepest = 600;
  const you = lerp(300, deepest, k);
  return (
    <g>
      <line x1={x} y1={top} x2={x} y2={bottom} stroke={HUD} strokeWidth={3} />
      <T x={x} y={top - 20} s="CLOUD TOPS" size={24} />
      <line
        x1={x - 360}
        y1={deepest}
        x2={x + 360}
        y2={deepest}
        stroke={RZ.her}
        strokeWidth={4}
        strokeDasharray="14 10"
      />
      <T
        x={x + 380}
        y={deepest + 10}
        s="DEEPEST SIGNAL EVER"
        size={28}
        anchor="start"
        fill={RZ.herLight}
      />
      <path
        d={`M ${x - 18} ${you - 20} L ${x - 46} ${you - 34} L ${x - 46} ${you - 6} Z`}
        fill={HUD}
        transform={`translate(0 ${20})`}
      />
      <T x={x - 60} y={you + 10} s="YOU" size={30} anchor="end" />
      <circle cx={x} cy={you} r={10 + 3 * Math.sin(t * 6)} fill={HUD} />
    </g>
  );
}

/** Anything drawn, sitting in the scene's air: lit from above in the scene's light, darker
 * underneath, a little hazed. Only its solid parts count (faint glows round it are left alone). */
function SceneLit({
  look,
  top,
  bottom,
  haze,
  children,
}: {
  look: DeckLook;
  top: number;
  bottom: number;
  haze: number;
  children: ReactNode;
}) {
  const id = uid();
  return (
    <g>
      <defs>
        <filter id={`${id}w`} x="-20%" y="-20%" width="140%" height="140%">
          <feComponentTransfer in="SourceAlpha" result="a">
            <feFuncA type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feFlood floodColor="#fff" />
          <feComposite in2="a" operator="in" />
        </filter>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
          <g filter={`url(#${id}w)`}>{children}</g>
        </mask>
        <linearGradient
          id={`${id}g`}
          x1="0"
          y1={top}
          x2="0"
          y2={bottom}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={look.lit} stopOpacity={0.45} />
          <stop offset="0.45" stopColor={look.lit} stopOpacity={0} />
          <stop offset="0.6" stopColor={look.shade} stopOpacity={0} />
          <stop offset="1" stopColor={look.shade} stopOpacity={0.6} />
        </linearGradient>
      </defs>
      {children}
      <rect width={W} height={H} fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
      <rect width={W} height={H} fill={look.haze} opacity={haze} mask={`url(#${id}m)`} />
    </g>
  );
}
