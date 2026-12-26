# Bagan in bricks: "The sealed passage"

A 41-second vertical short (1080x1920, 30 fps) about Dhammayangyi temple in Bagan, told by Ko Aung in a toy-brick world.
Burmese male voice, Burmese subtitles, small English translation. Original brick figures; not affiliated with any toy brand.

| Scene | What happens |
|---|---|
| hall, ask | Ko Aung walks into a sealed wall and asks why it was closed |
| plain | ten thousand temples pop up at dawn |
| build | Dhammayangyi assembles layer by layer |
| throne | Narathu takes his father's crown |
| work, needle | the masons, and the legend of the needle |
| fall | the king is killed before the temple is finished |
| listen, dusk | something looks back; the last line |

## Build
Needs Python with `bpy` 5.x and numpy, another with numpy and Pillow, Node with `@napi-rs/canvas`, and ffmpeg.

```
BPY=/path/to/bpy/python bash render.sh        # frames into tmp/f, resumable
python3 src/audio.py tmp/a.wav
node src/subs.js | ffmpeg -y -f rawvideo -pix_fmt rgba -s 1080x640 -r 30 -i - -c:v qtrle tmp/subs.mov
python3 src/compose.py tmp/f tmp/subs.mov tmp/a.wav bagan.mp4
```

## Story notes
- "Around ten thousand temples": usual estimates are 10,000 or more built, about 2,000 still standing.
- Narathu taking the throne by murdering his father is the traditional account.
- The needle story is a legend, and the narration says so ("they say").
- Why the inner passage was bricked up is not known; structural support is a common theory.
- Sources: [Dhammayangyi](https://en.wikipedia.org/wiki/Dhammayangyi_Temple), [Bagan](https://en.wikipedia.org/wiki/Bagan).

## Credits
Voice: synthetic, made with MyanmarTTS (CC0) using a synthetic Kokoro voice (Apache-2.0) as the timbre; no real person was copied.
Font: Padauk (SIL OFL, licence in `fonts/`). Music and effects are synthesised in `src/audio.py`.
