import type { JOURNEY_STOPS } from '@studio/shared';
import type { Graphic, JourneyStop, JourneyThing } from '@studio/shared';
import { useId } from 'react';
import type { ReactNode } from 'react';
import fineTokens from '../../../styles/fine-print/tokens.json';
import { EXPRESSIONS, blendFace } from '../face/expressions';
import { Character } from '../rig/Character';
import { blinkAt, withLife } from '../rig/life';
import { ELBOW_DOWN } from '../rig/ik';
import { vec } from '../rig/math';
import { resolvePose } from '../rig/pose';
import { holdObject, sit } from '../rig/poses';
import { Chair } from '../props/Chair';
import { TonedContext } from '../rig/tone';
import { DEFAULT_WALK, walkAt, walkSpeed } from '../rig/walk';
import { lighten, mix, shade } from '../tokens';
import { outfitFrom } from '../wardrobe/garments';
import { skinColors } from '../wardrobe/identity';
import { Blended } from './Blend';
import { MASCOT_HEAD, Mascot, at, font, pxOf, rnd } from './bodyKit';
import { clamp, outBack, smooth, viewOf, zoomPath } from './Journey';
import type { Cam, View } from './Journey';

/**
 * The world `haiti` (2026-10-28, "How Haiti's Revolution Doubled the Size of America", Biku's
 * first history Short): the map is the thread, the scenes are the story (script guide v4.8).
 *
 * A drawn map of North America and the Atlantic in 1803, in the toned look of the Alaska map test
 * (lands raised like cut paper, each owner its own flat colour as old maps had them, no outlines),
 * and the scenes the camera goes down into from it. Each scene has its place on the map (Paris,
 * the island), and the camera reaches it through a door: it flies in over the map to that place
 * and the scene opens round it in a circle; it leaves the same way, the scene closing into its
 * place as the map pulls back. Two scenes in the same place open one into the other.
 *
 * The map is in degrees (one unit a degree of latitude, longitude narrowed for the middle
 * latitudes); each scene is in metres, ground at 0, up negative, at its own far-off x.
 * Coasts are drawn by hand from latitudes and longitudes, simplified.
 */

type Journey = Extract<Graphic, { kind: 'journey' }>;
type HaitiStop = (typeof JOURNEY_STOPS)['haiti'][number];
type Scene =
  | 'paris-street'
  | 'study'
  | 'fields'
  | 'harbour'
  | 'bay'
  | 'hospital'
  | 'room'
  | 'office'
  | 'gonaives';
type Place = 'map' | Scene;

const H = fineTokens.haiti;
const M = fineTokens.map;

// ============================================================================================
// The map

type LL = readonly [number, number];
const LON0 = -60;
const COS = Math.cos((30 * Math.PI) / 180);
/** The map's projection: longitude narrowed to its length at 30 degrees north. */
const proj = ([lon, lat]: LL): [number, number] => [(lon - LON0) * COS, -(lat - 30)];
const camOn = (lon: number, lat: number, w: number): Cam => {
  const [x, y] = proj([lon, lat]);
  return { x, y, w };
};
const P = (v: View, ll: LL): [number, number] => {
  const [x, y] = proj(ll);
  return at(v, x, y);
};

/** North and South America as one coast, from the tip of Florida north and round. */
const AMERICAS: LL[] = [
  [-80.4, 25.2],
  [-80.1, 26.6],
  [-80.6, 28.4],
  [-81.4, 30.4],
  [-81.2, 31.6],
  [-80.0, 32.7],
  [-78.5, 33.9],
  [-75.6, 35.3],
  [-76.0, 36.9],
  [-75.3, 38.4],
  [-74.1, 39.7],
  [-74.0, 40.6],
  [-72.0, 41.1],
  [-70.0, 41.7],
  [-70.7, 42.7],
  [-69.0, 44.0],
  [-67.0, 44.7],
  [-65.8, 43.7],
  [-61.5, 45.2],
  [-64.5, 48.8],
  [-66.6, 50.2],
  [-60.0, 50.2],
  [-56.0, 51.6],
  [-56.2, 53.6],
  [-60.0, 55.5],
  [-62.0, 58.0],
  [-64.5, 60.3],
  [-66.0, 74.0],
  [-142.0, 74.0],
  [-141.0, 60.0],
  [-131.0, 55.0],
  [-127.5, 51.0],
  [-124.7, 48.4],
  [-124.1, 46.2],
  [-124.2, 42.0],
  [-123.7, 39.0],
  [-122.5, 37.8],
  [-120.6, 34.6],
  [-117.1, 32.6],
  [-114.6, 29.5],
  [-111.5, 25.5],
  [-109.5, 23.0],
  [-105.6, 20.5],
  [-103.5, 18.5],
  [-100.0, 17.0],
  [-96.0, 15.7],
  [-94.0, 16.1],
  [-92.2, 14.5],
  [-89.7, 13.4],
  [-87.5, 13.0],
  [-86.0, 11.3],
  [-85.7, 10.0],
  [-84.0, 9.0],
  [-82.0, 8.0],
  [-80.0, 7.4],
  [-78.2, 8.0],
  [-77.5, 6.9],
  [-77.3, 4.0],
  [-78.9, 1.3],
  [-80.5, -1.0],
  [-81.2, -5.0],
  [-79.0, -8.0],
  [-76.0, -14.0],
  [-71.0, -18.0],
  [-70.5, -30.0],
  [-40.0, -30.0],
  [-35.0, -5.5],
  [-40.0, -3.0],
  [-45.0, -1.3],
  [-49.5, -0.2],
  [-50.0, 1.8],
  [-51.0, 4.0],
  [-52.0, 4.9],
  [-55.0, 5.9],
  [-58.0, 6.8],
  [-60.5, 8.5],
  [-61.0, 10.1],
  [-62.0, 10.7],
  [-64.0, 10.6],
  [-66.0, 10.6],
  [-68.3, 10.5],
  [-70.0, 12.2],
  [-72.0, 11.8],
  [-74.2, 11.2],
  [-75.5, 10.5],
  [-76.0, 9.4],
  [-77.3, 8.6],
  [-79.5, 9.5],
  [-81.0, 8.8],
  [-82.5, 9.5],
  [-83.6, 10.9],
  [-83.7, 12.5],
  [-83.4, 15.0],
  [-85.0, 16.0],
  [-88.0, 15.8],
  [-88.3, 17.5],
  [-87.5, 21.3],
  [-90.4, 21.2],
  [-90.6, 19.5],
  [-92.0, 18.6],
  [-94.5, 18.2],
  [-95.9, 18.8],
  [-97.2, 20.5],
  [-97.7, 22.5],
  [-97.5, 25.5],
  [-97.3, 27.5],
  [-96.4, 28.4],
  [-94.7, 29.3],
  [-93.8, 29.7],
  [-92.0, 29.6],
  [-90.6, 29.1],
  [-89.4, 29.0],
  [-89.2, 29.4],
  [-89.6, 30.1],
  [-88.5, 30.4],
  [-87.5, 30.3],
  [-86.0, 30.4],
  [-85.0, 29.7],
  [-84.0, 30.0],
  [-83.0, 29.2],
  [-82.7, 27.8],
  [-82.0, 26.6],
  [-81.2, 25.4],
];
/** The United States of 1803: the Atlantic to the Mississippi, the Lakes to Spanish Florida. */
const USA_1803: LL[] = [
  [-91.4, 31.0],
  [-85.0, 31.0],
  [-82.2, 30.6],
  [-81.4, 30.6],
  [-81.2, 31.6],
  [-80.0, 32.7],
  [-78.5, 33.9],
  [-75.6, 35.3],
  [-76.0, 36.9],
  [-75.3, 38.4],
  [-74.1, 39.7],
  [-74.0, 40.6],
  [-72.0, 41.1],
  [-70.0, 41.7],
  [-70.7, 42.7],
  [-69.0, 44.0],
  [-67.0, 44.7],
  [-67.8, 47.1],
  [-69.2, 47.4],
  [-71.5, 45.0],
  [-74.7, 45.0],
  [-76.5, 44.2],
  [-79.0, 43.3],
  [-81.5, 42.6],
  [-83.1, 42.1],
  [-82.4, 43.0],
  [-82.5, 45.3],
  [-84.5, 46.5],
  [-89.5, 48.0],
  [-95.2, 49.0],
  [-95.2, 47.3],
  [-93.2, 45.0],
  [-91.3, 43.5],
  [-91.0, 41.0],
  [-90.2, 38.6],
  [-89.2, 37.0],
  [-89.6, 35.0],
  [-91.0, 33.0],
];
/** Louisiana as France sold it: west of the Mississippi to the Rockies, and New Orleans. */
const LOUISIANA: LL[] = [
  [-89.2, 29.4],
  [-89.6, 30.1],
  [-90.0, 30.4],
  [-91.4, 31.0],
  [-91.0, 33.0],
  [-89.6, 35.0],
  [-89.2, 37.0],
  [-90.2, 38.6],
  [-91.0, 41.0],
  [-91.3, 43.5],
  [-93.2, 45.0],
  [-95.2, 47.3],
  [-95.2, 49.0],
  [-104.0, 49.0],
  [-113.5, 49.0],
  [-113.0, 47.5],
  [-111.8, 45.6],
  [-110.5, 44.4],
  [-109.6, 42.6],
  [-107.0, 41.2],
  [-106.2, 39.2],
  [-105.6, 38.1],
  [-100.0, 37.6],
  [-100.0, 34.6],
  [-96.0, 33.8],
  [-94.0, 33.6],
  [-94.0, 32.0],
  [-93.8, 29.7],
  [-92.0, 29.6],
  [-90.6, 29.1],
  [-89.4, 29.0],
];
/** The state of Louisiana today, small inside the land of that name. */
const STATE: LL[] = [
  [-94.04, 33.02],
  [-91.17, 33.0],
  [-91.2, 32.2],
  [-91.5, 31.6],
  [-91.6, 31.0],
  [-89.73, 31.0],
  [-89.6, 30.2],
  [-89.4, 29.6],
  [-89.2, 29.1],
  [-90.6, 29.1],
  [-92.0, 29.6],
  [-93.8, 29.7],
  [-93.7, 31.0],
  [-94.04, 32.0],
];
/** British North America, laid over the north of the continent. */
const CANADA: LL[] = [
  [-67.0, 44.7],
  [-67.8, 47.1],
  [-69.2, 47.4],
  [-71.5, 45.0],
  [-74.7, 45.0],
  [-76.5, 44.2],
  [-79.0, 43.3],
  [-81.5, 42.6],
  [-83.1, 42.1],
  [-82.4, 43.0],
  [-82.5, 45.3],
  [-84.5, 46.5],
  [-89.5, 48.0],
  [-95.2, 49.0],
  [-104.0, 49.0],
  [-113.5, 49.0],
  [-125.0, 49.0],
  [-142.0, 60.0],
  [-142.0, 75.0],
  [-60.0, 75.0],
  [-55.0, 50.0],
  [-60.0, 45.0],
];
const EUROPE: LL[] = [
  [-5.6, 36.0],
  [-6.4, 36.8],
  [-7.4, 37.2],
  [-8.9, 37.0],
  [-8.8, 38.7],
  [-9.5, 38.8],
  [-8.9, 40.5],
  [-8.8, 42.0],
  [-9.3, 43.0],
  [-8.0, 43.7],
  [-5.8, 43.6],
  [-3.8, 43.45],
  [-1.8, 43.4],
  [-1.4, 44.6],
  [-1.2, 46.2],
  [-2.2, 47.1],
  [-3.0, 47.5],
  [-4.5, 47.9],
  [-4.7, 48.4],
  [-3.0, 48.8],
  [-1.6, 48.7],
  [-1.9, 49.7],
  [-1.2, 49.4],
  [0.1, 49.5],
  [1.6, 50.2],
  [2.5, 51.1],
  [3.5, 51.4],
  [4.7, 52.9],
  [6.5, 53.5],
  [8.5, 53.6],
  [8.6, 55.0],
  [8.2, 56.8],
  [10.5, 57.7],
  [20.0, 57.0],
  [20.0, 45.4],
  [13.8, 45.6],
  [12.3, 45.3],
  [13.6, 43.6],
  [15.5, 42.0],
  [17.0, 41.0],
  [18.5, 40.1],
  [17.2, 39.0],
  [16.5, 38.4],
  [15.6, 38.0],
  [15.6, 40.0],
  [14.3, 40.8],
  [12.5, 41.5],
  [11.5, 42.4],
  [10.3, 43.5],
  [8.9, 44.4],
  [7.5, 43.7],
  [4.8, 43.4],
  [3.1, 42.5],
  [3.2, 41.9],
  [2.0, 41.3],
  [0.9, 41.0],
  [-0.3, 39.5],
  [0.2, 38.8],
  [-0.7, 37.6],
  [-2.1, 36.7],
  [-4.4, 36.7],
];
/** France of 1803 inside Europe (its borders simplified). */
const FRANCE: LL[] = [
  [-1.8, 43.4],
  [-1.4, 44.6],
  [-1.2, 46.2],
  [-2.2, 47.1],
  [-3.0, 47.5],
  [-4.5, 47.9],
  [-4.7, 48.4],
  [-3.0, 48.8],
  [-1.6, 48.7],
  [-1.9, 49.7],
  [-1.2, 49.4],
  [0.1, 49.5],
  [1.6, 50.2],
  [2.5, 51.1],
  [4.2, 51.4],
  [6.0, 50.8],
  [6.2, 49.5],
  [8.2, 49.0],
  [7.6, 47.6],
  [6.9, 46.4],
  [7.0, 45.3],
  [7.5, 43.7],
  [4.8, 43.4],
  [3.1, 42.5],
  [1.5, 42.5],
  [0.0, 42.7],
];
const SPAIN: LL[] = [
  [-1.8, 43.4],
  [0.0, 42.7],
  [1.5, 42.5],
  [3.1, 42.5],
  [3.2, 41.9],
  [2.0, 41.3],
  [0.9, 41.0],
  [-0.3, 39.5],
  [0.2, 38.8],
  [-0.7, 37.6],
  [-2.1, 36.7],
  [-4.4, 36.7],
  [-5.6, 36.0],
  [-6.4, 36.8],
  [-7.4, 37.2],
  [-8.9, 37.0],
  [-8.8, 38.7],
  [-9.5, 38.8],
  [-8.9, 40.5],
  [-8.8, 42.0],
  [-9.3, 43.0],
  [-8.0, 43.7],
  [-5.8, 43.6],
  [-3.8, 43.45],
];
const BRITAIN: LL[] = [
  [-5.7, 50.0],
  [-3.5, 50.3],
  [-1.0, 50.7],
  [1.4, 51.1],
  [1.7, 52.6],
  [0.3, 53.4],
  [-0.2, 54.2],
  [-1.6, 55.6],
  [-2.1, 57.0],
  [-1.8, 57.6],
  [-3.3, 58.6],
  [-5.0, 58.6],
  [-6.2, 57.5],
  [-5.6, 56.3],
  [-4.9, 55.0],
  [-3.4, 54.9],
  [-3.1, 53.9],
  [-3.0, 53.3],
  [-4.6, 53.3],
  [-4.2, 52.3],
  [-5.3, 51.8],
  [-3.2, 51.4],
  [-4.5, 51.1],
];
const IRELAND: LL[] = [
  [-6.0, 52.2],
  [-6.2, 53.4],
  [-5.8, 54.6],
  [-7.4, 55.3],
  [-8.5, 54.4],
  [-10.0, 54.2],
  [-9.8, 53.4],
  [-10.3, 51.9],
  [-9.5, 51.5],
  [-8.0, 51.8],
];
const AFRICA: LL[] = [
  [-5.9, 35.8],
  [-6.8, 34.0],
  [-8.5, 33.3],
  [-9.8, 31.0],
  [-9.6, 29.9],
  [-11.5, 28.2],
  [-13.2, 27.6],
  [-14.5, 26.1],
  [-15.9, 23.7],
  [-17.0, 21.0],
  [-16.2, 19.5],
  [-16.5, 16.5],
  [-17.5, 14.7],
  [-16.7, 13.0],
  [-16.8, 12.0],
  [-15.0, 11.0],
  [-13.5, 9.5],
  [-12.0, 7.6],
  [-9.0, 5.0],
  [-7.5, 4.4],
  [-4.0, 5.2],
  [0.0, 5.5],
  [5.0, 4.5],
  [9.5, 4.0],
  [9.5, -12.0],
  [25.0, -12.0],
  [25.0, 32.0],
  [11.2, 33.2],
  [10.2, 36.0],
  [11.0, 37.0],
  [9.8, 37.3],
  [8.5, 36.9],
  [3.0, 36.8],
  [-1.0, 35.6],
  [-2.2, 35.1],
  [-5.3, 35.9],
];
const CUBA: LL[] = [
  [-84.95, 21.85],
  [-83.0, 22.95],
  [-81.5, 23.15],
  [-80.0, 23.0],
  [-77.5, 21.8],
  [-75.6, 21.1],
  [-74.15, 20.25],
  [-75.1, 19.9],
  [-77.7, 19.85],
  [-77.2, 20.6],
  [-79.0, 21.6],
  [-81.0, 22.1],
  [-82.6, 22.1],
  [-84.0, 21.9],
];
/** Hispaniola. Saint-Domingue, the French colony, was its western third. */
const HISPANIOLA: LL[] = [
  [-74.45, 18.4],
  [-73.7, 18.6],
  [-72.35, 18.55],
  [-72.8, 19.0],
  [-72.75, 19.45],
  [-73.2, 19.65],
  [-73.45, 19.85],
  [-72.85, 19.95],
  [-72.2, 19.76],
  [-71.6, 19.9],
  [-70.7, 19.8],
  [-69.9, 19.65],
  [-69.2, 19.35],
  [-68.35, 18.6],
  [-68.9, 18.2],
  [-70.1, 18.2],
  [-71.3, 17.65],
  [-71.7, 18.0],
  [-72.5, 18.2],
  [-73.6, 18.2],
  [-74.45, 18.3],
];
const SAINT_DOMINGUE_EAST = -71.7;
/** Small islands as [lon, lat, size]: Jamaica, Puerto Rico, the Bahamas, the Antilles. */
const ISLES: [number, number, number][] = [
  [-77.3, 18.15, 0.55],
  [-66.4, 18.2, 0.45],
  [-77.6, 24.4, 0.3],
  [-76.2, 25.1, 0.25],
  [-77.8, 26.6, 0.3],
  [-75.6, 23.6, 0.2],
  [-61.6, 16.2, 0.18],
  [-61.0, 14.6, 0.16],
  [-61.1, 13.9, 0.12],
  [-62.8, 17.3, 0.1],
  [-17.0, 28.3, 0.2],
  [-15.6, 28.0, 0.2],
  [-25.5, 37.8, 0.15],
];
const LAKES: LL[][] = [
  [
    [-92.0, 46.7],
    [-89.0, 46.9],
    [-84.6, 46.5],
    [-85.0, 47.6],
    [-88.0, 48.6],
    [-90.5, 47.6],
  ],
  [
    [-87.8, 41.7],
    [-86.6, 42.0],
    [-86.3, 43.8],
    [-85.0, 45.8],
    [-86.8, 45.9],
    [-87.6, 44.3],
  ],
  [
    [-84.6, 45.8],
    [-82.5, 45.3],
    [-81.7, 44.0],
    [-82.4, 43.1],
    [-83.5, 44.0],
    [-84.4, 45.2],
  ],
  [
    [-83.4, 41.7],
    [-81.0, 42.3],
    [-79.0, 42.8],
    [-79.2, 42.5],
    [-81.6, 41.5],
  ],
  [
    [-79.8, 43.3],
    [-77.0, 44.0],
    [-76.2, 43.6],
    [-77.5, 43.3],
  ],
];
const HUDSON: LL[] = [
  [-95.0, 59.0],
  [-93.0, 57.0],
  [-88.0, 56.0],
  [-82.3, 55.0],
  [-79.5, 51.5],
  [-79.0, 54.8],
  [-77.0, 57.0],
  [-78.0, 60.8],
  [-78.0, 62.5],
  [-82.0, 64.0],
  [-87.0, 64.2],
  [-93.0, 62.0],
  [-95.0, 61.0],
];
const MISSISSIPPI: LL[] = [
  [-95.2, 47.3],
  [-93.2, 45.0],
  [-91.3, 43.5],
  [-91.0, 41.0],
  [-90.2, 38.6],
  [-89.2, 37.0],
  [-89.6, 35.0],
  [-91.0, 33.0],
  [-91.4, 31.0],
  [-91.2, 30.6],
  [-90.1, 29.95],
  [-89.4, 29.2],
];
const MISSOURI: LL[] = [
  [-90.2, 38.8],
  [-92.0, 38.7],
  [-94.6, 39.1],
  [-96.0, 41.3],
  [-97.0, 42.7],
  [-100.4, 44.4],
  [-101.4, 47.5],
  [-104.0, 48.0],
  [-110.0, 47.6],
  [-111.5, 47.0],
];
const OHIO: LL[] = [
  [-89.2, 37.0],
  [-88.0, 37.8],
  [-86.0, 38.0],
  [-84.5, 39.1],
  [-82.0, 38.6],
  [-80.0, 40.4],
];
const NEW_ORLEANS: LL = [-90.07, 29.95];
const PARIS: LL = [2.35, 48.85];
const CAP: LL = [-72.2, 19.76];
const GONAIVES: LL = [-72.69, 19.45];
/** The middle of Louisiana and of the United States of 1803, for labels. */
const MID_LOUISIANA: LL = [-100.5, 41.5];
const MID_USA: LL = [-82.5, 37.5];
/** The supply route, New Orleans across the Gulf to the north of the island. */
const SUPPLY: LL[] = [
  [-89.4, 28.9],
  [-86.0, 25.8],
  [-84.6, 24.0],
  [-80.5, 23.8],
  [-76.5, 22.8],
  [-73.5, 21.0],
  [-72.4, 20.1],
];
/** The French fleet's way, from France across the ocean to the island. */
const FLEET: LL[] = [
  [-4.6, 48.0],
  [-14.0, 44.0],
  [-28.0, 36.0],
  [-45.0, 27.5],
  [-60.0, 22.5],
  [-68.0, 20.6],
  [-72.2, 20.05],
];

