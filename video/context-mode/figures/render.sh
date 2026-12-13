#!/bin/sh
# Remotion 컴포지션 열일곱 편을 이 폴더의 mp4 로 굽는다. <이름>-timing.json(timing.py 가 씀)이 있으면 그 시각을 속성으로 넘긴다.
#   sh render.sh            # 전부
#   sh render.sh rrf        # 하나만
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$HERE/../../remotion"
for n in ${@:-window-fill codemode-recap photos-compare two-gaps hook-intercept hook-reply index-chunks rrf rrf-calc compaction nine-tools savings-bars real-tasks long-session sandbox-myth plugin-gateway summary}; do
  P=""; [ -f "$HERE/$n-timing.json" ] && P="--props=$HERE/$n-timing.json"
  npx remotion render "cm-$n" "$HERE/$n.mp4" $P --codec=h264 --muted --scale=2 --log=error
  echo "$n.mp4"
done
