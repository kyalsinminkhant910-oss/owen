// The cut follows the voice: scene lengths come from the recordings (or an estimate while a line is unrecorded).
'use strict';
const fs = require('fs'), path = require('path'), { LINES } = require('./script'); const up = x => Math.ceil(x * 2) / 2;
const file = k => path.join(__dirname, '../voice', k + '.wav'), has = k => fs.existsSync(file(k));
const len = {}; for (const k in LINES) len[k] = has(k) ? (fs.statSync(file(k)).size - 44) / 48000 : .35 + .155 * (LINES[k][0].match(/[\u1000-\u1021\u1023-\u102a](?!\u103a|\u1039)/g) || []).length;
const at = { h1: .2 }; at.h2 = at.h1 + len.h1 + .75; const CUT = [0, up(at.h2 + len.h2 + 1.1)], MIN = [0, 7, 7, 7, 7.5, 7.5, 6.5, 7, 6];
for (let i = 1; i <= 8; i++) { const s = CUT[i], a = `s${i}a`, b = `s${i}b`; at[a] = s + .8; let end = at[a] + len[a]; if (i < 8) { at[b] = end + .5; end = at[b] + len[b]; } CUT.push(up(Math.max(s + MIN[i], end + .95))); }
at.s8b = CUT[9] + 1; const DUR = up(at.s8b + len.s8b + 1.8);
module.exports = { len, at, CUT, DUR, has }; if (require.main === module) console.log(JSON.stringify({ len, at, CUT, DUR, voiced: Object.keys(LINES).filter(has) }));