/** A smooth closed (or open) line through map points: Catmull-Rom as curves. */
function curve(v: View, pts: readonly LL[], closed = true): string {
  const s = pts.map((p) => P(v, p));
  const n = s.length;
  const pt = (i: number) => s[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))] ?? [0, 0];
  let d = `M ${pt(0)[0].toFixed(1)} ${pt(0)[1].toFixed(1)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [p0, p1, p2, p3] = [pt(i - 1), pt(i), pt(i + 1), pt(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0]?.toFixed(1)} ${c1[1]?.toFixed(1)} ${c2[0]?.toFixed(1)} ${c2[1]?.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return closed ? `${d} Z` : d;
}
/** A straight-edged shape through map points (for borders drawn along lines of latitude). */
function poly(v: View, pts: readonly LL[]): string {
  return `${pts
    .map((p, i) => {
      const [x, y] = P(v, p);
      return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ')} Z`;
}
/** The first part `u` (0 to 1) of a line through points, by length, and where it ends. */
function partOf(pts: readonly LL[], u: number): LL[] {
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
const pointAlong = (pts: readonly LL[], u: number): LL => partOf(pts, u).at(-1) ?? [0, 0];
const blob = (lon: number, lat: number, r: number): LL[] =>
  Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2;
    const wob = 1 + 0.25 * Math.sin(i * 2.3 + lon);
    return [lon + (Math.cos(a) * r * wob) / COS, lat + Math.sin(a) * r * 0.6 * wob] as LL;
  });

const uid = () => useId().replace(/:/g, '');

/** A land of the map with no outline: raised like cut paper, its shadow on the sea, a lit rim. */
function Land({ d, fill, v }: { d: string; fill: string; v: View }) {
  const id = uid();
  const off = Math.max(2, Math.min(9, v.k * 0.09));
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
        <path d={d} fill={shade(fill, 0.2)} />
        <path d={d} fill={fill} transform={`translate(${-off} ${-off})`} />
      </g>
      <path d={d} fill={lighten(fill, 0.3)} mask={`url(#${id}m)`} />
    </g>
  );
}
/** A colour laid over part of a land, cut to the land (an owner's share of a continent). */
function Over({ d, inside, fill }: { d: string; inside: string; fill: string }) {
  const id = uid();
  return (
    <g>
      <defs>
        <clipPath id={`${id}o`}>
          <path d={inside} />
        </clipPath>
      </defs>
      <path d={d} fill={fill} clipPath={`url(#${id}o)`} />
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
  const id = uid();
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

/** The sea: deep blue, the lines of latitude and longitude, and slow glints of waves. */
function Sea({ v, t }: { v: View; t: number }) {
  const id = uid();
  const lines: string[] = [];
  for (let lon = -140; lon <= 20; lon += 10)
    lines.push(
      curve(
        v,
        Array.from({ length: 11 }, (_, i) => [lon, -20 + i * 10] as LL),
        false,
      ),
    );
  for (let lat = -20; lat <= 70; lat += 10)
    lines.push(
      curve(
        v,
        Array.from({ length: 17 }, (_, i) => [-140 + i * 10, lat] as LL),
        false,
      ),
    );
  const u = pxOf(v);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}s`} cx="0.5" cy="0.42" r="0.8">
          <stop offset="0" stopColor={M.sea} />
          <stop offset="1" stopColor={M.seaDeep} />
        </radialGradient>
      </defs>
      <rect width={v.W} height={v.H} fill={`url(#${id}s)`} />
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={M.seaLine} strokeWidth={2 * u} opacity={0.5} />
      ))}
      {Array.from({ length: 70 }, (_, i) => {
        const lon = -95 + rnd(i, 1) * 100 - ((t * 0.3 + rnd(i, 3) * 5) % 5);
        const lat = 8 + rnd(i, 2) * 45;
        const [x, y] = P(v, [lon, lat]);
        if (x < -40 || x > v.W + 40 || y < -20 || y > v.H + 20) return null;
        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={Math.min(60, v.k * (0.6 + rnd(i, 4) * 0.8)) * 1}
            height={Math.max(2, Math.min(6, v.k * 0.07))}
            rx={2}
            fill={M.wave}
            opacity={0.25 + 0.2 * Math.sin(t * 1.5 + i)}
          />
        );
      })}
    </g>
  );
}

/** Words on the map, in the picture's own pixels, clamped inside the safe width. */
function MapLabel({
  v,
  x,
  y,
  text,
  shown,
  size = 40,
  colour = M.paper,
}: {
  v: View;
  x: number;
  y: number;
  text: string;
  shown: number;
  size?: number;
  colour?: string;
}) {
  if (shown <= 0) return null;
  const u = pxOf(v);
  const s = size * u;
  if (x < -0.04 * v.W || x > 1.04 * v.W || y < -0.04 * v.H || y > 1.04 * v.H) return null;
  const half = (text.length * s * 0.8) / 2 + 30 * u;
  const lo = v.W / 2 - 450 * u + half;
  const hi = v.W / 2 + 450 * u - half;
  return (
    <text
      x={lo < hi ? Math.min(hi, Math.max(lo, x)) : v.W / 2}
      y={y + (1 - outBack(clamp(shown))) * 16 * u}
      opacity={clamp(shown * 2)}
      fontFamily={font}
      fontWeight={800}
      fontSize={s}
      letterSpacing={s * 0.16}
      fill={colour}
      stroke={M.ink}
      strokeWidth={s * 0.2}
      paintOrder="stroke"
      strokeLinejoin="round"
      textAnchor="middle"
    >
      {text}
    </text>
  );
}
/** A dot for a city, with its name. */
function City({
  v,
  ll,
  name,
  shown,
  below = false,
}: {
  v: View;
  ll: LL;
  name: string;
  shown: number;
  below?: boolean;
}) {
  if (shown <= 0) return null;
  const [x, y] = P(v, ll);
  const u = pxOf(v);
  if (x < -100 || x > v.W + 100 || y < -100 || y > v.H + 100) return null;
  return (
    <g opacity={clamp(shown * 2)}>
      <circle cx={x} cy={y} r={11 * u} fill={M.ink} />
      <circle cx={x} cy={y} r={7 * u} fill={M.gold} />
      <MapLabel v={v} x={x} y={y + (below ? 52 : -24) * u} text={name} shown={shown} size={30} />
    </g>
  );
}
/** A pill of words in the picture: a fact or a place, dark or gold. */
function Pill({
  v,
  x,
  y,
  text,
  shown,
  gold = false,
  size = 38,
}: {
  v: View;
  x: number;
  y: number;
  text: string;
  shown: number;
  gold?: boolean;
  size?: number;
}) {
  if (shown <= 0) return null;
  const u = pxOf(v);
  const s = 0.75 + 0.25 * outBack(clamp(shown));
  const w = text.length * size * 0.64 + 56;
  const half = (w / 2) * u;
  if (x < -0.04 * v.W || x > 1.04 * v.W || y < -0.04 * v.H || y > 1.04 * v.H) return null;
  const cx = Math.min(v.W / 2 + 450 * u - half, Math.max(v.W / 2 - 450 * u + half, x));
  return (
    <g transform={`translate(${cx} ${y}) scale(${s * u})`} opacity={clamp(shown * 3)}>
      <rect
        x={-w / 2 + 5}
        y={-size * 0.9 + 7}
        width={w}
        height={size * 1.65}
        rx={size * 0.82}
        fill={M.shadow}
        opacity={0.35}
      />
      <rect
        x={-w / 2}
        y={-size * 0.9}
        width={w}
        height={size * 1.65}
        rx={size * 0.82}
        fill={gold ? M.gold : M.ink}
      />
      <text
        x={0}
        y={size * 0.32}
        fontFamily={font}
        fontWeight={800}
        fontSize={size}
        fill={gold ? M.ink : M.paper}
        textAnchor="middle"
      >
        {text}
      </text>
    </g>
  );
}
/** A big number with a line under it, standing in the picture (CALLOUT in the script). */
function Callout({
  v,
  value,
  caption,
  shown,
  y = 0.27,
  colour = M.gold,
}: {
  v: View;
  value: string;
  caption: string;
  shown: number;
  y?: number;
  colour?: string;
}) {
  if (shown <= 0) return null;
  const u = pxOf(v);
  const s = outBack(clamp(shown));
  const w = Math.max(value.length * 66, caption.length * 25) + 100;
  return (
    <g
      transform={`translate(${v.W / 2} ${v.H * y}) scale(${u * (0.75 + 0.25 * s)})`}
      opacity={clamp(shown * 3)}
    >
      <rect x={-w / 2 + 8} y={-110} width={w} height={186} rx={34} fill={M.shadow} opacity={0.4} />
      <rect x={-w / 2} y={-118} width={w} height={186} rx={34} fill={M.ink} opacity={0.9} />
      <text
        x={0}
        y={-12}
        fontFamily={font}
        fontWeight={800}
        fontSize={112}
        fill={colour}
        textAnchor="middle"
      >
        {value}
      </text>
      <text
        x={0}
        y={46}
        fontFamily={font}
        fontWeight={800}
        fontSize={40}
        fill={M.paper}
        textAnchor="middle"
      >
        {caption}
      </text>
    </g>
  );
}

