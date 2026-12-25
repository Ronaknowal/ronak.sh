// node check_links.mjs : every topic id linked in the lesson exists; prints planned ones
import fs from 'fs'; import * as nav from '../../../../src/learn/data/generated/navigation.js';
const page = fs.readFileSync(new URL('../../../../src/learn/data/topics/self-play.jsx', import.meta.url), 'utf8');
const all = new Map(); (function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') { if (typeof o.id === 'string') all.set(o.id, o.title ?? o.label ?? o.name); Object.values(o).forEach(walk); } })(Object.values(nav));
const manifest = JSON.parse(fs.readFileSync(new URL('../../../../src/learn/data/lesson-manifest.json', import.meta.url)));
for (const [, id] of page.matchAll(/topic\('([^']+)'\)/g)) console.log(all.has(id) ? 'ok ' : 'MISSING', id in manifest ? 'published' : 'not published', id, '|', all.get(id));
