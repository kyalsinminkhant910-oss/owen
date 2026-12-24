// Regenerates voice/*.wav with the Apache-2.0 Kokoro-82M model. Only needed if the script changes.
//   npm i --ignore-scripts kokoro-q8-shards kokoro-js onnxruntime-node phonemizer
//   cat node_modules/kokoro-q8-shards/kokoro-q8.part{0..5}.bin > m.onnx
//   MODULES=$PWD/node_modules MODEL=m.onnx node tools/voice.js
'use strict';
const fs = require('fs'), path = require('path'), M = process.env.MODULES;
const ort = require(path.join(M, 'onnxruntime-node'));
const { VOICE } = require('../src/script');
const V = {}; const put = (s, ids) => [...s].forEach((c, i) => { V[c] = ids[i]; });
put(';:,.!?—…"()“” ', [1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16]); put('AIOQSTWYᵊabcdefhijklmnopqrstuvwxyz', [24, 25, 31, 33, 35, 36, 39, 41, 42, 43, 44, 45, 46, 47, 48, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68]);
put('ɑɐɒæβɔɕçɖðʤəɚɛɜɟɡɥɨɪʝɯɰŋɳɲɴøɸθœɹɾɻʁɽʂʃʈʧʊʋʌɣɤχʎʒʔˈˌːʰʲᵻ', [69, 70, 71, 72, 75, 76, 77, 78, 80, 81, 82, 83, 85, 86, 87, 90, 92, 99, 101, 102, 103, 110, 111, 112, 113, 114, 115, 116, 118, 119, 120, 123, 125, 126, 128, 129, 130, 131, 132, 133, 135, 136, 138, 139, 140, 142, 143, 147, 148, 156, 157, 158, 162, 164, 177]);
const fix = s => s.replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l').replace(/t͡ʃ|tʃ/g, 'ʧ').replace(/d͡ʒ|dʒ/g, 'ʤ');
(async () => {
  const { phonemize } = await import(path.join(M, 'phonemizer/dist/phonemizer.js'));
  const s = await ort.InferenceSession.create(process.env.MODEL, { intraOpNumThreads: 4 }), out = path.join(__dirname, '../voice');
  const raw = fs.readFileSync(path.join(M, 'kokoro-js/voices', (process.env.VOICE || 'af_heart') + '.bin')), vox = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  for (const [id, text] of Object.entries(VOICE)) {
    let ph = ''; for (const seg of text.split(/([,.!?]+\s*)/)) { if (!seg) continue; if (/^[,.!?]/.test(seg)) { ph += seg.trim() + ' '; continue; } const words = seg.split(/(Thiri)/); for (const w of words) ph += w === 'Thiri' ? ' θˈiːɹiː' : w.trim() ? (ph && !/\s$/.test(ph) ? ' ' : '') + fix((await phonemize(w.trim(), 'en-us')).join(' ')).trim() : ''; }
    ph = ph.trim(); const ids = [...ph].map(c => V[c]).filter(x => x !== undefined), miss = [...ph].filter(c => V[c] === undefined); if (miss.length) console.log('dropped', miss);
    const o = await s.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from([0, ...ids, 0].map(BigInt)), [1, ids.length + 2]), style: new ort.Tensor('float32', vox.slice(ids.length * 256, ids.length * 256 + 256), [1, 256]), speed: new ort.Tensor('float32', [+(process.env.SPEED || 0.84)], [1]) });
    const x = o[s.outputNames[0]].data; let a = 0, b = x.length - 1; while (Math.abs(x[a]) < .006) a++; while (Math.abs(x[b]) < .006) b--; a = Math.max(0, a - 600); b = Math.min(x.length, b + 2400);
    const n = b - a, buf = Buffer.alloc(44 + n * 2); buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(24000, 24); buf.writeUInt32LE(48000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-1, Math.min(1, x[a + i])) * 32000 | 0, 44 + i * 2); fs.writeFileSync(path.join(out, id + '.wav'), buf); console.log(id, (n / 24000).toFixed(2) + 's', ph);
  }
})();
