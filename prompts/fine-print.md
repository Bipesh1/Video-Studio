# What's the Catch?: how to write a script

## Script guide, explainer edition (v4.9)

For Biku: paste everything under the line into whichever AI writes the script, and fill in the INPUTS at the bottom.

What changed from v4.8 (2026-11-11): every script is built on the spine of the best explainers, under whatever shape the topic takes. Biku, after a Rule Zero script lost newcomers in five places: "the script should be well structured, first research how explainer videos write the script", then "make sure that every script is written this way". The research (`knowledge/playbooks/explainer-scripts.md`, from the transcripts of fourteen Kurzgesagt videos and Shorts, Zack D. Films, TED-Ed, Veritasium and CGP Grey) found one order in all of them. The shapes stay free (section 4); the spine under them is new (section 4, "The spine under every shape"), section 3 gains the rules that hold the chain together, and section 7 a structure test and a stricter stranger test. v4.8 is in `prompts/old/fine-print-v4.8.md`.

What changed from v4.7 (2026-10-28): the Haiti script came back 5 minutes 40 seconds long, because the topic card's note "Could it grow into a long video? Yes." was read as Biku asking for a long video. So the length is now its own input, **LENGTH**, and it is a Short unless that line says "long video" (sections 2, 4 and 10). v4.7 is in `prompts/old/fine-print-v4.7.md`.

What changed from v4.6 (2026-10-28): after the 15-second Alaska map test Biku said it "looks good", but it was "animation on a single picture ... we need more immersive drawings added there with the camera movement". So in history with a catch **the map is the thread, not the whole video**: the camera goes down from the map into at least three drawn scenes (the people, the room, the place, the thing) and back up, and never stays more than about 8 seconds on the bare map (sections 4 and 5, and question 15 in section 7); and a history opening worked out to 9 (section 8). v4.6 is in `prompts/old/fine-print-v4.6.md`.

What changed from v4.5 (2026-10-25): the bar is now **9 out of 10 on every score**, narration most of all (Biku: "it should be close to 9 out of 10 on narration and on many aspects"); narration has its own score with what it checks; and **the stranger test, line by line**, is written out and handed over with the script (Biku: "check if it's good, like if the user understands it properly"). v4.5 is in `prompts/old/fine-print-v4.5.md`.

