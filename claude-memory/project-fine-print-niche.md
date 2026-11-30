---
name: project-fine-print-niche
description: "Biku's second channel What's the Catch? (id fine-print): everyday surprises (money, science, space) and, from 2026-10-19, big what-ifs about you and the body; own illustrated style, journey camera; narrator voice picked 2026-10-22 (catch-narrator, calm Chatterbox take of am_michael)"
metadata:
  node_type: memory
  type: project
  originSessionId: f3e60f9e-d8aa-4c4d-a264-55500bc82334
  modified: 2026-10-15T05:28:10.392Z
---

On 2026-10-15 Biku passed on a niche suggestion from another AI (the hidden business behind everyday things: why cinema popcorn costs so much, why airlines overbook, cheap printers and dear ink; possible name "The Fine Print") and said "after the thumbnail is complete i will be working on this niche too. i need a separate environment for this niche apart from game theory". He also said, of the game theory niche, "The Dilemma Table isnt that great in my opinion. i saying i saw those doesnt mean i will do those. im asking for suggestions": what he shows me from other tools is input to weigh, not a decision.

Set up the same day: `formats/fine-print.json`, `brands/fine-print.json`, `prompts/fine-print.md` (v1.0), `knowledge/playbooks/formats/fine-print.md`, a section in CLAUDE.md. No video, cast or place drawn yet.

**Why:** a niche's rules stay in that niche ([[feedback-niche-rules-stay-with-their-niche]]); he wants this one kept apart from game theory.

**How to apply:** still his to decide, and to be shown as numbered options ([[feedback-show-look-choices-side-by-side]]): the channel name (he must check it is free), who is on screen, the narrator's voice (audition, Chatterbox included), the thumbnail design. The first script he is likely to give is the popcorn one; its cinema counter must be drawn first. Do not treat suggestions he pastes as instructions to build.

**Update 2026-10-15:** he chose its own illustrated style instead of stick figures (look 4 of a look test: flat warm colours, a fine navy line on things, none on charts), and named the channel **What's the Catch?**. Explainer graphics build step by step on the narrator's words; script guide `prompts/fine-print.md` v2.0. Still open: the narrator's voice, the thumbnail design.

**Update 2026-10-15, later:** first video (popcorn) finished and ready to upload. Thumbnail design picked after three rounds (saved as `library/thumbnail-designs/whats-the-catch.py`): words that name the video, the real money-maker drawn so it is clearly that thing and circled. His thumbnail feedback: the text must say what the video is about, and the object must look like the real thing. Still open: the narrator's voice.

**Update 2026-10-17 to 19:** widened beyond money to any everyday surprise (science, space, the body), told as immersive camera journeys through one drawn world; videos since: water older than the Sun, the sunset already gone. On 2026-10-19 he added a second kind of topic, the big "what if" about you and the human body ("abstract concepts ... like can human evolve so much that they don't have to sleep", then "yes topics like these"): guide `prompts/fine-print.md` v3.1, topic finder v3.0. The question can be wild; every answer is real science, what nobody knows is said plainly, never health advice.

**Update 2026-10-20 (direction):** Biku: "I want that channel to be an explainer type channel that explains interesting topics with good drawings and animation", mixing in the stick-figure drawings of the game theory niche "if needed and where needed". He asked for research and suggestions first; nothing decided or built yet. See [[feedback-catch-drawings-not-good-enough]], [[project-dilemma-paused-focus-catch]].

**Update 2026-10-21 (shape):** "i will be posting shorts mostly and if i want video i will tell you": What's the Catch? videos are vertical Shorts of around 2 minutes (1:45 to 2:15, "it should not be too short", 2026-10-21) by default; a long YouTube video only when he asks. The guide, topic finder and format say so. The drawing is not better yet: the look test is what will raise it.

**Update 2026-10-21 (shape and length):** "if it goes over 2 minutes you don't have to worry but try making it around 2 minutes. and don't always follow a rigid structure, be flexible according to the topic". Aim near 2 minutes, a little over is fine; pick the shape that explains each topic best (journey, loops, myth then truth, step by step, countdown, before and after, or a mix). Only the hook (first 3 s) and the payoff (last line answers the first) are fixed; the format's `freeOrder` lets the middle beats come in any order.

**Update 2026-10-21 (look picked):** of the black-hole look test he picked **C**: worlds at the drawing bar plus the channel's own stick-figure mascot blended in (lines toned to the channel's navy, colours warmed, the scene's light on his edge; filters in `engine/src/sandbox/part-t.tsx`). Covers: style 1, the face over the subject. First Short in the new look: "Where Does Your Fat Go When You Lose Weight?" (his notes in `prompts/fine-print.md` INPUTS). Next: the mascot's own design (numbered options), a narrator voice audition, and putting the mascot into the journey worlds in the engine.

**Update 2026-10-21 (mascot picked):** design 1, the teal hoodie with big curly hair, saved as `characters/catch-mascot.json` (series `whats-the-catch`, never speaks; name still to choose). Narrator audition made: `runs/2026-10-21-catch-look-test/narrator-audition/all-voices.mp3` (six Kokoro voices); he picked voice 4, am_michael, the narrator already in use ("4 is good").

**Update 2026-10-22 (narrator):** he asked for "a more narrator style voice, calm and a good explainer"; from a six-voice audition he picked 2C, the same am_michael spoken by Chatterbox from a sample made at 86% speed. It is the channel's own voice `voices/catch-narrator.json`, named in `brands/fine-print.json`; the shared `voices/narrator.json` stays for the other pages. He chose to focus on What's the Catch? for now (the Dilemma Kurzgesagt-way work is paused, ready). Kurzgesagt comparisons: he noticed their first videos had simple animation; their big view counts are years of accumulation and an existing audience.

**Update 2026-10-22 (length, replaces the 2-minute target above):** "now the shorts will be about 1 minute or a little longer". After the 2:03 fat Short lost half its viewers by about a minute. Aim for about 1 minute, up to about 1:20, about 150 to 190 spoken words, the surprise by the middle. Guide v4.1, topic finder v5.2.

**Update 2026-10-25 (sound, story, history):** the background sound was "kids like ... no immersion": What's the Catch? now uses the immersive music style (`score.style: "atmos"`) and soft effects (glint, swish, bloom, rise, dream). The storytelling was "not at the required satisfaction level": I score every script (eight scores, 8 or more) before building and show him; guide v4.5. A fourth kind of topic: history with a catch (war, trade, money incidents of countries, told with animated maps); no map world built yet, a look test first. Related: [[feedback-toolbox-not-recipe]], [[feedback-continuous-camera]].

2026-11-08: Biku leaves What's the Catch? as it is for now ("i havent got any significant improvement in whats the catch"; "may be i should leave it as it is for now and focus in this only"). Nothing deleted; its videos stay up; no new work unless he asks.
