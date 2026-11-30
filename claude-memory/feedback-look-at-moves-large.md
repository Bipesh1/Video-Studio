---
name: feedback-look-at-moves-large
description: Biku caught a sliding chair and a stuck arrow that I had passed as ok; look at frame strips of body moves at a readable size
metadata:
  node_type: memory
  type: feedback
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-10-12T17:16:47.307Z
---

Biku, 2026-10-12, on part 1 of Tape 01 (The Smoke): "the chait moves with teh copy cat adn teh arrrow pointed to copy cat doesnt move with copy cat in part 1". The Copycat walked in and his chair slid along with him; the label's arrow stayed pointing where he had been.

**Why:** both faults were visible in the self-check's frame strips, which I had marked "ok" after viewing fifteen strips stacked into one small picture. At that size a chair moving is invisible. (That this is why they got through is my own finding; he only named the two faults.)

**How to apply:** before marking a strip "ok" in a part's look file, open every strip that crosses a move of the body (walking in, sitting, standing up, taking a thing) one or two to a picture, large enough to see chairs, hands, feet and arrows. Check that things which should stay still do, and things that should follow do. Both faults themselves are fixed in the builder (lesson L-0041).

**It happened again (2026-10-13, my own catch, not his):** in the plain-words Smoke part 1 the Cheat "took" his coin by bowing his head to the table while the coin jumped to the floor. I had passed that strip in the first render, twelve frames to a picture, where each figure is a few dozen pixels. The self-check's strips are too small for any move of a hand or a thing. So for every strip named `-move-`: cut the frames of that move from the preview with ffmpeg, cropped to the person and enlarged (about 8 frames, each at least 600 px tall), and look at that before writing "ok".

**And again (2026-10-31, Biku, What's the Catch? Haiti Short, on a frame of the Paris office): "the sitting position don't match".** I had drawn the chair and desk by eye in metres, and passed it from frames a third of full size. Any person with furniture: open at full size before passing, seat them on the studio's `Chair`, and size what they sit at in their own head units (also in `knowledge/playbooks/formats/fine-print.md`).
