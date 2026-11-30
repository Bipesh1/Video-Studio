---
name: feedback-own-brand-and-stay-awake
description: "Reference videos Biku shows are for the level of polish, never a look to copy; and during long jobs keep the laptop awake with a self-ending helper, not by changing his settings"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-10-19T05:02:43.537Z
---

Biku, 2026-10-19, showing Kurzgesagt shorts as an example of refined animation: "don't make it the same as shown", then "don't make the animation design same as I showed, we should have our own brand".

**Why:** he wants the channel to be recognisably his, not a copy of a famous one.

**How to apply:** take only the craft from a reference (light and shade, depth, motion that never stops, glow, small details), keep our own colours, shapes and rules (no faces on objects in What's the Catch?), and say plainly what is not being copied. Show numbered look options before building on a new look ([[feedback-show-look-choices-side-by-side]]).

Same day, on the laptop sleeping during renders, of two options (a self-ending "stay awake" helper while I work, or changing Windows' sleep setting) he chose the helper: "a would be better". **How to apply:** at the start of a long job (voices, renders, a whole video), run a PowerShell helper that calls SetThreadExecutionState([uint32]2147483649) (a plain 0x80000001 is read as a negative number and fails, which happened once) and ends by itself (a time limit, or the file `.cache/stay-awake.stop`); never change his power settings. He first stopped an attempt that ran before he had answered, so ask once, then do it.
