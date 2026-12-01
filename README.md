# Claude Animated Shorts

A free Claude skill that makes 55-70 s vertical animated story shorts: 2D characters in a colourful 3D world, with ink outlines, a painted town, lens blur, gliding cameras, a march score and sound effects. Everything is rendered with three.js inside Remotion on your own PC, with no AI video generator.

## Side by side

![Left: a short by Ricks Clips. Right: a short made with this skill.](assets/side-by-side.gif)

Left: a few seconds of a short by [Ricks Clips](https://www.youtube.com/@RicksClips3000), the channel whose look this skill was measured from. Right: a few seconds of my own short about lab-grown diamonds, made with this skill.

## Credit

This skill was made by **Mr omi**. The original is [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts), from his video "How to Make Viral Animated Shorts Using Claude (Full Workflow)". This repository is a copy of it with small changes, shared under the same MIT licence.

## What is different in this copy

- `SKILL.md` no longer hard-codes one person's settings. Captions, language, voice tone, mix levels and export size come from you. If you have not said, Claude asks once and gives a recommendation.
- Everything else is the original, unchanged.

## What's inside
| Path | What it is |
|---|---|
| `SKILL.md` | The skill: the full pipeline, every rule, every fix, and the final look values |
| `templates/bridge/` | The full source of the example short ("The Bridge That Fell for a Song"): world, characters, ink, lens blur, grade, story/camera |
| `templates/audio/` | The synthesized sound: SFX, march music, the mix with ducking and loudness |
| `templates/scripts/` | Stills, side-by-side sheets, shot merge and frame-by-frame QA helpers |
| `references/STYLE_BIBLE.md` | The script and visual formula measured from 20 reference shorts |
| `references/reports/` | Seven measured reports: motion, depth, textures, characters, lighting, outlines, grade |
| `references/frames/` | 38 full-size reference frames (540x960) to compare your frames against |
| `references/sheets/` | 20 contact sheets, one per reference short, 60 frames each (1,200 frames) |

## Install
1. Download this repository (green **Code** button, then **Download ZIP**) or clone it.
2. Put the folder at `~/.claude/skills/cartoon-3d-short/`. On Windows that is `C:\Users\<you>\.claude\skills\cartoon-3d-short\`.
3. You need [Remotion](https://www.remotion.dev/) with `@remotion/three`, plus Node, Python 3 and ffmpeg.
4. In Claude Code, say: *"Use the cartoon short skill and make a short about …"*.

Claude then follows `SKILL.md`: topic and facts, then script, then voice, then the shot plan in `story.ts`, then stills, then renders.

## Notes
- Set `REMOTION_TMP` to a folder on a big drive. Every Remotion bundle copies `public/` (~1.3 GB) into the temp folder.
- Story, characters and voice should always be your own. Use the references for the look, not the content.

## License
The code and docs are MIT, copyright Mr omi (see `LICENSE`). The reference frames are included for style study only.
