/**
 * `npm run paint`: paints the far background of one of the Dilemma channel's worlds in
 * watercolour with p5.brush (look 3 of the test of 2026-11-08, made the channel's standard on
 * Biku's yes). The picture is painted once, in headless Chrome on the software graphics card
 * (a few minutes), and laid behind the sharp drawings of every shot in that world.
 *
 * Options:
 *   --world=cells        which world (its colours: `worlds.painted.<world>` in styles/dilemma/tokens.json;
 *                        `_group` takes them from another group, `_layer` paints another world's recipe)
 *   --seed=30            another seed paints another arrangement
 *   --out=<file>         default engine/public/textures/dilemma-<world>-back.png
 *
 * The painter and its own packages live in tools/brush (installed once with
 * `npm install --prefix tools/brush`, kept apart from the studio's packages). Its scratch browser
 * profile lives in .cache/tmp and is deleted when it ends.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { projectRoot } from './system.js';

const args = process.argv.slice(2);
const arg = (name: string) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
const world = arg('world') ?? 'cells';
const seed = Number(arg('seed') ?? 30);
const out = path.resolve(
  projectRoot,
  arg('out') ?? path.join('engine', 'public', 'textures', `dilemma-${world}-back.png`),
);

type Tokens = Record<string, unknown> & {
  worlds?: { painted?: Record<string, Record<string, string>> };
};
const tokens = JSON.parse(
  readFileSync(path.join(projectRoot, 'styles', 'dilemma', 'tokens.json'), 'utf8'),
) as Tokens;
const names = tokens.worlds?.painted?.[world];
const groupName = tokens.worlds?.painted?.[world]?._group ?? world;
const group = tokens[groupName] as Record<string, string> | undefined;
/** The recipe in the painter: the world's own, or another world's (`_layer`). */
const layer = tokens.worlds?.painted?.[world]?._layer ?? world;
if (!names || !group) {
  console.error(`No painted world "${world}" in styles/dilemma/tokens.json (worlds.painted).`);
  process.exit(1);
}
const colours: Record<string, string> = {};
for (const [role, key] of Object.entries(names)) {
  if (role.startsWith('_')) continue;
  const value = group[key];
  if (!value) {
    console.error(`The colour "${key}" is not in the "${groupName}" group of the tokens.`);
    process.exit(1);
  }
  colours[role] = value;
}

/** Remotion's own headless Chrome, wherever its folder put it. */
function findChrome(dir: string): string | null {
  if (!existsSync(dir)) return null;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) {
      const found = findChrome(p);
      if (found) return found;
    } else if (/^chrome-headless-shell(\.exe)?$/.test(name)) return p;
  }
  return null;
}
const chrome = findChrome(path.join(projectRoot, 'node_modules', '.remotion'));
if (!chrome) {
  console.error('No headless Chrome found: render anything once (npm run sheets) to fetch it.');
  process.exit(1);
}

const brushDir = path.join(projectRoot, 'tools', 'brush');
if (!existsSync(path.join(brushDir, 'node_modules', 'p5.brush'))) {
  console.error('The painter is not installed yet: npm install --prefix tools/brush');
  process.exit(1);
}
const page = pathToFileURL(path.join(brushDir, 'paint.html'));
page.search = `?layer=${layer}&seed=${seed}&c=${encodeURIComponent(JSON.stringify(colours))}`;
const profile = path.join(projectRoot, '.cache', 'tmp', `paint-${process.pid}`);
mkdirSync(path.dirname(out), { recursive: true });
rmSync(out, { force: true });

const started = Date.now();
console.log(`Painting the ${world} background (a few minutes on the software graphics card)...`);
spawnSync(
  chrome,
  [
    '--headless',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    // Painting takes minutes; without these the graphics watchdog kills the page.
    '--disable-gpu-watchdog',
    '--disable-hang-monitor',
    '--hide-scrollbars',
    '--default-background-color=00000000',
    '--window-size=1080,1920',
    '--virtual-time-budget=15000',
    '--allow-file-access-from-files',
    `--user-data-dir=${profile}`,
    `--screenshot=${out}`,
    page.href,
  ],
  { stdio: 'ignore', timeout: 15 * 60 * 1000 },
);
rmSync(profile, { recursive: true, force: true });
if (!existsSync(out)) {
  console.error('The painting did not finish.');
  process.exit(1);
}
console.log(
  `  ${path.relative(projectRoot, out)} (${Math.round((Date.now() - started) / 1000)} s)`,
);
