#!/bin/sh
# Runs every program and keeps what it printed.
for p in audit_pairs align_clocks split_by_recording what_produces_the_score missing_and_conflict; do
  python -B "$p.py" > "$p.py.stdout.txt" || exit 1
done
