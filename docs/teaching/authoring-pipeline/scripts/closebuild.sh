#!/bin/bash
# usage: closebuild.sh N PORT
N=$1; PORT=$2; S="C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad"
cd "C:/Personal Projects and files/Portfolio/Portfolio"
for i in $(seq 1 40); do
  free=$(powershell -NoProfile -c "[int]((Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1024)")
  if [ "$free" -gt 3000 ]; then
    date +%H:%M:%S > "$S/build-review$N.start"
    NODE_OPTIONS=--max-old-space-size=6144 npx vite build --outDir dist-review$N --emptyOutDir > "$S/build-review$N.log" 2>&1 && { echo "built $(date +%H:%M:%S)"; break; }
    cp "$S/build-review$N.log" "$S/build-review$N.fail$i.log"; echo "fail $i"
  fi
  sleep 45
done
nohup npx vite preview --outDir dist-review$N --port $PORT --strictPort > "$S/preview-$PORT.log" 2>&1 &
for k in $(seq 1 30); do c=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$PORT/); [ "$c" = 200 ] && break; sleep 2; done; echo $c
