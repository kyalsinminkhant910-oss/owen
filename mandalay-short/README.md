# Mandalay, told by Thiri

A 1080x1920, 60 fps pixel-art short, drawn and scored entirely in code.

- `bash build.sh` renders `mandalay-short.mp4` (needs node, ffmpeg, python3 with numpy)
- `node src/render.js still 25 out.png` previews a single moment
- `src/chars.js` cast, `src/scenes.js` scenes and captions, `src/art.js` scenery, `src/render.js` timing and transitions, `audio.py` music and effects

Fonts (Jersey 10, Padauk) are under the SIL Open Font License; see `fonts/`.

Narration (`voice/`) is Burmese, made with MyanmarTTS (freococo/MyanmarTTS; weights and output CC0). `tools/voice.py` makes takes from `src/script.js`; the clearest take of each line was kept. `src/timing.js` fits the scenes to the recordings.