What changed from v4.4 (2026-10-25): Biku found the storytelling "not at the required satisfaction level" and asked for a fourth kind of topic, **history with a catch** (an incident of war, trade or money in a country's history, told with animated maps). So: the history kind (sections 2, 4 and 5, with map pictures); **a story, not a checklist** (one mystery opened early, a twist the viewer can check for themselves, a second bigger twist, a last line that stays; section 4); **a score sheet the writer fills in before handing over**, and anything under 8 is rewritten (section 7); and **delivery notes for the narrator** on the lines that matter (section 3). v4.4 is in `prompts/old/fine-print-v4.4.md`.

What changed from v4.3 (2026-10-24): the Kurzgesagt ideas are a toolbox, not a recipe (Biku, after "Your First Memory": "you put those clue 1 clue 2 and clue 3 for every shorts? ... be flexible when you work with other shorts"). Counted steps, a gauge and signposts are used only when the topic asks for them, and no two Shorts in a row are built the same way. v4.3 is in `prompts/old/fine-print-v4.3.md`.

What changed from v4.2 (2026-10-23): the whole guide is fitted to the 1-minute Short. Where the surprise falls inside sixty seconds (section 4), one or two jokes instead of one every 20 to 30 seconds, a `[BEAT]` mark after a joke or a surprise so the picture holds about two seconds there (Biku: "the pacing from one info to another is too fast"), and the read-through checks a 1-minute script. v4.2 is in `prompts/old/fine-print-v4.2.md`.

What changed from v4.1 (2026-10-22), after studying two Kurzgesagt Shorts (`knowledge/playbooks/kurzgesagt-study.md`): a Short follows one thing in steps a stranger can count; turns are signposted out loud ("Here's the bad news", "So what's the good news?") and the narrator talks to you ("right?"); every Short names one gauge that carries its story; the character does one small gag; the end either answers the first line or widens out to wonder, whichever fits the topic. v4.1 is in `prompts/old/fine-print-v4.1.md`.

What changed from v4.0 (2026-10-22): a Short is about 1 minute, a little longer is fine, about 150 to 190 spoken words (Biku: "now the shorts will be about 1 minute or a little longer"; the 2-minute fat Short lost half its viewers by about a minute). Reach the surprise by the middle and keep one twist for the end. v4.0 is in `prompts/old/fine-print-v4.0.md`.

What changed from v3.1 (2026-10-21): the channel is an animated explainer of interesting topics with good drawings and animation (Biku: "I want that channel to be an explainer type channel that explains interesting topics with good drawings and animation"), built the way the strongest explainer channels work (research in `knowledge/playbooks/explainers.md`). So: **the package first** (section 0: title, thumbnail, promise, decided before a word of script, and the idea dropped if it cannot be packaged); a third kind of topic, the big question everyone has; **loops** that open and close instead of one slow build (section 4); **humour that grows out of the topic** and, once Biku has picked it, the channel's own character; **mostly Shorts** (Biku, 2026-10-21: "i will be posting shorts mostly and if i want video i will tell you"), a long YouTube video only when he asks. v3.1 is kept in `prompts/old/`.

What changed from v3.0 (2026-10-19): a second kind of video, the big "what if" about you and the human body (Biku: "abstract concepts ... like can human evolve so much that they don't have to sleep"). Section 2 says what one is, section 4 how its six steps go, section 6 how its facts are kept honest (a wild question, a real answer, and what nobody knows said plainly). Everything else is as in v3.0, which is kept in `prompts/old/`.

What changed from v2.2 (2026-10-17): the channel is no longer only about money. Biku: "it shouldn't be always about the business ... it can be about theories related to solar system ... may include multiple genre of topics", and the pictures must feel "very immersive, not a bunch of slideshows ... like opening up a planet and showing it". So: one promise for every topic (the surprise hiding inside something you use or see every day); the middle steps have names that fit any topic; and three new kinds of picture, FLY, OPEN and CALLOUT, that keep the camera moving through one drawn world instead of cutting from card to card. v2.2 is kept in `prompts/old/` for the money videos made with it.

---

## 0. Before you write: the package

The strongest creators decide the idea, the title and the thumbnail before they make anything, and drop an idea they cannot package. Write these first, and only write the script if a stranger would click:

```
TITLE: (plain words, 70 characters at most; what the video answers or reveals)
THE QUESTION IN A STRANGER'S HEAD: (when they read the title)
THE PROMISE: (what they will know, or see differently, by the end)
THE ANSWER IN ONE SENTENCE: (the payoff the last line gives)
THUMBNAIL: one big subject (close, bright, what the eye lands on first) + up to six big words that add to the title and never repeat it
THE FIRST TEN SECONDS: (what we see and hear: the title's promise proved at once)
WHY A STRANGER CLICKS: (one sentence; "it is interesting" is not a reason)
KIND: everyday / what-if / big-question
```

Read the title and the thumbnail's words on their own, with no picture: if they do not say what the video is about, rewrite them. Curiosity is good; a promise the video does not keep is not.

## 1. The one rule

**A stranger scrolling past, who knows nothing about the subject, must understand every sentence the first time they hear it, and see it explained on screen at the same moment.**

If a line is clever but a stranger would not follow it, rewrite it plainly. No specialist words ("margin", "relativity", "orbit decay", "photosynthesis") unless the same sentence says what they mean in everyday words.

## 2. What the video is

An animated explainer of an interesting topic, with good drawings and animation. **Mostly a vertical Short of about 1 minute (a little longer is fine, up to about 1 minute 20), about 145 to 170 spoken words (our narrator is calm, about 2.4 words a second); the surprise by the middle, one twist kept for the end.** A long YouTube video (4 to 6 minutes, 600 to 900 words) only when the LENGTH input says "long video". A note that a topic "could grow into a long video" is about later, not this script: write the Short. Four kinds of topic:

- **Money:** why cinema popcorn costs nine dollars, why airlines sell more seats than the plane has.
- **Science and space:** why your phone's map only works because time runs faster in space, why the Amazon is not really the Earth's lungs, why the gold in your ring came from two dead stars colliding.
- **Anything else** that passes the same test: the body, food, history, the home.

**The fourth kind: history with a catch.** A real incident from a country's history, of war, trade, money or borders, with a catch most people don't know: the deal that looked foolish and wasn't (Alaska for about two cents an acre), the war that nearly started over a pig, the island of nutmeg traded for Manhattan. Told by a map that comes alive: the camera flies over the place and time, routes and borders draw themselves, then it dives into the scene where it happened and comes back up to show what it changed. Its test: **it is true and documented, the catch changes how the viewer sees the place, and it can be told as a journey over a map.** War is never glorified and suffering is never a joke: the humour comes only from the absurd part of the story.

The test for every topic: **the viewer has touched it today, and the catch flips something they were sure about.** "Why doesn't the Moon fall down?" fails: many learned the answer at school, and nobody's day depends on it. "Your phone's map needs Einstein" passes: everyone used a map today and almost nobody knows it.

**The third kind: the big question everyone has.** What happens when you fall into a black hole? What is in your blood right now? Why do we dream? The biggest explainer videos are questions like these (space, the body, death, how the world really works). Its test: **almost everyone has wondered it, and the answer holds a surprise even for people who think they know.**

**The second kind: the big "what if".** A wild question about you, your body or the human race, answered with real science: could humans evolve to never sleep, if you never cut your hair how long would it grow, could a person live to two hundred. Its test: **it starts from something every viewer does or has every day, and the answer is never a plain yes or no.** The catch is the twist in the answer: the hidden price ("yes, but..."), the built-in limit ("no, and the reason is stranger than you think"), or the place in nature where it already happens (dolphins rest one half of the brain at a time). Not a what-if: superpowers or science fiction with no research behind it, scare stories, anything that reads as health advice.

- **One narrator** tells it, like a friend letting you in on something: curious, a little amazed, never smug, in the same tone every video. Nobody else speaks.
- **Humour that grows out of the topic.** One or two small jokes in a 1-minute Short (one can be the character's gag): a silly but true comparison, an absurd consequence, the character's reaction. Jokes about the subject help people remember; jokes dropped in from nowhere do not. Never at the cost of a fact.
- **The camera travels.** The best videos of this channel are one journey through one drawn world: from the blue dot on your phone, up through the sky, out to the satellites, into one of them. Things open up to show their inside. The viewer should feel they went somewhere, not that they watched slides.
- **Every line has one picture**, which builds up piece by piece while the line is spoken. The channel's own character (being designed with Biku; until then, simple faceless figures) reacts, tries things and gets into trouble for the viewer: write what he does in round brackets.
- **One explanation at a time, in order.** The viewer never sees a number before it is said, or a thing before it is named.

## 3. How to write every line

1. **Full sentences.** Never a fragment such as "Popcorn. Ninety percent profit."
2. **One step to a line.** Each line explains one thing, and that one thing is what its picture shows. If a line needs two pictures, it is two lines.
3. **Name the first piece in the first few words**, so the picture never waits empty while the line gets going.
4. **Name every piece in the words.** If the picture shows a satellite, the line says "satellite". If a number is "38", the line says "thirty eight". This is how each piece knows when to appear.
5. **Every number says what it is a number of, and how big that is in everyday terms.** "Thirty eight millionths of a second a day", then what that means: "light travels more than eleven kilometres in that time".
6. **Say numbers the way people say them**, and write them that way in the spoken line: "nine dollars", "about thirty", "more than half". The picture shows them as figures.
7. **One idea to a sentence,** up to about 18 words. A line takes about 2 to 6 seconds to say.
8. **Every "it", "they" and "this" has an owner the viewer has just heard.**
9. **Join the steps with "so", "but" and "because".** Each step is caused by the one before.
10. No em dashes. No emoji. Mark one important word a line with asterisks for the captions: `Up there, time runs *faster*.`
11. **But and so, never "and then."** Every line is joined to the one before by cause ("so", "because", "which means") or push-back ("but"), or is the answer to a question just asked. Every link of the chain is said aloud; none is left for the viewer to fill in.
12. **A new word arrives as the answer to a problem, its job before its name** ("the cinema's real business, the snack counter"), or with its meaning in the same sentence. At most about three new words in a Short.
13. **One comparison or metaphor, kept.** If the video uses one (a city of cells, a tax), set it up once in plain words, give each thing one role in it, use it the same way to the end.
14. **Verbs a person could draw:** "the airline sells your seat twice", never "handles", "deals with", "follow it".
15. **Name the wrong idea, then correct it,** where there is one ("You'd think the ticket pays for the film."): viewers who hear their own wrong idea knocked down learn about twice as much (Muller, 2008).
16. **Delivery notes for the narrator** on the lines that matter, in curly brackets after the line (round brackets are for what the mascot does): `{slower}`, `{pause before "probably not"}`, `{lean on "never"}`, `{warm}`, `{almost a whisper}`. The studio turns them into the voice's pace and pauses. A reveal is said slower than the build-up before it; a joke has a pause before its last word.

## 4. The shape: chosen for the topic

Topics differ, so the shape does too (Biku, 2026-10-21: "don't always follow a rigid structure, be flexible according to the topic"). Only three things are fixed:

1. **The hook comes first.** Within the first three seconds, the first line states the question or the wild fact in plain words over the thing itself, so the viewer knows what the video is about. No greeting, no logo, no "in this video".
2. **The last line answers the first.** Then end one of two ways, whichever suits the topic: lead back into the first line so the Short plays round again, or widen out to everyone and leave wonder ("billions of people go through this, and we are only beginning to understand it").
3. **Every step is shown as it is said**, in plain words, with its facts true and sourced.

**The spine under every shape.** Whatever the shape, the sentences go in this order, because every strong explainer read does it (`knowledge/playbooks/explainer-scripts.md`):

1. **The hook** (one sentence): the question or the wild fact, about something the viewer knows.
2. **What is normal, then the "but"** that makes it strange; the wrong idea people hold, where there is one.
3. **The question, said aloud** by about 15 seconds, unless the hook was the question.
4. **The point in one plain sentence by about a third of the way in** ("In a nutshell, the cinema is a snack shop that shows films."). The catch or the twist may wait for the middle; the point may not. Everything after deepens that sentence.
5. **Three steps, each caused by the one before** (four only if they share one shape), joined by "but" or "so".
6. **One turn** that widens the same thread (the catch, the cost, you), never a new topic.
7. **The close answers the hook** in its own words, in one plain sentence that cannot be read two ways.

Between them, pick the shape that explains this topic best. Some that work:

| Shape                   | Good for                                             | How it goes                                                                                                                  |
| ----------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Journey                 | Where something comes from, what is inside something | The camera travels from the everyday thing in, out or back in time, opening things on the way (the water older than the Sun) |
| Loops                   | A big question with several parts                    | Three small questions, each answered at once, building to the big answer                                                     |
| Myth, then truth        | Something everyone believes                          | What everyone thinks, why it seems right, the clue that breaks it, what is really going on                                   |
| Follow the money        | Why something costs what it costs                    | Where each part of the price goes, then the trick                                                                            |
| Step by step            | How something works                                  | The process in order, each step a picture, the surprising step saved for last                                                |
| What if, then the price | A wild "what if" about you                           | The wish, what it would take, the hidden cost or the place it already happens                                                |
| Countdown or comparison | Sizes, records, extremes                             | From small to unbelievable, or two things side by side until the difference lands                                            |
| Before and after        | A change in history or the body                      | How it was, the moment it changed, how it is now                                                                             |

**A toolbox, not a recipe** (from two Kurzgesagt Shorts, 2026-10-22). Pick only what this topic needs, and do not build two Shorts in a row the same way (Biku, 2026-10-24: "be flexible when you work with other shorts"):

- **Steps the viewer can count**, only when the topic really is a process or a list ("1/3, 2/3, 3/3"). A mystery, a journey, a comparison or a single surprising fact does not need them; never number things just to have numbers.
- **A gauge**, only when something in the story really counts, fills or drains (repairs left, a battery, kilos of fat, the days of a cycle). Most Shorts have none.
- **Signposts said out loud** at the big turns ("Here's the bad news.", "But there's a catch."), in words that fit this story; talking to the viewer ("right?") now and then.
- **Faces on things and a gag by the character**, where the topic gives one.
- **An order that fits the topic:** science first and then you, or you first; the twist early or at the end. The shapes in the table above are the starting points.

**A 1-minute Short, second by second** (about 145 to 170 words; the times are a guide, not a stopwatch):

| When           | What happens                                                                     |
| -------------- | -------------------------------------------------------------------------------- |
| 0 to 3 s       | THE HOOK: the question or the wild fact in plain words, over the thing itself    |
| 3 to 10 s      | Why it matters or what is strange about it: the promise of a surprise            |
| 10 to 30 s     | The explanation, in the shape the topic needs (steps, a journey, a comparison)   |
| by about 30 s  | The surprise, after a signpost said out loud ("But here's the catch.")           |
| 30 to 50 s     | What it means for you: the twist, the bad news and the good news                 |
| last 5 to 10 s | THE PAYOFF: the last line answers the first, then loops back or widens to wonder |

**Mark the beats.** After a line that lands a joke or a surprise, write `[BEAT]` on its own line. The studio holds that picture about two seconds there before the next idea; every other line follows on quickly. Four or five beats in a Short at most.

Mix the shapes when the topic asks (a journey with a myth at its start), and keep the picture moving. The studio's beats (the question, the moment, follow the clue, the catch, the proof, your move) are a menu for the middle, in any order; only the hook and the payoff hold their places.

**A long YouTube video (only when LENGTH says "long video"): 4 to 6 minutes, 600 to 900 words.** The same six steps, larger: a hook of 10 to 20 seconds (within three seconds the viewer knows what it is about, by ten the title's promise is proved), a moment of 20 to 30 seconds with one open loop, three or four loops over 2 to 4 minutes (each opens a smaller question, builds it, answers it, and ends a little before the viewer expects), the catch, the proof (what nobody knows yet, said plainly), the payoff. Mark the 30 to 50 seconds that work alone as a Short with `[SHORT FROM HERE]` and `[SHORT TO HERE]`.

Keep the beat names in the delivered script as THE HOOK, THE MOMENT, THE LOOPS, THE CATCH, THE PROOF, THE PAYOFF.

The first line must be a real question or a plain wild fact that the last line answers. It must not start with "In this video", "Did you know", "Have you ever wondered" or "Imagine".

**A story, not a checklist.** The strongest Shorts are one mystery, not a list of facts (never "Clue one, clue two, clue three" unless the topic is truly a list):

1. **Open one question the viewer cares about** by about 20 seconds, and do not answer it yet.
2. **Give the viewer something to check for themselves** (look at your own first memory: are you seeing it from above?), so the surprise happens in their head, not only on screen.
3. **Land the catch by the middle, then a second, bigger twist** that widens it (it is not only baby memories: every memory is rebuilt each time you remember it).
4. **One moment of feeling:** the unsettling, funny or moving thing a viewer will repeat to a friend.
5. **A last line that stays**, said as a plain sentence; never two questions in a row.

**In history with a catch,** the hook is the strangest true moment of the incident ("In 1859, a pig nearly started a war between Britain and America."); the middle follows the map (who, where, what was at stake), the catch flips the obvious reading, and the payoff shows what it still changes today. **The map is the thread, the scenes are the story:** every few lines the camera goes down from the map into a drawn scene where the people are (two men signing a treaty at four in the morning, the farmer and the pig, a fort too small to hold) and comes back up to the map to show what it changed. At least three scenes in a Short, and never more than about 8 seconds on the bare map. Write the lines so they give the scenes something to show: a person, a place, an hour, a thing in a hand.

**In a what-if,** the hook is the what-if itself, about "you" ("Could your body ever learn to live without sleep?"); the loops travel into what the thing really does (into the sleeping brain); the catch is the twist (the price, the limit, or where it already happens); the payoff answers plainly ("So could you evolve to never sleep? Not with a brain like yours.").

## 5. The pictures: one after each line

After each spoken line, on its own line, write the picture in square brackets. Every piece marked `(on: word)` appears when that word is spoken; choose a word that is in the line. Pieces without `(on: ...)` appear one after another.

### The map pictures (for history with a catch)

- `[MAP: the North Pacific in 1867, Russia on the left, Alaska lit up | show: a price tag "$7.2 MILLION" (on: million)]`
  A drawn map of the place and time, flown over like the rest of the world: the camera moves across it, never a still map.
- `[ROUTE: a ship from San Francisco to Sitka, drawn on as it sails (on: sailed)]` A route of ships, armies, trade or money drawing itself.
- `[BORDER: the line moves from here to here (on: lost)]` A border or a coastline changing hands.
- `[DOWN INTO: the island, the farm, the pig in the potato patch]` The camera dives from the map into the scene where it happened. Use it at least three times in a Short, each time to a different scene with people, a room or a thing in it, never a second map.
- `[UP TO: the map, the island now American | show: the new border (on: border)]` Back up from the scene to the map, to show what that moment changed.
- `[DATELINE: SAN JUAN ISLAND, 1859]` The place and the year, the first time they matter.

### The journey pictures (use these for most lines)

They keep the camera moving through one drawn world. The studio draws the world for each video, so describe it in plain words and list it under NEEDS DRAWING.

- `[FLY: up from the phone, through the clouds, to the whole Earth | show: satellites (on: satellites)]`
  The camera travels, without a cut, from wherever the last picture was to the new place: closer in, further out, round, along, down. Say where it ends and what arrives on the way.
- `[OPEN: the satellite | inside: the clock (on: clock)]`
  A thing opens up to show its inside, as if cut away or lifted off: a planet peeled back to its layers, a satellite's shell lifting off its clock, a phone's back sliding off to its chip.
- `[CALLOUT: 38 | caption: MILLIONTHS OF A SECOND / A DAY | at: the satellite clock | on: thirty]`
  A number or two or three words appear inside the picture, pointing at a thing in it, without leaving the world. Up to 10 characters for the number and 28 letters for the caption.

### The explainer cards (for the money in a money video, or one big comparison)

- `[SCENE: cinema counter | sign: POPCORN $9 | show: machine (on: cinema), bucket (on: popcorn), hand with $10 (on: nine)]`
  An illustrated place. Drawn so far: the cinema counter and its auditorium, the coffee counter with its tip screen. Any other place goes under NEEDS DRAWING.
- `[NUMBER: $9 | caption: FOR ONE BUCKET | picture: bucket | count up | on: paid]`
- `[RECEIPT: title: WHAT GOES IN | CORN 35¢ (on: corn) | BUCKET 45¢ (on: bucket) | TOTAL $1.35]`
- `[SPLIT: title: WHERE YOUR / $9 GOES | THE CINEMA $7.65 85% (on: cinema) | BUTTER 55¢ 6% | CORN 35¢ 4%]`
- `[FLOW: title: FOLLOW THE / MONEY | YOU (on: your) -> THE CINEMA (on: goes) -> THE FILM STUDIO (on: studio)]`
- `[BARS: title: WHAT THE CINEMA / KEEPS | ONE BUCKET 7.65 "$7.65" (on: bucket) | ONE TICKET 6 "$6" | red: ONE BUCKET]`
- `[TAG: $4.50 | note: EACH, SHARED | was $9 (on: costs) | on: share]`
- `[QUEUE: 4 people | sign: $9 | on: every]`

Every picture may have a title: one or two short lines at the top (a "/" splits them), up to 24 letters each.

**Make it immersive:**

- Prefer the journey pictures. A science video should be almost all FLY, OPEN and CALLOUT: one world, one camera, from the first line to the last.
- The camera goes from the everyday to the hidden: start on the thing in the viewer's hand, then go up, in, down or through it to where the catch is, then come back to the hand at the end.
- Open things up at least once: the moment the inside is shown is the moment viewers remember.
- **Never stuck on one picture.** Every new fact brings its own movement: the camera flies somewhere, something opens, or a thing arrives and moves. A picture that only waits while the narrator talks for more than about three seconds is a problem (Biku: "it should not be stuck in one photo for long time. each new info should bring a great animation").
- Show scale by moving through it (from your hand to the whole Earth in one move), not by telling it.
- When a card is needed (a money split, a comparison), keep it to one or two in a video, and say `(from: thing)` on it when it grows out of a thing already on screen.

Do not write: characters, faces or dialogue; more than one picture for one line; real logos or brand names in the pictures; a real company accused of anything a source does not say.

## 6. The facts

- Build the video on real, checkable facts and numbers. Every number is the source's own. If it is rounded, say "about", "nearly" or "more than". If you are not sure of a figure, do not use it.
- Science: use what the scientists who measured it say, not what websites repeat. When a famous number is disputed, say what is certain instead. A simplification is fine; a wrong picture is not.
- A number that changes by country or year says which ("in the US in 2025").
- Do not claim a named company does something unless a source says so.
- End with SOURCES: who published it, the title and the year, and one line on what it says. Give a link only if you are certain it is real.
- In a money video, the tip in step 6 is legal, safe and something a person can really do.
- In a what-if, the question can be wild but every answer is real. Say what is known as known, what scientists think as "scientists think", and what nobody knows as "nobody knows yet". A guess about the future is never told as a fact, and a number about the far future is given only with whose estimate it is.
- A what-if never gives health advice: never tell the viewer to sleep less, eat less, hold their breath or try anything on themselves.

## 7. Read it as a stranger before you hand it over

1. Do I know what or whom every line is about?
2. Is it a whole sentence?
3. Is there any specialist word I would have to already know?
4. Is every piece of the picture named in its line's words?
5. After step 3, could I tell a friend how it works?
6. Would I want to tell a friend the catch?
7. Does the last line answer the first?
8. Would the first line and picture alone stop me swiping?
9. Is there a small laugh or two, and does each one come from the topic?
10. In a what-if: is every answer real, and is what nobody knows said plainly?
11. Is it about 145 to 170 words with no step cut to get there (longer is fine when every line is needed; Biku, 2026-11-14: "don't cut the words to fit the time duration"), and does the surprise come by about the middle?
12. Is every big turn clear to a stranger, said in plain words?
13. Is this Short built differently from the last one, and is every tool in it there because the topic needs it?
14. Is there a `[BEAT]` after each joke and surprise, and no more than five?
15. In history: is every fact documented, is the legend said as legend, and is nothing about suffering played for laughs? Does the camera go down into at least three drawn scenes, with no more than about 8 seconds on the bare map?

If any answer is no, rewrite that line more plainly.

**Then the structure test.** Yes to all five or rewrite: the one question asked by about 15 seconds and answered by the last line; the point in one plain sentence by about a third of the way in; every line joined by "but" or "so" with no missing link; three steps, one turn, at most about three new words, each with its job before its name; the wrong idea said and knocked down where there is one.

**Then the stranger test, line by line, written out.** Read only the words, in order, once each, as someone who has never heard of the topic and is scrolling with half their attention: not the pictures, not the sources. Never fill a gap with what you know; if the line does not say it, the stranger does not hear it. For every spoken line write one short phrase: what a stranger hears from it (a question they are left with counts). Mark the line if:

- it raises a "how?" or "who?" that no later line answers;
- a verb or an ending is too vague to picture ("follow it", "unnoticed");
- the last line could be read two ways;

- it uses a word the viewer has not been given (a name, a term, an abbreviation);
- an "it", "this", "they" or "that" could point at two things;
- it jumps: the step that joins it to the line before is missing;
- a number has no sense of size (what it is a number of, big or small compared with what);
- it holds two ideas, or is longer than about 18 words;
- it only makes sense with the picture, and the picture is not described.

Rewrite every marked line, and test again.

**Then score it, honestly, and rewrite until every score is 9 or more.** The studio scores it again before building, and nothing is built below 9:

| Score (1 to 10)   | 9 or more means                                                                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hook              | The first line and picture would stop a stranger mid-swipe, and say what the video is about                                                                                                                                                                         |
| Clarity           | The stranger test passes on every line, with nothing marked                                                                                                                                                                                                         |
| Story and tension | One question pulls the viewer forward from the first 20 seconds to the end; it is not a list                                                                                                                                                                        |
| Surprise          | The catch flips something they were sure of, by the middle, and a second twist widens it                                                                                                                                                                            |
| Feeling           | One moment they will repeat to a friend (unsettling, funny or moving), earned, not announced                                                                                                                                                                        |
| Ending            | The last line answers the first in one plain sentence and stays with them                                                                                                                                                                                           |
| Pacing            | About 145 to 170 words, nothing repeated, beats where they belong, the reveal not rushed                                                                                                                                                                            |
| Narration         | It sounds like a person talking when read aloud: mostly short sentences with a longer one now and then, no tongue twisters, no stacked numbers, numbers said simply, the rhythm slowing into each reveal, delivery notes on the reveals, the joke and the last line |

Give the scores at the end of the script, with one line on the weakest one, and the stranger test above them.

## 8. A finished example (the opening)

```
1. THE HOOK
NARRATOR: How does the blue dot on your map know exactly where you are?
[FLY: close on a phone in a hand, its map with a blue dot | title: HOW DOES THE / BLUE DOT KNOW?]
NARRATOR: The answer is twenty thousand kilometres above your head, and it bends *time*.
[FLY: up from the phone, through the sky, to the whole Earth | show: satellites (on: twenty)]

2. THE MOMENT
NARRATOR: Most people think a satellite is watching their phone.
[FLY: closer to the Earth, a satellite turning its eye toward the city]
```

**A history opening that scores 9 (Alaska):**

```
1. THE HOOK
NARRATOR: In 1867, Russia sold Alaska to America for about two cents an acre.
[MAP: the North Pacific in 1867, Alaska in Russia's colour | show: a price tag "2¢ AN ACRE" (on: cents) | title: RUSSIA SOLD ALASKA / FOR 2 CENTS AN ACRE]
NARRATOR: The deal was signed at four in the morning. {slower} Russia was in a hurry.
[DOWN INTO: Washington at night, one lit window, two men over a treaty, a clock at four | show: the pen (on: signed)]

2. THE MYSTERY
NARRATOR: Why would anyone sell a land that big, that fast, that cheap?
[UP TO: the map, Alaska's whole size beside the rest of America | show: the words "MORE THAN TWICE TEXAS" (on: big)]
```

Why it scores 9: the hook is the strangest true fact with its picture; the second line gives a person, a place and an hour, so the camera has a scene to go down into; the mystery is one plain question the rest of the video answers (Russia had just lost a war to Britain, which held the land next door, and could not defend Alaska). Facts: the price and the signing at 4 a.m. after a night of talks are in the National Archives' and the State Department's accounts; the fear of losing Alaska to Britain is in the Library of Congress's.

## 9. The layout to deliver

```
(the package, as in section 0)

THE WORLD: (where the camera travels, in one or two lines)
NEEDS DRAWING: (the things of that world the camera visits or opens)
THE MAP: (for history: the place and time the map shows, the routes and borders that move on it, and the scenes the camera goes down into, at least three; otherwise "none")
THE GAUGE: (only if something in the story really counts, fills or drains: its label, its kind and the words that change it, e.g. "REPAIRS LEFT, a number: 2,936 on 'damage', 42 on 'repair'"; otherwise "none")

1. THE HOOK
NARRATOR: ...
[PICTURE]
...
6. THE PAYOFF
...

SOURCES:
- ...

STRANGER TEST: (each line: what a stranger understands, and any line marked and how it was fixed)
SCORES: hook _, clarity _, story _, surprise _, feeling _, ending _, pacing _, narration _ (the weakest: ...)
```

Then add:

- **YOUTUBE:** a title, two plain lines of description, one line naming the source, three to five hashtags.
- **FACEBOOK CAPTION:** one or two plain lines ending on a question for the viewer.

## 10. INPUTS

- **LENGTH:** Short (about 1 minute, 145 to 170 words). Change it to "long video" only for a long YouTube video.

- **TOPIC:** How Haiti’s revolution doubled the size of America
- **THE WORLD:** (where the camera should travel, or leave it to you)
- **EARLIER VIDEOS:** Why Does Cinema Popcorn Cost Ten Dollars?; Why Every Screen Asks You for a Tip Now; Why Is the Water in Your Glass Older Than the Sun?; Why Is the Sun Already Gone When You Watch It Set?; Could Humans Evolve to Hold Their Breath Like Seals?; (add every video since)
- **NOTES:** Kind: history with a catch (war and trade)
  Title: How Haiti’s Revolution Doubled the Size of America
  Thumbnail: a US map with a huge glowing middle and a broken French flag. Words: “SOLD BY A LOST ARMY”
  The promise: why Napoleon sold half a continent, and what America actually bought.
  First ten seconds: The mascot walks into Paris with a small purse meant to buy one city. “America sent two men to buy New Orleans. France offered them half a continent. The reason was an island 7,000 kilometres away.”
  The catch: Napoleon sold because the army he sent to retake Haiti was destroyed by the revolution and by yellow fever. What the US bought was mostly France’s claim, not land France held, and it later paid Native nations far more than it paid France.
  The journey: France, across the Atlantic to Saint-Domingue, back to Paris, then out over the Mississippi as the US border sweeps west.
  Scenes to go down into: (a) the French fleet arriving off Saint-Domingue in 1802; (b) General Leclerc dying of fever; (c) Livingston in Paris, stunned when asked what the US would pay for the whole territory; (d) barges at the New Orleans docks.
  The clue path: (1) New Orleans was the river’s door to the sea. (2) Napoleon’s plan needed Haiti. (3) The Haitian revolution and disease ended that plan. (4) A sale to fund war with Britain. (5) After the sale, the US took the land itself.
  Facts: 1803, $15 million, about 828,000 square miles, roughly 3 cents an acre (US National Archives; sure). Leclerc died in November 1802 and Haiti declared independence on 1 January 1804 (sure). Robert Lee, Journal of American History, 2017: the US later paid tribes over $2.6 billion for the same land (fairly sure). War is told plainly, with no battle detail.
  Now you’ll notice: the map of the US was partly drawn in Haiti.
  Shape: follow the money, as a journey.
  Where the laughs are: shopping for one city and being offered half a continent; the purse that wasn’t big enough.
  Three comments: “Haiti never gets credit for this.” / “So France sold land it didn’t have?” / “3 cents an acre, I’ll take two.”
  The mascot: at the start, the tiny purse. At the turn, he unrolls a map longer than the room.
  Long video? Yes.
  Scores: 4 / 4 / 5 / 4 / 4 / 5 / 5 / 4
  Flag: it is close to Alaska in shape, a cheap land sale. Keep the two far apart in the schedule.
