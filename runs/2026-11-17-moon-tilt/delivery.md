# What If the Moon Never Formed?: what to upload

**Ready except one thing for Biku to listen to.** See "Still to do" below.

Made on 2026-11-20; thumbnail and look notes added by hand on 2026-11-21 (moon-tilt-9x16-v2.look.json). Everything is in this run's `out` folder.

## Vertical full video (1 min 57 s)

For Facebook Reels (it also fits as a YouTube Short, if you want one).

- Video: `moon-tilt-9x16-v2.mp4`
- Thumbnail: `moon-tilt-9x16-thumbnail-v1.jpg` (Biku's pick, 2026-11-21: option 2, THE MOON HOLDS EARTH STEADY; the tall one is for the cover of a Short or a Reel)
- A frame of the video with the title on it, not for the thumbnail: `moon-tilt-9x16-v2-cover-side.jpg`
- Captions file: `moon-tilt-9x16-v2.srt`
- Title to type in: What If the Moon Never Formed?

| Check | Result |
| --- | --- |
| The file plays | passed: 1080x1920, 30 pictures a second, 116.7 s, picture and sound both there; played through from start to finish |
| It is as long as its parts together | passed: 116.7 s; its 3 pieces add up to 116.7 s |
| Its pictures are the parts that passed | passed: every frame against moon-tilt-part-1-9x16-v4.mp4 and moon-tilt-part-2-9x16-v2.mp4 and moon-tilt-part-3-9x16-v4.mp4 (the strongest difference is 1 of 255; over 16 would be a different picture) |
| Its sound is the mix made for the whole video | NOT passed: second for second (what is left over is 28 dB under it at most) |
| There is no dead silence | passed: the sound never drops out; the longest pause between words is 1.8 s |
| The sound is at the right level | passed: loudness -14.0 LUFS, the level video sites play at (the target is -14, give or take 0.5); highest peak -1.1 dB (the limit is -1) |
| Nothing drowns the words | passed: 118 sound effects, the loudest of those over words 22 dB under the voice; the music sits 31.6 dB under the voice while someone speaks |
| Every join and the cover hold up | NOT passed: a strip of frames across each of the 2 joins between parts, and the cover picture |

## Still to do

- moon-tilt-9x16-v2.mp4: the sound check misses by 2 dB at 1:29 (the Copycat's "Works every time.", a quieter second where the file packing leaves a little more behind: 28 dB under the sound, the check wants 30). Listen to that moment; if it sounds clean, it is ready.

## Worth a second look

- Looked at: the still sheets, then one frame a second across v3, and frames at 15.8, 16.6, 19.6 and 20.6 s of v4.
- Looked at: both still sheets, a sheet of one frame a second across v1, and frames at 4.6, 22.0 and 28.4 s of v2.
- Looked at: both still sheets, a sheet of one frame every 2 s of v1, frames 29 to 40 s of v2, v3 and v4, and the last frame of v4.

## What these checks cannot judge

- How it sounds. Claude cannot hear: the levels are measured, the listening is yours.
- Whether the story holds you.