/** A sailing ship of 1800, side on, small on the map: a dark hull and three white sails. */
function MapShip({
  x,
  y,
  k,
  t,
  i,
  flag,
  cargo = false,
}: {
  x: number;
  y: number;
  k: number;
  t: number;
  i: number;
  flag: string;
  cargo?: boolean;
}) {
  const bob = Math.sin(t * 2.2 + i) * k * 0.04;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${k})`}>
      <ellipse cx={0} cy={0.22} rx={1.4} ry={0.18} fill={M.shadow} opacity={0.35} />
      <path d="M -1.25 -0.25 L 1.3 -0.25 Q 1.05 0.2 0.75 0.22 L -1.0 0.22 Z" fill={M.hull} />
      <rect x={-1.15} y={-0.3} width={2.3} height={0.07} fill={shade(M.sail, 0.25)} />
      {cargo && (
        <g>
          <rect x={-0.85} y={-0.52} width={0.42} height={0.26} rx={0.04} fill={H.woodLit} />
          <rect x={0.35} y={-0.5} width={0.38} height={0.24} rx={0.04} fill={H.paper} />
        </g>
      )}
      <rect x={-0.62} y={-1.75} width={0.06} height={1.5} fill={M.hull} />
      <rect x={0.08} y={-2.0} width={0.06} height={1.75} fill={M.hull} />
      <rect x={0.72} y={-1.5} width={0.05} height={1.25} fill={M.hull} />
      <path
        d="M -1.0 -1.55 Q -0.6 -1.35 -0.2 -1.55 L -0.25 -0.65 Q -0.6 -0.5 -0.95 -0.65 Z"
        fill={M.sail}
      />
      <path
        d="M -0.32 -1.85 Q 0.11 -1.62 0.55 -1.85 L 0.5 -0.62 Q 0.11 -0.45 -0.28 -0.62 Z"
        fill={M.sail}
      />
      <path
        d="M 0.44 -1.35 Q 0.74 -1.2 1.04 -1.35 L 1.0 -0.68 Q 0.74 -0.58 0.47 -0.68 Z"
        fill={shade(M.sail, 0.08)}
      />
      <path d="M 0.1 -2.0 L 0.55 -1.92 L 0.1 -1.84 Z" fill={flag} />
    </g>
  );
}

/** Things kept or arriving: when each came, and how far in it is. */
type S = {
  t: number;
  local: number;
  fps: number;
  thing: (name: JourneyThing, seconds?: number) => number;
  since: (name: JourneyThing) => number;
  has: (name: JourneyThing) => boolean;
};

/** The map at a frame: the lands, their owners, the rivers, and what arrives on its word. */
function MapPlace({ v, s }: { v: View; s: S }) {
  const u = pxOf(v);
  const t = s.t;
  const gold = s.thing('louisiana', 1.1);
  const doubled = s.thing('doubled', 1.4);
  const stateOn = s.thing('state', 0.5) * (s.has('state') ? 1 : 0);
  const sameSize = s.thing('as-big', 1.0);
  const supply = s.thing('supply', 1.4) * (1 - s.thing('supply-fade', 1.2));
  const isle = s.thing('island', 0.6);
  const fleet = s.thing('fleet', 2.4);
  const britain = s.thing('britain', 0.8);
  const cash = s.thing('cash', 0.5);
  const cents = s.since('cents') < 1e8 ? s.thing('cents', 0.4) : 0;
  const late = s.thing('1862', 0.5);
  const light = s.thing('light', 1.6);

  const americas = curve(v, AMERICAS);
  const usa = poly(v, USA_1803);
  const louisiana = poly(v, LOUISIANA);
  const canada = poly(v, CANADA);
  const europe = curve(v, EUROPE);
  // The colour Louisiana has: France's, then gold from its east edge west, then American.
  const [ex] = P(v, [-89, 35]);
  const [wx] = P(v, [-114, 35]);
  const sweepX = ex + (wx - ex) * gold * 1.15;
  const blueX = ex + (wx - ex) * doubled * 1.15;
  const [midLx, midLy] = P(v, MID_LOUISIANA);
  const [midUx, midUy] = P(v, MID_USA);
  const [cx, cy] = P(v, CAP);
  const id = uid();
  const shipK = Math.max(13, Math.min(34, v.k * 0.55)) * u;

  return (
    <g>
      <Sea v={v} t={t} />
      <Land d={americas} fill={H.spain} v={v} />
      <Over d={canada} inside={americas} fill={mix(M.britain, H.spain, 0.55)} />
      <path d={curve(v, HUDSON)} fill={M.sea} />
      <Over d={usa} inside={americas} fill={M.america} />
      <defs>
        <clipPath id={`${id}lg`}>
          <rect x={sweepX} y={-4000} width={8000} height={9000} />
        </clipPath>
        <clipPath id={`${id}lb`}>
          <rect x={blueX} y={-4000} width={8000} height={9000} />
        </clipPath>
      </defs>
      <Over d={louisiana} inside={americas} fill={H.france} />
      {gold > 0 && (
        <g clipPath={`url(#${id}lg)`}>
          <Over d={louisiana} inside={americas} fill={M.gold} />
        </g>
      )}
      {doubled > 0 && (
        <g clipPath={`url(#${id}lb)`}>
          <Over d={louisiana} inside={americas} fill={M.america} />
        </g>
      )}
      {stateOn > 0 && <path d={poly(v, STATE)} fill={lighten(M.gold, 0.55)} opacity={stateOn} />}
      {/* the lit edge of the border between the old country and the new land */}
      <path
        d={curve(v, MISSISSIPPI, false)}
        fill="none"
        stroke={H.river}
        strokeWidth={Math.max(2, Math.min(7, v.k * 0.12))}
        strokeLinecap="round"
      />
      <path
        d={curve(v, MISSOURI, false)}
        fill="none"
        stroke={H.river}
        strokeWidth={Math.max(1.5, Math.min(5, v.k * 0.08))}
        strokeLinecap="round"
        opacity={0.85}
      />
      <path
        d={curve(v, OHIO, false)}
        fill="none"
        stroke={H.river}
        strokeWidth={Math.max(1.5, Math.min(5, v.k * 0.08))}
        strokeLinecap="round"
        opacity={0.85}
      />
      {LAKES.map((l, i) => (
        <path key={i} d={curve(v, l)} fill={H.lake} />
      ))}
      <Land d={curve(v, CUBA)} fill={H.spain} v={v} />
      <Land d={curve(v, HISPANIOLA)} fill={H.spain} v={v} />
      <Over
        d={`M -4000 -4000 L ${P(v, [SAINT_DOMINGUE_EAST, 0])[0]} -4000 L ${P(v, [SAINT_DOMINGUE_EAST, 0])[0]} 6000 L -4000 6000 Z`}
        inside={curve(v, HISPANIOLA)}
        fill={mix(H.island, H.islandLit, isle)}
      />
      {ISLES.map(([lon, lat, r], i) => (
        <Land key={i} d={curve(v, blob(lon, lat, r))} fill={H.spain} v={v} />
      ))}
      <Land d={europe} fill={lighten(H.spain, 0.15)} v={v} />
      <Over d={curve(v, SPAIN)} inside={europe} fill={H.spain} />
      <Over d={curve(v, FRANCE)} inside={europe} fill={H.france} />
      <Land d={curve(v, AFRICA)} fill={lighten(H.spain, 0.1)} v={v} />
      <Land d={curve(v, BRITAIN)} fill={M.britain} v={v} />
      <Land d={curve(v, IRELAND)} fill={M.britain} v={v} />

      {/* the glow of the land on offer, and the line of light at the end */}
      {gold > 0 && (
        <Halo
          x={midLx}
          y={midLy}
          r={v.k * 14}
          colour={M.gold}
          strength={0.25 * gold * (1 - doubled) + 0.35 * light}
        />
      )}
      {isle > 0 && (
        <Halo
          x={cx}
          y={cy}
          r={Math.max(60 * u, v.k * 5)}
          colour={H.islandLit}
          strength={0.55 * isle}
        />
      )}

      {/* the same size: the old country's shape laid over the new land */}
      {sameSize > 0 && (
        <g
          transform={`translate(${(P(v, MID_LOUISIANA)[0] - P(v, MID_USA)[0]) * smooth(sameSize)} ${(P(v, MID_LOUISIANA)[1] - P(v, MID_USA)[1]) * smooth(sameSize)})`}
          opacity={clamp(sameSize * 3) * (1 - 0.4 * clamp((s.since('as-big') - 2.2) / 0.8))}
        >
          <path
            d={usa}
            fill={M.paper}
            fillOpacity={0.22}
            stroke={M.paper}
            strokeWidth={4 * u}
            strokeDasharray={`${14 * u} ${10 * u}`}
          />
        </g>
      )}

      {/* the ships of food and wood, New Orleans to the island */}
      {supply > 0 && (
        <g opacity={clamp(supply * 3)}>
          <path
            d={curve(v, partOf(SUPPLY, supply), false)}
            fill="none"
            stroke={M.gold}
            strokeWidth={5 * u}
            strokeDasharray={`${16 * u} ${12 * u}`}
            strokeLinecap="round"
          />
          {[0, 1, 2].map((i) => {
            const f = ((s.since('supply') > 1e8 ? t : s.since('supply')) * 0.16 + i / 3) % 1;
            if (s.since('supply') < i * 0.5) return null;
            const [x, y] = P(v, pointAlong(SUPPLY, f));
            return <MapShip key={i} x={x} y={y} k={shipK} t={t} i={i} flag={H.france} cargo />;
          })}
        </g>
      )}

      {/* the French fleet, in from France */}
      {fleet > 0 && (
        <g>
          <path
            d={curve(v, partOf(FLEET, 0.5 + 0.5 * fleet), false)}
            fill="none"
            stroke={M.paper}
            strokeWidth={4 * u}
            strokeDasharray={`${12 * u} ${12 * u}`}
            opacity={0.6}
          />
          {Array.from({ length: 9 }, (_, i) => {
            const f = 0.5 + 0.5 * clamp(fleet - (i % 3) * 0.05 - Math.floor(i / 3) * 0.03);
            const [lon, lat] = pointAlong(FLEET, f);
            const [x, y] = P(v, [lon + ((i % 3) - 1) * 0.9, lat + (Math.floor(i / 3) - 1) * 0.7]);
            return <MapShip key={i} x={x} y={y} k={shipK * 0.9} t={t} i={i} flag={H.frenchBlue} />;
          })}
        </g>
      )}

      {/* Britain's warships on the Atlantic, and the coin over Paris */}
      {britain > 0 &&
        [0, 1, 2, 3].map((i) => {
          const [x, y] = P(v, [-6.5 - i * 2.4 - s.since('britain') * 0.5, 49.6 - i * 1.5]);
          return (
            <g key={i} opacity={clamp(britain * 2 - i * 0.2)}>
              <MapShip x={x} y={y} k={shipK} t={t} i={i + 4} flag={M.britain} />
            </g>
          );
        })}
      {cash > 0 && (
        <g
          transform={`translate(${P(v, PARIS)[0] + 120 * u} ${P(v, PARIS)[1] - 90 * u - 14 * u * Math.sin(t * 3)}) scale(${1.5 * u * outBack(cash)})`}
        >
          <circle r={46} fill={shade(M.gold, 0.25)} cx={4} cy={6} />
          <circle r={46} fill={M.gold} />
          <circle r={34} fill={lighten(M.gold, 0.25)} />
          <text
            y={18}
            fontFamily={font}
            fontWeight={800}
            fontSize={48}
            fill={M.ink}
            textAnchor="middle"
          >
            $
          </text>
        </g>
      )}

      {/* the line of light from the island to the middle of the map */}
      {light > 0 && (
        <g>
          <path d={louisiana} fill={M.gold} opacity={0.8 * smooth(clamp((light - 0.7) / 0.3))} />
          <path
            d={curve(
              v,
              partOf([CAP, [-80, 24], [-88, 29], [-95, 35], MID_LOUISIANA], light),
              false,
            )}
            fill="none"
            stroke={M.gold}
            strokeWidth={16 * u}
            strokeLinecap="round"
            opacity={0.35}
          />
          <path
            d={curve(
              v,
              partOf([CAP, [-80, 24], [-88, 29], [-95, 35], MID_LOUISIANA], light),
              false,
            )}
            fill="none"
            stroke={lighten(M.gold, 0.6)}
            strokeWidth={6 * u}
            strokeLinecap="round"
          />
        </g>
      )}

      {/* names */}
      <MapLabel
        v={v}
        x={doubled > 0.6 ? (midUx + midLx) / 2 : midUx}
        y={midUy + 10 * u}
        text="UNITED STATES"
        shown={v.k < 40 && v.k > 6 ? 1 : 0}
        size={34}
      />
      <MapLabel
        v={v}
        x={midLx}
        y={midLy}
        text="LOUISIANA"
        shown={gold * (1 - doubled) * (v.k < 40 && v.k > 6 ? 1 : 0)}
        size={44}
        colour={lighten(M.gold, 0.7)}
      />
      {stateOn > 0 && (
        <path
          d={`M ${P(v, [-104, 25])[0]} ${P(v, [-104, 25])[1]} L ${P(v, [-92.2, 30.6])[0]} ${P(v, [-92.2, 30.6])[1]}`}
          stroke={M.gold}
          strokeWidth={4 * u}
          strokeLinecap="round"
          opacity={stateOn}
        />
      )}
      {stateOn > 0 && (
        <Pill
          v={v}
          x={P(v, [-104, 25])[0]}
          y={P(v, [-104, 25])[1]}
          text="TODAY'S STATE"
          shown={stateOn}
          gold
          size={32}
        />
      )}
      {sameSize > 0 && (
        <Pill
          v={v}
          x={v.W / 2}
          y={v.H * 0.18}
          text="ABOUT THE SAME SIZE"
          shown={clamp((s.since('as-big') - 0.6) / 0.4)}
          size={36}
        />
      )}
      <City v={v} ll={NEW_ORLEANS} name="NEW ORLEANS" shown={v.k > 9 && v.k < 60 ? 1 : 0} below />
      <City v={v} ll={PARIS} name="PARIS" shown={v.k > 7 ? 1 : 0} />
      <MapLabel
        v={v}
        x={P(v, [2.5, 46.5])[0]}
        y={P(v, [2.5, 46.5])[1]}
        text="FRANCE"
        shown={v.k > 7 ? 1 : 0}
        size={30}
      />
      <MapLabel
        v={v}
        x={P(v, [-2, 53])[0]}
        y={P(v, [-2, 53])[1]}
        text="BRITAIN"
        shown={v.k > 7 ? Math.max(0.0001, britain > 0 ? 1 : 0.0001) : 0}
        size={28}
      />
      <MapLabel
        v={v}
        x={cx}
        y={s.has('1862') ? cy + v.k * 2.6 : cy - Math.max(50 * u, v.k * 1.8)}
        text={s.has('1862') || s.has('light') ? 'HAITI' : 'SAINT-DOMINGUE'}
        shown={isle * (v.k > 8 ? 1 : 0)}
        size={34}
        colour={lighten(H.islandLit, 0.4)}
      />
      {supply > 0 && (
        <Pill
          v={v}
          x={P(v, [-87.5, 24.3])[0]}
          y={P(v, [-87.5, 24.3])[1]}
          text="FOOD AND WOOD"
          shown={clamp(s.since('supply') / 0.6)}
          size={32}
        />
      )}
      {fleet > 0 && (
        <Pill
          v={v}
          x={P(v, pointAlong(FLEET, 0.5 + 0.5 * Math.min(0.6, fleet)))[0]}
          y={P(v, pointAlong(FLEET, 0.5 + 0.5 * Math.min(0.6, fleet)))[1] - 120 * u}
          text="FRENCH ARMY, 1802"
          shown={clamp(s.since('fleet') / 0.5)}
          size={32}
        />
      )}
      <Callout v={v} value="3¢" caption="AN ACRE" shown={cents * (1 - doubled)} />
      <Callout v={v} value="1862" caption="WHEN THE US ACCEPTED IT" shown={late} y={0.25} />
      {britain > 0 && (
        <Pill
          v={v}
          x={P(v, [-13, 45])[0]}
          y={P(v, [-13, 45])[1] + 40 * u}
          text="WAR COMING"
          shown={clamp(s.since('britain') / 0.5)}
          size={32}
        />
      )}
    </g>
  );
}

// ============================================================================================
// The scenes: each in metres, ground at y = 0, up negative.

/** A rectangle of a scene in metres, drawn on the picture. */
function rect(v: View, x0: number, y0: number, x1: number, y1: number) {
  const [a, b] = at(v, x0, y0);
  const [c, d] = at(v, x1, y1);
  return { x: Math.min(a, c), y: Math.min(b, d), width: Math.abs(c - a), height: Math.abs(d - b) };
}
/** A group drawn in metres. */
function M_({ v, children }: { v: View; children: ReactNode }) {
  const [x, y] = at(v, 0, 0);
  return <g transform={`translate(${x} ${y}) scale(${v.k})`}>{children}</g>;
}

// ---- the Paris street, spring 1803

const STREET_X = 1000;
const STROLL = { ...DEFAULT_WALK, stride: 0.62, armSwing: 18 };
const walkMps = walkSpeed(STROLL) * MASCOT_HEAD;
/** Where the mascot is on the street at a time of the part, in metres. */
const MASCOT_FROM = STREET_X - 2.6;
const mascotX = (t: number) => MASCOT_FROM + walkMps * t;

/** The tiny purse, its strings and, once said, the tag that says what it is for. */
function PurseIn({ tag, t, open = 0 }: { tag: number; t: number; open?: number }) {
  const swing = 10 * Math.sin(t * 6.2);
  return (
    <g transform={`rotate(${swing * 0.4})`}>
      <path d="M -0.05 0 Q 0 0.18 0.02 0.3" stroke={H.purse} strokeWidth={0.035} fill="none" />
      <g transform="translate(0.02 0.48)">
        <ellipse cx={0.04} cy={0.05} rx={0.22} ry={0.2} fill={shade(H.purse, 0.35)} opacity={0.4} />
        <path
          d="M -0.2 -0.08 Q -0.26 0.2 0 0.22 Q 0.26 0.2 0.2 -0.08 Q 0 -0.16 -0.2 -0.08 Z"
          fill={H.purse}
        />
        <path d="M -0.12 -0.04 Q -0.16 0.14 0 0.15 Q 0.05 0.04 -0.04 -0.06 Z" fill={H.purseLit} />
        <path
          d="M -0.16 -0.1 Q 0 -0.2 0.16 -0.1 L 0.12 -0.16 Q 0 -0.24 -0.12 -0.16 Z"
          fill={shade(H.purse, 0.25)}
        />
        {open > 0 && (
          <g opacity={open}>
            <ellipse cx={0} cy={-0.13} rx={0.15 * open} ry={0.05 * open} fill={H.ink} />
            <circle cx={0.04} cy={-0.14} r={0.03} fill={M.gold} />
          </g>
        )}
      </g>
      {tag > 0 && (
        <g
          transform={`translate(0.18 0.4) rotate(${-3 + 4 * Math.sin(t * 4.1) + (1 - tag) * 40}) scale(${1.9 * outBack(tag)})`}
        >
          <path d="M 0 0 L 0.32 0.2" stroke={H.paper} strokeWidth={0.025} />
          <g transform="translate(0.3 0.12)">
            <path
              d="M 0 0.1 L 0.14 0 L 1.55 0 L 1.55 0.44 L 0.14 0.44 L 0 0.34 Z"
              fill={shade(H.tag, 0.3)}
              transform="translate(0.03 0.04)"
            />
            <path d="M 0 0.1 L 0.14 0 L 1.55 0 L 1.55 0.44 L 0.14 0.44 L 0 0.34 Z" fill={H.tag} />
            <circle cx={0.12} cy={0.22} r={0.035} fill={H.ink} />
            <text
              x={0.86}
              y={0.17}
              fontFamily={font}
              fontWeight={800}
              fontSize={0.12}
              fill={H.purse}
              textAnchor="middle"
            >
              FOR:
            </text>
            <text
              x={0.86}
              y={0.35}
              fontFamily={font}
              fontWeight={800}
              fontSize={0.19}
              fill={H.ink}
              textAnchor="middle"
            >
              NEW ORLEANS
            </text>
          </g>
        </g>
      )}
    </g>
  );
}

/** A tall stone house front of 1800 Paris: shutters, a balcony, a slate roof far above. */
function House({
  x,
  w,
  floors,
  tone,
  seed,
}: {
  x: number;
  w: number;
  floors: number;
  tone: number;
  seed: number;
}) {
  const fh = 2.6;
  const top = -floors * fh - 0.6;
  const stone = mix(H.stone, H.stoneShade, tone);
  const cols = Math.max(2, Math.round(w / 1.35));
  const gap = w / cols;
  const out: ReactNode[] = [];
  out.push(<rect key="f" x={x} y={top} width={w} height={-top} fill={stone} />);
  out.push(<rect key="r" x={x - 0.1} y={top - 1.6} width={w + 0.2} height={1.6} fill={H.roof} />);
  out.push(
    <rect
      key="c"
      x={x - 0.12}
      y={top - 0.1}
      width={w + 0.24}
      height={0.22}
      fill={lighten(stone, 0.25)}
    />,
  );
  for (let f = 1; f < floors; f++) {
    const y0 = -f * fh - 0.2;
    out.push(
      <rect key={`b${f}`} x={x} y={y0 + 0.02} width={w} height={0.1} fill={shade(stone, 0.12)} />,
    );
    for (let c = 0; c < cols; c++) {
      const wx = x + gap * (c + 0.5) - 0.32;
      const wy = y0 - 1.75;
      const closed = rnd(seed + f * 7 + c, 3) < 0.25;
      out.push(
        <g key={`w${f}-${c}`}>
          <rect x={wx - 0.05} y={wy - 0.08} width={0.74} height={1.6} fill={lighten(stone, 0.2)} />
          <rect x={wx} y={wy} width={0.64} height={1.45} fill={closed ? H.shutter : H.window} />
          {!closed && (
            <rect x={wx} y={wy} width={0.64} height={0.5} fill={lighten(H.window, 0.15)} />
          )}
          {!closed && (
            <g>
              <rect x={wx - 0.3} y={wy} width={0.27} height={1.45} fill={H.shutter} />
              <rect x={wx + 0.67} y={wy} width={0.27} height={1.45} fill={shade(H.shutter, 0.2)} />
            </g>
          )}
          <rect x={wx} y={wy + 0.7} width={0.64} height={0.04} fill={lighten(stone, 0.15)} />
          {f === 1 && (
            <g>
              <rect
                x={wx - 0.12}
                y={wy + 1.3}
                width={0.88}
                height={0.08}
                fill={H.ink}
                opacity={0.75}
              />
              {[0, 1, 2, 3, 4].map((j) => (
                <rect
                  key={j}
                  x={wx - 0.08 + j * 0.19}
                  y={wy + 1.0}
                  width={0.03}
                  height={0.32}
                  fill={H.ink}
                  opacity={0.75}
                />
              ))}
              <rect
                x={wx - 0.12}
                y={wy + 0.98}
                width={0.88}
                height={0.04}
                fill={H.ink}
                opacity={0.75}
              />
            </g>
          )}
        </g>,
      );
    }
  }
  return <g>{out}</g>;
}

