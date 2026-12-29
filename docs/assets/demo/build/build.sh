#!/usr/bin/env bash
# build.sh [scale] : makes work/film.mp4 and work/cover.png. Scale .5 is a quick draft. See README.md.
# Finished parts are kept in work/, so a stopped build carries on. Delete work/ after changing the film.
set -euo pipefail
cd "$(dirname "$0")"
scale=${1:-1}; parts="work/$scale"; mkdir -p "$parts"
node src/plan.mjs
"${PYTHON:-python}" src/sound.py work/mix.wav '' 1.5
render() {
  for i in "$@"; do
    [ -f "$parts/$i.mkv" ] && continue
    node src/shoot.mjs --o "$parts/part.$i.mkv" --scale "$scale" \
      --from "$(awk "BEGIN{print $i*6.8}")" --to "$(awk "BEGIN{print ($i+1)*6.8}")"
    mv "$parts/part.$i.mkv" "$parts/$i.mkv"
  done
}
render 0 2 4 6 & one=$!
render 1 3 5 7 & two=$!
wait "$one"; wait "$two"
for i in 0 1 2 3 4 5 6 7; do echo "file '$i.mkv'"; done > "$parts/parts.txt"
# GitHub's limit for a video is 10 MB on a free plan, so take the best quality that fits.
for crf in 18 19 20 21 22; do
  ffmpeg -v error -y -f concat -i "$parts/parts.txt" -i work/mix.wav -map 0:v -map 1:a \
    -c:v libx264 -profile:v high -level:v 4.2 -refs 4 -preset slow -crf "$crf" -pix_fmt yuv420p \
    -vf "scale=out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:a aac -b:a 160k -movflags +faststart work/film.mp4
  if [ "$(wc -c < work/film.mp4)" -lt 9500000 ]; then
    ffmpeg -v error -y -i "$parts/0.mkv" -frames:v 1 work/cover.png
    echo "work/film.mp4 is ready (CRF $crf)"; exit 0
  fi
done
echo "The film is over 9.5 MB even at CRF 22." >&2; exit 1
