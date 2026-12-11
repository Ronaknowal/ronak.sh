"""A small invented business-news corpus, its entity list and its test questions.

Every company and person here is fictional. The corpus is short enough to read in
full, so each retrieval result can be checked by eye.
"""

# Text units: GraphRAG calls the chunks it extracts from "text units".
CHUNKS = {
    "c01": "Acme Corp is a logistics company based in Harbor City. Alice Moreno is the CEO of Acme Corp.",
    "c02": "Acme Corp acquired Finco in 2023. The purchase gave Acme a payments arm.",
    "c03": "Bob Ellis founded Finco in 2015 and ran it for eight years until the sale.",
    "c04": "Finco acquired Waystone in 2021. Dave Okafor led Waystone before that deal.",
    "c05": "Waystone builds fraud-scoring software for small banks.",
    "c06": "Northbank lends to Finco through a revolving credit line.",
    "c07": "Globex is an energy trader. Carol Hughes is the CEO of Globex.",
    "c08": "Acme Corp partners with Globex on fuel contracts for its truck fleet.",
    "c09": "Globex acquired Helios Labs in 2022. Ivan Petrov founded Helios Labs.",
    "c10": "Helios Labs supplies battery forecasts to Globex and to Tarn Grid.",
    "c11": "Northbank lends to Globex for its storage projects.",
    "c12": "Tarn Grid is a regional power operator. Ruth Adeyemi is the CEO of Tarn Grid.",
    "c13": "Tarn Grid partners with Globex on peak-demand contracts.",
    "c14": "Kestrel Bank lends to Tarn Grid for new substations.",
    "c15": "The accounts of Finco are checked each year by Ledgerline, an audit firm.",
    "c16": "Acme's board appointed Alice Moreno as chief executive in 2019.",
    "c17": "Finco Labs, a startup unrelated to the payments firm, was founded by Mara Lind.",
    "c18": "Mara Lind founded Finco Labs to build budgeting apps for students.",
}

# Hand-labelled entity list. Each alias maps to one entity name, so "Acme" and
# "Acme Corp" become the same node. Longest aliases are matched first, which keeps
# "Finco Labs" separate from "Finco".
ENTITIES = {
    "Acme Corp": ("organization", ["Acme Corp", "Acme"]),
    "Alice Moreno": ("person", ["Alice Moreno"]),
    "Finco": ("organization", ["Finco"]),
    "Bob Ellis": ("person", ["Bob Ellis"]),
    "Waystone": ("organization", ["Waystone"]),
    "Dave Okafor": ("person", ["Dave Okafor"]),
    "Northbank": ("organization", ["Northbank"]),
    "Globex": ("organization", ["Globex"]),
    "Carol Hughes": ("person", ["Carol Hughes"]),
    "Helios Labs": ("organization", ["Helios Labs"]),
    "Ivan Petrov": ("person", ["Ivan Petrov"]),
    "Tarn Grid": ("organization", ["Tarn Grid"]),
    "Ruth Adeyemi": ("person", ["Ruth Adeyemi"]),
    "Kestrel Bank": ("organization", ["Kestrel Bank"]),
    "Ledgerline": ("organization", ["Ledgerline"]),
    "Finco Labs": ("organization", ["Finco Labs"]),
    "Mara Lind": ("person", ["Mara Lind"]),
}

# Questions with hand-labelled evidence: the sentences a reader needs, keyed by text unit.
QUESTIONS = [
    {"id": "single", "kind": "single-hop",
     "text": "Who is the CEO of Tarn Grid?", "evidence": {"c12": "Ruth Adeyemi is the CEO of Tarn Grid."}},
    {"id": "founder", "kind": "multi-hop",
     "text": "Who founded the company that Acme Corp acquired?", "evidence": {"c02": "Acme Corp acquired Finco in 2023.",
                  "c03": "Bob Ellis founded Finco in 2015 and ran it for eight years until the sale."}},
    {"id": "lender", "kind": "multi-hop",
     "text": "Which bank lends to the company that acquired Helios Labs?", "evidence": {"c09": "Globex acquired Helios Labs in 2022.",
                  "c11": "Northbank lends to Globex for its storage projects."}},
    {"id": "loans", "kind": "aggregation",
     "text": "Which banks lend to which companies?", "evidence": {"c06": "Northbank lends to Finco through a revolving credit line.",
                  "c11": "Northbank lends to Globex for its storage projects.",
                  "c14": "Kestrel Bank lends to Tarn Grid for new substations."}},
    {"id": "auditor", "kind": "extraction gap",
     "text": "Who checks the accounts of Finco?", "evidence": {"c15": "The accounts of Finco are checked each year by Ledgerline, an audit firm."}},
]
