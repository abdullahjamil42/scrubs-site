#!/usr/bin/env bash
# Turn a video into scroll-film frames.
# usage: scripts/frames.sh path/to/video.mp4
# Writes public/film/d/*.webp (desktop), public/film/m/*.webp (mobile) and public/film/manifest.json
set -euo pipefail
IN="${1:?usage: scripts/frames.sh video.mp4}"
cd "$(dirname "$0")/.."
OUT=public/film
rm -rf "$OUT"; mkdir -p "$OUT/d" "$OUT/m"
# Desktop: up to 150 frames at 1600px wide. Mobile: half the frames at 800px.
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FPS_D=$(python3 -c "print(min(30, round(150/float('$DUR'), 3)))")
FPS_M=$(python3 -c "print(round($FPS_D/2, 3))")
ffmpeg -loglevel error -i "$IN" -vf "fps=$FPS_D,scale=1600:-2" -c:v libwebp -quality 72 "$OUT/d/f_%03d.webp"
ffmpeg -loglevel error -i "$IN" -vf "fps=$FPS_M,scale=800:-2" -c:v libwebp -quality 65 "$OUT/m/f_%03d.webp"
ND=$(ls "$OUT/d" | wc -l); NM=$(ls "$OUT/m" | wc -l)
echo "{\"desktop\": $ND, \"mobile\": $NM}" > "$OUT/manifest.json"
echo "frames: desktop $ND ($(du -sh $OUT/d | cut -f1)), mobile $NM ($(du -sh $OUT/m | cut -f1))"
