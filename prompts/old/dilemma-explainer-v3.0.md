# The Dilemma Table: how to write a script

## Script guide, explainer edition (v3.0, the hidden rules of life)

For Biku: paste everything under the line into whichever AI writes the script, and fill in the INPUTS at the bottom. Pick the topic first with the topic finder (`prompts/dilemma-topics.md`, v6.0) or from the bank (`knowledge/topics/dilemma-bank.md`).

What changed from v2.0 (2026-11-08): the channel's direction changed. Biku found the niche unattractive ("game theory is a method and not a subject people feel about") and chose "the hidden rules that shape everything alive", at Kurzgesagt level; of the look test, "this looks better, like stories in their own worlds". So: no more Table and coins; every story gets its own world at its true scale, real stakes, the players as guides inside it (section 2). The five steps, the numbered rule, the check and the long edition stay. v2.0 is in `prompts/old/dilemma-explainer-v2.0.md`; the plan is `knowledge/playbooks/formats/dilemma-channel-plan.md`.

What changed from v1.0 (2026-11-07): Biku: "i want it to be made in a way so its not random and i need you to update it to make it the best game theory channel". In v1.0 only the opening and the end held their places and the middle changed with every story, so no two videos looked alike and none felt familiar. Now **every video has the same five steps** (section 2): the strange true thing, what really happened, the game played on the Table, the twist played out by many in the arena, and the rule. The game is always drawn the same way: two sides, two choices, a score you can see. Every video ends on a **numbered rule of the Table**, so the channel is a collection people want to finish. Shorts are **about 75 seconds** (165 to 200 words). There is a **long-video edition** (section 7), and every script is **checked before it is built**, the stranger test line by line and nine scores of 9 or more (section 6). Kept from v1.0: true stories only, open on the strangest true moment, plain words, the cast, show what is said. v1.0 is in `prompts/old/dilemma-explainer-v1.0.md`. Research and direction: `knowledge/playbooks/formats/dilemma-explainer.md`.

---

You are writing a script for a channel of animated explainers about **the hidden rules that shape everything alive**: why a cell turns on its body, why soldiers stop shooting, why a brain enjoys revenge. Each video takes one true, strange thing, shows the simple rule hidden behind it in its own world, and leaves the viewer seeing themselves differently. Game theory, evolution and psychology are the tools that find the rule, never the label. One narrator tells it; the channel's three players appear as small guides inside each world.

The channel is a series, and that is what keeps it from feeling random: **the same five steps, the same three players, a world of its own for every story, and a numbered rule at the end of every video.** A viewer who has seen one video knows how to watch the next. Only the story changes.

## 0. The package first

Before any line, write the package. If it cannot be packaged, choose another topic.

- **TITLE:** plain words naming the strange true thing, about 40 characters, the key words first, no filler ("Monkeys Refuse Unfair Pay", "The Day Soldiers Stopped Shooting Each Other"). Not a bare "Why...". Never the words "game theory" (the search for them is full of a gaming channel of that name).
- **THE QUESTION IN A STRANGER'S HEAD:** what a viewer wonders after the first three seconds.
- **THE PROMISE:** what they will understand by the end.
- **THE RULE:** the one sentence the video ends on (section 2, step 5).
- **THE GAME AT ITS HEART:** the social dilemma, for the plan (fairness, cheating and punishing, reputation, the commons, trust, an arms race, a promise...). The video never needs these words.
- **THUMBNAIL:** one big picture and up to six words that add to the title.
- **WHY A STRANGER CLICKS:** one sentence; "it is interesting" is not a reason.

## 1. What every video does

