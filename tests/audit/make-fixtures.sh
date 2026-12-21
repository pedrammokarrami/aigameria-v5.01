#!/usr/bin/env bash
# Builds the audit's real-image inputs on the CI runner. The Walking Dead
# screenshot is a real game screenshot downloaded from Wikimedia (its own
# copyright stays with Telltale; it is not committed to the repository). The
# controlled images are rendered text on dark/noisy backgrounds, so OCR accuracy
# is measured against a known reference rather than assumed.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
out="$here/fixtures"
mkdir -p "$out"
curl -fsSL --max-time 40 \
  "https://upload.wikimedia.org/wikipedia/en/a/a3/Walking_dead_telltale_game_dialog_screenshot.jpg" \
  -o "$out/walking-dead-dialogue.jpg" || echo "the real game screenshot was not downloaded" >&2

bold=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
regular=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf
[ -f "$bold" ] || bold=$(fc-match -f '%{file}' 'DejaVu Sans:bold')
[ -f "$regular" ] || regular=$(fc-match -f '%{file}' 'DejaVu Sans')

convert -size 1280x720 gradient:'#101216-#2a2d33' \
  -fill '#f2f2f2' -font "$bold" -pointsize 52 -gravity center \
  -annotate +0+0 'THE CITY NEVER SLEEPS TONIGHT.' "$out/clean-large.png"

convert -size 1280x720 gradient:'#181a1d-#33363a' -attenuate 0.35 +noise Gaussian \
  -fill '#dddddd' -font "$regular" -pointsize 28 -gravity northwest \
  -annotate +70+392 'Lieutenant, we have a situation' \
  -annotate +70+438 'on the bridge and need backup.' "$out/multiline-small.png"

convert -size 1280x720 plasma:fractal \
  -fill '#d7d7d7' -font "$regular" -pointsize 22 -gravity south \
  -annotate +0+70 'Reload before the wave hits.' "$out/complex-small.png"

ls -l "$out"
