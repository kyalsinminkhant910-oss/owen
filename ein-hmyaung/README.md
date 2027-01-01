# အိမ်မြှောင် သိတယ် (The Gecko Knows)
Normal colourful 3D animation, real human skeletons, recorded human movement.

See `SERIES.md` for the cast, the circle of debt and the season plan. Each episode folder (`ep1`, `ep2`) holds its script and sound effects.

- Watch: `src/play.html?ep=2` · sound: `python src/mix.py WAVDIR OUTDIR ep2` · voices: `SCRIPT=ep2/script.json python src/voices.py …`
- `src/shop.js` tea shop set and the shots of episode 2
- `src/voices.py` voices · `src/mix.py` sound and timing
- `src/build_human.py` makes `models/` from the MakeHuman base mesh (CC0) · `src/human.js` skeleton, reach, motion capture
- `src/soft.js` the current look (normal 3D animation) · `src/ink.js` the earlier comic look · `src/cast.js` clothes and hair · `src/gecko.js` the lizard · `src/scene.js` room and shots
- `src/play.html` one frame at a time · `src/video.js` export
- `src/clay.js`, `src/styles.html`, `src/paper.html` the six style samples

Motion: CMU Graphics Lab Motion Capture Database, BVH conversion by Bruce Hahne (free for commercial use). Not stored here; get `una-dinosauria/cmu-mocap` and serve its `data` folder as `/mocap`.
The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
