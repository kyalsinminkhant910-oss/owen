# စူပါဟီးရိုးသာ ရှိခဲ့ရင် — What if a superhero had been there?

Daily vertical shorts (1080x1920, 30 fps): a real moment in Myanmar history, the superhero rescue that never happened, then the true ending. French-animation look: ink outlines, flat gouache colour, one palette per scene, characters drawn at 12 poses a second.

- `calendar/what-if-30-days.xlsx` – 30 ideas, one a day. Edit `ideas.txt`, then run `build.py [start-date]`.
- `episodes/NNN/` – `script.json` (lines, captions, truth label) and `scene.js` (animation).
- `studio/` – `ink.js` (drawing), `cast.js` (bell, pagoda, people), `aquaman.js`, `chibi.js` (small comedy cast), voice, timing, render and mix tools.

## Rules for every episode
1. **The label on screen is always true**: HISTORY, TRADITION, DISPUTED, LINE IS IMAGINED or WHAT IF.
2. **The hero is a real Marvel or DC character, drawn as fan art**: comic-accurate costume and powers, redrawn in our style. No actor's face, no copied panels or film clips, no logos in titles or thumbnails, no theme music. The characters belong to Marvel/Disney and DC/Warner; a video can still be claimed or lose its income. Say "unofficial fan art" in the description. `cast.js` also has Hintha, an original hero, as a rights-free replacement.
3. **All music is original**: instruments in `mix.py`, a `score.py` per episode. No samples, no loops, no "sounds like" a famous theme.
4. End on what really happened. Never name someone guilty where the history is disputed.
5. Change the story shape, setting and palette each time: YouTube does not monetise repetitive, mass-produced videos.
6. Turn on the platform's AI-generated content label.

## Episode 001 — The Bell in the River
- Recorded in the usual accounts: King Dhammazedi gave a great bell to Shwedagon in the 1480s; in 1608 Filipe de Brito, who ruled Syriam (Thanlyin), took it to melt down for cannon; the raft broke where the Bago and Yangon rivers meet and the bell sank. Searches have not found it.
- Tradition: the weight. Figures of about 270 to nearly 300 tons are quoted; nobody can check them. The date of casting also varies (usually 1484).
- Disputed: some historians question whether the bell existed.
- Invented: Aquaman's part in it, both spoken lines, de Brito's face, the look of the ship and raft, and the present position of the bell on the river bed.
- Sources, read through search results, not in full: [Wikipedia](https://en.wikipedia.org/wiki/Great_Bell_of_Dhammazedi), [The Irrawaddy](https://www.irrawaddy.com/feature/magazine-feature/murky-story.html), [Amusing Planet](https://www.amusingplanet.com/2016/07/the-great-bell-of-dhammazedi.html), [AFP via Artdaily](https://artdaily.com/news/72424/).

## Episode 002 — Geeked Heroes vs Myanmar Ghosts (comedy)
- Tags here are JUST A JOKE and LEGEND; nothing in it is presented as history.
- Legend: [Ma Phae Wah](https://en.wikipedia.org/wiki/Ma_Phae_Wah), a cemetery ghost in yellow who carries a coffin. Some people honour her, so the joke is always on the heroes, and she wins.
- Not confirmed by our search: the look of the witch and the long-haired tree ghost. They are our own designs; do not call them traditional portraits.
- Two cuts: weed, and a tea-leaf salad backup. For the backup, copy the episode folder, change line `n01` in `script.json` and its voice file, then rebuild. `scene.js` drops the smoke when that line mentions လက်ဖက်.

## Episode 003 — Geeked in Bagan: the King of 300 Curries (3D)
- 3D toy look, built in `studio3d/kit.js` with three.js. Every model is code.
- Cast is original: Htee Lay (parasol kid), Bilu (hungry ogre), Pyit Taing Htaung (roly-poly toy who always stands back up). Use original heroes in new 3D episodes.
- History: the king's Mingalazedi inscription calls him "the swallower of three hundred dishes of curry daily" ([Harvey, *History of Burma*](https://www.scribd.com/document/1015629187/G-E-Harvey-a-History-of-Burma-1926), read through search results). He fled the Mongol invasion in 1285 and is remembered as Taruk-Pyay Min, the king who fled from the Taruk ([Wikipedia](https://en.wikipedia.org/wiki/Narathihapate)).
- Invented: everything else, including the wording and look of the stone on screen, which is a prop and not a copy of the inscription.
- Build the kit first: `cd studio3d && npm install && npm run build`. `render.cjs` picks the 3D page when `script.json` has `"studio": "3d"`.

## Build
    python studio/voice.py   episodes/NNN <VoxCPM2 model dir> [line ids]
    python studio/check_voice.py <Burmese Whisper dir> lines.json    # does the speech match the script?
    python studio/timing.py  episodes/NNN
    studio/sheet.sh episodes/NNN /tmp/st sheet.jpg 5 1,5,10          # preview stills
    node   studio/render.cjs episodes/NNN out/NNN.silent.mp4
    python studio/mix.py     episodes/NNN out/NNN.wav
    ffmpeg -i out/NNN.silent.mp4 -i out/NNN.wav -c:v copy -c:a aac -b:a 192k -movflags +faststart out/NNN.mp4

`draft_timing.py` previews scenes before voices exist. Put spaces in Burmese captions only where a line may break.

## Licences
Aquaman and Batman are DC characters; Spider-Man and Hulk are Marvel characters. This is unofficial fan art. Voices: VoxCPM2 (Apache-2.0), synthetic, not real people. Font: Padauk (OFL). Art, music and effects are generated by this repo.
