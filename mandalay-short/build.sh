#!/usr/bin/env bash
# Renders mandalay-short.mp4 (1080x1920, 60 fps). Needs node, ffmpeg, python3 + numpy.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p tmp; [ -d node_modules ] || npm install
J=${JOBS:-4}; F=140; N=$(node -p "Math.ceil(require('./src/timing').DUR*60/$F)"); DUR=$(node -p "require('./src/timing').DUR")   # short chunks, rendered J at a time; delete tmp/c*.mkv after changing anything
chunk() { local i=$1 o; o=$(printf 'tmp/c%02d.mkv' "$i"); [ -f "$o" ] && return 0
  node src/render.js seg $((F*i)) $((F*(i+1))) | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgba -s 1080x1920 -r 60 -i - -c:v libx264 -preset ultrafast -qp 0 -pix_fmt yuv444p "tmp/part$i.mkv" && mv "tmp/part$i.mkv" "$o"; }
export -f chunk; export F
seq 0 $((N-1)) | xargs -P"$J" -I{} bash -euo pipefail -c 'chunk {}'
for ((i=0;i<N;i++)); do printf "file 'c%02d.mkv'\n" "$i"; done > tmp/list.txt
[ -n "${CHUNKS_ONLY:-}" ] && exit 0
python3 audio.py tmp/audio.wav
ffmpeg -y -loglevel error -f concat -safe 0 -i tmp/list.txt -i tmp/audio.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -af "volume=-2.0dB,alimiter=limit=0.84:level=false" -ar 48000 \
  -c:v libx264 -preset veryfast -crf "${CRF:-20}" -maxrate 22M -bufsize 44M -profile:v high -g 120 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -t $DUR -movflags +faststart mandalay-short.mp4
ls -la mandalay-short.mp4
