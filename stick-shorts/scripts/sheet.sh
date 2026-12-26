#!/bin/sh
# Contact sheet: every 3rd frame, 16 per row, numbered.
ffmpeg -y -v error -i "$1" -vf "select='not(mod(n\,3))',scale=135:240,drawtext=text='%{eif\:n*3\:d}':x=4:y=4:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=16x10" -frames:v 1 "$2"
