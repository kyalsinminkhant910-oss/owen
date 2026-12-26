#!/usr/bin/env bash
# Renders all frames in short chunks, resumable. BPY = python with bpy installed.
set -euo pipefail; cd "$(dirname "$0")"; N=$(python3 -c "import sys;sys.path.insert(0,'src');import timing;print(timing.N)"); mkdir -p tmp/f
seq 0 30 $((N-1)) | T=${T:-2} xargs -P"${JOBS:-2}" -I{} bash -c 'e=$(({}+30)); [ $e -gt '"$N"' ] && e='"$N"'; '"${BPY:-python3}"' src/film.py {} $e tmp/f 100 ${SPP:-4} >tmp/{}.log 2>&1 || echo "chunk {} failed"'