function ParisStreet({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const id = uid();
  const mx = mascotX(t);
  const pose = walkAt(t, STROLL).pose;
  const tag = s.thing('purse-tag', 0.5);
  const sky = rect(v, STREET_X - 30, -40, STREET_X + 30, 0);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.sky} />
          <stop offset="1" stopColor={H.skyLow} />
        </linearGradient>
      </defs>
      <rect {...sky} fill={`url(#${id}sky)`} />
      <M_ v={v}>
        <g transform={`translate(${STREET_X} 0)`}>
          {/* far off through the gap: the towers of Notre-Dame in the haze */}
          <g fill={H.tower} opacity={0.75}>
            <rect x={1.6} y={-9.2} width={0.9} height={6} />
            <rect x={2.8} y={-9.2} width={0.9} height={6} />
            <rect x={1.5} y={-5.6} width={2.3} height={2.4} />
            <rect x={1.6} y={-9.35} width={0.9} height={0.15} fill={lighten(H.tower, 0.3)} />
            <rect x={2.8} y={-9.35} width={0.9} height={0.15} fill={lighten(H.tower, 0.3)} />
            <rect x={1.75} y={-8.6} width={0.22} height={1.4} fill={shade(H.tower, 0.2)} />
            <rect x={2.1} y={-8.6} width={0.22} height={1.4} fill={shade(H.tower, 0.2)} />
            <rect x={2.95} y={-8.6} width={0.22} height={1.4} fill={shade(H.tower, 0.2)} />
            <rect x={3.3} y={-8.6} width={0.22} height={1.4} fill={shade(H.tower, 0.2)} />
            <circle cx={2.65} cy={-4.6} r={0.45} fill={shade(H.tower, 0.15)} />
          </g>
          <rect x={0.9} y={-3.4} width={4} height={3.4} fill={mix(H.stone, H.sky, 0.45)} />
          {/* the houses */}
          <House x={-9.5} w={5.4} floors={5} tone={0.15} seed={1} />
          <House x={-4.1} w={4.9} floors={5} tone={0.0} seed={2} />
          <House x={4.6} w={5.0} floors={5} tone={0.25} seed={3} />
          <House x={9.6} w={4.6} floors={4} tone={0.1} seed={4} />
          {/* the shadow the low sun throws across the street */}
          <path d="M 0.8 0 L 4.6 -8.5 L 4.6 0 Z" fill={H.stoneShade} opacity={0.35} />
          {/* the café: shopfront, awning, its tables */}
          <rect x={-3.9} y={-2.5} width={4.5} height={2.5} fill={shade(H.wood, 0.1)} />
          <rect x={-3.6} y={-2.2} width={1.8} height={2.0} fill={H.windowLit} opacity={0.85} />
          <rect x={-1.5} y={-2.2} width={1.8} height={2.0} fill={H.windowLit} opacity={0.75} />
          <path d="M -4.1 -2.6 L 0.8 -2.6 L 1.15 -1.75 L -4.45 -1.75 Z" fill={H.awning} />
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              d={`M ${-4.1 + i * 0.61} -2.6 L ${-3.8 + i * 0.61} -2.6 L ${-3.75 + i * 0.66} -1.75 L ${-4.08 + i * 0.66} -1.75 Z`}
              fill={H.awningStripe}
            />
          ))}
          <path
            d="M -4.45 -1.75 L 1.15 -1.75 L 1.15 -1.6 L -4.45 -1.6 Z"
            fill={shade(H.awning, 0.25)}
          />
          <text
            x={-1.6}
            y={-2.85}
            fontFamily={font}
            fontWeight={800}
            fontSize={0.34}
            fill={H.ink}
            opacity={0.7}
            textAnchor="middle"
          >
            CAFÉ
          </text>
          {[-3.2, -1.1].map((tx, i) => (
            <g key={i}>
              <ellipse cx={tx} cy={0.38} rx={0.55} ry={0.08} fill={H.cobbleDark} opacity={0.5} />
              <rect x={tx - 0.03} y={-0.72} width={0.06} height={1.05} fill={H.ink} />
              <ellipse cx={tx} cy={-0.74} rx={0.36} ry={0.07} fill={H.ink} />
              <path
                d={`M ${tx - 0.8} 0.3 L ${tx - 0.75} -0.42 L ${tx - 0.5} -0.42 L ${tx - 0.5} 0.3`}
                fill="none"
                stroke={H.ink}
                strokeWidth={0.05}
              />
              <path
                d={`M ${tx + 0.8} 0.3 L ${tx + 0.75} -0.42 L ${tx + 0.5} -0.42 L ${tx + 0.5} 0.3`}
                fill="none"
                stroke={H.ink}
                strokeWidth={0.05}
              />
              <rect x={tx - 0.12} y={-0.9} width={0.09} height={0.16} rx={0.02} fill={H.paper} />
            </g>
          ))}
          {/* a lantern on its bracket */}
          <path
            d="M 4.6 -3.3 L 3.9 -3.3 L 3.9 -3.0"
            fill="none"
            stroke={H.ink}
            strokeWidth={0.06}
          />
          <path d="M 3.7 -3.0 L 4.1 -3.0 L 4.0 -2.45 L 3.8 -2.45 Z" fill={H.ink} />
          <rect x={3.78} y={-2.92} width={0.24} height={0.4} fill={H.windowLit} opacity={0.6} />
          {/* the cobbles and the kerb */}
          <rect x={-12} y={0} width={26} height={4} fill={H.cobble} />
          <rect x={-12} y={0} width={26} height={0.12} fill={lighten(H.cobble, 0.25)} />
          {Array.from({ length: 14 }, (_, r) =>
            Array.from({ length: 48 }, (_, c) => (
              <rect
                key={`${r}-${c}`}
                x={-12 + c * 0.55 + (r % 2) * 0.27 + 0.03}
                y={0.2 + r * 0.26}
                width={0.48}
                height={0.18}
                rx={0.12}
                fill={rnd(r, c) < 0.5 ? H.cobbleDark : lighten(H.cobble, 0.08)}
                opacity={0.55}
              />
            )),
          )}
        </g>
      </M_>
      {/* the long soft shadow under the mascot */}
      <ellipse
        cx={at(v, mx - 0.45, 0.04)[0]}
        cy={at(v, mx, 0.04)[1]}
        rx={0.75 * v.k}
        ry={0.07 * v.k}
        fill={H.cobbleDark}
        opacity={0.5}
      />
      <Mascot
        v={v}
        x={MASCOT_FROM}
        ground={0}
        pose={withLife(pose, Math.round(t * s.fps), s.fps, 5)}
        face={EXPRESSIONS.happy}
        id="hw-mascot"
        prop={(hands, info) => (
          <g transform={`translate(${hands.front.center.x} ${hands.front.center.y})`}>
            <PurseIn tag={tag} t={t + info.sway.x} />
          </g>
        )}
      />
    </g>
  );
}

// ---- Napoleon's study, by candle

const STUDY_X = 2000;
/** The candle's light: brighter and dimmer as the flame moves. */
const flicker = (t: number) => 0.85 + 0.08 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.3 + 1);

/** The small map of the Americas pinned on the study wall; Louisiana lit as on the big map. */
function WallMap({ gold, t }: { gold: number; t: number }) {
  const k = 0.085;
  const pts = (ll: readonly LL[]) =>
    ll
      .map(
        (p, i) =>
          `${i ? 'L' : 'M'} ${((p[0] + 90) * COS * k).toFixed(3)} ${(-(p[1] - 35) * k).toFixed(3)}`,
      )
      .join(' ') + ' Z';
  return (
    <g>
      <rect
        x={-2.35}
        y={-1.95}
        width={4.7}
        height={3.5}
        fill={shade(H.paper, 0.45)}
        transform="translate(0.08 0.1)"
      />
      <rect x={-2.35} y={-1.95} width={4.7} height={3.5} fill={H.paper} />
      <rect x={-2.2} y={-1.8} width={4.4} height={3.2} fill={mix(M.sea, H.paper, 0.35)} />
      <g>
        <path d={pts(AMERICAS)} fill={mix(H.spain, H.paper, 0.3)} />
        <path d={pts(USA_1803)} fill={mix(M.america, H.paper, 0.25)} />
        <path d={pts(LOUISIANA)} fill={mix(H.france, M.gold, gold)} opacity={0.95} />
        <path d={pts(HISPANIOLA)} fill={H.island} />
        <path d={pts(CUBA)} fill={mix(H.spain, H.paper, 0.3)} />
      </g>
      {[-2.05, 2.05].map((x) => (
        <circle key={x} cx={x} cy={-1.72} r={0.07} fill={H.frenchRed} />
      ))}
      <rect
        x={-2.35}
        y={-1.95}
        width={4.7}
        height={3.5}
        fill={H.glow}
        opacity={0.12 * flicker(t)}
      />
    </g>
  );
}

/** Napoleon from behind at his desk, in his dark coat and his hat; he looks up at the map. */
function Napoleon({ up }: { up: number }) {
  const lift = -0.08 * up;
  return (
    <g>
      {/* the chair back */}
      <rect x={-0.62} y={-1.25} width={1.24} height={1.25} rx={0.12} fill={shade(H.wood, 0.2)} />
      <rect x={-0.5} y={-1.12} width={1.0} height={1.0} rx={0.1} fill={H.awning} opacity={0.6} />
      {/* the coat */}
      <path
        d="M -0.6 -0.2 Q -0.66 -1.2 -0.42 -1.55 Q 0 -1.72 0.42 -1.55 Q 0.66 -1.2 0.6 -0.2 Z"
        fill={H.coat}
      />
      <path
        d="M 0.15 -1.55 Q 0.55 -1.35 0.6 -0.2 L 0.3 -0.2 Q 0.38 -1.1 0.15 -1.55 Z"
        fill={H.coatLit}
      />
      <rect x={-0.62} y={-1.6} width={0.36} height={0.12} rx={0.05} fill={H.epaulette} />
      <rect x={0.26} y={-1.6} width={0.36} height={0.12} rx={0.05} fill={H.epaulette} />
      <rect x={-0.13} y={-1.72} width={0.26} height={0.16} fill={H.paper} />
      {/* head and the hat, worn sideways */}
      <g transform={`translate(0 ${lift}) rotate(${-6 * up})`}>
        <ellipse cx={-0.19} cy={-1.88} rx={0.05} ry={0.08} fill={shade(skinColors(2).skin, 0.2)} />
        <ellipse cx={0.19} cy={-1.88} rx={0.05} ry={0.08} fill={shade(skinColors(2).skin, 0.3)} />
        <ellipse cx={0} cy={-1.9} rx={0.2} ry={0.23} fill={shade(H.wood, 0.35)} />
        <path
          d="M -0.12 -1.72 Q 0 -1.66 0.12 -1.72 L 0.1 -1.8 Q 0 -1.76 -0.1 -1.8 Z"
          fill={shade(skinColors(2).skin, 0.3)}
        />
        <path
          d="M -0.62 -2.0 Q 0 -2.18 0.62 -2.0 Q 0.4 -2.42 0 -2.48 Q -0.4 -2.42 -0.62 -2.0 Z"
          fill={H.hat}
        />
        <path
          d="M -0.5 -2.06 Q 0 -2.22 0.5 -2.06"
          stroke={lighten(H.hat, 0.2)}
          strokeWidth={0.03}
          fill="none"
        />
      </g>
    </g>
  );
}

function Study({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const f = flicker(t);
  const up = s.thing('napoleon', 0.8);
  const gold = s.has('louisiana') ? 1 : 0;
  const [lx, ly] = at(v, STUDY_X + 0.9, -1.55);
  return (
    <g>
      <rect {...rect(v, STUDY_X - 20, -30, STUDY_X + 20, 10)} fill={H.studyWall} />
      <M_ v={v}>
        <g transform={`translate(${STUDY_X} 0)`}>
          {/* panelled walls and the floor */}
          {[-6, -3.6, -1.2, 1.2, 3.6].map((x) => (
            <g key={x}>
              <rect
                x={x + 0.15}
                y={-6.5}
                width={2.1}
                height={3.2}
                rx={0.08}
                fill={shade(H.studyWall, 0.15)}
              />
              <rect
                x={x + 0.15}
                y={-2.8}
                width={2.1}
                height={1.9}
                rx={0.08}
                fill={shade(H.studyWall, 0.15)}
              />
            </g>
          ))}
          <rect x={-8} y={-0.85} width={16} height={0.12} fill={H.wood} />
          <rect x={-8} y={0} width={16} height={6} fill={shade(H.wood, 0.3)} />
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={-8 + i * 1.4}
              y={0}
              width={0.04}
              height={6}
              fill={shade(H.wood, 0.45)}
            />
          ))}
          {/* the map on the wall */}
          <g transform="translate(0.2 -4.6)">
            <WallMap gold={gold} t={t} />
          </g>
          {/* a tall window with heavy curtains, night outside */}
          <g transform="translate(-5.2 -5.6)">
            <rect x={0} y={0} width={1.6} height={3.8} fill={H.night} />
            <circle cx={1.1} cy={0.8} r={0.2} fill={H.moon} opacity={0.8} />
            <rect x={0.77} y={0} width={0.06} height={3.8} fill={H.wood} />
            <rect x={0} y={1.85} width={1.6} height={0.06} fill={H.wood} />
            <path d="M -0.35 -0.3 L 0.35 -0.3 Q 0.1 2 0.3 4.0 L -0.35 4.0 Z" fill={H.awning} />
            <path
              d="M 1.25 -0.3 L 1.95 -0.3 L 1.95 4.0 L 1.3 4.0 Q 1.5 2 1.25 -0.3 Z"
              fill={shade(H.awning, 0.2)}
            />
          </g>
          {/* the desk */}
          <rect x={-1.9} y={-1.1} width={3.8} height={0.18} fill={H.woodLit} />
          <rect x={-1.8} y={-0.92} width={3.6} height={0.92} fill={H.wood} />
          <rect x={-1.6} y={-0.8} width={1.4} height={0.5} rx={0.05} fill={shade(H.wood, 0.15)} />
          <rect x={0.2} y={-0.8} width={1.4} height={0.5} rx={0.05} fill={shade(H.wood, 0.15)} />
          <rect
            x={-1.2}
            y={-1.16}
            width={0.9}
            height={0.06}
            fill={H.paper}
            transform="rotate(-4 -0.8 -1.13)"
          />
          <rect x={-0.5} y={-1.15} width={0.7} height={0.05} fill={shade(H.paper, 0.1)} />
          {/* the candle */}
          <rect x={0.82} y={-1.5} width={0.14} height={0.4} fill={H.candle} />
          <ellipse cx={0.89} cy={-1.12} rx={0.18} ry={0.04} fill={H.epaulette} />
          <path
            d={`M 0.89 ${-1.5 - 0.22 * f} Q 0.97 -1.55 0.89 -1.5 Q 0.81 -1.55 0.89 ${-1.5 - 0.22 * f} Z`}
            fill={H.flame}
          />
          {/* Napoleon at the desk */}
          <g transform="translate(-0.5 -0.15) scale(1.05)">
            <Napoleon up={up} />
          </g>
        </g>
      </M_>
      <Halo x={lx} y={ly} r={3.4 * v.k} colour={H.glow} strength={0.42 * f} />
      <rect {...rect(v, STUDY_X - 20, -30, STUDY_X + 20, 10)} fill={H.night} opacity={0.18} />
    </g>
  );
}

// ---- the island: the cane fields at night, the harbour by day, the bay

const FIELDS_X = 3000;
const HARBOUR_X = 4000;
const BAY_X = 5000;

/** One stalk of cane, its leaves swaying. */
function Cane({
  x,
  y,
  h,
  c,
  t,
  i,
}: {
  x: number;
  y: number;
  h: number;
  c: string;
  t: number;
  i: number;
}) {
  const sway = 0.06 * Math.sin(t * 1.3 + i * 0.7);
  return (
    <g>
      <path
        d={`M ${x} ${y} Q ${x + sway} ${y - h * 0.5} ${x + sway * 2} ${y - h}`}
        stroke={c}
        strokeWidth={0.05}
        fill="none"
      />
      {[0.45, 0.65, 0.85].map((f, j) => (
        <path
          key={j}
          d={`M ${x + sway * f * 2} ${y - h * f} q ${(j % 2 ? 0.45 : -0.45) + sway} -0.05 ${(j % 2 ? 0.7 : -0.7) + sway * 2} 0.3`}
          stroke={c}
          strokeWidth={0.04}
          fill="none"
        />
      ))}
    </g>
  );
}

/** A person walking upright with a torch held high, small in the field; their own skin tone. */
function TorchBearer({
  x,
  y,
  tone,
  t,
  i,
  size,
}: {
  x: number;
  y: number;
  tone: number;
  t: number;
  i: number;
  size: number;
}) {
  const skin = skinColors(tone).skin;
  const step = Math.sin(t * 5 + i) * 0.06;
  const f = 0.8 + 0.2 * Math.sin(t * 11 + i * 3);
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle cx={0.28} cy={-2.0} r={1.1} fill="url(#hw-torchglow)" opacity={0.8 * f} />
      <path
        d={`M -0.14 0 L ${-0.06 + step} -0.8 L ${0.06 - step} -0.8 L 0.14 0 Z`}
        fill={shade(skin, 0.5)}
      />
      <path
        d="M -0.18 -0.8 L -0.16 -1.42 Q 0 -1.5 0.16 -1.42 L 0.18 -0.8 Z"
        fill={H.paper}
        opacity={0.85}
      />
      <circle cx={0} cy={-1.62} r={0.15} fill={shade(skin, 0.15)} />
      <path
        d="M 0.12 -1.35 L 0.3 -1.75"
        stroke={shade(skin, 0.15)}
        strokeWidth={0.08}
        strokeLinecap="round"
      />
      <rect x={0.26} y={-2.2} width={0.05} height={0.5} fill={H.wood} />
      <path
        d={`M 0.285 ${-2.2 - 0.3 * f} Q 0.4 -2.2 0.285 -2.15 Q 0.17 -2.2 0.285 ${-2.2 - 0.3 * f} Z`}
        fill={H.torch}
      />
      <path
        d={`M 0.285 ${-2.2 - 0.18 * f} Q 0.34 -2.2 0.285 -2.17 Q 0.23 -2.2 0.285 ${-2.2 - 0.18 * f} Z`}
        fill={H.candle}
      />
    </g>
  );
}

function Fields({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const id = uid();
  const rose = s.thing('torches', 1.6);
  const since = s.since('torches');
  const rows = 10;
  const rowY = (r: number) => -2.0 + r * 0.5 + 0.05 * r * r;
  const people = Array.from({ length: 30 }, (_, i) => ({
    x: -6.5 + rnd(i, 1) * 13,
    row: 1 + Math.floor(rnd(i, 2) ** 1.6 * 7),
    tone: 4 + Math.floor(rnd(i, 3) * 3),
    start: rnd(i, 4) * 1.4,
  }));
  return (
    <g>
      <defs>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.night} />
          <stop offset="1" stopColor={H.nightLow} />
        </linearGradient>
        <radialGradient id="hw-torchglow">
          <stop offset="0" stopColor={H.torch} stopOpacity={0.45} />
          <stop offset="0.5" stopColor={H.torch} stopOpacity={0.12} />
          <stop offset="1" stopColor={H.torch} stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect {...rect(v, FIELDS_X - 30, -40, FIELDS_X + 30, 10)} fill={`url(#${id}n)`} />
      <M_ v={v}>
        <g transform={`translate(${FIELDS_X} 0)`}>
          {Array.from({ length: 40 }, (_, i) => (
            <circle
              key={i}
              cx={-6 + rnd(i, 5) * 12}
              cy={-11 + rnd(i, 6) * 6}
              r={0.025 + rnd(i, 7) * 0.03}
              fill={H.moon}
              opacity={0.4 + 0.4 * Math.sin(t * 2 + i)}
            />
          ))}
          <circle cx={3.6} cy={-8.6} r={0.75} fill={H.moon} />
          <circle cx={3.9} cy={-8.8} r={0.62} fill={H.night} opacity={0.2} />
          {/* the mountains and the planter's house far off */}
          <path
            d="M -12 -3.2 L -8 -5.6 L -5.5 -4.4 L -2 -6.3 L 1.5 -4.6 L 4.5 -5.8 L 8 -4.0 L 12 -5.0 L 12 -2 L -12 -2 Z"
            fill={H.hill}
          />
          <path
            d="M -12 -2.6 L -6 -3.6 L -1 -2.9 L 5 -3.8 L 12 -2.8 L 12 -1.6 L -12 -1.6 Z"
            fill={mix(H.hill, H.cane, 0.4)}
          />
          <g transform="translate(5.6 -2.85)">
            <rect x={-0.9} y={-0.55} width={1.8} height={0.55} fill={shade(H.house, 0.45)} />
            <path d="M -1.05 -0.55 L 0 -1.0 L 1.05 -0.55 Z" fill={shade(H.roofRed, 0.5)} />
            {[-0.6, -0.2, 0.2, 0.6].map((x) => (
              <rect
                key={x}
                x={x - 0.08}
                y={-0.42}
                width={0.14}
                height={0.2}
                fill={H.windowLit}
                opacity={0.6}
              />
            ))}
          </g>
          {/* the rows of cane, far to near; the people with torches among them */}
          {Array.from({ length: rows }, (_, r) => {
            const y = rowY(r);
            const size = 0.42 + r * 0.15;
            const gap = 0.68 * (1 + r * 0.14);
            const near = r / (rows - 1);
            const c = mix(
              mix(H.cane, H.caneLit, 0.15 + rose * 0.3 * near),
              H.night,
              0.25 * near * (1 - rose),
            );
            return (
              <g key={r}>
                <rect
                  x={-12}
                  y={y - 0.04}
                  width={24}
                  height={rowY(r + 1) - y + 0.1}
                  fill={shade(H.cane, 0.38 - r * 0.02)}
                />
                {Array.from({ length: Math.ceil(24 / gap) + 1 }, (_, i) => (
                  <Cane
                    key={i}
                    x={-12 + i * gap + (r % 2) * gap * 0.5}
                    y={y + 0.05}
                    h={1.2 + r * 0.32 + rnd(i, r) * 0.3}
                    c={c}
                    t={t}
                    i={i + r * 40}
                  />
                ))}
                {people
                  .filter((p) => p.row === r)
                  .map((p, i) => {
                    const on = clamp((since - p.start) / 0.5);
                    if (rose <= 0 || on <= 0) return null;
                    return (
                      <g key={i} opacity={on}>
                        <TorchBearer
                          x={p.x + (since - p.start) * 0.25}
                          y={y + 0.1}
                          tone={p.tone}
                          t={t}
                          i={i + r * 9}
                          size={size}
                        />
                      </g>
                    );
                  })}
              </g>
            );
          })}
        </g>
      </M_>
      {/* the light of the torches spreading over the field */}
      <rect
        {...rect(v, FIELDS_X - 30, -40, FIELDS_X + 30, 10)}
        fill={H.fire}
        opacity={0.12 * rose * (0.9 + 0.1 * Math.sin(t * 7))}
      />
    </g>
  );
}

