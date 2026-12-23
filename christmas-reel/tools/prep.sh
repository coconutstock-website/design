#!/bin/sh
# Rebuild media/frames from the party clip (turned upright). Run once after unzipping.
cd "$(dirname "$0")/.." && mkdir -p media/frames out && ffmpeg -v error -y -i media/clips/party.mp4 -vf "transpose=2,unsharp=5:5:0.5" -q:v 2 -start_number 0 media/frames/%04d.jpg
