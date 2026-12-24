# Mandalay , told by Thiri

A 1080x1920, 60 fps pixel-art short, drawn and scored entirely in code.

- `bash build.sh` renders `mandalay-short.mp4` (needs node, ffmpeg, python3 with numpy)
- `node src/render.js still 25 out.png` previews a single moment
- `src/chars.js` cast, `src/scenes.js` scenes and captions, `src/art.js` scenery, `src/render.js` timing and transitions, `audio.py` music and effects

Fonts (Jersey 10, Padauk) are under the SIL Open Font License; see `fonts/`.

Narration (`voice/`) was made with the Apache-2.0 Kokoro-82M model; `tools/voice.js` regenerates it from `src/script.js`.