/** A rider on a horse, side on, on the crest above the harbour. */
function Rider({ t }: { t: number }) {
  const skin = skinColors(5);
  const tail = 0.08 * Math.sin(t * 2.3);
  return (
    <g>
      <ellipse cx={0} cy={0.05} rx={1.2} ry={0.12} fill={H.hillGreenDark} opacity={0.6} />
      {/* the horse */}
      <path
        d="M -0.95 -1.2 Q -1.05 -1.55 -0.7 -1.65 L 0.55 -1.68 Q 0.85 -1.7 0.95 -1.95 L 1.15 -2.35 Q 1.35 -2.45 1.45 -2.25 L 1.35 -1.95 Q 1.2 -1.55 0.95 -1.3 Q 0.85 -1.05 0.6 -1.05 L -0.75 -1.05 Z"
        fill={H.horse}
      />
      <path
        d={`M -0.95 -1.5 Q -1.25 ${-1.2 + tail} -1.2 ${-0.75 + tail}`}
        stroke={shade(H.horse, 0.4)}
        strokeWidth={0.12}
        fill="none"
        strokeLinecap="round"
      />
      {[-0.75, -0.5, 0.55, 0.78].map((x, i) => (
        <rect
          key={x}
          x={x}
          y={-1.1}
          width={0.1}
          height={1.1}
          fill={i % 2 ? H.horse : shade(H.horse, 0.25)}
        />
      ))}
      <path d="M 1.1 -2.3 L 1.05 -2.5 L 1.2 -2.38 Z" fill={H.horse} />
      <path
        d="M 0.9 -1.9 Q 0.95 -2.25 1.12 -2.35"
        stroke={shade(H.horse, 0.5)}
        strokeWidth={0.08}
        fill="none"
      />
      {/* the rider, upright, in a dark coat and a plumed hat */}
      <path d="M -0.2 -1.62 L -0.24 -2.45 Q 0 -2.6 0.24 -2.45 L 0.22 -1.62 Z" fill={H.rider} />
      <rect x={-0.24} y={-2.45} width={0.48} height={0.08} fill={H.epaulette} />
      <path d="M 0.02 -1.65 L 0.08 -1.1 L 0.2 -1.1 L 0.18 -1.65 Z" fill={shade(H.rider, 0.2)} />
      <circle cx={0.02} cy={-2.66} r={0.17} fill={skin.skin} />
      <path
        d="M -0.34 -2.76 Q 0 -2.86 0.34 -2.76 Q 0.18 -3.0 0 -3.02 Q -0.18 -3.0 -0.34 -2.76 Z"
        fill={H.hat}
      />
      <path d="M 0.08 -2.95 Q 0.2 -3.25 0.02 -3.35 Q 0.3 -3.2 0.22 -2.92 Z" fill={H.plume} />
    </g>
  );
}

