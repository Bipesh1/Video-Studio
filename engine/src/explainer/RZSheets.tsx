import { TonedContext } from '../rig/tone';
import { Newborn } from './EmotionDemo';
import { RZ, RZ_WRAP, RZDeep, RZMotes, RZRoom } from './RuleZeroKit';
import { PEOPLE, POSES, RZHead, RZPerson, walk } from './RZPerson';
import type { Look, Mood, Pose } from './RZPerson';

/**
 * Look sheets for the Rule Zero people (Biku, 2026-11-18: full bodies, angles and expressions for
 * the true-to-life faces he picked). Each sheet is one phone frame, in the channel's world.
 */
const W = 1080;
const H = 1920;
type Who = keyof typeof PEOPLE;

function Caption({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor="middle"
      fontFamily="Fredoka, Arial, sans-serif"
      fontWeight={700}
      fontSize={30}
      fill={RZ.lightSoft}
      opacity={0.9}
    >
      {text}
    </text>
  );
}

function Views() {
  const cols = [0, 45, 90];
  const names = ['FRONT', 'THREE-QUARTER', 'SIDE'];
  return (
    <g>
      <RZRoom t={1} floorY={H * 0.48} />
      <rect y={H * 0.5} width={W} height={H * 0.5} fill={RZ.deep} opacity={0.35} />
      {(['mother', 'son'] as const).map((who, r) =>
        cols.map((yaw, c) => (
          <g key={`${who}${yaw}`}>
            <RZPerson
              look={PEOPLE[who]}
              yaw={yaw}
              mood="calm"
              x={W * (0.18 + 0.32 * c)}
              ground={r ? H * 0.95 : H * 0.46}
              s={0.95}
            />
            {r === 0 && <Caption x={W * (0.18 + 0.32 * c)} y={70} text={names[c] as string} />}
          </g>
        )),
      )}
    </g>
  );
}

type Cell = { pose: Pose; who: Who; yaw: number; mood: Mood; name: string; held?: boolean };

function Poses() {
  const rows: Cell[][] = [
    [
      { pose: walk(0.25), who: 'son', yaw: 70, mood: 'calm', name: 'WALK' },
      { pose: POSES.point, who: 'mother', yaw: 55, mood: 'focus', name: 'POINT' },
      { pose: POSES.hold, who: 'mother', yaw: 25, mood: 'smile', name: 'HOLD', held: true },
    ],
    [
      { pose: POSES.sit, who: 'grandmother', yaw: 60, mood: 'calm', name: 'SIT' },
      { pose: POSES.wonder, who: 'child', yaw: 20, mood: 'wonder', name: 'LOOK UP' },
      { pose: POSES.afraid, who: 'man', yaw: -50, mood: 'fear', name: 'AFRAID' },
    ],
  ];
  return (
    <g>
      <RZDeep t={1} />
      <RZMotes t={1} />
      {rows.map((r, ri) =>
        r.map((p, ci) => {
          const x = W * (0.18 + 0.32 * ci);
          const g = ri ? H * 0.95 : H * 0.46;
          return (
            <g key={`${ri}${ci}`}>
              {p.name === 'SIT' && (
                <g fill={RZ.far}>
                  <rect x={x - 120} y={g - 150} width={190} height={150} rx={10} />
                  <rect x={x - 130} y={g - 430} width={34} height={430} rx={12} />
                </g>
              )}
              <RZPerson
                look={PEOPLE[p.who] as Look}
                pose={p.pose}
                yaw={p.yaw}
                mood={p.mood}
                x={x}
                ground={g}
                s={0.95}
                held={
                  p.held
                    ? (h) => (
                        <g
                          transform={`translate(${(h.near[0] + h.far[0]) / 2 - 20} ${(h.near[1] + h.far[1]) / 2 - 70}) scale(1.05) rotate(-28)`}
                        >
                          <Newborn t={0.3} gaze={[1, -2]} blink={0} wrap={RZ_WRAP} />
                        </g>
                      )
                    : undefined
                }
              />
              <Caption x={x} y={ri ? H * 0.53 : 70} text={p.name} />
            </g>
          );
        }),
      )}
    </g>
  );
}

function Faces() {
  const moods: Mood[] = ['calm', 'smile', 'wonder', 'worry', 'sad', 'fear', 'focus'];
  const cast: Who[] = ['mother', 'son', 'grandmother', 'man', 'woman', 'child', 'mother'];
  const yaws = [0, 0, 30, 0, -30, 0, 45];
  return (
    <g>
      <RZDeep t={1} />
      {moods.map((m, i) => {
        const c = i % 2;
        const r = Math.floor(i / 2);
        const x = W * (0.28 + 0.44 * c);
        const y = 240 + r * 450;
        return (
          <g key={m}>
            <g transform={`translate(${x} ${y}) scale(2.5)`}>
              <RZHead
                look={PEOPLE[cast[i] as Who] as Look}
                yaw={yaws[i] as number}
                mood={m}
                gaze={[0, 0]}
                blink={0}
              />
            </g>
            <Caption x={x} y={y + 190} text={m.toUpperCase()} />
          </g>
        );
      })}
    </g>
  );
}

function Turn() {
  // One head turning, 90 degrees each way, to check every step is the same face.
  const yaws = [-90, -60, -30, 0, 30, 60, 90];
  return (
    <g>
      <RZDeep t={1} />
      {yaws.map((y, i) => (
        <g
          key={y}
          transform={`translate(${180 + (i % 3) * 360} ${280 + Math.floor(i / 3) * 520}) scale(2.6)`}
        >
          <RZHead look={PEOPLE.mother} yaw={y} mood="calm" gaze={[0, 0]} blink={0} />
        </g>
      ))}
      {[-48, 30].map((y, i) => (
        <g key={`s${y}`} transform={`translate(${540 + i * 360} ${1320}) scale(2.6)`}>
          <RZHead look={PEOPLE.son} yaw={y} mood="smile" gaze={[-1.6, 0]} blink={0} />
        </g>
      ))}
    </g>
  );
}

function Heads() {
  // Turned faces up close: the son smiling as in the camera test, the mother calm.
  const yaws = [-25, -45, -65];
  return (
    <g>
      <RZDeep t={1} />
      {yaws.map((y, r) => (
        <g key={y}>
          <g transform={`translate(290 ${330 + r * 600}) scale(3.9)`}>
            <RZHead look={PEOPLE.son} yaw={y} mood="smile" gaze={[-1.6, 0]} blink={0} />
          </g>
          <g transform={`translate(800 ${330 + r * 600}) scale(3.9)`}>
            <RZHead look={PEOPLE.mother} yaw={-y} mood="calm" gaze={[0, 0]} blink={0} />
          </g>
        </g>
      ))}
    </g>
  );
}

export function RZSheet({ sheet }: { sheet: 'views' | 'poses' | 'faces' | 'turn' | 'heads' }) {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={W} height={H} fill={RZ.ink} />
        {sheet === 'views' && <Views />}
        {sheet === 'poses' && <Poses />}
        {sheet === 'faces' && <Faces />}
        {sheet === 'turn' && <Turn />}
        {sheet === 'heads' && <Heads />}
      </g>
    </TonedContext.Provider>
  );
}
