#!/bin/bash
# contact sheet: ./qa.sh name f1,f2,... [cols]
export CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
cd "$(dirname "$0")"; rm -f qa/f*.png
node stills.mjs "$2" 0.5 2>&1 | grep -E "ERR|LOG|rror:" | head
n=$(ls qa/f*.png | wc -l); c=${3:-5}; r=$(( (n+c-1)/c ))
ffmpeg -v error -y -pattern_type glob -i 'qa/f*.png' -vf "scale=380:-1,tile=${c}x${r}" -frames:v 1 qa/$1.png
