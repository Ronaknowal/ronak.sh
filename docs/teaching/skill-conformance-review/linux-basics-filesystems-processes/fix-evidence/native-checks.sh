#!/usr/bin/env bash
# Native checks for the 2026-11-27 corrections. Run with: bash --noprofile --norc native-checks.sh
# Each case runs in its own fresh mktemp -d directory on the Linux filesystem; the random prefix is printed as LAB.
set +o pipefail
case_dir() { lab=$(mktemp -d) || exit 1; cd "$lab" || exit 1; }
banner() { printf '\n=== %s\n' "$1"; }

banner "versions"
bash --version | head -n 1
stat --version | head -n 1
ps --version

banner "links example (lesson code, with the added stat line)"
case_dir
printf 'record\n' > record.txt
ln record.txt hard.txt
ln -s record.txt shortcut.txt
stat -c '%h %F %n' record.txt hard.txt shortcut.txt
test record.txt -ef hard.txt && printf 'hard links share one file\n'
readlink shortcut.txt
mv -- record.txt renamed.txt
cat hard.txt
if test -L shortcut.txt && test ! -e shortcut.txt; then
    printf 'symbolic link is now dangling\n'
fi

banner "inode figure claims: same inode for hard link, separate inode for symlink, rename keeps inode"
case_dir
printf 'record\n' > record.txt
ln record.txt hard.txt
ln -s record.txt shortcut.txt
a=$(stat -c %i record.txt); b=$(stat -c %i hard.txt); c=$(stat -c %i shortcut.txt)
[ "$a" = "$b" ] && printf 'record.txt and hard.txt share inode: yes\n'
[ "$a" != "$c" ] && printf 'shortcut.txt has its own inode: yes\n'
printf 'symlink size (bytes of stored path): %s\n' "$(stat -c %s shortcut.txt)"
mv -- record.txt renamed.txt
[ "$(stat -c %i renamed.txt)" = "$a" ] && printf 'renamed.txt keeps the same inode: yes\n'
printf 'link count after rename: %s\n' "$(stat -c %h renamed.txt)"
cat shortcut.txt 2>&1 | sed "s|$lab|LAB|"

banner "practice: cp results 2024.csv backup/ (unquoted)"
case_dir
mkdir backup
printf 'id,score\n1,0.91\n' > 'results 2024.csv'
printf '<%s>\n' cp results 2024.csv backup/
cp results 2024.csv backup/
printf 'cp status: %s\n' "$?"
ls -A backup | wc -l
cp -- "results 2024.csv" backup/
printf 'quoted cp status: %s\n' "$?"
ls backup

banner "practice: your own directory with mode 300"
case_dir
mkdir drafts
printf 'step one\n' > drafts/plan.txt
chmod 600 drafts/plan.txt
chmod 300 drafts
stat -c '%a %A %n' drafts
ls drafts
printf 'ls status: %s\n' "$?"
cat drafts/plan.txt
printf 'cat status: %s\n' "$?"
touch drafts/new.txt
printf 'touch status: %s\n' "$?"
chmod 400 drafts/plan.txt
rm -f drafts/plan.txt
printf 'rm status: %s\n' "$?"
test ! -e drafts/plan.txt && printf 'plan.txt removed\n'
chmod 700 drafts
ls drafts

banner "practice: a program that writes warnings to stdout"
case_dir
bash --noprofile --norc -c 'printf "accuracy=0.91\n"; printf "warning: slow epoch\n"' > metrics.txt 2> warnings.txt
printf 'metrics.txt:\n'; cat metrics.txt
printf 'warnings.txt bytes: %s\n' "$(wc -c < warnings.txt)"
bash --noprofile --norc -c 'printf "accuracy=0.91\n"; printf "warning: slow epoch\n" >&2' > metrics.txt 2> warnings.txt
printf 'after fixing the program, metrics.txt:\n'; cat metrics.txt
printf 'warnings.txt:\n'; cat warnings.txt

banner "pipeline figure: grep -F WARN logs/run.log | wc -l"
case_dir
mkdir logs
printf 'INFO start\nWARN slow\nERROR timeout\nWARN retry\n' > logs/run.log
grep -F 'WARN' logs/run.log | wc -l
printf 'PIPESTATUS: %s\n' "${PIPESTATUS[*]}"
grep -F 'WARN' logs/run.log | wc -l > /dev/null
printf '$?: %s\n' "$?"