function Harbour({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const id = uid();
  const rider = s.thing('flag-harbour', 1.0);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.sky} />
          <stop offset="1" stopColor={lighten(H.skyLow, 0.2)} />
        </linearGradient>
      </defs>
      <rect {...rect(v, HARBOUR_X - 30, -40, HARBOUR_X + 30, 10)} fill={`url(#${id}d)`} />
      <M_ v={v}>
        <g transform={`translate(${HARBOUR_X} 0)`}>
          {/* the mountains round the bay */}
          <path
            d="M -12 -5.0 L -7.5 -8.2 L -4 -6.6 L -1 -8.8 L 3 -6.8 L 7 -8.4 L 12 -6.0 L 12 -3 L -12 -3 Z"
            fill={mix(H.hillGreenDark, H.sky, 0.45)}
          />
          <path
            d="M -12 -4.2 L -6 -5.6 L 0 -4.6 L 6 -5.8 L 12 -4.4 L 12 -2.6 L -12 -2.6 Z"
            fill={mix(H.hillGreen, H.sky, 0.2)}
          />
          {/* the sea of the bay */}
          <rect x={-12} y={-3.0} width={24} height={2.4} fill={H.seaDay} />
          <rect x={-12} y={-3.0} width={24} height={0.5} fill={lighten(H.seaDay, 0.2)} />
          {Array.from({ length: 30 }, (_, i) => (
            <rect
              key={i}
              x={-11 + rnd(i, 1) * 22}
              y={-2.7 + rnd(i, 2) * 2}
              width={0.5}
              height={0.04}
              rx={0.02}
              fill={lighten(H.seaDay, 0.4)}
              opacity={0.4 + 0.3 * Math.sin(t * 2 + i)}
            />
          ))}
          {/* the town of Cap-Français on the shore: white walls and red roofs */}
          {Array.from({ length: 22 }, (_, i) => {
            const x = -6.5 + i * 0.55 + rnd(i, 3) * 0.2;
            const h = 0.35 + rnd(i, 4) * 0.3;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={-3.05 - h}
                  width={0.5}
                  height={h}
                  fill={i % 3 ? H.wall : shade(H.wall, 0.12)}
                />
                <path
                  d={`M ${x - 0.04} ${-3.05 - h} L ${x + 0.25} ${-3.3 - h} L ${x + 0.54} ${-3.05 - h} Z`}
                  fill={i % 2 ? H.roofRed : shade(H.roofRed, 0.15)}
                />
              </g>
            );
          })}
          <rect x={2.6} y={-4.4} width={0.5} height={1.4} fill={H.wall} />
          <path d="M 2.55 -4.4 L 2.85 -4.85 L 3.15 -4.4 Z" fill={H.roofRed} />
          {/* ships at anchor */}
          {[-4.2, 0.5, 4.8].map((x, i) => (
            <g
              key={x}
              transform={`translate(${x} ${-1.8 + 0.03 * Math.sin(t * 1.6 + i)}) scale(0.38)`}
            >
              <path
                d="M -1.25 -0.25 L 1.3 -0.25 Q 1.05 0.2 0.75 0.22 L -1.0 0.22 Z"
                fill={H.hull}
              />
              <rect x={-0.4} y={-2} width={0.06} height={1.75} fill={H.hull} />
              <rect x={0.4} y={-1.7} width={0.06} height={1.45} fill={H.hull} />
              <path
                d="M -0.8 -1.6 L -0.1 -1.6 L -0.15 -0.6 L -0.75 -0.6 Z"
                fill={H.sail}
                opacity={0.6}
              />
            </g>
          ))}
          {/* the green hill we stand on, the rider on its crest */}
          <path
            d="M -12 -0.4 Q -5 -1.1 0 -0.2 Q 5 0.5 12 -0.2 L 12 6 L -12 6 Z"
            fill={H.hillGreen}
          />
          <path
            d="M -12 0.4 Q -4 -0.3 2 0.6 Q 6 1.0 12 0.6 L 12 6 L -12 6 Z"
            fill={H.hillGreenDark}
          />
          {Array.from({ length: 16 }, (_, i) => (
            <path
              key={i}
              d={`M ${-11 + i * 1.5} ${-0.2 + rnd(i, 7) * 0.6} q 0.1 -0.3 0.2 0`}
              stroke={lighten(H.hillGreen, 0.3)}
              strokeWidth={0.04}
              fill="none"
            />
          ))}
          {[
            [-4.0, 3.2, 1.5, 0],
            [3.2, 2.6, 1.25, 1],
            [4.4, 3.6, 1.6, 2],
          ].map(([x, y, k, i]) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <path
                d={`M 0 0 Q ${0.15 + 0.03 * Math.sin(t + (i ?? 0))} -1.6 ${0.35 + 0.05 * Math.sin(t * 0.8 + (i ?? 0))} -3`}
                stroke={shade(H.wood, 0.1)}
                strokeWidth={0.16}
                fill="none"
                strokeLinecap="round"
              />
              {Array.from({ length: 7 }, (_, j) => {
                const a = -Math.PI + (j / 6) * Math.PI + 0.06 * Math.sin(t * 1.2 + j + (i ?? 0));
                const ex = 0.35 + Math.cos(a) * 1.3;
                const ey = -3 + Math.sin(a) * 0.55 + 0.5;
                return (
                  <path
                    key={j}
                    d={`M 0.35 -3 Q ${0.35 + Math.cos(a) * 0.7} ${-3 + Math.sin(a) * 0.8 - 0.25} ${ex} ${ey}`}
                    stroke={j % 2 ? H.hillGreenDark : shade(H.hillGreen, 0.15)}
                    strokeWidth={0.2}
                    fill="none"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ))}
          {rider > 0 && (
            <g
              transform={`translate(${-1.5 + 1.2 * (1 - smooth(rider))} ${-0.15}) scale(1.35)`}
              opacity={clamp(rider * 2)}
            >
              <Rider t={t} />
            </g>
          )}
        </g>
      </M_>
    </g>
  );
}

/** A ship of the line close up: a tall hull, gun ports, and sails that fill. */
function BigShip({ fill, t, i }: { fill: number; t: number; i: number }) {
  const bow = 0.05 * Math.sin(t * 1.4 + i);
  const belly = 0.12 + 0.18 * fill;
  const sail = (x: number, y: number, w: number, h: number, k: number) => (
    <path
      key={`${x}-${y}`}
      d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y} Q ${x + w / 2 + belly} ${y + h / 2} ${x + w / 2 - 0.05} ${y + h} L ${x - w / 2 + 0.05} ${y + h} Q ${x - w / 2 + belly} ${y + h / 2} ${x - w / 2} ${y} Z`}
      fill={k ? shade(H.sail, 0.08) : H.sail}
    />
  );
  return (
    <g transform={`rotate(${bow * 10})`}>
      <path
        d="M -2.6 -0.9 L 2.9 -0.9 Q 2.6 0.0 2.0 0.15 L -2.2 0.15 Q -2.6 -0.2 -2.6 -0.9 Z"
        fill={H.hull}
      />
      <rect x={-2.5} y={-0.75} width={5.2} height={0.12} fill={H.epaulette} opacity={0.8} />
      {Array.from({ length: 9 }, (_, j) => (
        <rect key={j} x={-2.1 + j * 0.5} y={-0.55} width={0.16} height={0.14} fill={H.ink} />
      ))}
      {[-1.4, 0.2, 1.7].map((x, j) => (
        <rect
          key={x}
          x={x - 0.04}
          y={-5.4 + j * 0.3}
          width={0.08}
          height={4.6 - j * 0.3}
          fill={shade(H.hull, 0.1)}
        />
      ))}
      {sail(-1.4, -4.7, 1.5, 1.2, 0)}
      {sail(-1.4, -3.3, 1.8, 1.4, 1)}
      {sail(-1.4, -1.8, 2.0, 0.8, 0)}
      {sail(0.2, -5.0, 1.6, 1.3, 1)}
      {sail(0.2, -3.5, 1.9, 1.5, 0)}
      {sail(0.2, -1.9, 2.1, 0.9, 1)}
      {sail(1.7, -4.3, 1.3, 1.1, 0)}
      {sail(1.7, -3.0, 1.5, 1.2, 1)}
      <path d="M 2.9 -0.9 L 4.2 -1.6" stroke={shade(H.hull, 0.1)} strokeWidth={0.08} />
      <path d="M 0.24 -5.4 L 0.24 -5.9" stroke={shade(H.hull, 0.1)} strokeWidth={0.05} />
      <g transform={`translate(0.24 -5.9) skewY(${4 * Math.sin(t * 3 + i)})`}>
        <rect x={0} y={0} width={0.25} height={0.4} fill={H.frenchBlue} />
        <rect x={0.25} y={0} width={0.25} height={0.4} fill={H.paper} />
        <rect x={0.5} y={0} width={0.25} height={0.4} fill={H.frenchRed} />
      </g>
    </g>
  );
}

function Bay({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const id = uid();
  const plan = s.since('plan') < 1e8 ? clamp((s.since('plan') - 1.0) / 0.4) : 0;
  const camps = s.thing('camps', 1.0);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix(H.sky, H.skyLow, 0.2)} />
          <stop offset="1" stopColor={H.skyLow} />
        </linearGradient>
      </defs>
      <rect {...rect(v, BAY_X - 30, -40, BAY_X + 30, 10)} fill={`url(#${id}b)`} />
      <M_ v={v}>
        <g transform={`translate(${BAY_X} 0)`}>
          <path
            d="M -14 -6.0 L -9 -10.5 L -5 -8.6 L -1 -11.4 L 4 -8.8 L 8 -10.8 L 14 -7.5 L 14 -3 L -14 -3 Z"
            fill={mix(H.hillGreenDark, H.sky, 0.4)}
          />
          <path
            d="M -14 -4.6 L -7 -6.4 L 0 -5.2 L 7 -6.8 L 14 -5.0 L 14 -2.4 L -14 -2.4 Z"
            fill={mix(H.hillGreen, H.sky, 0.15)}
          />
          {/* the French camps in the hills: rows of tents */}
          {camps > 0 &&
            Array.from({ length: 14 }, (_, i) => {
              const x = -9 + (i % 7) * 2.6 + rnd(i, 2) * 0.6;
              const y = -4.5 + Math.floor(i / 7) * 0.85 + rnd(i, 3) * 0.3;
              return (
                <g key={i} opacity={clamp(camps * 2 - i * 0.05)}>
                  <path
                    d={`M ${x - 0.35} ${y} L ${x} ${y - 0.4} L ${x + 0.35} ${y} Z`}
                    fill={H.paper}
                  />
                  <path
                    d={`M ${x} ${y - 0.4} L ${x + 0.35} ${y} L ${x + 0.1} ${y} Z`}
                    fill={shade(H.paper, 0.2)}
                  />
                </g>
              );
            })}
          {/* the people of the island along the ridge, above the camps */}
          {camps > 0 &&
            Array.from({ length: 22 }, (_, i) => {
              const x = -9.5 + i * 0.9 + rnd(i, 4) * 0.3;
              // standing along the crest of the near hill
              const crest = [
                [-14, -4.6],
                [-7, -6.4],
                [0, -5.2],
                [7, -6.8],
                [14, -5.0],
              ] as const;
              const seg = crest.findIndex((c, j) => x >= c[0] && x <= (crest[j + 1]?.[0] ?? 99));
              const c0 = crest[Math.max(0, seg)] ?? crest[0];
              const c1 = crest[Math.max(0, seg) + 1] ?? crest[4];
              const y = c0[1] + ((c1[1] - c0[1]) * (x - c0[0])) / (c1[0] - c0[0]) + 0.02;
              return (
                <g key={i} opacity={clamp(camps * 2 - i * 0.04)}>
                  <rect
                    x={x - 0.07}
                    y={y - 0.42}
                    width={0.14}
                    height={0.42}
                    fill={i % 2 ? H.paper : H.wall}
                  />
                  <circle cx={x} cy={y - 0.52} r={0.09} fill={skinColors(4 + (i % 3)).skin} />
                </g>
              );
            })}
          {/* the cloud of mosquitoes drifting over the camps */}
          {camps > 0 &&
            Array.from({ length: 60 }, (_, i) => (
              <circle
                key={i}
                cx={-4 + rnd(i, 6) * 9 + Math.sin(t * 2 + i) * 0.3}
                cy={-5.0 + rnd(i, 7) * 1.9 + Math.cos(t * 2.4 + i) * 0.2}
                r={0.035}
                fill={H.mosquito}
                opacity={0.75 * camps}
              />
            ))}
          <rect x={-14} y={-2.6} width={28} height={16} fill={H.seaDay} />
          <rect x={-14} y={-2.6} width={28} height={0.4} fill={lighten(H.seaDay, 0.25)} />
          {Array.from({ length: 50 }, (_, i) => (
            <rect
              key={i}
              x={-13 + rnd(i, 1) * 26}
              y={-2.2 + rnd(i, 2) * 6}
              width={0.7}
              height={0.05}
              rx={0.03}
              fill={lighten(H.seaDay, 0.45)}
              opacity={0.35 + 0.3 * Math.sin(t * 2 + i)}
            />
          ))}
          {/* the fleet, far to near, filling the bay */}
          {[
            [-8, -2.2, 0.32],
            [-3, -2.3, 0.3],
            [3.5, -2.2, 0.34],
            [8.5, -2.25, 0.3],
            [-5.8, -1.5, 0.45],
            [1.0, -1.4, 0.5],
            [6.5, -1.5, 0.45],
            [-2.4, 0.2, 0.75],
            [4.2, 0.5, 0.8],
          ].map(([x, y, k], i) => (
            <g
              key={i}
              transform={`translate(${(x ?? 0) - 0.15 * (s.local / s.fps) - (s.has('camps') ? 1.03 : 0)} ${(y ?? 0) + 0.03 * Math.sin(t * 1.5 + i)}) scale(${k})`}
            >
              <BigShip fill={1} t={t} i={i} />
            </g>
          ))}
        </g>
      </M_>
      <Callout
        v={v}
        value="SLAVERY"
        caption="THE PLAN: BRING IT BACK"
        shown={plan}
        y={0.24}
        colour={H.frenchRed}
      />
    </g>
  );
}

// ---- the French army hospital, 1802

const HOSPITAL_X = 6000;
const ROOM_X = 7000;
const OFFICE_X = 8000;
const SQUARE_X = 9000;

/** A point of the long ward at a depth, seen from the door: everything meets at one far point. */
const WARD_VY = -3.1;
const ward = (x: number, y: number, depth: number): [number, number] => {
  const k = 1 / (1 + 0.5 * depth);
  return [x * k, WARD_VY + (y - WARD_VY) * k];
};
const wardPath = (pts: [number, number, number][]) =>
  `${pts
    .map(([x, y, depth], i) => {
      const [a, b] = ward(x, y, depth);
      return `${i ? 'L' : 'M'} ${a.toFixed(3)} ${b.toFixed(3)}`;
    })
    .join(' ')} Z`;

/** One cot against the wall of the ward, with a man under its blanket, or left empty. */
function Cot({
  side,
  depth,
  taken,
  i,
}: {
  side: 1 | -1;
  depth: number;
  taken: boolean;
  i: number;
}) {
  const x0 = side * 1.25;
  const x1 = side * 3.2;
  const d1 = depth + 0.95;
  const top = 2.2;
  const floor = 3.0;
  const [hx, hy] = ward(side * 2.82, top - 0.12, depth + 0.48);
  const size = 1 / (1 + 0.5 * (depth + 0.48));
  return (
    <g>
      <path
        d={wardPath([
          [x0, top, depth],
          [x1, top, depth],
          [x1, floor, depth],
          [x0, floor, depth],
        ])}
        fill={shade(H.hull, 0.15)}
      />
      <path
        d={wardPath([
          [x0, top, depth],
          [x1, top, depth],
          [x1, top, d1],
          [x0, top, d1],
        ])}
        fill={taken ? H.blanketDim : H.pillow}
      />
      {taken ? (
        <g>
          <path
            d={wardPath([
              [x0 + side * 0.05, top - 0.02, depth + 0.1],
              [x1 - side * 0.5, top - 0.32, depth + 0.2],
              [x1 - side * 0.5, top - 0.32, d1 - 0.2],
              [x0 + side * 0.05, top - 0.02, d1 - 0.1],
            ])}
            fill={H.blanket}
          />
          <ellipse cx={hx} cy={hy} rx={0.36 * size} ry={0.14 * size} fill={H.pillow} />
          <circle
            cx={hx}
            cy={hy - 0.1 * size}
            r={0.17 * size}
            fill={shade(skinColors(1 + (i % 3)).skin, 0.3)}
          />
        </g>
      ) : (
        <path
          d={wardPath([
            [x1 - side * 0.65, top - 0.05, depth + 0.2],
            [x1 - side * 0.1, top - 0.05, depth + 0.2],
            [x1 - side * 0.1, top - 0.05, d1 - 0.2],
            [x1 - side * 0.65, top - 0.05, d1 - 0.2],
          ])}
          fill={H.blanketDim}
        />
      )}
    </g>
  );
}

/** A mosquito, large against the lamp: legs, a striped body, wings a blur. */
function Mosquito({
  x,
  y,
  k,
  t,
  flip,
}: {
  x: number;
  y: number;
  k: number;
  t: number;
  flip: number;
}) {
  const beat = 0.5 + 0.5 * Math.sin(t * 70);
  return (
    <g transform={`translate(${x} ${y}) scale(${k * flip} ${k})`}>
      <ellipse
        cx={0.1}
        cy={-0.42}
        rx={0.2}
        ry={0.62}
        fill={H.wing}
        opacity={0.3 + 0.25 * beat}
        transform="rotate(32 0.1 -0.42)"
      />
      <ellipse
        cx={-0.14}
        cy={-0.42}
        rx={0.17}
        ry={0.56}
        fill={H.wing}
        opacity={0.2 + 0.25 * (1 - beat)}
        transform="rotate(8 -0.14 -0.42)"
      />
      <path d="M -0.1 -0.02 Q 0.45 0.02 1.05 0.34 Q 0.45 0.16 -0.1 0.12 Z" fill={H.mosquito} />
      {[0.25, 0.48, 0.71].map((x2) => (
        <rect
          key={x2}
          x={x2}
          y={0.05 + x2 * 0.14}
          width={0.08}
          height={0.1}
          fill={H.wing}
          opacity={0.75}
          transform={`rotate(20 ${x2} 0.1)`}
        />
      ))}
      <ellipse cx={-0.2} cy={0.03} rx={0.17} ry={0.14} fill={H.mosquito} />
      <circle cx={-0.42} cy={0.0} r={0.1} fill={H.mosquito} />
      <path d="M -0.5 0.02 L -1.0 0.24" stroke={H.mosquito} strokeWidth={0.035} />
      {[
        'M -0.25 0.12 Q -0.55 0.55 -0.82 0.72',
        'M -0.18 0.13 Q -0.2 0.62 -0.42 0.92',
        'M -0.08 0.13 Q 0.2 0.6 0.14 0.98',
      ].map((d, i) => (
        <path key={i} d={d} stroke={H.mosquito} strokeWidth={0.03} fill="none" />
      ))}
    </g>
  );
}

function Hospital({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const f = flicker(t);
  const seenFrom = s.since('mosquito');
  const big = seenFrom > -1e8 ? smooth(clamp((seenFrom - 0.7) / 0.5)) : 1;
  const [lx, ly] = at(v, HOSPITAL_X + 0.15, -4.65);
  const a = t * 2.1;
  const r = 1.0 * v.k;
  const mx = lx + Math.cos(a) * r;
  const my = ly + Math.sin(a) * r * 0.5 + Math.sin(t * 5) * 8;
  const beams = [0.6, 1.8, 3.0, 4.2, 5.4, 6.6];
  return (
    <g>
      <rect {...rect(v, HOSPITAL_X - 30, -40, HOSPITAL_X + 30, 20)} fill={H.ward} />
      <M_ v={v}>
        <g transform={`translate(${HOSPITAL_X} 0)`}>
          <path
            d={wardPath([
              [-3.4, -7.5, 0],
              [3.4, -7.5, 0],
              [3.4, -7.5, 8],
              [-3.4, -7.5, 8],
            ])}
            fill={shade(H.ward, 0.3)}
          />
          <path
            d={wardPath([
              [-3.4, 3, -1],
              [3.4, 3, -1],
              [3.4, 3, 8],
              [-3.4, 3, 8],
            ])}
            fill={H.floor}
          />
          <path
            d={wardPath([
              [3.4, -7.5, 0],
              [3.4, 3, 0],
              [3.4, 3, 8],
              [3.4, -7.5, 8],
            ])}
            fill={shade(H.ward, 0.12)}
          />
          <path
            d={wardPath([
              [-3.4, -7.5, 8],
              [3.4, -7.5, 8],
              [3.4, 3, 8],
              [-3.4, 3, 8],
            ])}
            fill={H.wardLit}
          />
          {beams.map((d) => (
            <path
              key={d}
              d={wardPath([
                [-3.4, -7.5, d],
                [3.4, -7.5, d],
                [3.4, -7.0, d],
                [-3.4, -7.0, d],
              ])}
              fill={shade(H.floor, 0.3)}
            />
          ))}
          {/* shuttered windows down both walls, day showing through their slats */}
          {[1.2, 3.2, 5.2].flatMap((d) =>
            ([-1, 1] as const).map((side) => (
              <g key={`${d}${side}`}>
                <path
                  d={wardPath([
                    [side * 3.4, -5.2, d],
                    [side * 3.4, -1.0, d],
                    [side * 3.4, -1.0, d + 1],
                    [side * 3.4, -5.2, d + 1],
                  ])}
                  fill={shade(H.shutter, 0.35)}
                />
                {[-4.6, -3.9, -3.2, -2.5, -1.8].map((y) => (
                  <path
                    key={y}
                    d={wardPath([
                      [side * 3.4, y, d],
                      [side * 3.4, y + 0.14, d],
                      [side * 3.4, y + 0.14, d + 1],
                      [side * 3.4, y, d + 1],
                    ])}
                    fill={H.skyLow}
                    opacity={0.5}
                  />
                ))}
              </g>
            )),
          )}
          {/* the cots, far ones first */}
          {[6.6, 5.4, 4.2, 3.0, 1.8, 0.6, -0.5].map((d, i) => (
            <g key={d}>
              <Cot side={-1} depth={d} taken={i !== 5} i={i} />
              <Cot side={1} depth={d} taken={i !== 3} i={i + 3} />
            </g>
          ))}
          {/* a coat and a soldier's tall hat left on the empty cot */}
          <g transform="translate(-1.7 1.5) scale(0.42)">
            <rect x={-0.5} y={-0.2} width={1.4} height={0.7} rx={0.1} fill={H.frenchBlue} />
            <rect x={-0.5} y={-0.2} width={1.4} height={0.14} fill={H.paper} />
            <rect x={0.95} y={-0.75} width={0.55} height={0.95} rx={0.06} fill={H.hat} />
            <rect x={0.9} y={0.1} width={0.65} height={0.1} fill={H.epaulette} />
          </g>
          {/* the lamp on its chain */}
          <rect x={0.13} y={-7.2} width={0.04} height={2.1} fill={H.hat} />
          <path d="M -0.1 -5.15 L 0.4 -5.15 L 0.5 -4.3 L -0.2 -4.3 Z" fill={H.hat} />
          <rect x={-0.08} y={-5.02} width={0.46} height={0.62} fill={H.candle} />
          <rect x={-0.26} y={-4.3} width={0.82} height={0.09} fill={H.epaulette} />
        </g>
      </M_>
      <Halo x={lx} y={ly} r={4 * v.k} colour={H.glow} strength={0.62 * f} />
      <Mosquito x={mx} y={my} k={(52 + 48 * big) * pxOf(v)} t={t} flip={Math.sin(a) > 0 ? -1 : 1} />
    </g>
  );
}

// ---- the general's empty room

function Room({ v, s }: { v: View; s: S }) {
  const shut = s.thing('shutters', 1.6);
  const open = 1 - smooth(shut);
  return (
    <g>
      <rect {...rect(v, ROOM_X - 30, -40, ROOM_X + 30, 0)} fill={H.plaster} />
      <rect {...rect(v, ROOM_X - 30, 0, ROOM_X + 30, 20)} fill={H.floor} />
      <M_ v={v}>
        <g transform={`translate(${ROOM_X} 0)`}>
          <rect x={-9} y={-0.32} width={18} height={0.32} fill={shade(H.floor, 0.2)} />
          <rect x={-9} y={-0.36} width={18} height={0.05} fill={lighten(H.plaster, 0.3)} />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={-9}
              y={0.35 + i * i * 0.08 + i * 0.3}
              width={18}
              height={0.03}
              fill={shade(H.floor, 0.3)}
            />
          ))}
          {/* a tall window: the bright day, a palm, and the shutters closing on it */}
          <g transform="translate(-2.45 -5.6)">
            <rect x={-0.14} y={-0.14} width={2.28} height={4.28} fill={H.wood} />
            <rect x={0} y={0} width={2} height={4} fill={H.sky} />
            <rect x={0} y={2.7} width={2} height={1.3} fill={H.hillGreen} />
            <path d="M 1.3 4 Q 1.25 2.6 1.0 1.5" stroke={H.wood} strokeWidth={0.1} fill="none" />
            {[-2.6, -2.1, -1.5, -1.0, -0.5].map((a2, i) => (
              <path
                key={i}
                d={`M 1.0 1.5 Q ${1 + Math.cos(a2) * 0.5} ${1.5 + Math.sin(a2) * 0.5} ${1 + Math.cos(a2) * 0.9} ${1.5 + Math.sin(a2) * 0.3 + 0.28}`}
                stroke={H.hillGreenDark}
                strokeWidth={0.1}
                fill="none"
              />
            ))}
            {([0, 1] as const).map((side) => {
              const w = 1.0 * smooth(shut);
              const x0 = side ? 2 - w : 0;
              return (
                <g key={side}>
                  <rect
                    x={x0}
                    y={0}
                    width={w}
                    height={4}
                    fill={side ? shade(H.shutter, 0.15) : H.shutter}
                  />
                  {w > 0.1 &&
                    Array.from({ length: 12 }, (_, j) => (
                      <rect
                        key={j}
                        x={x0 + 0.04}
                        y={0.15 + j * 0.31}
                        width={Math.max(0, w - 0.08)}
                        height={0.05}
                        fill={shade(H.shutter, 0.35)}
                      />
                    ))}
                </g>
              );
            })}
          </g>
          {/* the shaft of light from it across the floor, narrowing as they close */}
          <path
            d={`M ${-2.45 + (1 - open)} -1.6 L ${-0.45 - (1 - open)} -1.6 L ${2.5 - 1.8 * (1 - open)} 2.8 L ${-0.2 + 1.8 * (1 - open)} 2.8 Z`}
            fill={H.windowLit}
            opacity={0.34 * open}
          />
          {/* a small table: a medicine bottle, a spoon, a folded letter */}
          <g transform="translate(-1.6 0.18)">
            <ellipse cx={0} cy={0.03} rx={0.75} ry={0.08} fill={H.ink} opacity={0.3} />
            <rect x={-0.56} y={-1.15} width={0.08} height={1.15} fill={H.wood} />
            <rect x={0.48} y={-1.15} width={0.08} height={1.15} fill={shade(H.wood, 0.2)} />
            <rect x={-0.7} y={-1.24} width={1.4} height={0.1} fill={H.woodLit} />
            <rect
              x={-0.42}
              y={-1.72}
              width={0.24}
              height={0.48}
              rx={0.05}
              fill={shade(H.shutter, 0.2)}
            />
            <rect x={-0.35} y={-1.86} width={0.1} height={0.15} fill={H.woodLit} />
            <rect x={-0.42} y={-1.56} width={0.24} height={0.16} fill={H.paper} />
            <rect x={0.05} y={-1.29} width={0.5} height={0.05} fill={H.paper} />
            <rect x={-0.1} y={-1.27} width={0.32} height={0.025} fill={H.windowLit} />
          </g>
          {/* the empty chair: his coat over its back, his hat on the seat, his sword against it */}
          <g transform="translate(1.05 0.5) scale(1.3)">
            <ellipse cx={0.1} cy={0.03} rx={0.85} ry={0.09} fill={H.ink} opacity={0.3} />
            <rect x={-0.5} y={-2.5} width={0.09} height={2.5} fill={H.wood} />
            <rect x={0.42} y={-2.5} width={0.09} height={2.5} fill={shade(H.wood, 0.2)} />
            <rect x={-0.5} y={-2.5} width={1.01} height={0.14} rx={0.03} fill={H.woodLit} />
            <rect x={-0.58} y={-1.14} width={1.18} height={0.12} rx={0.03} fill={H.woodLit} />
            <rect x={-0.52} y={-1.02} width={0.08} height={1.02} fill={shade(H.wood, 0.15)} />
            <rect x={0.46} y={-1.02} width={0.08} height={1.02} fill={shade(H.wood, 0.3)} />
            <path
              d="M -0.6 -2.42 Q 0 -2.56 0.6 -2.42 L 0.56 -1.2 Q 0 -1.12 -0.56 -1.2 Z"
              fill={H.coat}
            />
            <path
              d="M 0.08 -2.5 Q 0.42 -2.46 0.6 -2.42 L 0.56 -1.2 L 0.28 -1.17 Z"
              fill={H.coatLit}
            />
            <rect x={-0.66} y={-2.52} width={0.42} height={0.13} rx={0.05} fill={H.epaulette} />
            <rect x={0.24} y={-2.52} width={0.42} height={0.13} rx={0.05} fill={H.epaulette} />
            {[-1.9, -1.65, -1.4].map((y) => (
              <circle key={y} cx={-0.02} cy={y} r={0.035} fill={H.epaulette} />
            ))}
            <path
              d="M -0.52 -1.14 Q 0.02 -1.32 0.56 -1.14 Q 0.32 -1.52 0.02 -1.56 Q -0.28 -1.52 -0.52 -1.14 Z"
              fill={H.hat}
            />
            <path
              d="M -0.4 -1.19 Q 0.02 -1.33 0.44 -1.19"
              stroke={H.epaulette}
              strokeWidth={0.035}
              fill="none"
            />
            <path
              d="M 0.02 -1.55 Q 0.15 -1.86 -0.04 -1.92 Q 0.26 -1.86 0.2 -1.5 Z"
              fill={H.frenchRed}
            />
            <g transform="rotate(-14 -0.75 0)">
              <rect x={-0.79} y={-2.0} width={0.07} height={2.0} rx={0.03} fill={H.hat} />
              <rect x={-0.93} y={-2.06} width={0.36} height={0.06} fill={H.epaulette} />
              <rect x={-0.79} y={-2.32} width={0.07} height={0.28} fill={H.epaulette} />
            </g>
          </g>
        </g>
      </M_>
      <rect
        {...rect(v, ROOM_X - 30, -40, ROOM_X + 30, 20)}
        fill={H.night}
        opacity={0.08 + 0.55 * smooth(shut)}
      />
    </g>
  );
}

// ---- a Paris office, April 1803

/** The letter as Livingston wrote it, held up to the camera, his own words word for word. */
function LetterCard({ v, shown }: { v: View; shown: number }) {
  if (shown <= 0) return null;
  const u = pxOf(v);
  const k = 0.8 + 0.2 * outBack(clamp(shown));
  return (
    <g
      transform={`translate(${v.W / 2} ${v.H * 0.2}) rotate(-1.5) scale(${u * k})`}
      opacity={clamp(shown * 3)}
    >
      <rect x={-370} y={-112} width={750} height={258} rx={10} fill={M.shadow} opacity={0.4} />
      <rect x={-380} y={-126} width={750} height={258} rx={10} fill={H.letter} />
      <text
        x={-5}
        y={-30}
        fontFamily={font}
        fontWeight={800}
        fontSize={44}
        fill={H.ink}
        textAnchor="middle"
      >
        “...it was a subject
      </text>
      <text
        x={-5}
        y={32}
        fontFamily={font}
        fontWeight={800}
        fontSize={44}
        fill={H.ink}
        textAnchor="middle"
      >
        I had not thought of...”
      </text>
      <text
        x={-5}
        y={92}
        fontFamily={font}
        fontWeight={800}
        fontSize={26}
        fill={H.purse}
        textAnchor="middle"
      >
        LIVINGSTON, 11 APRIL 1803
      </text>
    </g>
  );
}

/** The ground point under Livingston's hips, in the office's metres. */
const SITTER = { x: -1.72, y: 0.2 };
/** How high his table stands, in heads: his hand rests on it when he sits at it. */
const TABLE_TOP = 1.3;

/** Sitting at the table and writing: the pen hand on the letter, the other holding it still. */
const writing = (t: number) => ({
  ...sit,
  id: 'sit-write',
  torsoLean: 11,
  headTilt: 9,
  arms: {
    front: {
      reach: vec(0.96 + 0.035 * Math.sin(t * 5.3), 0.34 + 0.012 * Math.sin(t * 11)),
      bend: ELBOW_DOWN,
      hand: 'grip' as const,
      gripAxis: -60,
      thumb: 1 as const,
    },
    back: { reach: vec(0.72, 0.42), bend: ELBOW_DOWN },
  },
});

