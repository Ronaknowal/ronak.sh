// node render_page.mjs : the lesson page rendered to static HTML, and every state of the two
// data labs, as one JSON object on standard output. Writes nothing. Used by check_claims.py.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../..');
const require = createRequire(path.join(root, 'package.json'));
const esbuild = require('esbuild');

const entry = `
import { renderToStaticMarkup } from 'react-dom/server';
import topic from './src/learn/data/topics/meta-scale.jsx';
import * as model from './src/learn/data/meta-scale-model.js';
import results from './src/learn/data/meta-scale-results.js';
export const run = () => ({
  html: renderToStaticMarkup(topic.content()),
  title: topic.title,
  labs: model.labStates ? model.labStates(results) : null,
});
`;
const built = await esbuild.build({
  stdin: { contents: entry, resolveDir: root, loader: 'jsx', sourcefile: 'render-entry.jsx' },
  bundle: true, write: false, platform: 'node', format: 'cjs', jsx: 'automatic', logLevel: 'silent',
  loader: { '.css': 'empty', '.svg': 'empty', '.png': 'empty', '.jpg': 'empty', '.woff2': 'empty' },
  define: { 'process.env.NODE_ENV': '"production"' },
});
const module_ = { exports: {} };
new Function('require', 'module', 'exports', built.outputFiles[0].text)(require, module_, module_.exports);
process.stdout.write(JSON.stringify(module_.exports.run()));
