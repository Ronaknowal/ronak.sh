"""python -B check_claims_mutations.py <this folder> : runs check_claims.py on in-memory altered copies of the page or of its data. Nothing in the repository is written."""
import sys, io, contextlib
sys.stdout.reconfigure(encoding="utf-8")
REC = sys.argv[1]
src = open(REC + "/check_claims.py", encoding="utf8").read()
page = open(REC.rsplit("/docs/", 1)[0] + "/src/learn/data/topics/table-reader.jsx", encoding="utf8").read()
src = src.replace('sys.stdout.reconfigure(encoding="utf-8")', "")
src = src.replace('for f in ("together.py", "practice.py", "count_carts.py", "swap_rows.py"):', 'for f in ():')
LOAD = 'page = (REPO / "src/learn/data/topics/table-reader.jsx").read_text(encoding="utf8")'
assert LOAD in src
P = [  # the reviewer's nine, then others
 ("78.4% -> 78.5%", "In 78.4% of those", "In 78.5% of those"),
 ("600,320 -> 600,420", "In 600,320 carts", "In 600,420 carts"),
 ("0.783 -> 0.785 (Bayes result)", "= <strong>0.783</strong>", "= <strong>0.785</strong>"),
 ("after six 0.894 -> 0.899", "after six 0.894", "after six 0.899"),
 ("-0.599 -> -0.590", "(−0.599)", "(−0.590)"),
 ("0.573 -> 0.575", "The exact share is <strong>0.573</strong>", "The exact share is <strong>0.575</strong>"),
 ("6/7 = 0.857 -> 0.867", "6/7 = 0.857", "6/7 = 0.867"),
 ("320,000 carts -> 420,000", "320,000 made-up", "420,000 made-up"),
 ("TNP-A 1.63 -> 1.73", "'1.63'", "'1.73'"),
 ("equation 0.025 -> 0.035", "&= 0.025", "&= 0.035"),
 ("0.714 -> 0.741", "answer 0.714", "answer 0.741"),
 ("18/19 = 0.947 -> 0.949", "18/19 = 0.947", "18/19 = 0.949"),
 ("none of three 0.057 -> 0.067", "chance 0.057", "chance 0.067"),
 ("BNP periodic -0.96 -> -0.69 (table)", "'0.18', '−0.96'", "'0.18', '−0.69'"),
 ("TNP table row dropped", "['neural processes without attention: best of three (CNP, NP, BNP), column by column', 'apart or together', '0.38', '0.18', '−0.96'], ", ""),
 ("heading Variant -> Version", "headings={['Variant',", "headings={['Version',"),
 ("B4 interval -0.0069 -> -0.0059", "−0.0069 to −0.0004", "−0.0059 to −0.0004"),
 ("by 0.006 and 0.007 -> 0.005", "(by 0.006 and 0.007)", "(by 0.005 and 0.007)"),
 ("byte copy at most 0.032 -> 0.022", "by at most 0.032", "by at most 0.022"),
 ("0 to 40 -> 0 to 50", "with 0 to 40 cut melons", "with 0 to 50 cut melons"),
 ("30 settings -> 40", "we tried 30 settings", "we tried 40 settings"),
 ("most below 0.007 -> 0.003", "by less than 0.007", "by less than 0.003"),
]
D = [  # data changed, page as it is: the interval conditions must bite
 ("slopes-only 24 made not settled", "g['net slopes - process']['step'][3][1] = 0.02; S['net slopes'][0, 3] = S['process'][0, 3] - 0.005"),
 ("GP slope 40 made settled (network behind)", "S['net both'][1, 4] = S['process'][1, 4] - 0.02"),
 ("full list slope 24 tie", "S['both'][1, 3] = S['net both'][1, 3].copy()"),
 ("rings: near neighbours behind at 3", "S['near'][2, 0] = S['net both'][2, 0] - 0.05"),
 ("logistic slope 12 tie", "S['logistic'][1, 2] = S['net both'][1, 2].copy()"),
 ("five processes step 40 tie", "S['five'][0, 4] = S['net both'][0, 4].copy()"),
 ("TNP stored copy BNP periodic -1.0", "TABLE1['BNP'] = (0.38, 0.18, -1.00)"),
]
WIDE = None
def run(name, p, hook=None):
    global WIDE
    s = src.replace(LOAD, "page = PAGE")
    if WIDE is not None:
        s = s.replace("wide = byte_gaps(2027, 40)", "wide = WIDE", 1)
    if hook:
        s = s.replace("NB = \"net both\"\n", "NB = \"net both\"\n" + hook.split(";")[0].strip() + "\n" if "g[" in hook else "NB = \"net both\"\n" + hook + "\n", 1) if "TABLE1" not in hook else s.replace("best = lambda names", hook + "\nbest = lambda names", 1)
        if "g[" in hook:  # data hooks on S go after S is built and before the gap check would object: skip the consistency loop
            s = s.replace("for name in g:  # results.json holds the same intervals", "for name in []:", 1)
            s = s.replace("NB = \"net both\"\n", "NB = \"net both\"\n" + hook.split(";", 1)[1].strip() + "\n", 1)
        elif "S[" in hook:
            s = s.replace("for name in g:  # results.json holds the same intervals", "for name in []:", 1)
    g = {"__file__": REC + "/check_claims.py", "__name__": "__main__", "PAGE": p, "WIDE": WIDE}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            exec(compile(s, "check_claims.py", "exec"), g)
        if WIDE is None: WIDE = g["wide"]
        print(f"{name:45s} PASSED  ({buf.getvalue().strip()[-60:]})")
    except AssertionError as e:
        print(f"{name:45s} CAUGHT  ({str(e)[:110]})")
    except Exception as e:
        print(f"{name:45s} ERROR {type(e).__name__}: {str(e)[:90]}")
run("none", page)
for name, a, b in P:
    q = page.replace(a, b)
    if q == page: print(f"{name:45s} PATTERN NOT FOUND"); continue
    run(name, q)
for name, hook in D:
    run(name, page, hook)
