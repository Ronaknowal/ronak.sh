import { useRef } from "react";
import "./lessons.css";
import { useTableFit } from "./useTableFit.js";
import { LessonOrientation } from "../LessonOpening.jsx";
import { H2 } from "../content/Headings.jsx";

export function LessonIntro({ children, prerequisites, exampleKind = "Python" }) {
  return <LessonOrientation prerequisites={prerequisites} exampleKind={exampleKind}>{children}</LessonOrientation>;
}

export function Checkpoint({ prompt, children }) {
  return <div className="lesson-check"><p><strong>Try it first.</strong> {prompt}</p>
    <details><summary>Show explanation</summary><div>{children}</div></details>
  </div>;
}

/** Plain text of a header or cell: the label a stacked table shows beside each value. With
 * `props`, an element without text children counts its longest string prop (a formula or code
 * passed as a prop), so the width estimate does not treat it as empty. */
function nodeText(node, props = false) {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(child => nodeText(child, props)).join("");
  const text = nodeText(node.props?.children, props);
  if (text || !props || !node.props) return text;
  return Object.values(node.props).filter(value => typeof value === "string").reduce((longest, value) => value.length > longest.length ? value : longest, "");
}

/** How a table reflows (lessons.css). A two-column table is compact. For three or more columns, the
 * estimate of its single-line width, in rem, is 0.45rem per character of each column's longest entry
 * plus 1rem of padding per column (fitted to the measured widths of every LessonTable at 390px).
 * A compact (up to 20rem) or medium (up to 30rem) table stays a table in any column at least that
 * wide; every other table stacks below 40rem. */
function stackMode(headers, rows) {
  const columns = headers.length;
  if (columns < 2) return undefined;
  if (columns === 2) return "compact";
  let characters = 0;
  for (let j = 0; j < columns; j++) {
    characters += Math.max(nodeText(headers[j], true).length, ...rows.map(row => nodeText(row[j], true).length));
  }
  const estimate = 0.45 * characters + columns;
  return estimate <= 20 ? "compact" : estimate <= 30 ? "medium" : "";
}

/** A table that stays a semantic table. When it does not fit its column (useTableFit measures the
 * real width it needs at the reader's text size), it shows each row as a block whose cells carry
 * their column header as a label (data-label); explicit roles keep the table, row and header
 * semantics when the display changes. A stacked table longer than 12 rows scrolls inside a bounded
 * region (data-long). Before measurement, data-stack drives the stylesheet's fallback. */
export function LessonTable({ caption, headers, rows }) {
  const labels = headers.map(header => nodeText(header));
  const wrap = useRef(null);
  useTableFit(wrap, headers.length, rows);
  return <div ref={wrap} className="lesson-table-wrap lesson-table-wrap--reflow" data-stack={stackMode(headers, rows)} data-long={rows.length > 12 ? "" : undefined} tabIndex={0} role="region" aria-label={caption}>
    <table role="table"><caption>{caption}</caption><thead role="rowgroup"><tr role="row">{headers.map(h => <th scope="col" role="columnheader" key={h}>{h}</th>)}</tr></thead>
      <tbody role="rowgroup">{rows.map((row, i) => <tr role="row" key={i}>{row.map((v, j) => j === 0 ? <th scope="row" role="rowheader" data-label={labels[j]} key={j}>{v}</th> : <td role="cell" data-label={labels[j]} key={j}>{v}</td>)}</tr>)}</tbody>
    </table>
  </div>;
}

export function Sources({ children, alternatives }) {
  return <>
    {alternatives && <section className="lesson-ending lesson-ending--resources" data-lesson-ending="further-learning">
      <H2>Further learning</H2>
      <div className="lesson-resource-list">{alternatives}</div>
    </section>}
    <section className="lesson-ending lesson-ending--resources" data-lesson-ending="references">
      <H2>Technical references</H2>
      <div className="lesson-resource-list"><ul>{children}</ul></div>
      <p className="lesson-note">These are optional deeper references. The explanation, labs, code and exercises above are self-contained.</p>
    </section>
  </>;
}
