import re, sys
s = open(sys.argv[1], encoding='utf-8').read()
texts = re.findall(r'\{"((?:[^"\\]|\\.)*)"\}', s)
prose = ' '.join(t for t in texts if '\\\\' not in t)
joined = [prose[max(0, m.start() - 15):m.end() + 10]
          for m in re.finditer(r'\b(section|mass|probability|label|beta|sigma|lambda|is|entropy|bound|weights|of|and|An|row|step|steps|all)\d', prose)]
print('joined:', joined[:20])
for w in ['fixture', 'preserved', 'retained', 'projection', 'scratch programme', 'owner', 'supplied',
          'verified execution', 'this file does not', 'h₂']:
    hits = [prose[max(0, m.start() - 40):m.end() + 40] for m in re.finditer(re.escape(w), prose)]
    if hits:
        print('PHRASE', w, hits[:3])
hedges = re.findall(r'does not prove|not a certificate|not automatically|alone does not|not a proof|not evidence|does not establish|not a guarantee', prose)
print('hedges', len(hedges), 'paragraphs', s.count('<Prose>'))