function Office({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const clock = Math.round(t * s.fps);
  const letter = s.thing('letter', 0.5);
  const opened = s.thing('purse-open', 0.5);
  const after = s.since('purse-open');
  const f = flicker(t);
  const head = MASCOT_HEAD * v.k;
  const [wx, wy] = at(v, OFFICE_X + SITTER.x, SITTER.y);
  const lookUp = smooth(clamp((after - 0.55) / 0.7));
  const [cx, cy] = at(
    v,
    OFFICE_X + SITTER.x + 2.45 * MASCOT_HEAD,
    SITTER.y - (TABLE_TOP + 0.6) * MASCOT_HEAD,
  );
  const [sx, sy] = at(v, OFFICE_X + 1.22, 0.47);
  return (
    <g>
      <rect {...rect(v, OFFICE_X - 30, -40, OFFICE_X + 30, 0)} fill={H.panel} />
      <rect {...rect(v, OFFICE_X - 30, 0, OFFICE_X + 30, 20)} fill={shade(H.wood, 0.1)} />
      <M_ v={v}>
        <g transform={`translate(${OFFICE_X} 0)`}>
          {/* the tall panelled room */}
          {[-7.5, -4.5, -1.5, 1.5, 4.5].map((x) => (
            <g key={x}>
              <rect
                x={x + 0.2}
                y={-8}
                width={2.6}
                height={4.6}
                rx={0.06}
                fill={H.panelDim}
                opacity={0.45}
              />
              <rect x={x + 0.3} y={-7.9} width={2.4} height={4.4} rx={0.05} fill={H.panel} />
              <rect
                x={x + 0.2}
                y={-2.9}
                width={2.6}
                height={2.4}
                rx={0.06}
                fill={H.panelDim}
                opacity={0.45}
              />
              <rect x={x + 0.3} y={-2.8} width={2.4} height={2.2} rx={0.05} fill={H.panel} />
            </g>
          ))}
          <rect x={-9} y={-3.3} width={18} height={0.1} fill={lighten(H.panel, 0.4)} />
          <rect x={-9} y={-0.32} width={18} height={0.32} fill={H.panelDim} />
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M ${-6 + i * 1.3} 0 L ${-10 + i * 2.2} 5`}
              stroke={shade(H.wood, 0.35)}
              strokeWidth={0.03}
            />
          ))}
          {/* the tall window: the roofs of Paris and a spring sky */}
          <g transform="translate(0.75 -6.4)">
            <rect x={-0.12} y={-0.12} width={2.44} height={4.84} fill={lighten(H.panel, 0.3)} />
            <rect x={0} y={0} width={2.2} height={4.6} fill={H.sky} />
            <path
              d="M 0 3.0 L 0.5 2.6 L 0.9 3.0 L 1.4 2.5 L 2.2 3.1 L 2.2 4.6 L 0 4.6 Z"
              fill={H.roof}
            />
            <rect x={1.1} y={2.1} width={0.2} height={0.5} fill={H.stoneShade} />
            <rect x={0} y={3.4} width={2.2} height={1.2} fill={H.stone} />
            {[0.2, 0.7, 1.2, 1.7].map((x) => (
              <rect key={x} x={x} y={3.6} width={0.3} height={0.6} fill={H.window} />
            ))}
            <rect x={1.06} y={0} width={0.08} height={4.6} fill={lighten(H.panel, 0.3)} />
            {[1.15, 2.3, 3.45].map((y) => (
              <rect key={y} x={0} y={y} width={2.2} height={0.06} fill={lighten(H.panel, 0.3)} />
            ))}
          </g>
          {/* the window's light on the floor */}
          <path
            d="M 0.7 0.02 L 2.7 0.02 L 2.2 1.5 L -0.2 1.5 Z"
            fill={H.windowLit}
            opacity={0.16}
          />
        </g>
      </M_>
      {/* his table and his chair, in the same heads as he is, so he sits on one at the other */}
      <g transform={`translate(${wx} ${wy}) scale(${head})`}>
        <ellipse cx={0.9} cy={0.03} rx={2.2} ry={0.11} fill={H.ink} opacity={0.22} />
        <g transform={`translate(0 0)`}>
          <rect
            x={0.58}
            y={-TABLE_TOP}
            width={0.11}
            height={TABLE_TOP}
            fill={shade(H.wood, 0.28)}
          />
          <rect
            x={3.02}
            y={-TABLE_TOP}
            width={0.11}
            height={TABLE_TOP}
            fill={shade(H.wood, 0.14)}
          />
          <rect x={0.52} y={-TABLE_TOP + 0.08} width={2.67} height={0.26} fill={H.wood} />
          <rect
            x={1.15}
            y={-TABLE_TOP + 0.13}
            width={0.9}
            height={0.16}
            rx={0.03}
            fill={shade(H.wood, 0.2)}
          />
          <circle cx={1.6} cy={-TABLE_TOP + 0.21} r={0.03} fill={H.epaulette} />
          <rect x={0.42} y={-TABLE_TOP} width={2.87} height={0.1} rx={0.02} fill={H.woodLit} />
          <path
            d={`M 0.84 ${-TABLE_TOP} L 1.72 ${-TABLE_TOP} L 1.82 ${-TABLE_TOP - 0.05} L 0.98 ${-TABLE_TOP - 0.05} Z`}
            fill={H.letter}
          />
          <rect x={2.0} y={-TABLE_TOP - 0.2} width={0.22} height={0.2} rx={0.03} fill={H.hat} />
          <rect x={2.04} y={-TABLE_TOP - 0.24} width={0.14} height={0.05} fill={H.hat} />
          <rect x={2.5} y={-TABLE_TOP - 0.56} width={0.13} height={0.54} fill={H.candle} />
          <ellipse cx={2.565} cy={-TABLE_TOP - 0.02} rx={0.19} ry={0.05} fill={H.epaulette} />
          <path
            d={`M 2.565 ${-TABLE_TOP - 0.56 - 0.24 * f} Q 2.65 ${-TABLE_TOP - 0.62} 2.565 ${-TABLE_TOP - 0.54} Q 2.48 ${-TABLE_TOP - 0.62} 2.565 ${-TABLE_TOP - 0.56 - 0.24 * f} Z`}
            fill={H.flame}
          />
        </g>
        <Chair uid="hw-chair" shadowSide={1} />
      </g>
      {/* Robert Livingston, an older man in a dark coat, writing */}
      <Blended id="hw-livingston" u={pxOf(v) * Math.min(2.2, Math.max(0.35, head / 120))}>
        <Character
          x={wx}
          groundY={wy}
          head={head}
          facing="right"
          pose={withLife(resolvePose(writing(t)), clock, s.fps, 21)}
          face={EXPRESSIONS.neutral}
          turn={0.35}
          age="elder"
          identity={{ skinTone: 2, hair: 'short-crop', hairColor: 'gray' }}
          outfit={outfitFrom({
            top: { kind: 'jacket', cloth: 'denim' },
            bottom: { kind: 'trousers', cloth: 'brown' },
          })}
          blink={blinkAt(clock, s.fps, 8)}
          lookAt={{ x: 1, y: 0.8 }}
          prop={(hands) => (
            <g
              transform={`translate(${hands.front.center.x} ${hands.front.center.y}) rotate(${22 + 6 * Math.sin(t * 5.3)})`}
            >
              <path
                d="M -0.015 0.16 L 0.02 -0.62 Q 0.2 -0.5 0.05 -0.1 L 0.015 0.16 Z"
                fill={H.paper}
              />
            </g>
          )}
        />
      </Blended>
      <Halo x={cx} y={cy} r={1.9 * v.k} colour={H.glow} strength={0.22 * f} />
      {/* the mascot and the tiny purse: he opens it, looks in, and looks up very slowly */}
      <ellipse cx={sx} cy={sy} rx={0.6 * v.k} ry={0.07 * v.k} fill={H.ink} opacity={0.3} />
      <Mascot
        v={v}
        x={OFFICE_X + 1.22}
        ground={0.45}
        pose={withLife(resolvePose(holdObject), clock, s.fps, 6)}
        face={blendFace(
          EXPRESSIONS.happy,
          EXPRESSIONS['jaw-drop'],
          smooth(clamp((after - 0.4) / 0.5)),
        )}
        facing="left"
        lookAt={{ x: 0.6, y: opened > 0 ? 1.3 - 2.6 * lookUp : 0.8 }}
        id="hw-mascot2"
        prop={(hands, info) => (
          <g transform={`translate(${hands.front.center.x} ${hands.front.center.y})`}>
            <PurseIn tag={0} t={info.sway.x} open={opened} />
          </g>
        )}
      />
      <LetterCard v={v} shown={letter} />
    </g>
  );
}

// ---- the square at Gonaives, 1 January 1804

/** One person in the crowd, seen from behind, an arm raised as the flag goes up. */
function Back({
  x,
  y,
  k,
  i,
  up,
  t,
}: {
  x: number;
  y: number;
  k: number;
  i: number;
  up: number;
  t: number;
}) {
  const skin = skinColors(4 + (i % 3));
  const tops = [H.paper, H.wall, H.wrapC, H.pillow, H.frenchBlue, H.wrapB];
  const top = tops[i % tops.length] ?? H.paper;
  const wraps = [H.wrapA, H.wrapB, H.wrapC];
  const wrap = i % 3 === 0 ? (wraps[i % wraps.length] ?? H.wrapA) : null;
  const raised = i % 2 === 0 ? up : up * 0.25;
  const side = i % 4 === 0 ? -1 : 1;
  const angle = -side * (10 + 150 * raised) + 5 * Math.sin(t * 3 + i);
  return (
    <g transform={`translate(${x + 0.03 * Math.sin(t * 1.6 + i)} ${y}) scale(${k})`}>
      <g transform={`translate(${side * 0.36} -1.32) rotate(${angle})`}>
        <rect x={-0.075} y={0} width={0.15} height={0.74} rx={0.07} fill={skin.skin} />
      </g>
      <path
        d="M -0.42 0.1 L -0.46 -1.2 Q -0.34 -1.46 0 -1.5 Q 0.34 -1.46 0.46 -1.2 L 0.42 0.1 Z"
        fill={top}
      />
      <path
        d="M 0.14 -1.48 Q 0.34 -1.46 0.46 -1.2 L 0.42 0.1 L 0.2 0.1 Z"
        fill={shade(top, 0.14)}
      />
      <rect x={-0.1} y={-1.62} width={0.2} height={0.18} fill={skin.shadow} />
      <circle cx={0} cy={-1.78} r={0.25} fill={wrap ?? shade(skin.skin, 0.55)} />
      {wrap && (
        <path
          d="M -0.2 -1.92 Q 0 -2.1 0.22 -1.88 Q 0.26 -2.12 0.02 -2.14 Q -0.2 -2.14 -0.2 -1.92 Z"
          fill={shade(wrap, 0.18)}
        />
      )}
    </g>
  );
}

function Gonaives({ v, s }: { v: View; s: S }) {
  const t = s.t;
  const id = uid();
  const rise = s.thing('flag-haiti', 2.2);
  const name = s.since('island') < 1e8 ? s.thing('island', 0.45) : 0;
  const fy = -3.55 - 4.15 * smooth(rise);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={H.sky} />
          <stop offset="1" stopColor={H.skyLow} />
        </linearGradient>
      </defs>
      <rect {...rect(v, SQUARE_X - 30, -40, SQUARE_X + 30, 0)} fill={`url(#${id}g)`} />
      <rect {...rect(v, SQUARE_X - 30, -0.02, SQUARE_X + 30, 20)} fill={H.squareSand} />
      <M_ v={v}>
        <g transform={`translate(${SQUARE_X} 0)`}>
          <path
            d="M -14 -3.6 L -9 -6.0 L -5 -4.6 L -1 -6.4 L 4 -4.7 L 9 -6.1 L 14 -4.2 L 14 -2 L -14 -2 Z"
            fill={mix(H.hillGreenDark, H.sky, 0.45)}
          />
          {/* low houses round the square, with their galleries */}
          {[-9.8, -6.9, -4.0, 2.2, 5.1, 8.0].map((x, i) => (
            <g key={x}>
              <rect
                x={x}
                y={-2.9}
                width={2.75}
                height={2.9}
                fill={i % 2 ? H.wall : shade(H.wall, 0.1)}
              />
              <path
                d={`M ${x - 0.12} -2.9 L ${x + 0.25} -3.7 L ${x + 2.5} -3.7 L ${x + 2.87} -2.9 Z`}
                fill={i % 2 ? H.roofRed : shade(H.roofRed, 0.14)}
              />
              <rect x={x - 0.04} y={-1.6} width={2.83} height={0.09} fill={H.wood} />
              {[0.14, 0.86, 1.58, 2.3].map((dx) => (
                <rect key={dx} x={x + dx} y={-1.55} width={0.07} height={1.55} fill={H.wood} />
              ))}
              {[0.4, 1.12, 1.84].map((dx) => (
                <g key={dx}>
                  <rect x={x + dx} y={-2.65} width={0.36} height={0.78} fill={H.shutter} />
                  <rect
                    x={x + dx}
                    y={-1.25}
                    width={0.36}
                    height={1.25}
                    fill={shade(H.wood, 0.25)}
                  />
                </g>
              ))}
            </g>
          ))}
          {/* the pole and the flag going up it: blue and red */}
          <rect x={-0.06} y={-8.3} width={0.12} height={8.3} fill={H.ink} />
          <circle cx={0} cy={-8.36} r={0.12} fill={H.epaulette} />
          <g transform={`translate(0.06 ${fy})`}>
            {Array.from({ length: 12 }, (_, i) => {
              const a = i / 12;
              const wave = (x: number) => 0.13 * Math.sin(t * 4 - x * 3.4) * x;
              const x0 = a * 2.2;
              const x1 = ((i + 1) / 12) * 2.2 + 0.01;
              return (
                <path
                  key={i}
                  d={`M ${x0} ${wave(x0)} L ${x1} ${wave(x1)} L ${x1} ${1.4 + wave(x1)} L ${x0} ${1.4 + wave(x0)} Z`}
                  fill={shade(
                    i < 6 ? H.flagBlue : H.flagRed,
                    0.07 + 0.07 * Math.sin(t * 4 - a * 7),
                  )}
                />
              );
            })}
          </g>
          {/* the crowd, far to near, backs to us, looking up at it */}
          {Array.from({ length: 5 }, (_, r) => {
            const y = 0.35 + r * 0.72 + r * r * 0.14;
            const k = 0.62 + r * 0.26;
            const gap = 0.9 * k;
            return (
              <g key={r}>
                {Array.from({ length: Math.ceil(17 / gap) }, (_, i) => (
                  <Back
                    key={i}
                    x={-8.5 + i * gap + (r % 2) * gap * 0.5 + rnd(i, r) * 0.2}
                    y={y}
                    k={k}
                    i={i + r * 7}
                    up={smooth(clamp(rise * 1.6 - rnd(i, r + 3) * 0.5))}
                    t={t}
                  />
                ))}
              </g>
            );
          })}
        </g>
      </M_>
      <Callout v={v} value="HAITI" caption="A NEW NAME, A FREE COUNTRY" shown={name} y={0.42} />
    </g>
  );
}

// ============================================================================================
// The stops, the doors, and the picture

/** Where each scene opens on the map. */
const ANCHOR: Record<Scene, LL> = {
  'paris-street': PARIS,
  study: PARIS,
  office: PARIS,
  fields: [-72.45, 19.55],
  harbour: CAP,
  bay: [-72.2, 19.85],
  hospital: [-72.25, 19.7],
  room: CAP,
  gonaives: GONAIVES,
};

function stopOf(stop: JourneyStop, tall: boolean): { place: Place; cam: Cam } {
  const k = tall ? 1 : 1.9;
  const map = (lon: number, lat: number, w: number) => ({
    place: 'map' as Place,
    cam: { ...camOn(lon, lat, w * (tall ? 1 : 1.5)) },
  });
  const scene = (place: Scene, x: number, y: number, w: number) => ({
    place,
    cam: { x, y, w: w * k },
  });
  switch (stop as HaitiStop) {
    case 'map-1803':
      return map(-90, 37, 46);
    case 'map-gulf':
      return map(-81, 26, 27);
    case 'map-atlantic':
      return map(-60, 24, 30);
    case 'map-island':
      return map(-72.5, 18.6, 9);
    case 'map-west':
      return map(-96, 39, 44);
    case 'map-europe':
      return map(-5, 46, 22);
    case 'paris-street':
      return scene('paris-street', STREET_X + 0.35, -1.75, 4.2);
    case 'study':
      return scene('study', STUDY_X + 0.1, -2.6, 5.4);
    case 'fields':
      return scene('fields', FIELDS_X, -2.6, 9);
    case 'harbour':
      return scene('harbour', HARBOUR_X - 0.6, -2.0, 6.4);
    case 'bay':
      return scene('bay', BAY_X, -3.0, 13);
    case 'hospital':
      return scene('hospital', HOSPITAL_X, -2.4, 6);
    case 'room':
      return scene('room', ROOM_X, -2.3, 6);
    case 'office':
      return scene('office', OFFICE_X - 0.1, -1.15, 4.6);
    case 'gonaives':
      return scene('gonaives', SQUARE_X, -3.2, 9.5);
    default:
      return map(-80, 30, 60);
  }
}

/** Where a door on the map closes in: close over the scene's own place. */
const doorCam = (scene: Scene, tall: boolean): Cam => {
  const [lon, lat] = ANCHOR[scene];
  return camOn(lon, lat, tall ? 7 : 10.5);
};

type Leg = { stop: JourneyStop; start: number; frames: number };

/** How many frames the way from one stop to the next takes. */
export function haitiFlightFrames(
  from: JourneyStop,
  to: JourneyStop,
  fps: number,
  tall = true,
): number {
  if (from === to) return 0;
  const a = stopOf(from, tall);
  const b = stopOf(to, tall);
  if (a.place === 'map' && b.place === 'map')
    return Math.round(fps * clamp(0.8 + 0.12 * zoomPath(a.cam, b.cam).S, 0.9, 2.2));
  if (a.place === 'map' || b.place === 'map') {
    const scene = (a.place === 'map' ? b.place : a.place) as Scene;
    const mapCam = a.place === 'map' ? a.cam : b.cam;
    const S = zoomPath(mapCam, doorCam(scene, tall)).S;
    return Math.round(fps * (clamp(0.55 + 0.1 * S, 0.6, 1.6) + 0.75));
  }
  return Math.round(fps * 0.9);
}

/** Draw one place at a camera. */
function PlaceAt({
  place,
  cam,
  W,
  Ht,
  s,
}: {
  place: Place;
  cam: Cam;
  W: number;
  Ht: number;
  s: S;
}) {
  const v = viewOf(cam, W, Ht);
  switch (place) {
    case 'map':
      return <MapPlace v={v} s={s} />;
    case 'paris-street':
      return <ParisStreet v={v} s={s} />;
    case 'study':
      return <Study v={v} s={s} />;
    case 'fields':
      return <Fields v={v} s={s} />;
    case 'harbour':
      return <Harbour v={v} s={s} />;
    case 'bay':
      return <Bay v={v} s={s} />;
    case 'hospital':
      return <Hospital v={v} s={s} />;
    case 'room':
      return <Room v={v} s={s} />;
    case 'office':
      return <Office v={v} s={s} />;
    case 'gonaives':
      return <Gonaives v={v} s={s} />;
  }
}

/** A scene seen through a round door of the picture, with a thin lit rim while it is small. */
function Door({
  cx,
  cy,
  r,
  W,
  Ht,
  children,
}: {
  cx: number;
  cy: number;
  r: number;
  W: number;
  Ht: number;
  children: ReactNode;
}) {
  const id = uid();
  const rim = Math.max(0, 1 - r / (Math.hypot(W, Ht) * 0.5));
  return (
    <g>
      <defs>
        <clipPath id={`${id}d`}>
          <circle cx={cx} cy={cy} r={Math.max(0, r)} />
        </clipPath>
      </defs>
      <circle cx={cx + 6} cy={cy + 10} r={r} fill={M.shadow} opacity={0.35 * rim} />
      <g clipPath={`url(#${id}d)`}>{children}</g>
      {rim > 0.02 && (
        <circle
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={M.paper}
          strokeWidth={Math.min(W, Ht) * 0.012 * rim}
          opacity={0.9}
        />
      )}
    </g>
  );
}

/** A dateline in a corner when a scene first opens: the place and the year. */
const DATELINES: Partial<Record<Scene, string>> = {
  'paris-street': 'PARIS, 1803',
  fields: 'SAINT-DOMINGUE, 1791',
  harbour: 'CAP-FRANÇAIS, 1801',
  bay: 'SAINT-DOMINGUE, 1802',
  hospital: 'FRENCH ARMY HOSPITAL, 1802',
  room: 'GENERAL LECLERC, NOVEMBER 1802',
  office: 'PARIS, APRIL 1803',
  gonaives: 'GONAÏVES, 1 JANUARY 1804',
};

export function HaitiPicture({
  g,
  local,
  duration,
  times,
  clock,
  fps,
  width,
  height,
}: {
  g: Journey;
  local: number;
  duration: number;
  times: number[];
  clock: number;
  fps: number;
  width: number;
  height: number;
}) {
  const tall = width < height;
  const from = g.from ?? g.at;
  // The legs of the camera: the shot's first flight, then each move named on a word.
  const legs: Leg[] = [{ stop: from, start: -1e9, frames: 0 }];
  const first =
    g.fly === 'whole' ? Math.max(1, duration - 2) : haitiFlightFrames(from, g.at, fps, tall);
  if (g.at !== from) legs.push({ stop: g.at, start: 0, frames: first });
  g.show
    .map((x, i) => ({ cam: x.cam, start: times[i] ?? 0 }))
    .filter((x): x is { cam: JourneyStop; start: number } => !!x.cam)
    .sort((p, q) => p.start - q.start)
    .forEach((x) => {
      const last = legs[legs.length - 1] as Leg;
      const start = Math.max(x.start, last.start + last.frames);
      legs.push({ stop: x.cam, start, frames: haitiFlightFrames(last.stop, x.cam, fps, tall) });
    });
  const li = legs.reduce((found, l, i) => (l.start <= local ? i : found), 0);
  const leg = legs[li] as Leg;
  const prev = legs[Math.max(0, li - 1)] as Leg;
  const u = leg.frames > 0 ? clamp((local - leg.start) / leg.frames) : 1;
  const nextStart = legs[li + 1]?.start ?? duration;
  const held =
    u >= 1
      ? clamp((local - leg.start - leg.frames) / Math.max(1, nextStart - leg.start - leg.frames))
      : 0;
  const drift = (c: Cam, h: number): Cam => ({
    ...c,
    x: c.x + c.w * 0.012 * h,
    w: c.w * (1 - 0.05 * h),
  });

  const atWord = new Map<JourneyThing, number>();
  g.show.forEach((x, i) => atWord.set(x.item, times[i] ?? 0));
  const s: S = {
    t: clock / fps,
    local,
    fps,
    thing: (name, seconds = 0.35) =>
      g.keep.includes(name)
        ? 1
        : atWord.has(name)
          ? clamp((local - (atWord.get(name) ?? 0)) / (fps * seconds))
          : 0,
    since: (name) =>
      g.keep.includes(name)
        ? 1e9
        : atWord.has(name)
          ? (local - (atWord.get(name) ?? 0)) / fps
          : -1e9,
    has: (name) => g.keep.includes(name) || atWord.has(name),
  };

  const a0 = stopOf(prev.stop, tall);
  const a = { ...a0, cam: drift(a0.cam, 1) };
  const b = stopOf(leg.stop, tall);
  const W = width;
  const Ht = height;
  const far = Math.hypot(W, Ht) * 0.62;
  let picture: ReactNode;
  let showing: Place = b.place;
  if (u >= 1 || li === 0) {
    picture = <PlaceAt place={b.place} cam={drift(b.cam, held)} W={W} Ht={Ht} s={s} />;
  } else if (a.place === 'map' && b.place === 'map') {
    const c = zoomPath(a.cam, b.cam).at(smooth(u));
    picture = <PlaceAt place="map" cam={c} W={W} Ht={Ht} s={s} />;
  } else if (a.place === 'map' || b.place === 'map') {
    // Down into a scene (or back up out of it): the map flies to the scene's place and closes in,
    // and the scene opens round that place in a circle. Out is the same, played backwards.
    const into = a.place === 'map';
    const scene = (into ? b.place : a.place) as Scene;
    const mapCam = into ? a.cam : b.cam;
    const sceneCam = into ? b.cam : a.cam;
    const p = into ? u : 1 - u;
    const door = doorCam(scene, tall);
    const S = zoomPath(mapCam, door).S;
    const flyPart = clamp(0.55 + 0.1 * S, 0.6, 1.6) / (clamp(0.55 + 0.1 * S, 0.6, 1.6) + 0.75);
    const pm = clamp(p / flyPart);
    const mc0 = zoomPath(mapCam, door).at(smooth(pm));
    const mc = { ...mc0, w: mc0.w * (1 - 0.65 * smooth(clamp((p - flyPart) / (1 - flyPart)))) };
    const open = smooth(clamp((p - flyPart * 0.75) / (1 - flyPart * 0.75)) ** 0.75);
    const vm = viewOf(mc, W, Ht);
    const [dx, dy] = P(vm, ANCHOR[scene]);
    const r = 0.06 * Math.min(W, Ht) + far * 1.4 * open;
    const sc = { ...sceneCam, w: sceneCam.w * (1 + 0.45 * (1 - open)) };
    showing = open > 0.6 ? scene : 'map';
    picture = (
      <g>
        <PlaceAt place="map" cam={mc} W={W} Ht={Ht} s={s} />
        {open > 0 && (
          <Door cx={dx} cy={dy} r={r} W={W} Ht={Ht}>
            <PlaceAt place={scene} cam={sc} W={W} Ht={Ht} s={s} />
          </Door>
        )}
      </g>
    );
  } else {
    // One scene into another in the same place: the new one opens from the middle.
    const open = smooth(u);
    const ac = { ...a.cam, w: a.cam.w * (1 - 0.12 * open) };
    const bc = { ...b.cam, w: b.cam.w * (1 + 0.25 * (1 - open)) };
    showing = open > 0.6 ? b.place : a.place;
    picture = (
      <g>
        <PlaceAt place={a.place} cam={ac} W={W} Ht={Ht} s={s} />
        <Door cx={W / 2} cy={Ht * 0.45} r={far * 1.2 * open} W={W} Ht={Ht}>
          <PlaceAt place={b.place} cam={bc} W={W} Ht={Ht} s={s} />
        </Door>
      </g>
    );
  }

  // The dateline: when a scene has opened, for its first two and a half seconds.
  const dateline = showing !== 'map' ? DATELINES[showing] : undefined;
  const openedAt = (() => {
    for (let i = li; i >= 0; i--) {
      const l = legs[i] as Leg;
      if (stopOf(l.stop, tall).place !== showing)
        return (legs[i + 1] as Leg | undefined)?.start ?? 0;
    }
    return g.from && stopOf(g.from, tall).place === showing ? -1e9 : 0;
  })();
  const dl = dateline
    ? clamp((local - openedAt - 0.3 * fps) / (0.3 * fps)) *
      (1 - clamp((local - openedAt - 3.0 * fps) / (0.4 * fps)))
    : 0;
  const pu = Math.min(W, Ht) / 1080;
  return (
    <TonedContext.Provider value>
      <g>
        {picture}
        {dateline && dl > 0 && (
          <g transform={`translate(${W / 2 - 430 * pu} ${Ht * 0.645}) scale(${pu})`} opacity={dl}>
            <rect
              x={0}
              y={-40}
              width={dateline.length * 22 + 54}
              height={58}
              rx={10}
              fill={M.ink}
              opacity={0.82}
            />
            <rect x={0} y={-40} width={10} height={58} rx={4} fill={M.gold} />
            <text
              x={30}
              y={1}
              fontFamily={font}
              fontWeight={800}
              fontSize={34}
              letterSpacing={3}
              fill={M.paper}
            >
              {dateline}
            </text>
          </g>
        )}
      </g>
    </TonedContext.Provider>
  );
}

// ============================================================================================
// The thumbnail: a poster for the Short, not a frame of it (knowledge/playbooks/thumbnails.md).
// Biku's package: the US map with a huge glowing middle and a broken French flag, the words SOLD
// BY A LOST ARMY. Three layouts to pick from, 1080 by 1920, each brighter than the video.

/** Rays of light out of a point, on a bright sea. */
function ThumbSky({ x, y, colour }: { x: number; y: number; colour: string }) {
  return (
    <g>
      <rect width={1080} height={1920} fill={colour} />
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const b = a + Math.PI / 18;
        return (
          <path
            key={i}
            d={`M ${x} ${y} L ${x + Math.cos(a) * 2400} ${y + Math.sin(a) * 2400} L ${x + Math.cos(b) * 2400} ${y + Math.sin(b) * 2400} Z`}
            fill={lighten(colour, 0.14)}
          />
        );
      })}
    </g>
  );
}

