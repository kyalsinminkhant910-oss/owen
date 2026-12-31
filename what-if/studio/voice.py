"""Generate Burmese voice lines. usage: voice.py <episode_dir> <voxcpm_model_dir> [line ids...]
Each line keeps the same character voice by cloning studio/voices/<voice>.wav."""
import json, sys, time, pathlib, torch, soundfile as sf
from voxcpm import VoxCPM
ep = pathlib.Path(sys.argv[1]); only = set(sys.argv[3:])
voices = pathlib.Path(__file__).parent / "voices"
out = ep / "voice"; out.mkdir(exist_ok=True)
lines = [l for l in json.load(open(ep / "script.json"))["lines"] if not only or l["id"] in only]
m = VoxCPM.from_pretrained(sys.argv[2], load_denoiser=False, optimize=False)
sr = m.tts_model.sample_rate
for l in lines:
    f = out / f"{l['id']}.wav"
    if f.exists() and not only: continue
    torch.manual_seed(l.get("seed", 7)); t = time.time()
    w = m.generate(text=f"({l['style']}){l['text']}", reference_wav_path=str(voices / f"{l['v']}.wav"),
                   cfg_value=2.0, inference_timesteps=10, max_len=int(20 + len(l["text"]) * 1.6), retry_badcase=False)
    sf.write(f, w, sr); print(l["id"], f"{len(w)/sr:.1f}s in {time.time()-t:.0f}s", flush=True)
