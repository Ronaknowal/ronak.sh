"""Insert N15's world into neuro-terms.md just before '## Words and symbols'; append N15's word block at the end.
Touches nothing else. Refuses to run twice."""
import pathlib, sys
p = pathlib.Path(__file__).resolve().parent.parent / 'neuro-terms.md'
t = p.read_text(encoding='utf-8')
if 'the telephone lines after the landslide' in t:
    sys.exit('already inserted')
world = """- **the telephone lines after the landslide** — N15 (development, injury and repair). A
  landslide cuts the lines from the switchboard to a hillside village. A crew re-lays line from
  the switchboard at a fixed number of metres a day, down the old ducts where they survived;
  houses left without a line too long are given up by their owners and cannot be reconnected;
  some new lines are plugged into the wrong house. Meanwhile neighbours whose lines survived run
  extensions over the fence to the cut-off houses, and families walk to the cafe to use its
  phone. The council's count of completed calls rises in every case. A technician's ping
  through a re-laid line answers later, because new line has more joints; once the joints are
  smoothed the ping no longer tells. Proposed 27 Dec 2026, stage 1. Checked against this list
  (no cable, no water, no road) and the repository ("landslide" and "switchboard" nowhere;
  "phone line" only as a channel in speech lessons). The word "cable" is avoided (cable
  theory). All numbers invented.

"""
key = '## Words and symbols'
i = t.index(key)
t = t[:i] + world + t[i:]
block = pathlib.Path(__file__).resolve().parent.joinpath('terms_block.md').read_text(encoding='utf-8')
t = t.rstrip('\n') + '\n\n' + block
p.write_text(t, encoding='utf-8')
print('ok')
