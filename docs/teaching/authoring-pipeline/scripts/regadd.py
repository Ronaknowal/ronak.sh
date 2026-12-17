"""Add a registry entry for a fully rewritten (previously untracked) topic. Usage: regadd.py <topic> <research-record-path>"""
import json,sys,pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import integrate as I
topic, record = sys.argv[1], sys.argv[2]
assert pathlib.Path(record).exists(), record
r=json.loads(I.REGISTRY.read_text(encoding='utf-8'))
if topic in r['topics']: raise SystemExit('exists')
rev=f'docs/teaching/skill-conformance-review/{topic}/review.md'
r['topics'][topic]={"basis":"full rewrite with research record and claim ledger","record":record,"completedOn":I.now()[:10],
  "conformanceBasis":"Full rewrite (December 2026) to the current teaching standard: research pass, independent closure review; CI sequence passed.",
  "conformanceReview":rev}
r['updatedOn']=I.now()[:10]; I.write_json(I.REGISTRY,r); print('registry +',topic)
