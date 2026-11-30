import { createContext, useContext } from 'react';

/**
 * The toned look (What's the Catch?, look 2, picked by Biku on 2026-10-22 after the study of
 * Kurzgesagt in knowledge/playbooks/kurzgesagt-study.md): filled shapes have no outline, each is
 * drawn in tones of its own colour, a shadow on the side away from the light and a lit edge on
 * the side toward it. Limbs stay lines, as they are what a stick figure is made of. Off unless a
 * picture turns it on with `<TonedContext.Provider value>`, so every other look is unchanged.
 */
export const TonedContext = createContext(false);

export const useToned = () => useContext(TonedContext);

/**
 * Pencil shading in the shadows (the p5.brush look test of 2026-11-08, Biku: "yes do that"): the id
 * of an SVG pattern of hand-drawn hatching that a picture defines, laid by multiply over the shadow
 * tone of every toned shape. Off unless a picture provides it, so every other look is unchanged.
 */
export const HatchContext = createContext<string | null>(null);

export const useHatch = () => useContext(HatchContext);

/**
 * How finely a toned figure is drawn (the Dilemma players' look test, 2026-11-08, Biku: "lets
 * try"). 0: as before. 1: soft light and shade instead of one hard shadow strip, and a soft
 * shadow under the chin. 2: also detail: strands in the hair, colour in the cheeks, a glint on
 * glasses, creases at elbows and knees. 3: also fuller bodies: bare arms and legs as shaped
 * limbs, sleeves and trouser legs that taper, a little more breadth at the shoulders. Off (0)
 * unless a picture provides it, so every other look is unchanged.
 */
export const FinishContext = createContext(0);

export const useFinish = () => useContext(FinishContext);

/** How much lighter the lit edge of a toned shape is than its colour. */
export const TONED_LIGHT = 0.3;
