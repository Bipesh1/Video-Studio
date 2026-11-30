# Setting up Video Studio on a Mac

Follow these steps once, in order, on the new Mac. Each grey box is a command: copy it, paste it into the **Terminal** app (press Cmd + Space, type "Terminal", press Enter), and press Enter. Wait for each one to finish before the next.

Allow about an hour and **15 GB of free space**. Several steps download large files.

---

## 1. Install Homebrew

Homebrew is the tool that installs everything else. Paste this and follow what it asks (it will ask for your Mac password; typing it shows nothing on screen, which is normal):

```
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

When it finishes, it prints two or three lines under **"Next steps"**. Copy and run those too (they make the `brew` command work). Then close Terminal and open it again.

## 2. Install the studio's tools

```
brew install node ffmpeg fluidsynth espeak-ng uv git
```

This installs:

- **Node**, which runs the studio;
- **ffmpeg**, which joins pictures and sound into videos;
- **fluidsynth**, which plays the music;
- **espeak-ng**, which helps the voice say words right;
- **uv**, which sets up Python for the voice and sound;
- **git**, which downloads the project.

## 3. Download the project

This puts the project in a folder called `Video-Studio` in your home folder:

```
cd ~
git clone https://github.com/Bipesh1/Video-Studio.git
cd Video-Studio
```

From now on, every command runs inside this folder. If you open a new Terminal window, first run `cd ~/Video-Studio`.

## 4. Install the studio's code

```
npm install
```

This takes a few minutes.

## 5. Set up the sound and voice parts

```
cd audio
uv sync
uv run python -m studio_audio.soundfont fetch
cd ..
```

The last command downloads the music instruments (32 MB).

## 6. Set up the narrator's voice engine (Chatterbox)

```
uv venv --python 3.11 .cache/chatterbox/venv
uv pip install --python .cache/chatterbox/venv chatterbox-tts "setuptools<80"
```

This is a big download (one or two GB). The first time a voice is recorded, it also downloads its voice model once (another GB or two) into `.cache/hf/`.

## 7. Check that everything is found

```
npm run doctor
```

It lists every tool with a tick or a cross. If anything shows a cross, ask Claude to look at it.

---

## 8. Copy across what is not in GitHub

Some things live only on the Windows laptop. Copy them with a USB stick, an external drive, or a cloud folder.

1. **Finished videos and recorded voices.** Copy the `runs` folder from the Windows laptop (`F:\Video Studio\runs`) over the `runs` folder in `~/Video-Studio`. You need this to carry on with a video you started (Jupiter, for example). Without it, the voices would have to be recorded again and would sound slightly different.
2. **Claude's memory of how you work:** your rules, your picks and the decisions so far.
   - A copy is in the project itself, in the `claude-memory` folder, so it came with the clone.
   - On the Mac, open Claude Code in `~/Video-Studio` once and ask it: "copy claude-memory into your memory folder for this project". It knows where that is (a folder inside `~/.claude/projects/`, named after where the project is).
   - The notes keep growing on the Windows laptop. Before switching, ask Claude there to copy the newest ones into `claude-memory` and push again.

---

## 9. What still needs changing for the Mac

The studio was built on Windows. Most of it already works on a Mac, but a few pieces still point at Windows. **Ask Claude to fix these first, before making a video** ("do the Mac port, starting with SETUP.md section 9"):

1. **The narrator's voice.** `audio/src/studio_audio/chatterbox.py` looks for the voice engine's Python in the Windows place (`Scripts/python.exe`). On a Mac it is `bin/python`. Until this is changed, recording a voice fails.
2. **The shot plans of each video.** The `plan.py` files in the run folders have the Windows project address written in them (`F:/Video Studio/...`). They need the Mac address, or better, an address worked out from where the file is.
3. **Keeping the Mac awake during long renders.** The helper in `.cache/stay-awake.ps1` only works on Windows. The Mac has one built in: `caffeinate -dims -t 7200` keeps it awake for two hours (7200 seconds).
4. **The project notes in `CLAUDE.md`.** The "Environment" part describes the Windows laptop (Node at `F:\node.exe`, tools from Scoop, keeping files off drive C). Update it to describe the Mac.
5. **Rendering.** Videos are drawn in a hidden Chrome window, using its fast graphics mode (ANGLE) by default. It should work on Apple chips. If renders fail or come out blank, run renders with `STUDIO_GL=swangle` in front of the command, and tell Claude.

## 10. A first test

When section 9 is done:

```
npm test
npm run bench
```

`npm test` runs the studio's own checks. `npm run bench` draws a test scene and reports how fast this Mac renders, for comparison with the Windows laptop. The first render downloads its own Chrome (about 100 MB).
