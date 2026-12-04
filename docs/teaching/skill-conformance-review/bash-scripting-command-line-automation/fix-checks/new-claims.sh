#!/usr/bin/env bash
# Runs every new or changed claim in the Bash lesson's corrected text, checkpoints and drawings.
# Usage: bash new-claims.sh LESSON_PROJECT_DIR   (a folder holding report.py, run-report.sh,
# collect-reports.sh and the three CSV fixtures). Prints one labelled line per observation.
set -u
export LC_ALL=C
project=$1
work=$(mktemp -d) || exit 1
trap 'rm -rf -- "$work"' EXIT
cp -- "$project"/report.py "$project"/run-report.sh "$project"/collect-reports.sh "$work"/ || exit 1
cp -- "$project"/'run alpha.csv' "$project"/empty.csv "$project"/invalid.csv "$work"/ || exit 1
cd -- "$work" || exit 1

printf '## bash version\n'
printf 'bash=%s\n' "${BASH_VERSINFO[0]}.${BASH_VERSINFO[1]}.${BASH_VERSINFO[2]}"

printf '## section 1 figure: grep -c "two words" '"'"'my file.txt'"'"'\n'
printf 'argv=<%s>\n' grep -c "two words" 'my file.txt'

printf '## dash checkpoint: f=-n with echo\n'
f='-n'
printf 'echo_quoted_bytes=%s\n' "$(echo "$f" | od -An -c | tr -s ' ' | sed 's/^ //')"
printf 'echo_quoted_len=%s\n' "$(echo "$f" | wc -c)"
printf 'echo_dashdash=<%s>\n' "$(echo -- "$f")"
printf 'printf_safe=<%s>\n' "$(printf '%s\n' "$f")"
f='-e'
printf 'echo_e_len=%s\n' "$(echo "$f" | wc -c)"

printf '## loop checkpoint: count matches from find in the parent\n'
mkdir -p logs/old && touch logs/a.log 'logs/b c.log' logs/old/d.log logs/notes.txt
count=0
find logs -name '*.log' | while IFS= read -r p; do count=$((count + 1)); done
printf 'pipeline_parent_count=%s\n' "$count"
count=$(find logs -name '*.log' | { n=0; while IFS= read -r p; do n=$((n + 1)); done; printf '%s' "$n"; })
printf 'captured_count=%s\n' "$count"
count=0
while IFS= read -r p; do count=$((count + 1)); done < <(find logs -name '*.log')
printf 'process_substitution_count=%s\n' "$count"
count=0
while IFS= read -r -d '' p; do count=$((count + 1)); done < <(find logs -name '*.log' -print0)
printf 'nul_delimited_count=%s\n' "$count"

printf '## publication lab fixtures\n'
bash run-report.sh 'run alpha.csv' outputs/report.json 2>/dev/null; printf 'first_status=%s\n' "$?"
printf 'old=%s\n' "$(cat outputs/report.json)"
bash run-report.sh invalid.csv outputs/report.json 2>/dev/null; printf 'staged_failure_status=%s\n' "$?"
printf 'after_staged_failure=%s\n' "$(cat outputs/report.json)"
printf 'staging_left=%s\n' "$(find outputs -name '.report.*' | wc -l)"
cp outputs/report.json saved.json
bash run-report.sh empty.csv outputs/report.json 2>/dev/null; printf 'staged_success_status=%s\n' "$?"
printf 'after_staged_success=%s\n' "$(cat outputs/report.json)"
cp saved.json outputs/report.json
python3 report.py invalid.csv > outputs/report.json 2>/dev/null; printf 'direct_failure_status=%s\n' "$?"
printf 'direct_failure_bytes=%s\n' "$(wc -c < outputs/report.json)"
cp saved.json outputs/report.json
# The shell truncates before the worker starts: observe the size from inside the worker's run.
bash -c 'stat -c %s outputs/report.json' > outputs/report.json
printf 'size_seen_while_worker_runs=%s\n' "$(cat outputs/report.json)"
cp saved.json outputs/report.json
# rename keeps an open reader on the old file
exec 3< outputs/report.json
bash run-report.sh empty.csv outputs/report.json 2>/dev/null
printf 'open_reader_sees=%s\n' "$(cat <&3)"
printf 'name_now=%s\n' "$(cat outputs/report.json)"
exec 3<&-

printf '## CDPATH inside a captured cd\n'
mkdir -p elsewhere/tools here/tools
(cd here && export CDPATH="$work/elsewhere" && printf 'with_cdpath=<%s>\n' "$(cd -- tools && pwd)" | sed "s|$work|WORK|g")
(cd here && export CDPATH="$work/elsewhere" && printf 'with_empty_cdpath=<%s>\n' "$(CDPATH= cd -- tools && pwd)" | sed "s|$work|WORK|g")

printf '## trap statuses\n'
sleep 5 & pid=$!; sleep 0.3; kill -TERM "$pid"; wait "$pid"; printf 'killed_by_TERM=%s\n' "$?"
python3 -c 'import os, signal; signal.signal(signal.SIGINT, signal.SIG_DFL); os.kill(os.getpid(), signal.SIGINT)'; printf 'killed_by_INT=%s\n' "$?"
printf 'kill_l_INT=%s kill_l_TERM=%s\n' "$(kill -l INT)" "$(kill -l TERM)"

printf '## practice: TERM during a blocked collection run\n'
cp saved.json outputs/report.json
bash collect-reports.sh outputs/collection.json outputs/report.json 2>/dev/null; printf 'collect_status=%s\n' "$?"
before=$(cat outputs/collection.json)
mkfifo stuck.json
setsid bash collect-reports.sh outputs/collection.json outputs/report.json stuck.json 2>/dev/null & pid=$!
sleep 1
printf 'staging_during_run=%s\n' "$(find outputs -name '.collection.*' | wc -l)"
kill -TERM -- "-$pid"; wait "$pid"; printf 'term_status=%s\n' "$?"
printf 'staging_after_term=%s\n' "$(find outputs -name '.collection.*' | wc -l)"
[[ "$(cat outputs/collection.json)" == "$before" ]] && printf 'collection_unchanged=yes\n' || printf 'collection_unchanged=no\n'

printf '## practice checkpoint: float count and repeated input\n'
printf '{"count": 2.0, "mean": 3.5}\n' > float.json
bash collect-reports.sh outputs/float-collection.json float.json 2>"$work/err.txt"; printf 'float_status=%s\n' "$?"
printf 'float_diagnostic=%s\n' "$(cat "$work/err.txt")"
printf 'float_published=%s\n' "$([[ -e outputs/float-collection.json ]] && echo yes || echo no)"
python3 -c 'import json; v = json.loads("2.0"); print("python_type=" + type(v).__name__, "is_integer=" + str(v.is_integer()))'
bash collect-reports.sh outputs/twice.json outputs/report.json ./outputs/report.json 2>/dev/null; printf 'twice_status=%s\n' "$?"
printf 'twice=%s\n' "$(cat outputs/twice.json)"
python3 -c 'import os; print("same_file=" + str(os.path.samefile("outputs/report.json", "./outputs/report.json")))'
