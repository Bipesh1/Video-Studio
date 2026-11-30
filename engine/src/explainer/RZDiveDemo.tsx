import { useCurrentFrame, useVideoConfig } from 'remotion';
import { TonedContext } from '../rig/tone';
import { clamp, smooth } from './Journey';
import { RZ, RZCells, RZDive, RZLabel, RZMotes, RZNear, RZRoom } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';

/**
 * A test of the camera going from a person into their cells and back, in one move (Biku,
 * 2026-11-17: "where you need to show human beings show them and where you need to show cells
 * show them, with good camera movement"). The moment: "Right now, while you watch this, some of
 * your mother's cells are alive inside you." Her son and his mother at home; a window opens on
 * his chest; the camera goes in among his blue cells, her coral ones glowing between them; and
 * comes back out to the two of them, his eyes turning to her.
 */
const W = 1080;
const H = 1920;
const AT = { open: 1.2, in: 2.4, out: 6.6, look: 8.2, end: 9.6 };
const SON = { x: 730, ground: 1880, s: 1.5 };
const MUM = { x: 350, ground: 1850, s: 1.42 };
// His chest, in the scene's pixels (the window's middle).
const LENS = { x: SON.x - 10, y: 1060, r: 120 };

const blinkAt = (t: number, times: number[]) =>
  Math.max(0, ...times.map((b) => 1 - Math.abs(t - b) / 0.09));

export function RZDiveDemo() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // He looks toward us, then, back outside, turns to her.
  const turn = smooth(clamp((t - AT.look) / 0.5));
  const outside = (view: (depth: number) => string) => (
    <g>
      <g transform={view(0.5)}>
        <RZRoom t={t} floorY={H * 0.72} />
      </g>
      <g transform={view(1)}>
        <RZPerson
          look={PEOPLE.mother}
          pose={POSES.stand}
          yaw={28}
          mood="smile"
          gaze={[1.5, 0]}
          blink={blinkAt(t, [2.1, 5.4, 8.9])}
          t={t + 1}
          x={MUM.x}
          ground={MUM.ground}
          s={MUM.s}
        />
        <RZPerson
          look={PEOPLE.son}
          pose={{ ...POSES.stand, headTurn: -30 * turn }}
          yaw={-18}
          mood={turn > 0.5 ? 'smile' : 'calm'}
          gaze={[-0.6 * turn, 0]}
          blink={blinkAt(t, [0.8, 8.0])}
          t={t}
          x={SON.x}
          ground={SON.ground}
          s={SON.s}
        />
      </g>
      <g transform={view(1.4)}>
        <RZNear side="left" />
      </g>
      <RZMotes t={t} n={22} />
    </g>
  );
  const insideT = Math.max(0, t - AT.in);
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.ink} />
        <RZDive
          t={t}
          lens={LENS}
          start={[W / 2, H / 2 + 40]}
          startZoom={1 + 0.012 * Math.min(t, AT.in)}
          openAt={AT.open}
          inAt={AT.in}
          outAt={AT.out}
          dur={1.3}
          outside={outside}
          inside={<RZCells t={t} push={clamp(insideT / 4)} />}
        />
        {t > AT.open + 0.3 && t < AT.in && (
          <RZLabel
            x={LENS.x - 80}
            y={LENS.y - 70}
            tx={LENS.x - 300}
            ty={LENS.y - 330}
            text="HER CELLS IN YOU"
            show={clamp((t - AT.open - 0.3) / 0.4)}
          />
        )}
      </g>
    </TonedContext.Provider>
  );
}
