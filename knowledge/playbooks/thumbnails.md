# Thumbnails: how they are made

Researched on 2026-10-13, after Biku rejected three rounds and said "first research how a youtube thumbnail is made and then do it. research properly first". What he asked for is in lesson L-0044. This page is what the research says and how the studio applies it. Most sources are creator-tool companies; the numbers are theirs and are marked as such. YouTube's own advice is short and is listed first.

## What the sources say

**YouTube itself** (Help Center):

- Use the rule of thirds for the picture, then add descriptive text in a font that is easy to read.
- Keep it uncluttered: too much colour and composition overwhelms the eye.
- Make the subject as large as possible, because a thumbnail is shown at very different sizes.
- Be accurate. A picture or title that misrepresents the video makes viewers leave, and that hurts the video.
- New viewers respond to universally readable feelings on a face; subscribers respond to what they recognise.

**The file:** 1280 by 720 (16:9), at least 640 wide, under 2 MB, JPG or PNG. The length of the video is stamped on the lower right corner, so nothing to read goes there. Keep faces and words off the edges.

**vidIQ's study of 500 breakout videos (their numbers):**

- 69% showed a face; 80% of the top 50 did. "A clear face matters far more than a wild expression."
- 56% used high-contrast colour; 89% used a face, high contrast, or both.
- Where there were words, the middle count was five. Past five or six they cannot be read in a feed.
- One subject, cropped tight, with the background clutter gone. At most one or two cues such as an arrow.
- The face fills roughly a quarter to a third of the frame and does not collide with the words.
- Red, white and black blend into YouTube's own page; orange, yellow, teal and purple stand out.
- Keep one layout, font and colour scheme so the channel is recognised at a glance.
- Shrink it to the size of a phone's feed (about 168 by 94) and check the subject, the words and the feeling still read.

**The usual kinds** (thumbnailtest.com): one question; a big fact or number (science, history, money); before and after; versus (two things side by side, as in the example Biku showed); a quote; a hidden thing; a product.

**Words and title:** the sources say the title explains and the thumbnail adds a short hook, so the two do not repeat each other. Biku's rule is firmer and comes first: the words on the thumbnail must themselves say what the video is. The two agree when the words are a short plain name for the story that is not the upload title word for word ("THE SMOKE TEST" over a video titled "How to Make Someone Sit in Smoke").

**Shorts:** on 2026-07-24 YouTube began letting Partner Program channels upload a custom thumbnail for a Short, to be widened to more channels later. Without that, a Short's cover is a frame picked in the app. A Reel takes an uploaded cover. So a vertical video needs a tall cover as well as (or instead of) the wide thumbnail.

**Shorts covers, researched again 2026-10-21** (Biku, of look-test covers that were frames with words on them: "the thumbnails are still not good, have you not researched about the thumbnails?"):

