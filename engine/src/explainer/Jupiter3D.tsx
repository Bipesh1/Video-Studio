import { ThreeCanvas } from '@remotion/three';
import { useMemo } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { mix } from '../tokens';
import { font, rnd } from './bodyKit';
import { CoverLight } from './BiteCover';
import { BANDS, JC, Jupiter, Ship, Stars } from './JupiterKeyFrames';
import { RZ } from './RuleZeroKit';

/**
 * Real 3D for the two things in the Jupiter video whose depth, turning and light are the point
 * (2026-11-28, Biku: "choose 3D where only it really matters"): Jupiter as a turning globe with
 * its belts wrapped round it and the Sun's light falling across it, and your rocket as a model
 * that can roll and turn with light sliding over its hull. Shaded soft, in the palette's colours,
 * so it sits with the drawn world. Everything else stays drawn.
 */

// ---- Jupiter's skin: the belts, streaks, white ovals and the Great Red Spot, drawn flat -------
function jupiterSkin(): THREE.CanvasTexture {
  const W = 4096;
  const H = 2048;
  /** Sizes below were set on a 2048-wide skin. */
  const k2 = W / 2048;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  // the 2D drawing's band edges are heights on the disc (-1 north to 1 south): turned into rows
  const row = (y0: number) => (Math.asin(Math.max(-1, Math.min(1, y0))) / Math.PI + 0.5) * H;
  const edge = (y0: number, k: number, amp = 1) => {
    const pts: [number, number][] = [];
    for (let i = 0; i <= 128; i++) {
      const x = (i / 128) * W;
      const u = (i / 128) * Math.PI * 2;
      pts.push([x, row(y0) + amp * k2 * (7 * Math.sin(u * 6 + k * 1.7) + 4 * Math.sin(u * 17 + k * 3.1))]);
    }
    return pts;
  };
  g.fillStyle = JC.brown;
  g.fillRect(0, 0, W, H);
  BANDS.forEach(([y0, colour], k) => {
    const pts = edge(y0, k);
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.lineTo(W, H);
    g.lineTo(0, H);
    g.closePath();
    g.fillStyle = colour;
    g.fill();
  });
  // soft streaks along the belts
  g.filter = `blur(${2 * k2}px)`;
  for (let i = 0; i < 70; i++) {
    const pts = edge(-0.95 + 1.9 * rnd(i, 4415), i + 20, 0.8);
    g.beginPath();
    pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = i % 3 ? JC.cream : JC.rust;
    g.globalAlpha = 0.22;
    g.lineWidth = k2 * (1.5 + 4 * rnd(i, 4416));
    g.stroke();
  }
  // white ovals riding the belt edges
  g.filter = `blur(${1.5 * k2}px)`;
  g.globalAlpha = 0.85;
  for (let i = 0; i < 26; i++) {
    const band = BANDS[1 + (i % (BANDS.length - 2))]![0];
    g.beginPath();
    g.ellipse(rnd(i, 4411) * W, row(band) + 4 * k2, k2 * (18 + 22 * rnd(i, 4412)), 7 * k2, 0, 0, Math.PI * 2);
    g.fillStyle = JC.cream;
    g.fill();
  }
  // the Great Red Spot, south of the equator, with its pale collar
  g.filter = `blur(${k2}px)`;
  const [sx, sy] = [W * 0.62, row(0.3)];
  g.globalAlpha = 0.8;
  g.beginPath();
  g.ellipse(sx, sy, 92 * k2, 46 * k2, 0, 0, Math.PI * 2);
  g.fillStyle = JC.cream;
  g.fill();
  g.globalAlpha = 1;
  g.beginPath();
  g.ellipse(sx, sy, 74 * k2, 36 * k2, 0, 0, Math.PI * 2);
  g.fillStyle = JC.spot;
  g.fill();
  g.globalAlpha = 0.7;
  g.beginPath();
  g.ellipse(sx - 4 * k2, sy - 2 * k2, 44 * k2, 20 * k2, 0, 0, Math.PI * 2);
  g.fillStyle = JC.coral;
  g.fill();
  // swirl lines curling in toward the middle
  g.globalAlpha = 0.55;
  g.lineWidth = 3 * k2;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    for (let j = 0; j <= 40; j++) {
      const a = (i / 5) * Math.PI * 2 + (j / 40) * Math.PI * 1.3;
      const rr = 1 - 0.75 * (j / 40);
      const x = sx + Math.cos(a) * 80 * k2 * rr;
      const y = sy + Math.sin(a) * 40 * k2 * rr;
      if (j) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.strokeStyle = i % 2 ? JC.cream : JC.rust;
    g.stroke();
  }
  g.globalAlpha = 1;
  g.filter = 'none';
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** A thin glow round the edge of the globe, brighter on the sunlit side. */
const RIM_VERTEX = `
  varying vec3 vN; varying vec3 vV;
  void main() {
    vN = normalize(normalMatrix * normal);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    vV = normalize(-p.xyz);
    gl_Position = projectionMatrix * p;
  }`;
const RIM_FRAGMENT = `
  uniform vec3 colour; uniform vec3 light;
  varying vec3 vN; varying vec3 vV;
  void main() {
    float f = pow(1.0 - abs(dot(vN, vV)), 2.6);
    float lit = 0.25 + 0.75 * max(0.0, dot(vN, normalize(light)));
    gl_FragColor = vec4(colour, f * lit * 0.75);
  }`;

const SUN: [number, number, number] = [-8, 3, 2.2];

export function Jupiter3D({ t, at, r }: { t: number; at: [number, number, number]; r: number }) {
  const skin = useMemo(jupiterSkin, []);
  const rim = useMemo(
    () => ({
      colour: { value: new THREE.Color(RZ.lightSoft) },
      light: { value: new THREE.Vector3(...SUN) },
    }),
    [],
  );
  return (
    <group position={at} rotation={[0.05, 0, -0.05]}>
      <mesh rotation={[0, -2.75 + 0.1 * t, 0]}>
        <sphereGeometry args={[r, 128, 96]} />
        <meshStandardMaterial map={skin} roughness={1} metalness={0} />
      </mesh>
      <mesh scale={1.018}>
        <sphereGeometry args={[r, 96, 64]} />
        <shaderMaterial
          vertexShader={RIM_VERTEX}
          fragmentShader={RIM_FRAGMENT}
          uniforms={rim}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

// ---- your rocket --------------------------------------------------------------------------------
const lathe = (pts: [number, number][], seg = 64) =>
  new THREE.LatheGeometry(
    pts.map(([x, y]) => new THREE.Vector2(x, y)),
    seg,
  );

function finGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.46, -0.15);
  s.lineTo(0.46, -1.45);
  s.lineTo(1.2, -1.95);
  s.lineTo(1.2, -1.62);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  g.translate(0, 0, -0.035);
  return g;
}

/** A soft round glow, bright in the middle and fading to nothing. */
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, RZ.guardLight);
  grad.addColorStop(0.3, RZ.light);
  grad.addColorStop(1, RZ.deep);
  g.fillStyle = grad;
  g.globalAlpha = 1;
  g.fillRect(0, 0, 128, 128);
  // fade the edge to clear
  const a = g.getImageData(0, 0, 128, 128);
  for (let i = 0; i < 128 * 128; i++) {
    const x = (i % 128) - 64;
    const y = Math.floor(i / 128) - 64;
    a.data[i * 4 + 3] = Math.round(255 * Math.max(0, 1 - Math.hypot(x, y) / 64) ** 2);
  }
  g.putImageData(a, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * The rocket along its own up axis (nose up), engine at the bottom: a round hull with a sky-blue
 * nose cone and bands, three swept fins, the three-pane cockpit window, portholes and an engine
 * bell, a flickering flame while `engine` > 0.
 */
export function Rocket3D({ t, engine }: { t: number; engine: number }) {
  const parts = useMemo(
    () => ({
      hull: lathe([
        [0, -1.66],
        [0.4, -1.66],
        [0.5, -1.5],
        [0.5, 0.6],
      ]),
      nose: lathe([
        [0.5, 0.6],
        [0.49, 0.82],
        [0.45, 1.06],
        [0.38, 1.3],
        [0.28, 1.54],
        [0.15, 1.75],
        [0, 1.9],
      ]),
      bell: lathe([
        [0.24, -1.62],
        [0.27, -1.78],
        [0.36, -1.98],
        [0.44, -2.12],
      ]),
      fin: finGeometry(),
      glow: glowTexture(),
      // facing up and toward us: centres a quarter turn apart around the nose
      panes: [-0.12, -0.25, -0.38].map((c) =>
        new THREE.LatheGeometry(
          (
            [
              [0.497, 0.74],
              [0.492, 0.82],
              [0.474, 0.95],
              [0.455, 1.06],
              [0.436, 1.13],
            ] as const
          ).map(([r, y]) => new THREE.Vector2(r * 1.012, y)),
          12,
          (c - 0.057) * Math.PI,
          0.114 * Math.PI,
        ),
      ),
    }),
    [],
  );
  const hull = mix(RZ.guard, RZ.guardLight, 0.3);
  const metal = mix(RZ.ink, RZ.far, 0.5);
  const glass = mix(RZ.deep, RZ.himCore, 0.5);
  const flick = (k: number) => 1 + 0.12 * Math.sin(t * 31 + k) + 0.08 * Math.sin(t * 53 + k * 2);
  return (
    <group>
      <mesh geometry={parts.hull}>
        <meshStandardMaterial color={hull} roughness={0.5} metalness={0.15} />
      </mesh>
      <mesh geometry={parts.nose}>
        <meshStandardMaterial color={RZ.him} roughness={0.45} metalness={0.1} />
      </mesh>
      {(
        [
          [-0.15, 0.17],
          [-1.44, 0.09],
          [0.58, 0.05],
        ] as const
      ).map(([y, h], i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[0.506, 0.506, h, 64, 1, true]} />
          <meshStandardMaterial color={RZ.him} roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* panel seams: thin dark rings */}
      {[-1.0, -0.55, 0.25].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.503, 0.503, 0.012, 64, 1, true]} />
          <meshStandardMaterial color={RZ.guardShade} roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {[0, 1, 2].map((k) => (
        <mesh key={k} geometry={parts.fin} rotation={[0, (k * 2 * Math.PI) / 3 + 0.4, 0]}>
          <meshStandardMaterial color={RZ.him} roughness={0.5} />
        </mesh>
      ))}
      <mesh geometry={parts.bell}>
        <meshStandardMaterial color={metal} roughness={0.6} metalness={0.3} side={THREE.DoubleSide} />
      </mesh>
      {/* the cockpit window: three curved panes set into the nose */}
      {parts.panes.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={glass} roughness={0.12} metalness={0.4} emissive={RZ.himLight} emissiveIntensity={0.06} />
        </mesh>
      ))}
      {/* portholes down the side */}
      {[-0.35, -0.8].map((y) => {
        const a = 0.75 * Math.PI;
        return (
          <group key={y} position={[0.5 * Math.cos(a), y, 0.5 * Math.sin(a)]} rotation={[0, Math.PI / 2 - a, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.03, 32]} />
              <meshStandardMaterial color={RZ.guardShade} roughness={0.6} />
            </mesh>
            <mesh position={[0, 0, 0.016]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.072, 0.072, 0.01, 32]} />
              <meshStandardMaterial color={glass} roughness={0.1} metalness={0.3} emissive={RZ.himLight} emissiveIntensity={0.08} />
            </mesh>
          </group>
        );
      })}
      {/* the engine's fire */}
      {engine > 0 && (
        <group position={[0, -2.12, 0]}>
          <pointLight color={RZ.her} intensity={6 * engine} distance={4} />
          <sprite position={[0, -0.7, 0]} scale={[3.6 * flick(9), 3.6 * flick(9), 1]}>
            <spriteMaterial map={parts.glow} color={RZ.light} transparent opacity={0.55 * engine} blending={THREE.AdditiveBlending} depthWrite={false} />
          </sprite>
          {(
            [
              [RZ.herShade, 0.42, 2.3, 0.5],
              [RZ.her, 0.34, 1.8, 0.7],
              [RZ.light, 0.25, 1.2, 0.85],
              [RZ.guardLight, 0.14, 0.6, 0.9],
            ] as const
          ).map(([c, rad, len, o], k) => {
            const l = len * flick(k * 3);
            return (
              <mesh key={k} position={[0, -l / 2, 0]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[rad, l, 32, 1, true]} />
                <meshBasicMaterial
                  color={c}
                  transparent
                  opacity={o * engine}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

/** The light of the scene: the Sun from the upper left, a faint blue fill from the deep. */
function Lights() {
  return (
    <>
      <hemisphereLight color={RZ.guardLight} groundColor={RZ.far} intensity={0.55} />
      <directionalLight position={SUN} color={RZ.guardLight} intensity={2.4} />
      <directionalLight position={[4, -2, -3]} color={RZ.him} intensity={0.35} />
    </>
  );
}

// ---- the test: the drawing as it is now beside the 3D, the same moment -------------------------
const HALF = 960;

function Label({ x, text }: { x: number; text: string }) {
  return (
    <text x={x + 32} y={74} fontFamily={font} fontWeight={800} fontSize={44} fill={RZ.lightSoft}>
      {text}
    </text>
  );
}

function Backdrop({ seed }: { seed: number }) {
  return (
    <>
      <rect width={HALF} height={1080} fill={mix(RZ.bgLow, RZ.deep, 0.55)} />
      <Stars n={140} seed={seed} />
      <CoverLight cx={120} cy={120} r={700} colour={RZ.light} strength={0.16} />
    </>
  );
}

export function Jupiter3DTest() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const u = t / 6;
  // the ship drifts toward the planet, rolling a little and turning to show its side
  const shipPos: [number, number, number] = [-0.9 + 1.0 * u, -2.0 + 0.7 * u, 1.5];
  return (
    <AbsoluteFill style={{ backgroundColor: RZ.deep }}>
      {/* left: the drawing as it is now */}
      <svg width={HALF} height={1080} viewBox={`0 0 ${HALF} 1080`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Backdrop seed={3} />
        <Jupiter cx={900} cy={420} r={520} t={t} />
        <Ship x={330 + 160 * u} y={800 - 110 * u} s={0.62} rot={-32} engine={1} t={t * 3} look={1} />
        <Label x={0} text="drawn (now)" />
      </svg>
      {/* right: real 3D, stars and glow drawn behind it */}
      <svg width={HALF} height={1080} viewBox={`0 0 ${HALF} 1080`} style={{ position: 'absolute', left: HALF, top: 0 }}>
        <Backdrop seed={3} />
      </svg>
      <div style={{ position: 'absolute', left: HALF, top: 0, width: HALF, height: 1080 }}>
        <ThreeCanvas flat width={HALF} height={1080} camera={{ fov: 32, position: [0, 0, 14], near: 0.1, far: 100 }}>
          <Lights />
          <Jupiter3D t={t} at={[3.3, 1.6, -3]} r={4.4} />
          <group position={shipPos} rotation={[0, 0, -Math.PI / 2 + 0.56]} scale={0.62}>
            <group rotation={[0, 0.5 + 0.35 * Math.sin(t * 0.7), 0]}>
              <Rocket3D t={t * 3} engine={1} />
            </group>
          </group>
        </ThreeCanvas>
      </div>
      <svg width={HALF} height={1080} viewBox={`0 0 ${HALF} 1080`} style={{ position: 'absolute', left: HALF, top: 0 }}>
        <Label x={0} text="3D" />
      </svg>
      <div style={{ position: 'absolute', left: HALF - 2, top: 0, width: 4, height: 1080, background: RZ.deep }} />
    </AbsoluteFill>
  );
}

// ---- the globe inside a drawn scene ------------------------------------------------------------
/**
 * One small 3D stage per browser tab, drawn to a picture on demand: the globe, its rim glow, the
 * Sun's light. A drawn scene places that picture where it used to draw the flat Jupiter, so the
 * moons, rings, rocket and camera moves around it stay as they are.
 */
type Stage = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.OrthographicCamera;
  near: THREE.PerspectiveCamera;
  globe: THREE.Mesh;
  tilt: THREE.Group;
  /** A marker riding on the globe at the Great Red Spot's centre, and one at its edge. */
  spot: THREE.Object3D;
  spotEdge: THREE.Object3D;
  skin: { time: { value: number }; wind: { value: number }; spin: { value: number } };
};
/** The Great Red Spot's centre and half-width on the skin (u, v). */
const SPOT_UV: [number, number] = [0.62, 1 - (Math.asin(0.3) / Math.PI + 0.5)];
const SPOT_SIZE = 0.0449;

/**
 * Jupiter's skin with life in it (part 3, 2026-11-29): `wind` slides each band its own way around
 * the planet, neighbours in opposite directions; `spin` turns the Great Red Spot, fastest at its
 * middle. Both 0 leave the skin still, as in parts 1 and 2.
 */
function livingSkin(map: THREE.Texture) {
  const u = { time: { value: 0 }, wind: { value: 0 }, spin: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ map, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = u.time;
    shader.uniforms.uWind = u.wind;
    shader.uniforms.uSpin = u.spin;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime; uniform float uWind; uniform float uSpin;`,
      )
      .replace(
        '#include <map_fragment>',
        `#ifdef USE_MAP
  vec2 uvw = vMapUv;
  vec2 spot = vec2(${SPOT_UV[0].toFixed(5)}, ${SPOT_UV[1].toFixed(5)});
  vec2 n = (uvw - spot) / ${SPOT_SIZE.toFixed(5)};
  float r = length(n);
  float inSpot = 1.0 - smoothstep(1.0, 1.6, r);
  // the spot turns as a whole
  vec2 nr = mat2(cos(uSpin), -sin(uSpin), sin(uSpin), cos(uSpin)) * n;
  vec2 uvSpot = spot + nr * ${SPOT_SIZE.toFixed(5)};
  // the winds: each band slides its own way, neighbours opposite
  float jet = sin(vMapUv.y * 3.14159 * 14.0) * 0.65 + sin(vMapUv.y * 3.14159 * 23.0 + 1.3) * 0.35;
  vec2 uvWind = uvw + vec2(uWind * jet * 0.008, 0.0);
  vec4 sampledDiffuseColor = mix(texture2D( map, uvWind ), texture2D( map, uvSpot ), inSpot);
  diffuseColor *= sampledDiffuseColor;
#endif`,
      );
  };
  return { m, u };
}
let stage: Stage | null = null;
/** How much room round the globe the picture leaves for the rim glow (in globe radii). */
const MARGIN = 1.04;

function getStage(): Stage {
  if (stage) return stage;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-MARGIN, MARGIN, MARGIN, -MARGIN, 0.1, 20);
  camera.position.set(0, 0, 5);
  const skin = livingSkin(jupiterSkin());
  const globe = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 192), skin.m);
  // markers on the spot (the sphere's own mapping: u round from -x, v from the south pole up)
  const onSkin = (u: number, v: number) => {
    const phi = u * Math.PI * 2;
    const theta = (1 - v) * Math.PI;
    const o = new THREE.Object3D();
    o.position.set(-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta));
    globe.add(o);
    return o;
  };
  const spot = onSkin(SPOT_UV[0], SPOT_UV[1]);
  const spotEdge = onSkin(SPOT_UV[0] + SPOT_SIZE, SPOT_UV[1]);
  const tilt = new THREE.Group();
  tilt.rotation.set(0.05, 0, -0.05);
  tilt.add(globe);
  const rim = new THREE.Mesh(
    new THREE.SphereGeometry(1.018, 96, 64),
    new THREE.ShaderMaterial({
      vertexShader: RIM_VERTEX,
      fragmentShader: RIM_FRAGMENT,
      uniforms: {
        colour: { value: new THREE.Color(RZ.lightSoft) },
        light: { value: new THREE.Vector3(...SUN) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  scene.add(tilt, rim);
  scene.add(new THREE.HemisphereLight(RZ.guardLight, RZ.far, 0.55));
  const sun = new THREE.DirectionalLight(RZ.guardLight, 2.4);
  sun.position.set(...SUN);
  scene.add(sun);
  const near = new THREE.PerspectiveCamera(40, 16 / 9, 0.002, 50);
  stage = { renderer, scene, camera, near, globe, tilt, spot, spotEdge, skin: skin.u };
  return stage;
}

/** The globe as a picture `px` wide, turned to `t` (the same turning speed as the flat drawing). */
function globePicture(t: number, px: number): string {
  const s = getStage();
  s.globe.rotation.y = -1.98 + 0.05 * t;
  s.tilt.rotation.set(0.05, 0, -0.05);
  s.skin.wind.value = 0;
  s.skin.spin.value = 0;
  s.renderer.setPixelRatio(1);
  s.renderer.setSize(px, px, false);
  s.renderer.render(s.scene, s.camera);
  return s.renderer.domElement.toDataURL('image/webp', 0.95);
}

/**
 * Jupiter in 3D at (cx, cy) with radius r in the scene's own units; `scale` is how many screen
 * pixels one scene unit covers (so the picture is drawn sharp at any zoom).
 */
export function JupiterGlobe({ cx, cy, r, t, scale = 1 }: { cx: number; cy: number; r: number; t: number; scale?: number }) {
  const px = Math.round(Math.min(2600, Math.max(256, 2 * r * MARGIN * scale)) / 8) * 8;
  const tq = Math.round(t * 1000) / 1000;
  const href = useMemo(() => globePicture(tq, px), [tq, px]);
  const half = r * MARGIN;
  return <image href={href} x={cx - half} y={cy - half} width={2 * half} height={2 * half} />;
}

// ---- close up: the whole frame, a camera flying in toward the cloud tops (part 3) --------------
export type GlobeView = {
  /** The camera's distance from the centre, in globe radii (1 is the cloud tops). */
  dist: number;
  /** How far above the frame's middle the planet's top edge sits, in degrees. */
  rise: number;
  /** Sideways: shifts the planet across the frame (degrees, + to the right). */
  side: number;
  /** The planet's turn: the Great Red Spot sits `turn` radians right of the middle. */
  turn: number;
  /** How far the winds have carried the bands so far (seconds at full strength), and how far the
   * spot has turned (radians); 0 still. */
  wind: number;
  spin: number;
  /** How far the planet leans its south toward us (radians). */
  lean: number;
};

/** The globe filling a whole frame from a camera at `v.dist`; also where the spot lands on screen. */
function viewPicture(t: number, v: GlobeView, w: number, h: number) {
  const s = getStage();
  s.globe.rotation.y = -2.33 + v.turn;
  // the planet leans toward us so the Great Red Spot (south of the equator) comes up the frame
  s.tilt.rotation.set(0.05 - v.lean, 0, -0.05);
  s.skin.time.value = t;
  s.skin.wind.value = v.wind;
  s.skin.spin.value = v.spin;
  const cam = s.near;
  cam.aspect = w / h;
  cam.position.set(0, 0, v.dist);
  const top = Math.asin(1 / v.dist);
  const look = top - (v.rise * Math.PI) / 180;
  const sideA = (v.side * Math.PI) / 180;
  cam.up.set(0, 1, 0);
  cam.lookAt(-v.dist * Math.tan(sideA), v.dist * Math.tan(look), 0);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  s.scene.updateMatrixWorld();
  s.renderer.setPixelRatio(1);
  s.renderer.setSize(w, h, false);
  s.renderer.render(s.scene, cam);
  const href = s.renderer.domElement.toDataURL('image/webp', 0.95);
  const toScreen = (o: THREE.Object3D): [number, number, boolean] => {
    const p = o.getWorldPosition(new THREE.Vector3());
    // facing us? (its outward direction against the line to the camera)
    const facing = p.clone().normalize().dot(cam.position.clone().sub(p).normalize()) > 0.05;
    p.project(cam);
    return [((p.x + 1) / 2) * w, ((1 - p.y) / 2) * h, facing];
  };
  const [sx, sy, facing] = toScreen(s.spot);
  const [ex, ey] = toScreen(s.spotEdge);
  return { href, spot: [sx, sy] as [number, number], spotR: Math.hypot(ex - sx, ey - sy), facing };
}

/** Jupiter close up, filling the frame; `children` gets where the Great Red Spot is on screen. */
export function JupiterNear({
  t,
  view,
  width,
  height,
  children,
}: {
  t: number;
  view: GlobeView;
  width: number;
  height: number;
  children?: (spot: { x: number; y: number; r: number; facing: boolean }) => React.ReactNode;
}) {
  const key = [t, view.dist, view.rise, view.side, view.turn, view.wind, view.spin, view.lean].map((x) => x.toFixed(4)).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pic = useMemo(() => viewPicture(t, view, width, height), [key, width, height]);
  return (
    <>
      <image href={pic.href} x={0} y={0} width={width} height={height} />
      {children?.({ x: pic.spot[0], y: pic.spot[1], r: pic.spotR, facing: pic.facing })}
    </>
  );
}
