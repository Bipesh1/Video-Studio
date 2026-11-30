import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

/**
 * The pencil hatching painted once with p5.brush (`.cache/brush-test/paint.html`, layer `hatch`),
 * as an SVG pattern a picture can lay into its shadows (look test of 2026-11-08, Biku: "yes do
 * that"). `w` and `h` are the size of one tile in the user units of the shapes that use it, so the
 * lines keep one spacing on screen whatever the picture's scale.
 */
export function HatchPattern({ id, w, h }: { id: string; w: number; h: number }) {
  const src = staticFile('textures/dilemma-hatch.png');
  const [handle] = useState(() => delayRender(`hatch ${id}`));
  useEffect(() => {
    const img = new Image();
    img.onload = () => continueRender(handle);
    img.onerror = () => continueRender(handle);
    img.src = src;
  }, [handle, src]);
  return (
    <defs>
      <pattern id={id} patternUnits="userSpaceOnUse" width={w} height={h}>
        <image href={src} width={w} height={h} preserveAspectRatio="none" />
      </pattern>
    </defs>
  );
}
