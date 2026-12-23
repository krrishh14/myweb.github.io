# The Scientist's Insane Time Test

40 s vertical short (1080x1920, 30 fps, 1200 frames). Remotion + React Three Fiber sets, canvas-drawn 2D characters on billboards.

```
npm install
npm run audio      # rebuilds public/mix.wav and src/captions.json (needs numpy, scipy, ffmpeg)
npm run studio     # preview
npm run render     # full film -> out/time-test.mp4
node render.mjs 705-854   # re-render one scene, then re-encode
./qa.sh name 0,60,300     # contact sheet in qa/
```

Set `CHROME=/path/to/chrome-headless-shell` to use your own browser; `GL=angle` uses a GPU.

| Where | What |
| --- | --- |
| `src/Film.tsx` | scene table (frame ranges), iris, alarm tint, captions |
| `src/scenes/` | one file per scene; `S1` also renders frames 1165-1199 at `t = frame - 1200`, which makes the loop |
| `src/lib/draw.ts` | character rig (poses, faces, outfits), pigeon, brain, LED font |
| `src/lib/sets.tsx` | tower, park, CHRONO-2, brain room, toy cars |
| `src/lib/three.tsx` | toon ramp, ink outlines, camera, depth-of-field and bloom |
| `audio/build_audio.py` | voice timing marks, synthesized score and effects, ducking, mastering |

Voice: ElevenLabs "Mike - Animation, Explainers & Gaming" (`audio/vo_raw.mp3`). Music and effects are synthesized in code.

## Cover art
`node thumb.mjs` renders `src/Thumb.tsx` to `out/thumb-tall.png` (1080x1920) and `out/thumb-wide.png` (1280x720).
