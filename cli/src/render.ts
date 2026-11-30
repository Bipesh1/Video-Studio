/**
 * Every command draws through this file. It keeps one hidden browser open for the whole
 * command instead of starting a new one for every picture (faster, and one scratch profile
 * instead of thousands), and it keeps all scratch files inside the project (see scratch.ts).
 *
 * Call `finishRendering()` when the command is done, or the open browser keeps it alive.
 */
import './scratch.js';
import { bundle as remotionBundle } from '@remotion/bundler';
import {
  openBrowser,
  renderMedia as remotionRenderMedia,
  renderStill as remotionRenderStill,
  selectComposition as remotionSelectComposition,
} from '@remotion/renderer';

type Browser = Awaited<ReturnType<typeof openBrowser>>;

/** A browser's first start after a fresh build can take a while on this machine. */
const PATIENCE_MS = 120_000;

/**
 * How the hidden browser draws: through ANGLE, so the graphics chip does the blurs and glows
 * instead of the processor alone. Biku found it made rendering fast on a Mac; on his Windows
 * laptop it rendered a test twice as fast with pictures the same to the eye (PSNR 46 dB), and he
 * made it the normal setting (2026-11-27). `STUDIO_GL=default` lets the browser choose again;
 * any other value (egl, swangle, swiftshader, vulkan) is passed on as it is.
 */
const GL_SETTING = process.env.STUDIO_GL ?? 'angle';
const GL =
  GL_SETTING === 'default'
    ? undefined
    : (GL_SETTING as 'angle' | 'egl' | 'swangle' | 'swiftshader' | 'vulkan');

let shared: Promise<Browser> | null = null;
const browser = (): Promise<Browser> =>
  (shared ??= openBrowser('chrome', GL ? { chromiumOptions: { gl: GL } } : {}));

export const bundle = remotionBundle;

export async function selectComposition(
  options: Parameters<typeof remotionSelectComposition>[0],
): ReturnType<typeof remotionSelectComposition> {
  return remotionSelectComposition({
    timeoutInMilliseconds: PATIENCE_MS,
    ...options,
    puppeteerInstance: await browser(),
  });
}

export async function renderStill(
  options: Parameters<typeof remotionRenderStill>[0],
): ReturnType<typeof remotionRenderStill> {
  return remotionRenderStill({
    timeoutInMilliseconds: PATIENCE_MS,
    ...options,
    puppeteerInstance: await browser(),
  });
}

export async function renderMedia(
  options: Parameters<typeof remotionRenderMedia>[0],
): ReturnType<typeof remotionRenderMedia> {
  return remotionRenderMedia({
    timeoutInMilliseconds: PATIENCE_MS,
    // The colours every player and video site expects (BT.709, standard range). Left to the
    // renderer's own default, the file is full-range, which some players show washed out.
    colorSpace: 'bt709',
    ...options,
    puppeteerInstance: await browser(),
  });
}

/** Close the shared browser. Safe to call when nothing was drawn. */
export async function finishRendering(): Promise<void> {
  if (!shared) return;
  const open = shared;
  shared = null;
  try {
    await (await open).close({ silent: true });
  } catch {
    // A browser that is already gone needs no closing.
  }
}
