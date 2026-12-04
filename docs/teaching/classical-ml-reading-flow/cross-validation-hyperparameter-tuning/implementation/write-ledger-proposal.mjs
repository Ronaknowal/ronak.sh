// Writes docs/teaching/skill-conformance-review/cross-validation-hyperparameter-tuning/ledger-row-proposal.json
// from the current ledger row: revision + 1, the current row appended to previousRevisions,
// content complete, implementation in progress, and SHA-256 of every rendered source and public file.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../../..');
const ID = 'cross-validation-hyperparameter-tuning';
const ledger = JSON.parse(fs.readFileSync(path.join(root, 'docs/teaching/lesson-delivery-progress.json'), 'utf8'));
const current = ledger.topics[ID];
const rel = p => path.relative(root, p).replaceAll('\\', '/');
const hash = p => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const files = {};
const topic = path.join(root, 'src/learn/data/topics', `${ID}.jsx`);
files[rel(topic)] = hash(topic);
const labs = path.join(root, 'src/learn/components/lesson-labs/cv-reading-flow');
for (const f of fs.readdirSync(labs).sort()) files[rel(path.join(labs, f))] = hash(path.join(labs, f));
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
for (const f of walk(path.join(root, 'public/learn-code', ID)).sort()) files[rel(f)] = hash(f);
const { previousRevisions = [], ...currentWithoutHistory } = current;
const row = {
  revision: current.revision + 1,
  deliveryMode: current.deliveryMode,
  record: current.record,
  content: {
    status: 'complete',
    completedAt: new Date().toISOString(),
    manuscript: rel(topic),
    visualSpecifications: 'src/learn/components/lesson-labs/cv-reading-flow/CvDrawings.jsx',
    sourceManuscript: `docs/teaching/classical-ml-reading-flow/${ID}/content-authoring/lesson.md`,
    contentReview: `docs/teaching/skill-conformance-review/${ID}/content-review.md`,
    files
  },
  implementation: { status: 'in-progress', startedAt: new Date().toISOString(), record: `docs/teaching/skill-conformance-review/${ID}/review.md` },
  previousRevisions: [...previousRevisions, currentWithoutHistory],
  nextAction: 'Independent rendered review of the revision-5 implementation (40 drawings, 22 investigation views, 16 programme blocks, 23 tasks) on a production build at 390, 768 and 1280 px with a 32 px default font; then close the implementation phase.'
};
const out = path.join(root, 'docs/teaching/skill-conformance-review', ID, 'ledger-row-proposal.json');
fs.writeFileSync(out, JSON.stringify({ topicId: ID, row }, null, 2) + '\n');
console.log(rel(out), Object.keys(files).length, 'files');