- A Short's cover never shows in the swipe feed; there the first second of the video is the cover. It shows on the Shorts shelf, in search, on the channel's Shorts tab and on the home page ([vidIQ](https://vidiq.com/blog/post/youtube-shorts-custom-thumbnails/), [Thumblore](https://www.thumblore.com/blogs/youtube-shorts-thumbnail-guide)).
- Uploading one is limited (Partner Program channels, desktop Studio, from July 2026); otherwise a frame of the Short is picked in the app ([Thumblore](https://www.thumblore.com/blogs/youtube-shorts-thumbnail-guide), [Conthunt](https://conthunt.app/blog/youtube-shorts-thumbnail-best-practices-2026)). So the designed cover also goes into the Short as a frame to pick, and the Short's first second is designed to stop a swipe.
- The shelves crop the edges: the subject and the words sit in the middle band, one to four big words, strong contrast ([Conthunt](https://conthunt.app/blog/youtube-shorts-thumbnail-best-practices-2026), [Piktochart](https://piktochart.com/blog/youtube-shorts-dimensions/)).
- Everything in "How the studio applies it" below still holds for a Short's cover: never a frame of the video, a look of its own brighter than the video, one subject big, a face about a third of the frame cut out with a pale edge, the heavy lettering with one line gold. The black-hole covers (`runs/2026-10-21-catch-look-test/thumbnails.py`) are the worked example; their first try broke every one of these rules.

## How the studio applies it

1. **Never a frame of the video.** `npm run thumbnail -- --run=<run>` draws layered posters from `runs/<run>/thumbnails.json` (rules in `shared/src/thumbnail.schema.ts`).
2. **A look of its own, brighter than the video** (Biku, 2026-10-13, of thumbnails set in the video's grey room: "it should be a little bit diffrent that what actual video looks like should be attractive and good"): a colour backdrop glowing out from behind the subject with rays of light (`backdrop`, `glow`), the subject cut out with a pale edge like a sticker (`outline`), anyone else in solid grey. The characters stay exactly themselves; it is the setting that is the poster's own.
3. **One focal point: a face of the cast, about a third of the frame,** light on dark, with a feeling that is true to the video.
4. **Three or four words that name the video**, six at the very most (the schema refuses more). Each line is fitted to the width (`justify`), the word that matters in gold.
5. **Wide layout:** words on the left half, face on the right third, the lower right corner with nothing to read. **Tall layout:** words across the top, face under them.
6. **Colour:** one strong backdrop colour that sets off the character (blue behind an orange hat), gold for the word that matters.
7. **The same layout every video,** so the page is recognised.
8. **The phone test:** the sheet (`thumbnails/sheet-<shape>.png`) shows every option large and again at feed size. What cannot be read in the small row is not finished. Claude looks at the small row before showing Biku anything.
9. **Options, numbered, side by side,** for him to pick by eye. `--pick=<n>` copies his choice beside the video.

What the rejected rounds got wrong, against this page: a frame of the video (five small figures); a line of dialogue as the words; then two stacked panels with nine words, five labels and a small running figure (clutter, no focal point, unreadable small); then the right layout in the video's own grey room, which looked like a frame of the video and not like a thumbnail.

The worked example is `runs/2026-10-12-the-smoke-plain/thumbnails.py`.

## Every video its own thumbnail (Biku, 2026-10-17 and 2026-10-18, both channels)

Of three late-fine options that were the game theory layout again: "the thumbnail design is always the same ... although the design is like that make it different". Then, for both channels: "for the thumbnail also it should not be the same, although i sent you a design it should be different based on what the video is. should be followed for both the what's the catch and the dilemma table".

- **A saved design is a style, not a layout to fill.** Keep what makes the channel recognisable: the heavy lettering that names the video, the gold or boxed line, a red mark on the thing that matters, cut-out figures with a pale edge, the channel's colours. Change everything else for each video: the composition, the background, what is the subject, what is circled or compared, where the words sit.
- **Start from the story, not from the last thumbnail.** Ask what is particular to this video (the notice with its $3, the giant clock, the same man sorry and then paying, the phone's blue dot sliding off the map) and build the picture round it.
- **The numbered options differ from each other in layout,** not only in their words. Three wordings on one picture is one option.
- **Before showing them, put them beside the channel's earlier thumbnails.** If one would look like an earlier video's at phone size, change it.
- The worked example: `runs/2026-10-17-late-fine/thumbnails.py` (a notice huge on rays; a split, sorry against paying; a clock over a waiting boy).

## Saved designs (the style of each channel)

Each is a small script in `library/thumbnail-designs/` with a function that builds one thumbnail, and samples that `npm run thumbnail -- --file=<its json>` draws beside it. They show the style each channel was picked in; they are not to be repeated video after video (above).

- **Game theory videos (The Dilemma Table): "circled, in the room"** (`library/thumbnail-designs/game-theory-circled.py`, function `circled`; drawn with `--cast=<a run>` for the cast). Since 2026-10-15, after Biku asked for the game theory thumbnails to look like What's the Catch?'s and then said the flat pages were "bland for game theory niche. be a little bit creative"; of three backgrounds he picked the video's own place at night for Never Asked Out. A place from the video in a night palette, a warm glow on the winners and shade over the rest; huge Anton words from the top left that name the video, the first line light, the last on a gold box; the winners circled in red with an arrow from the words; the one who lost apart, smaller, in the dim, looking at them. The cast drawn from their cards. The other two backgrounds he was shown, the game theory room under one bulb and a picture cut in two (rain on the loser's side, warm rays on the winners'), are in `runs/2026-10-14-never-asked-out/thumbnails.py`, for a video where they fit better. The earlier design (words on the left half, the face on the right third, a colour backdrop with rays; The Smoke, 2026-10-13) is replaced.
- **What's the Catch?: "circled"** (`library/thumbnail-designs/whats-the-catch.py`, function `circled`). Picked 2026-10-15 for the popcorn video, after his reference picture: a flat yellow page, huge words that name the video with one line boxed, the thing the money is really made on circled in red with an arrow, the thing people think they pay for crossed out, a small shocked figure. The things are drawn so they are clearly what they are ("make popcorn seem like a popcorn").
- **What's the Catch? Shorts, from 2026-10-21: "the face over the subject"** (Biku picked cover 1 of the black-hole look test, "1 i guess"; `runs/2026-10-21-catch-look-test/thumbnails.py`, option `terrified-close`). A tall cover: a bright colour backdrop with rays glowing out of the topic's subject, the subject drawn at the channel's drawing bar low in the frame, the channel's character big in the middle band with a strong true feeling and a pale cut-out edge, his face about a third of the width, and two short lines of heavy lettering across the top, the second gold, that add to the title. Each Short changes the subject, the backdrop colours, the pose, the feeling and the words; the face-over-the-subject idea stays. It replaces the flat yellow "circled" page for this channel's Shorts.
- **Animated short films: "two moods"** (`library/thumbnail-designs/short-film-split.py`, function `two_moods`). Biku showed a short film's thumbnail on 2026-10-14 and said "can you make thumbnails like these for short films. save the design. not exactly this but use your creativity". The picture is cut in two along a leaning line: where the film starts (dark, rain, the person dim and low) and where it ends (bright, rays, the same person lit with a pale edge). One thing from the story lies on the cut, tipped (a note, a ticket). The title runs across the top in two or three words, one in gold (`*word*`). The lower right corner has nothing to read. The colours of the two sides, the way the line leans, the two poses and faces, and the thing on the cut change with the film; the layout does not. A film with no saved cast yet dresses its people with `look` on an `extra`.

**First history Short (Biku, 2026-10-31, Haiti):** of three covers he took the one with no face, the island big in a round lens with its light running up into the gold map, THIS ISLAND CHANGED THE MAP, over the one with the mascot that I recommended. One pick, not a rule: `HaitiThumb` in `engine/src/explainer/HaitiWorld.tsx`.

**Rule Zero Shorts, from 2026-11-08: "the thing itself, glowing"** (Biku picked cover 1 of three for "The Cells That Volunteer to Die": "1 is fine i guess"; `SoilThumb` in `engine/src/explainer/SoilWorld.tsx`, sandbox `soil-thumb-1`). A tall cover: the very thing the video's first line names, big in the middle and glowing out of a backdrop of rays brighter than the video (the seed sack on its gold stalk), a player of the cast small on it doing their part (the Cheat sneaking up), a few of the others at the bottom looking at it, and two lines of heavy Anton lettering across the top in the channel's own colours: the first light with a dark edge, the second dark on a gold box, together the video's promise in other words than the title ("THESE CELLS / DIE FOR THE REST"). It matches the first three seconds of the video, so the click gets what the cover showed. Each Short changes the subject, the colours and the words; the thing-itself-glowing idea stays. The other two (the Saint's face big, 1 IN 5 / VOLUNTEER TO DIE; two towers cut on a slant, WHO DIES / WHO CHEATS?) stay in the same component for a video they suit better.

**Rule Zero Shorts, from 2026-11-12: an immersive scene** (Biku turned down the dog cancer cover that followed the style above, the dog as a cut-out on rays: "it should be like absolute immersive ... actually attracting user to watch that short ... attractive and mysterious and portraying whats the short about"). The cover is a scene from the video's own world, lit like a film poster: its painted backdrop, one strong light (a huge moon, a light at the end of a line, a glow), the subject with a pale rim, mist, soft dark things near the camera, dark corners, and a mystery the picture poses. The words are short and strange but true, and they **name the subject**: of IT NEVER DIED and IT SPREADS BY BITING he asked "what is 'it'? ... what kind of topic is that to put in a thumbnail?" A stranger cannot know what "it" is (over a dog, IT NEVER DIED reads as the dog), so the mystery comes from the picture and the claim, never from hiding the subject. He picked the devil snarling on a rock against a huge moon, CANCER THAT SPREADS BY BITING (`BiteCover` option 2 in `engine/src/explainer/BiteCover.tsx`, sandbox `bite-cover-2`; `runs/2026-11-10-dog-cancer/out/dog-cancer-9x16-thumbnail-v1.jpg`). The other two (a line of ghost dogs into the past, a lens on the Cheat) stay in the same component. For "Your Mother Is Still Inside You" (2026-11-17) he took the picture of one option and the words of another: the window in the pregnant mother's belly on the curled baby, with YOUR MOTHER'S CELLS ARE IN YOU (`MotherCover` option 4 in `engine/src/explainer/MotherCover.tsx`; `runs/2026-11-16-mother-cells/out/mother-cells-9x16-thumbnail-v1.jpg`). So offer each option's picture and words as parts he can mix, not only as finished sets.

For the one-thread plague Short (2026-11-27) he took option 1 of three, YOU COME FROM / PLAGUE SURVIVORS (you at the front of your line, hand on your chest, your light with its red edge, the line running back to the town of 1348), and asked for the menace from option 2: "make the black death a little bit bigger like the second one but the people should also be there". So the smoke's red eyes fill the sky over the town while the people stay as they were (`PlagueCover` option 1 in `engine/src/explainer/PlagueCover.tsx`; `runs/2026-11-26-plague-line/out/plague-line-9x16-thumbnail-v1.jpg`). The threat big, the people still there.

## Sources

- YouTube Help, tips for thumbnails and titles: https://support.google.com/youtube/answer/12340300
- YouTube Blog, custom thumbnails for Shorts (2026-07-24): https://blog.youtube/news-and-events/youtube-studio-custom-thumbnail-updates/
- vidIQ, thumbnail design tips and the 500-video study: https://vidiq.com/blog/post/youtube-thumbnail-design-tips/
- thumbnailtest.com, the kinds of thumbnail: https://thumbnailtest.com/guides/types-of-youtube-thumbnails/
- TechSmith, thumbnail sizes: https://www.techsmith.com/blog/youtube-thumbnail-sizes/
- Snappa, best practices and mistakes: https://snappa.com/blog/youtube-thumbnail-best-practices/ and https://snappa.com/blog/youtube-thumbnail-mistakes/