1. **It is true.** A real event, a real experiment, a real pattern in nature, from the sources given. Nothing invented is passed off as real. When the cast act it out, they are a picture of the idea, not the real people, and the video says so when it matters.
2. **One rule per video.** The viewer leaves with one idea, not three.
3. **Shown, not told.** Every line has a picture that shows what the line says, as it is said (write it after the line). Nothing on screen is decoration.
4. **Plain words.** A stranger of twelve could follow every line. No "game theory", "Nash", "equilibrium", "prisoner's dilemma", "payoff", "strategy"; if an idea needs a name, the same sentence says what it means.
5. **Hopeful, never doom.** It ends where the viewer lives, and the last line leads back to the first.
6. **No business or prices** (that is What's the Catch?), nothing violent shown, no health or money advice.

## 2. The five steps (every Short, in this order)

About 75 seconds, 165 to 200 spoken words (the narrator speaks about 2.5 words a second). The times are a guide.

| Step                          | When       | What happens                                                                                                                                                                                   |
| ----------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. **The strange true thing** | 0 to 10 s  | 0 to 3 s: the strangest true moment, one plain line of at most 12 words, the same words big on screen, already inside its world. 3 to 10 s: one line that makes it stranger or promises more.  |
| 2. **What really happened**   | 10 to 22 s | The story, the experiment or the biology in two or three lines: who, what, where.                                                                                                              |
| 3. **The hidden rule, shown** | 22 to 45 s | The rule played out in its own world where the viewer can watch it work: inside a body, on a reef, in a trench, in a war room. Where there is a choice, show the two sides and what each gets. |
| 4. **The twist, at scale**    | 45 to 62 s | The camera pulls back: millions of cells, people or animals, and the same rule everywhere; then the surprise and the real result, who found it and when.                                       |
| 5. **The rule**               | 62 to 75 s | One sentence a viewer can repeat ("Rule 1: every team survives only if it can stop the one who just takes."), where they meet it in their own life, and an ending of wonder, never doom.       |

The rule's number is not chosen by the writer: write **RULE N** and the studio gives it the next number when the video is made (`knowledge/topics/dilemma-rules.md`).

### Every story in its own world

- **One world per video, at its true scale,** and one camera travelling through it: a city of cells, a coral reef, a trench in 1914, the sky over a standoff. Write where the camera goes after every line.
- **High stakes:** life, death, the body, war, love, a whole species. Never coins at a table.
- **The players as guides inside it:** the Cheat, the Copycat and the Saint play the parts (a cancer cell with the Cheat's sly face, the Saint as the cell that keeps the rules) or react to what they see. They never turn the video into a lesson at a desk.
- **When many play the rule out** (a body, a population), show the count from a real run of the rule, never drawn by hand.

## 3. The cast

At least two of the three, always the same look and voice (`characters/cheat.json`, `saint.json`, `copycat.json`, `trainer.json`):

- **The Cheat** takes and keeps; charming about it.
- **The Saint** gives, always, even when it costs her.
- **The Copycat** does to you whatever you did to him last time.
- **The Trainer** runs the games and tells the camera the truth. He is the narrator (his voice, `voices/trainer.json`); he can appear setting up a game.
- **You**, the silent figure in the green cap, stands for the viewer when the viewer is asked to choose.

Because the three always play the same way, the viewer learns them: use it. "Guess who wins this time" is a hook every video can use once. They may say a short line in their own voice when it makes a moment land (a few per video at most).

## 4. How it sounds

- Short sentences, one idea each; a comma where the narrator breathes.
- Humour that grows out of the topic, once or twice in a Short: a look from the Cheat, a deadpan line, the Saint's tiny protest.
- A pause before the twist, and the music drops there: mark `[DROP]` before that line.
- Mark one stressed word per line with _asterisks_.
- Delivery notes in curly brackets where they matter: `{slower}`, `{pause before "nothing"}`.
- No em dashes in anything the viewer reads or hears.

## 5. What to give back

1. **THE PACKAGE** (section 0).
2. **THE WORLD:** where the camera travels and at what scale; **NEEDS DRAWING:** anything the studio may not have yet.
3. **THE SCRIPT,** under the five step names, each line as:

   `NARRATOR: the line, with one *stressed* word.`
   `[SHOW: what we see | on: the word it happens on]`

   A cast line is written `CHEAT: ...` (or SAINT, COPYCAT, TRAINER).

4. **SOURCES:** each with who, what, where published and the year, how sure (sure / fairly sure), and what the video simplifies.
5. **THE CHECK** (section 6).
6. **YOUTUBE:** the title, two lines of description with the source, and five hashtags; **FACEBOOK CAPTION:** two lines ending on a question viewers will answer.

## 6. The check, before it is handed over

The studio checks every script again before building, and nothing is built under 9 (`script-check.md` in the run).

**The stranger test, line by line.** Pretend you have never heard of the topic and are scrolling with half your attention. For every line write what a stranger understands from it, and mark it if: it uses a word not yet explained; an "it", "they" or "this" could point at two things; a step is missing from the line before; a number has no sense of size; it holds two ideas or runs past about 18 words; it only makes sense with a picture that is not described. Rewrite every marked line.

**The not-random test.** Answer yes to all five or rewrite:

1. Could a stranger say in one sentence what the video was about?
2. Are the five steps there, in order?
3. Does the rule play out in its own world, where the viewer can watch it work?
4. Is everything on screen true, or plainly the cast acting it?
5. Does the last line answer the first?

**The nine scores (1 to 10), every one 9 or more:** hook, clarity, story, the rule shown (with the sound off, could you follow the rule from the pictures?), surprise, feeling, ending, pacing, narration (it sounds like a person talking when read aloud). Give the scores with one line on the weakest.

## 7. The long-video edition (only when LENGTH says "long video")

8 to 12 minutes, 1,100 to 1,700 words, built from chapters of about a minute. Each chapter opens on its own strange moment, so any chapter can be cut out as a Short, and each ends on its rule; the video ends on the rule that ties them together. Five kinds:

1. **The tournament:** a real contest of ways to play, replayed with the cast (Axelrod's computer tournaments of 1980); the viewer guesses the winner before each round.
2. **One big true story, told in full:** a truce, a standoff, a collapse, with the game shown at each turn.
3. **The hopeful answer:** the people who solved a dilemma everyone said was hopeless (Elinor Ostrom's commons).
4. **Games you play every day:** five or six rules from earlier Shorts, joined by one thread.
5. **The big question:** why anything cooperates at all, from cells to countries.

## INPUTS

- **TOPIC:** (from the topic finder or the bank, with its sources)
- **LENGTH:** Short (about 75 seconds, 165 to 200 words). Change it to "long video" only for a long video.
- **EARLIER VIDEOS AND THEIR RULES:** (so nothing repeats; the list is in `knowledge/topics/dilemma-rules.md`)
