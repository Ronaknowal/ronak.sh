#!/bin/bash
# usage: accept.sh <topic-id> "<closure note>"   run from the repository root
S="C:/Users/ronak/AppData/Local/Temp/claude/ac4861d101058b57/701e4fc4-ad79-4ae0-8fb2-6895880c08a5/scratchpad"
id=$1; R=docs/teaching/skill-conformance-review/$id; export PYTHONIOENCODING=utf-8
python -B "$S/integrate.py" apply $id 2>&1 | tail -1
npm run check:content > "$S/accept-check.log" 2>&1 || { tail -15 "$S/accept-check.log"; echo "check:content FAILED - not closed"; exit 1; }
echo "check:content ok"
python -B "$S/integrate.py" close $id "$2" 2>&1 | tail -1
python -B "$S/regadd.py" $id $R/research.md 2>&1 | tail -1
python -B - "$S/queue.json" $id <<'PY'
import sys,json
p,i=sys.argv[1],sys.argv[2]; d=json.load(open(p,encoding='utf-8'))
u=d.setdefault('untracked',{}).setdefault('done',[])
if i not in u: u.append(i)
json.dump(d,open(p,'w',encoding='utf-8'),indent=2); print('queue',len(u))
PY
