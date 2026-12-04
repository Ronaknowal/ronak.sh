// node notation-filter.cjs scan-390.json : notation hits that remain after removing file names and code identifiers
const r = require('./' + process.argv[2]);
const clean = s => s.replace(/[A-Za-z0-9_.-]*\.(py|json|txt|csv|md)/g, 'F').replace(/\b\w*__\w*\b/g, 'ID').replace(/\b[a-z0-9]+(_[a-z0-9]+)+_?/gi, 'ID');
const re = /\\[a-zA-Z(\[]|[A-Za-z]_[{A-Za-z0-9]|\^[{0-9A-Za-z]|\$/;
const left = [...new Set(r.notation)].filter(s => re.test(clean(s)));
console.log('notation hits', r.notation.length, 'after removing file names and identifiers', left.length);
left.forEach(s => console.log('|' + s + '|'));
