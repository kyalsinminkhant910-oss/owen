"""Draw the anime stills for one episode.   python pipeline/art.py episodes/ep001 [scene_id ...]"""
import json, sys, time, pathlib, torch
from diffusers import StableDiffusionXLPipeline, AutoencoderKL, EulerDiscreteScheduler

STYLE = ("masterpiece, high score, great score, absurdres, anime coloring, anime screenshot, "
         "cinematic lighting, detailed background, night, eerie atmosphere, teal and amber color palette")
NEG = ("lowres, bad anatomy, bad hands, text, error, missing finger, extra digits, fewer digits, cropped, "
       "worst quality, low quality, low score, bad score, average score, signature, watermark, username, blurry, "
       "logo, speech bubble, nsfw, cleavage, japanese clothes, kimono, multiple views, border")

def load():
    vae = AutoencoderKL.from_pretrained("madebyollin/sdxl-vae-fp16-fix", torch_dtype=torch.bfloat16)
    p = StableDiffusionXLPipeline.from_pretrained("cagliostrolab/animagine-xl-4.0", vae=vae,
                                                  torch_dtype=torch.bfloat16, add_watermarker=False)
    p.load_lora_weights("ByteDance/SDXL-Lightning", weight_name="sdxl_lightning_8step_lora.safetensors")
    p.fuse_lora(); p.unload_lora_weights()
    p.scheduler = EulerDiscreteScheduler.from_config(p.scheduler.config, timestep_spacing="trailing",
                                                     prediction_type="epsilon")
    p.unet.to(memory_format=torch.channels_last); p.vae.enable_tiling()
    p.set_progress_bar_config(disable=True)
    return p

def main(ep, only):
    ep = pathlib.Path(ep); cfg = json.loads((ep / "episode.json").read_text())
    out = ep / "art"; out.mkdir(exist_ok=True); pipe = load()
    for s in cfg["scenes"]:
        if only and s["id"] not in only: continue
        prompt = s["art"]
        for k, v in cfg["characters"].items(): prompt = prompt.replace("{%s}" % k, v)
        t = time.time()
        for seed in s.get("seeds", [s.get("seed", 1)]):
            im = pipe(f"{prompt}, {STYLE}", negative_prompt=NEG + ", " + s.get("neg", ""), width=768, height=1344,
                      num_inference_steps=8, guidance_scale=s.get("cfg", 1.6),
                      generator=torch.Generator().manual_seed(seed)).images[0]
            multi = len(s.get("seeds", [])) > 1
            im.save(out / (f"{s['id']}_{seed}.png" if multi else f"{s['id']}.png"))
        print(s["id"], round(time.time() - t), "s", flush=True)

if __name__ == "__main__": main(sys.argv[1], set(sys.argv[2:]))
