---
name: feedback-real-faces-style-2
description: "Rule Zero people get real faces in style 2 \"true to life\" (picked 2026-11-17); the featureless glowing-cell bodies are not the people any more"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-11-17T20:57:47.359Z
---

Biku, 2026-11-17, after the depth test: "I want with real faces, try faces". Of the three face styles (`runs/2026-11-16-mother-cells/look-test-faces.png`, `FaceLook` in `engine/src/explainer/FaceLook.tsx`): "1 and 2 looks good, I think 2 is fine", and asked whether this is how we draw from now on: yes, from the next Rule Zero video.

**Why:** featureless mannequin bodies gave a viewer nothing to feel and were the clearest gap against Kurzgesagt's polish; real faces with feeling (her smile, his amazement) made the scenes into moments.

**How to apply:** Rule Zero people in style 2: real proportions, almond eyes with lids and a crease, a shaded nose with nostrils, two-tone lips, soft shading kept inside the face, hair in locks, clothes in each person's colour (in that video the mother orange, her son blue, the green cap kept). Style 1 (warm and round) he also liked; keep it in reserve. Built 2026-11-18 as `RZPerson` (full body, front/three-quarter/side, poses, seven moods, six people) and shown to him (`runs/2026-11-16-mother-cells/look-test-people-*.png`). He caught turned faces first ("the focus section and the second image doesn't look good", then the turned smiling son "not looking good either"): a hair edge like a hood with a notch at the temple, a far brow and lash poking past the face, a sharp chin, an angry "focus", and a smile curling into a hook when turned. So look at every turned face large (three-quarter and side, each mood) before showing, not only the front. After those fixes he still said "the side faces look weird ... the eyes and the face": the real cause was the outline and the features turning by different rules, so the chin and mouth drifted apart and the eyes slid into their corners. The head is now one rounded shape that turns as a whole (`look-test-turned-faces.png` shows before and now). The cells show through an x-ray window when the story needs them. Related: [[feedback-depth-in-every-picture]], [[feedback-faces-hold-and-change-for-a-reason]], [[feedback-show-look-choices-side-by-side]].
