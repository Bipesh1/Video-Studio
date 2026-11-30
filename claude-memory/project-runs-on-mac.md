---
name: project-runs-on-mac
description: "Biku cloned the studio onto his brother's Mac and got it running after updating what was needed; he is considering buying a MacBook (2026-11-27)"
metadata:
  node_type: memory
  type: project
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-11-30T18:07:03.886Z
---

2026-11-27: Biku said the project runs on his brother's Mac ("i have tried it on my brother's laptop by cloning the project, by updating the thing needed on mac"). He is considering replacing his Windows laptop (i7-1065G7, 16 GB, MX230; renders 13-32 min a part, voice 8-20 min a part) with a MacBook.

**Why:** his laptop is the bottleneck on every round of fixes; he asked whether a better laptop would make better videos.

**How to apply:** if he moves to a Mac, expect the Windows-only bits to need switching (scripts that name "F:/Video Studio", the PowerShell stay-awake helper, which becomes `caffeinate`); a Claude Code session on his brother's Mac made those changes there and they were never pushed back (2026-11-27); take them from the brother's copy if it still exists, else redo them. Advice given: MacBook Pro (not Air, it throttles on long renders), a Pro/Max chip, 24-36 GB+ memory, 1 TB storage. See [[project-drive-c-nearly-full]], [[feedback-heavy-jobs-alone]].

Later the same day: on the Mac the renderer was fast after switching it to ANGLE graphics; tried here it rendered twice as fast with the same pictures, and he made it the default (`cli/src/render.ts`, `STUDIO_GL=default` undoes it). He ordered a MacBook Pro M6 with 16 GB and 1 TB on 2026-11-27 (24 GB was over his budget); 16 GB is enough if heavy jobs stay one at a time. When it arrives: ask what he changed on his brother's Mac, move the studio, one test run.

**2026-11-30: he works on the Mac from now on** ("i will be working on mac from now on"). Before the move, everything was pushed to GitHub: all the code, SETUP.md (the Mac setup, step by step), these notes in `claude-memory/`, and the Jupiter voices for parts 1 to 5 (`.gitignore` lets through only that run's `voice.wav`, `timings.json`, `voice.hash`). Not carried: the rendered videos, stills and other runs' media. Rebuild Jupiter parts 1 to 5 on the Mac from the voices with `--time --sound --video`; never `--voice` (a new take would sound different). First job on the Mac: the port in SETUP.md section 9, then a test render.

**Do the Mac changes on the Mac, not before** (Biku, 2026-11-27: "dont make it here. you will do it when i buy the mac"; his brother's copy is out of reach). Windows-only spots found so far: `audio/src/studio_audio/chatterbox.py` (venv path `Scripts/python.exe`; on a Mac `bin/python`), `cli/src/system.ts` (runs commands through powershell.exe when on Windows), `.cache/stay-awake.ps1` (on a Mac, `caffeinate`), run scripts like `plan.py` that name `F:/Video Studio`, and the voice worker's device (CUDA or CPU; try Apple's MPS).
