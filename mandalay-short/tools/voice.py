"""Makes Burmese takes with MyanmarTTS (weights and output CC0, freococo/MyanmarTTS on Hugging Face).
usage: voice.py <package dir> <weights dir> <reference.wav> <out dir> <seeds> [keys...]"""
import sys, json, subprocess, os, torch, soundfile as sf
pkg, wd, ref, out, seeds = sys.argv[1:6]; sys.path.insert(0, pkg)
import myanmar_tts.api as A
def load(p, sr, device='cpu'):  # torchaudio.load needs torchcodec; soundfile does not
    y, r = sf.read(p, dtype='float32', always_2d=True); assert r == sr, f'reference must be {sr} Hz, got {r}'
    return torch.from_numpy(y[:, :1].T.copy())
A.load_and_resample_audio = load
torch.set_num_threads(2); here = os.path.dirname(os.path.abspath(__file__))
lines = json.loads(subprocess.check_output(['node', here + '/../src/script.js'])); keys = sys.argv[6:] or list(lines); os.makedirs(out, exist_ok=True)
m = A.StableTTSAPI(wd + '/model_fp16.safetensors', wd + '/vocos.pt', 'vocos').float()
for s in map(int, seeds.split(',')):
    for k in keys:
        torch.manual_seed(s); a, _ = m.inference(lines[k][0], ref, 'burmese', step=20, solver='euler', cfg=3.0, length_scale=1.0)
        sf.write(f'{out}/{k}_{s}.wav', a.squeeze().numpy(), 44100)
