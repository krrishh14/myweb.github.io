#!/bin/bash
# motion strip from rendered frames: ./strip.sh name start end step cols
cd "$(dirname "$0")"; l=qa/_l.txt; :>$l; n=0; for ((i=$2;i<=$3;i+=$4)); do printf "file '../build/frames/f%04d.jpeg'\n" $i >>$l; n=$((n+1)); done
ffmpeg -v error -y -f concat -safe 0 -i $l -vf "scale=220:-1,tile=$5x$(( (n+$5-1)/$5 ))" -frames:v 1 qa/$1.png
