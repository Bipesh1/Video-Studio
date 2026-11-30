# What makes a viewer feel a story, not just follow it (2026-11-17)

Biku, after the demo of real faces and a travelling camera (`runs/2026-11-16-mother-cells/demo/story-demo-v1.mp4`): "the drawing is fine but it doesn't emotionally connect with people, like if it's talking about a mother and a baby there should be a baby instead of a big man there with the mother. The drawing is better but I still think something is missing, maybe the immersive experience that attracts the audience. Can you do some research and find a way to gain that immersive experience."

## What the research says

- **Being carried into a story** ("narrative transportation", Green and Brock, Journal of Personality and Social Psychology, 2000): a viewer absorbed into a story world (attention, pictures in the mind, feelings) is moved by it and stops arguing with it. Vivid imagery is part of it (their Transportation-Imagery Model, 2002); feeling with a character is a related but separate pull. [Wikipedia summary](https://en.wikipedia.org/wiki/Transportation_theory_(psychology)), [Green and Appel 2024 review](https://mcm.uni-wuerzburg.de/fileadmin/06110300/2024/Pdfs/Green___Appel__2024__Advances_Preprint.pdf).
- **A baby's face pulls at people** (Glocker and others, 2009: the "baby schema", a big head, round face and big eyes, makes adults rate a face cuter and want to care for it, and lights up the brain's reward circuit; Ethology 115 and PNAS 106). [Penn repository](https://repository.upenn.edu/cog_neuro_pubs/11), [PNAS paper](https://www.cceb.upenn.edu/csa/assets/user-content/documents/PNAS-2009-Glocker.pdf).
- **One person moves people more than numbers** (Small, Loewenstein and Slovic, 2007: more was given to one named child than to statistics, and adding statistics beside her lowered giving). Debated: a pre-registered replication with hypothetical money did not find it. [Stanford summary](https://www.gsb.stanford.edu/insights/increase-charitable-donations-appeal-heart-not-head).
- **Show, then tell; a want, an obstacle, cause and effect** (film craft applied to YouTube): convey a feeling with a picture and a sound before any narration (shaking hands, a ticking clock); give the story a goal with friction; every beat causes the next. [VideoToBlog](https://videotoblog.ai/blog/youtube-retention-cinema-story-mechanics-show-intention-obstacle-cause-effect).
- **Pixar's rules for science stories:** find the essence, lead with why it matters to the viewer, decide the ending first, the story spine ("once upon a time... every day... one day... because of that... until finally"). [Animate Your Science](https://www.animateyour.science/post/5-pixar-storytelling-tricks-for-your-science-videos-with-examples).
- **Sound carries feeling:** Kurzgesagt has a score composed for each video (Epic Mountain) and says a video without its music and effects is a different thing. [Kurzgesagt, our video process](https://kurzgesagt.org/youtube/). Studios split sound into voice, music (the tone and the feeling) and effects (that build the place). [Motion the Agency](https://www.motiontheagency.com/blog/sound-design-for-explainer-videos).
- **Depth in moving layers** (2.5D parallax: near, middle and far layers moving at their own speeds) reads as a world, kept subtle. [Explainify](https://explainify.com/blog/the-power-of-2-5d-animation-elevating-your-brands-visual-storytelling/), [Pixune](https://pixune.com/blog/what-is-2-5d-animation/).
- **Small acting builds feeling:** WALL-E's feelings come through tiny expressions and gestures, not words. [Pebble Studios](https://pebblestudios.co.uk/2017/01/how-to-convey-emotion-with-animation-falling-for-a-3d-bin/).

Most explainer-craft sources are studio blogs (craft advice, not studies); the three studies above are the solid ground.

## Where "Your Mother Is Still Inside You" fell short

1. **The wrong person on screen.** The story is a mother and her baby; we showed a grown man beside her. The feeling lives in pregnancy, a newborn, holding, growing up, growing old.
2. **No one to follow.** No single mother and child the viewer watches live through time; the people stood still as diagrams.
3. **Told, not shown.** The narration carried the feeling; the pictures illustrated it.
4. **Sound that is only a bed.** Synthesized pads 31 dB under the voice and the same swishes and glints in every place; no sound of the world (a heartbeat in the womb, a baby's breath, a kitchen at night), no swell at the moving moment, no silence before it.
5. **The camera watched from outside.** It never took the viewer's place (seeing the mother's face as the baby sees it, the warm red glow of the womb).

## The immersion toolkit, for every Rule Zero story

1. **Choose the person the feeling belongs to,** and the moment it is strongest (here: a mother holding her newborn), and follow that one person through the story, through time.
2. **A visual motif that returns:** one image the story keeps coming back to and changes (a newborn's hand round her finger; decades later his hand holding her old hand).
3. **Show first:** each feeling arrives in a picture and a sound a beat before the narration names it.
4. **The camera as the viewer:** at least one shot from inside the story (the baby's view of her face, the womb's red light, looking down at your own hands).
5. **Sound of the world:** for each place its own sounds (heartbeat, breath, rain on the window, the hum inside a body), music composed to the story's arc that swells at the moving moment and drops to silence before the turn.
6. **Time you can feel:** ageing faces, seasons, light changing from morning to night, so decades pass on screen.
7. **Small acting:** a thumb stroking a hand, a breath, a glance and a smile after a cause, never a frozen face.
8. **Depth and light as before:** three planes, warm light for closeness, cool for the clinical; cells in B2 depth when the story goes inside.

## The demo, and what Biku said (2026-11-17)

The opening rebuilt with this toolkit (`runs/2026-11-16-mother-cells/demo/emotion-demo-v1.mp4`, `EmotionDemo` in `engine/src/explainer/EmotionDemo.tsx`): the mother holding her newborn, his fist closing round her finger, windows on her cells in him and his in her, the hands thirty years later, into his cells; a heartbeat under the first six seconds. Biku: "the drawing looks good, and if you keep in mind that the picture and animation should resemble the story, it will be good I guess. The drawing mixed with sounds and animation should always feel immersive, you should put some life into the drawings." Now in the bar of `formats/dilemma-explainer.md`. Still to do: a score written for each story's feeling, the view from inside the womb, her hand near the baby less stiff.