banner "pipeline status lab: producer exit 0/7, pipefail off/on"
case_dir
for status in 0 7; do
  for pf in off on; do
    if [ "$pf" = on ]; then set -o pipefail; else set +o pipefail; fi
    out=$(bash --noprofile --norc -c "printf 'metric=18\n'; printf 'warning: tiny sample\n' >&2; exit $status" 2>/dev/null | wc -l; printf ' %s' "${PIPESTATUS[*]}")
    bash --noprofile --norc -c "printf 'metric=18\n'; printf 'warning: tiny sample\n' >&2; exit $status" 2>/dev/null | wc -l > /dev/null
    printf 'producer exit %s, pipefail %s: $?=%s\n' "$status" "$pf" "$?"
  done
done
set +o pipefail
bash --noprofile --norc -c "printf 'metric=18\n'; printf 'warning: tiny sample\n' >&2; exit 7" | wc -l
printf 'PIPESTATUS with exit 7: %s\n' "${PIPESTATUS[*]}"

banner "redirection order lab"
case_dir
bash --noprofile --norc -c 'printf "metric=18\n"; printf "warning: tiny sample\n" >&2' > combined.txt 2>&1
printf 'file then duplicate, combined.txt:\n'; cat combined.txt
bash --noprofile --norc -c 'printf "metric=18\n"; printf "warning: tiny sample\n" >&2' 2>&1 > combined.txt
printf 'duplicate then file, combined.txt:\n'; cat combined.txt

banner "routing lab: four basic routes (stdout of this script shown, stderr captured separately)"
case_dir
prog='printf "metric=18\n"; printf "warning: tiny sample\n" >&2'
{ bash --noprofile --norc -c "$prog"; } > t.out 2> t.err; printf 'terminal route: stdout=[%s] stderr=[%s]\n' "$(cat t.out)" "$(cat t.err)"
{ bash --noprofile --norc -c "$prog" > result.txt; } 2> t.err; printf 'save route: result.txt=[%s] terminal stderr=[%s]\n' "$(cat result.txt)" "$(cat t.err)"
rm -f result.txt
bash --noprofile --norc -c "$prog" > result.txt 2> errors.txt; printf 'split route: result.txt=[%s] errors.txt=[%s]\n' "$(cat result.txt)" "$(cat errors.txt)"
{ bash --noprofile --norc -c "$prog" | wc -l; } > t.out 2> t.err; printf 'pipe route: terminal stdout=[%s] stderr=[%s]\n' "$(cat t.out)" "$(cat t.err)"

banner "layers figure: cd is a builtin, ls is a program"
type cd
type -t cd
type -P ls

banner "state diagram: TERM sent while stopped stays pending until CONT"
case_dir
sleep 60 &
pid=$!
kill -STOP "$pid"
sleep 0.2
printf 'after STOP: %s\n' "$(ps -o stat= -p "$pid" | cut -c1)"
kill -TERM "$pid"
sleep 0.2
printf 'after TERM while stopped: %s\n' "$(ps -o stat= -p "$pid" | cut -c1)"
kill -CONT "$pid"
wait "$pid"
printf 'after CONT, wait status: %s\n' "$?"

banner "state diagram: SIGKILL ends even a stopped process"
sleep 60 &
pid=$!
kill -STOP "$pid"
kill -KILL "$pid"
wait "$pid"
printf 'wait status after KILL: %s\n' "$?"

banner "state diagram: unreaped child is a zombie (Z) until its parent waits"
bash --noprofile --norc -c 'sleep 0.1 & exec sleep 1' &
holder=$!
sleep 0.5
ps -o stat=,comm= --ppid "$holder" | sed 's/^\(.\)[^ ]*/\1/'
wait "$holder"
printf 'done\n'

banner "section 4 prose: grep status 2 for a missing file"
case_dir
grep -q x missing.log
printf 'grep on a missing file: %s\n' "$?"

banner "practice: rm asks before removing a write-protected file when run at a terminal"
case_dir
mkdir drafts; printf 'step one\n' > drafts/plan.txt; chmod 400 drafts/plan.txt
printf 'n\n' | script -qec "rm drafts/plan.txt" /dev/null | tr -d '\r'
printf '\n'
test -e drafts/plan.txt && printf 'answered n at the prompt: plan.txt kept\n'

banner "practice: third warning, rebuilt versus appended report"
case_dir
mkdir -p data/raw logs reports
printf 'INFO start\nWARN slow\nERROR timeout\nWARN retry\n' > logs/run.log
cd reports || exit 1
grep -n -F 'WARN' ../logs/run.log > warnings.txt
printf 'WARN reviewed\n' >> ../logs/run.log
grep -n -F 'WARN' ../logs/run.log > warnings.txt
cat warnings.txt
wc -l < warnings.txt
cp warnings.txt old.txt
grep -n -F 'WARN' ../logs/run.log > fresh.txt
cat old.txt fresh.txt > appended.txt
printf 'appended over a 2-line old report: '
{ grep -n -F 'WARN' ../logs/run.log | head -n 2; grep -n -F 'WARN' ../logs/run.log; } | wc -l
