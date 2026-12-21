#!/usr/bin/env bash
# Re-download the event footage from the shared Drive folder into assets/ (read-only copies).
# Needs: pip install gdown; network access to drive.google.com + drive.usercontent.google.com
set -euo pipefail
cd "$(dirname "$0")/.."
TMP=$(mktemp -d)
gdown --folder "https://drive.google.com/drive/folders/1gLaK3c_C9SNz9DHicb3PYx1KHfLG09Fv" -O "$TMP"
mkdir -p assets/raw-footage assets/photos
cp -n "$TMP"/*.mp4 assets/raw-footage/ && cp -n "$TMP"/*.jpg assets/photos/
chmod a-w assets/raw-footage/* assets/photos/*
