#!/bin/bash
# attend les 35 morceaux puis assemble : concat (filtre, ordre exact) → 2K + sous-titres + bande-son
R=/home/user/claude-animated-tiktok/productions/chateau-zero
until [ $(ls $R/render/chunks/c_*.mp4 2>/dev/null | wc -l) -ge 35 ]; do sleep 60; done
echo "morceaux ok $(date +%T)"
cd $R/render/chunks; ins=""; fc=""; i=0; for f in $(ls c_*.mp4 | sort); do ins="$ins -i $f"; fc="$fc[$i:v:0]"; i=$((i+1)); done
ffmpeg -v error -y $ins -filter_complex "${fc}concat=n=$i:v=1:a=0,settb=1/30,setpts=N[v]" -map "[v]" -fps_mode passthrough -video_track_timescale 15360 -c:v libx264 -crf 10 -preset fast -pix_fmt yuv420p /home/user/rtmp/c0_full.mp4 || { echo FAIL concat; exit 1; }
mkdir -p $R/final; cd $R && ffmpeg -v error -y -i /home/user/rtmp/c0_full.mp4 -i audio/v1_mix.wav -map 0:v:0 -map 1:a:0 -vf "settb=1/30,setpts=N,scale=1440:2560:flags=lanczos,subtitles=$R/caps_v1.ass:fontsdir=$R/fonts" -fps_mode passthrough -video_track_timescale 15360 -c:v libx264 -preset slow -b:v 13M -maxrate 16M -bufsize 26M -pix_fmt yuv420p -c:a aac -b:a 320k -t 57.8333 -movflags +faststart final/chateau_zero_1440x2560.mp4 && echo "assemblé $(date +%T)" || echo "FAIL assemblage"
