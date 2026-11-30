import { TonedContext } from '../rig/tone';
import { RZ } from './RuleZeroKit';
import { PEOPLE, POSES, RZPerson } from './RZPerson';

/** A quick look at hand-on-chest poses (2026-11-27). */
const L = (swing: number, spread: number, bend: number, across = 0) => ({ swing, spread, bend, across });
const TRY = [
  L(12, 10, 80, 72),
  L(30, 10, 100, 70),
  L(40, 6, 120, 60),
  L(25, 14, 135, 40),
];
export function PoseTest() {
  return (
    <TonedContext.Provider value>
      <g>
        <rect width={1080} height={1920} fill={RZ.bgLow} />
        {TRY.map((a, i) => (
          <RZPerson
            key={i}
            look={PEOPLE.son}
            pose={{ ...POSES.stand, nod: 20, armNear: a, handNear: 'open' }}
            yaw={0}
            mood="wonder"
            gaze={[0, 1.4]}
            x={140 + i * 265}
            ground={1500}
            s={0.95}
          />
        ))}
      </g>
    </TonedContext.Provider>
  );
}
