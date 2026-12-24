"""Two steps in SQL, with evidence: who led the organisation where this person worked on this day?"""
from build_graph import add_texts, load, new_store

QUESTION = """
WITH sure AS (              -- facts that every reading of the texts makes certain on the day
  SELECT first, relation, second, stay, min(id) AS fact
  FROM fact
  GROUP BY first, relation, second, stay
  HAVING count(*) = sum(:day >= date(start_hi, '-1 day') AND :day < end_lo)
)
SELECT head.first, job.second, job.fact, head.fact
FROM sure AS job
JOIN sure AS head ON head.second = job.second AND head.relation = 'leads'
WHERE job.relation = 'works_for' AND job.first = :person
"""
EVIDENCE = """
SELECT DISTINCT s.id, s.day, s.name, s.words
FROM fact_claim AS fc JOIN claim AS c ON c.id = fc.claim JOIN source AS s ON s.id = c.source
WHERE fc.fact IN (?, ?) ORDER BY s.day
"""

schema, texts, claims = load("schema.json"), load("texts.jsonl"), load("claims.jsonl")
db = new_store()
add_texts(db, texts, claims, schema)
for day in ("2024-04-05", "2024-04-15"):
    print(f"Who led the organisation where Maya Chen (chen-data) worked on {day}?")
    rows = db.execute(QUESTION, {"day": day, "person": "chen-data"}).fetchall()
    if not rows:
        print("  not stated")
    for leader, firm, *facts in rows:
        print(f"  {leader}, at {firm}")
        for source in db.execute(EVIDENCE, facts):
            print("   ", " | ".join(source))
