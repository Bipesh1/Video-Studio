---
name: project-drive-c-nearly-full
description: "Biku's drive C is small and was 95% full; keep everything Video Studio writes or downloads on drive F"
metadata:
  node_type: memory
  type: project
  originSessionId: ed05c75e-3f15-4985-9a17-83b7a4ab8a60
  modified: 2026-10-06T10:08:07.627Z
---

Biku's drive C is 237 GB and was 95% full (13 GB free) on 2026-10-06. Drive F (the project drive) has over 400 GB free.

**Why:** Biku noticed C filling up and asked why, since the project is on F. Renders had left about 16 GB of browser-profile and bundle folders in the Windows temp folder on C. Biku deleted them by hand and stopped me from scanning C while doing it.

**How to apply:** Put scratch files, downloads, models and caches on F inside the project (`.cache/`, ignored by git), not in the system temp folder or the home folder. Draw commands must go through `cli/src/render.ts` / `cli/src/scratch.ts`, which do this. Before a big download or a long batch of renders, say where it will be stored. Do not run slow whole-folder scans of C; ask or use a light listing. See [[user-biku]].
