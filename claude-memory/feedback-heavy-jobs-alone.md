---
name: feedback-heavy-jobs-alone
description: run voice (Chatterbox) and render jobs one at a time, never alongside tests or another heavy job; check no worker is left running
metadata:
  type: feedback
---

Run heavy jobs one at a time on Biku's laptop: the Chatterbox voices (several GB, about a minute a line) and video renders. Never start tests or a second heavy job beside them, and after a failed or stopped job make sure no worker is left running before starting again.

**Why:** 2026-10-16 his laptop froze ("what are you doing?? ... why is my laptop hanging. and this didnt happen before"): a failed voice job had left its worker running, a second started beside it, and the tests ran too. He then said "go and use resource wisely".

**How to apply:** start one heavy job, watch it with a light check (a file count every 30 s, not a CPU sampler every few seconds), and run the next only when it is done. The worker now ends with its parent ([[project-fine-print-niche]] unrelated); still check. Tell him plainly how long a job will take before starting it.
