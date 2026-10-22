// Find set notation written as JSX text: {0,1} is a comma expression and renders
// only its last element; {3} is a number literal and renders without braces.
// Usage: node scripts/find-jsx-comma-text.mjs <file.jsx> [...]
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';

let hits = 0;
for (const file of process.argv.slice(2)) {
  const source = readFileSync(file, 'utf8');
  const ast = parse(source, { sourceType: 'module', plugins: ['jsx'], errorRecovery: true });
  const visit = (node) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'JSXExpressionContainer' && node.expression?.type === 'SequenceExpression') {
      hits += 1;
      console.log(`${file}:${node.loc.start.line}: ${source.slice(node.start, node.end)} renders as its last element; write it as a string, e.g. {'{0,1}'}`);
    }
    // A one-element set such as {3} written in JSX text renders as the bare number 3.
    if ((node.type === 'JSXElement' || node.type === 'JSXFragment') && node.children) {
      for (const child of node.children) {
        if (child.type === 'JSXExpressionContainer' && child.expression?.type === 'NumericLiteral') {
          hits += 1;
          console.log(`${file}:${child.loc.start.line}: ${source.slice(child.start, child.end)} renders as a bare number; write a set as {'{3}'} or the number as plain text`);
        }
      }
    }
    for (const [key, value] of Object.entries(node)) {
      if (key === 'loc') continue;
      if (Array.isArray(value)) value.forEach(visit);
      else if (value && typeof value.type === 'string') visit(value);
    }
  };
  visit(ast.program);
}
if (hits) process.exitCode = 1;