/** The lands of the poster: only the two that matter are strong, and the island. */
function ThumbMap({ v, island = 0 }: { v: View; island?: number }) {
  const americas = curve(v, AMERICAS);
  const [cx, cy] = P(v, CAP);
  const [mx, my] = P(v, MID_LOUISIANA);
  return (
    <g>
      <Land d={americas} fill={shade(H.spain, 0.08)} v={v} />
      <Over d={poly(v, USA_1803)} inside={americas} fill={M.america} />
      <Halo x={mx} y={my} r={v.k * 19} colour={M.gold} strength={0.4} />
      <Over d={poly(v, LOUISIANA)} inside={americas} fill={M.gold} />
      <Over d={poly(v, STATE)} inside={americas} fill={lighten(M.gold, 0.12)} />
      {LAKES.map((l, i) => (
        <path key={i} d={curve(v, l)} fill={H.seaDayDeep} />
      ))}
      <Land d={curve(v, CUBA)} fill={shade(H.spain, 0.08)} v={v} />
      {island > 0 && (
        <Halo x={cx} y={cy} r={v.k * 9} colour={H.islandLit} strength={0.9 * island} />
      )}
      <Land d={curve(v, HISPANIOLA)} fill={shade(H.spain, 0.08)} v={v} />
      <Over
        d={`M -4000 -4000 L ${P(v, [SAINT_DOMINGUE_EAST, 0])[0]} -4000 L ${P(v, [SAINT_DOMINGUE_EAST, 0])[0]} 6000 L -4000 6000 Z`}
        inside={curve(v, HISPANIOLA)}
        fill={H.islandLit}
      />
    </g>
  );
}

/** The French flag on a snapped pole, the cloth torn in two. */
function BrokenFlag({ x, y, k, turn = 0 }: { x: number; y: number; k: number; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}>
      <ellipse cx={0} cy={2} rx={46} ry={11} fill={H.ink} opacity={0.3} />
      <rect x={-6} y={-122} width={12} height={124} fill={H.hull} />
      <path d="M -6 -122 L -2 -134 L 2 -124 L 6 -130 L 6 -122 Z" fill={H.hull} />
      <g transform="translate(6 -118) rotate(16)">
        <rect x={-6} y={-122} width={11} height={118} fill={lighten(H.hull, 0.12)} />
        <path d="M 5 -120 L 52 -120 L 44 -96 L 56 -74 L 44 -48 L 5 -40 Z" fill={H.frenchBlue} />
        <path
          d="M 52 -120 L 106 -114 L 96 -92 L 104 -68 L 92 -44 L 44 -48 L 56 -74 L 44 -96 Z"
          fill={H.white}
        />
        <path
          d="M 116 -112 L 170 -102 L 158 -80 L 170 -58 L 108 -40 L 116 -68 L 108 -92 Z"
          fill={H.frenchRed}
        />
      </g>
    </g>
  );
}

function ThumbWords({
  lines,
  gold,
  y,
  size,
}: {
  lines: string[];
  gold: number;
  y: number;
  size: number;
}) {
  return (
    <g>
      {lines.map((line, i) => {
        const yy = y + i * size * 1.14;
        const w = line.length * size * 0.66 + 70;
        return (
          <g key={i} transform={`rotate(${i === gold ? -1.5 : 0} 540 ${yy})`}>
            {i === gold && (
              <g>
                <rect
                  x={540 - w / 2 + 9}
                  y={yy - size * 0.86 + 11}
                  width={w}
                  height={size * 1.12}
                  rx={12}
                  fill={H.ink}
                  opacity={0.35}
                />
                <rect
                  x={540 - w / 2}
                  y={yy - size * 0.86}
                  width={w}
                  height={size * 1.12}
                  rx={12}
                  fill={M.gold}
                />
              </g>
            )}
            <text
              x={540}
              y={yy}
              fontFamily={font}
              fontWeight={800}
              fontSize={size}
              fill={i === gold ? H.ink : H.white}
              stroke={i === gold ? 'none' : H.ink}
              strokeWidth={size * 0.15}
              paintOrder="stroke"
              strokeLinejoin="round"
              textAnchor="middle"
            >
              {line}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export function HaitiThumb({ option }: { option: 1 | 2 | 3 }) {
  const W = 1080;
  const Ht = 1920;
  const shocked = (v: View, x: number, ground: number, facing: 'left' | 'right', id: string) => (
    <g>
      <Halo
        x={at(v, x, ground - 1.2)[0]}
        y={at(v, x, ground - 1.2)[1]}
        r={1.55 * v.k}
        colour={H.white}
        strength={0.6}
      />
      <Mascot
        v={v}
        x={x}
        ground={ground}
        pose={resolvePose(holdObject)}
        face={EXPRESSIONS['jaw-drop']}
        facing={facing}
        lookAt={{ x: 0.8, y: -0.9 }}
        id={id}
        light={H.white}
        prop={(hands) => (
          <g transform={`translate(${hands.front.center.x} ${hands.front.center.y})`}>
            <PurseIn tag={0} t={0.4} open={1} />
          </g>
        )}
      />
    </g>
  );
  if (option === 1) {
    // The map huge: the glowing middle, the broken flag planted in it, the words over the north.
    const v = viewOf(camOn(-92, 41, 37), W, Ht);
    const [fx, fy] = P(v, [-104, 42.5]);
    const m = viewOf({ x: 0, y: -1.2, w: 3.0 }, W, Ht);
    return (
      <TonedContext.Provider value>
        <ThumbSky x={P(v, MID_LOUISIANA)[0]} y={P(v, MID_LOUISIANA)[1]} colour={H.seaDay} />
        <ThumbMap v={v} island={1} />
        <BrokenFlag x={fx} y={fy + 190} k={1.35} />
        <g transform="translate(0 40)">{shocked(m, 0.72, 2.4, 'left', 'ht-m1')}</g>
        <ThumbWords lines={['SOLD BY', 'A LOST ARMY']} gold={1} y={345} size={126} />
      </TonedContext.Provider>
    );
  }
  if (option === 2) {
    // The joke of the story: the tiny purse against a land the size of a country behind him.
    const v = viewOf(camOn(-101, 42, 21), W, Ht);
    const m = viewOf({ x: 0, y: -1.05, w: 2.75 }, W, Ht);
    return (
      <TonedContext.Provider value>
        <ThumbSky x={540} y={860} colour={H.frenchBlue} />
        <g transform="translate(0 -60)">
          <ThumbMap v={v} />
        </g>
        <BrokenFlag x={420} y={960} k={1.45} />
        {shocked(m, 0.2, 2.25, 'right', 'ht-m2')}
        <ThumbWords lines={['SENT TO BUY', 'ONE CITY']} gold={1} y={345} size={126} />
      </TonedContext.Provider>
    );
  }
  // The island that did it: big in a round lens low on the poster, its light up into the map.
  const v = viewOf(camOn(-92, 40, 34), W, Ht);
  const lens = { x: 610, y: 1330, r: 300 };
  const close: Cam = camOn(-71.6, 19.5, 11.5);
  const vc = viewOf(close, W, Ht);
  const shift = `translate(${lens.x - vc.fx} ${lens.y - vc.fy})`;
  const [mx, my] = P(v, MID_LOUISIANA);
  const midX = (mx + lens.x) / 2 - 120;
  const midY = (my + lens.y) / 2 + 40;
  const beam = `M ${lens.x - 150} ${lens.y - 250} Q ${midX} ${midY} ${mx} ${my}`;
  return (
    <TonedContext.Provider value>
      <ThumbSky x={lens.x} y={lens.y} colour={H.wrapC} />
      <ThumbMap v={v} />
      <Halo x={lens.x} y={lens.y} r={lens.r * 1.65} colour={H.islandLit} strength={0.75} />
      <path
        d={beam}
        fill="none"
        stroke={M.gold}
        strokeWidth={58}
        strokeLinecap="round"
        opacity={0.45}
      />
      <path
        d={beam}
        fill="none"
        stroke={lighten(M.gold, 0.7)}
        strokeWidth={22}
        strokeLinecap="round"
      />
      <defs>
        <clipPath id="ht-lens">
          <circle cx={lens.x} cy={lens.y} r={lens.r} />
        </clipPath>
      </defs>
      <circle cx={lens.x + 8} cy={lens.y + 14} r={lens.r + 14} fill={H.ink} opacity={0.35} />
      <g clipPath="url(#ht-lens)">
        <circle cx={lens.x} cy={lens.y} r={lens.r} fill={H.seaDay} />
        <g transform={shift}>
          <Land d={curve(vc, HISPANIOLA)} fill={shade(H.spain, 0.08)} v={vc} />
          <Over
            d={`M -4000 -4000 L ${P(vc, [SAINT_DOMINGUE_EAST, 0])[0]} -4000 L ${P(vc, [SAINT_DOMINGUE_EAST, 0])[0]} 6000 L -4000 6000 Z`}
            inside={curve(vc, HISPANIOLA)}
            fill={H.islandLit}
          />
        </g>
      </g>
      <circle cx={lens.x} cy={lens.y} r={lens.r} fill="none" stroke={H.white} strokeWidth={15} />
      <BrokenFlag x={lens.x - 120} y={lens.y - 30} k={0.72} turn={-16} />
      <Halo x={mx} y={my} r={190} colour={lighten(M.gold, 0.6)} strength={0.9} />
      <ThumbWords lines={['THIS ISLAND', 'CHANGED THE MAP']} gold={1} y={345} size={96} />
    </TonedContext.Provider>
  );
}
