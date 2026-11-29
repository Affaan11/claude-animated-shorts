#!/bin/bash
# chien de garde : toutes les 10 min, si des morceaux manquent et qu'aucun superviseur ne tourne, relance sup_cl.sh
R=/home/user/claude-animated-tiktok/productions/claps-ep01/render
while true; do
  n=$(ls $R/chunks/c_*.mp4 2>/dev/null | wc -l)
  [ $n -ge 38 ] && { echo "complet $(date +%T)"; break; }
  if ! pgrep -f sup_cl.sh >/dev/null; then echo "relance $(date +%T) ($n/38)"; (cd $R && N=3 nohup ./sup_cl.sh >> sup.log 2>&1 &); fi
  sleep 600
done
