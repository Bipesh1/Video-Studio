---
name: feedback-smooth-within-a-subject
description: Within one subject the camera and every movement run on smoothly across shot boundaries; a hard cut only when a different subject is shown and no camera move can join them
metadata:
  node_type: memory
  type: feedback
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-11-22T21:18:51.586Z
---

Biku, 2026-11-22, of the plague Short's "killed up to half of all people across Europe, Asia...": "even in the same frame there is no continuation, it just skips and shows few people which kills the smoothness. until a different subject or frame is shown it should be smooth in one movement or camera movement. it can go from one subject to another like from body to cell in one camera movement ... this smoothness should always be kept where feasible. If it's not feasible then only another frame or scenario should be shown directly without smoothness."

The cause was the studio, not one drawing: when a line was split into two shots, the second shot reset its camera and every kept movement jumped to its end (the shadow over the crowd finished at once, so half the people vanished in a cut).

**Why:** a jump inside one picture reads as a mistake and breaks the spell; a cut is only invisible when the subject changes.

**How to apply:** the plague world's `PlaguePicture` lays every shot of the part on one clock (`timeline` in `engine/src/explainer/PlagueWorld.tsx`, fed the earlier shots by `ShotPicture`): same place carries on from where the camera was, a `from` equal to the last stop flies there (through a round door into another place), only another place with no `from` is a hard cut, and kept things go on from when they arrived. New worlds should take the same timeline. When planning, join subjects by a camera move (into, out of, through) wherever one can carry the eye; cut only when nothing can. Related: [[feedback-continuous-camera]], [[feedback-not-a-picture-turned-video]].
