import { useId } from "react";
import "./git-drawing.css";

// Drawing primitives for the Git lesson.
// A GitScene is an SVG whose user unit is one em of the surrounding text: the
// svg is `w` em wide, so its labels follow the reader's text size, and it only
// shrinks (with max-width) when the reading column is narrower than the drawing.
// Items are plain objects: regions, commits (circles), boxes, tags, edges, texts.

export const CHAR = 0.6; // monospace advance per em of font size
const TAG_FS = 0.8, TAG_PAD = 0.42, TAG_H = 1.3;
const BOX_FS = 0.74, BOX_LH = 1.08, BOX_PAD = 0.45;
const r2 = v => Math.round(v * 100) / 100;

export const tagWidth = text => r2(text.length * CHAR * TAG_FS + TAG_PAD * 2);
export const boxHeight = box => r2(BOX_PAD * 2 + ((box.title ? 1 : 0) + box.lines.length) * BOX_LH - 0.18);

function shapeOf(item) {
  if (item.t === "commit") return { kind: "circle", cx: item.x, cy: item.y, r: item.r ?? 1.05 };
  if (item.t === "tag") return { kind: "rect", cx: item.x, cy: item.y, hw: tagWidth(item.text) / 2, hh: TAG_H / 2 };
  if (item.t === "box") { const h = item.h ?? boxHeight(item); return { kind: "rect", cx: item.x + item.w / 2, cy: item.y + h / 2, hw: item.w / 2, hh: h / 2 }; }
  if (item.t === "point") return { kind: "point", cx: item.x, cy: item.y };
  return null;
}

function clip(shape, ux, uy, gap) {
  if (shape.kind === "point") return { x: shape.cx + ux * gap, y: shape.cy + uy * gap };
  if (shape.kind === "circle") return { x: shape.cx + ux * (shape.r + gap), y: shape.cy + uy * (shape.r + gap) };
  const tx = Math.abs(ux) > 1e-9 ? shape.hw / Math.abs(ux) : Infinity, ty = Math.abs(uy) > 1e-9 ? shape.hh / Math.abs(uy) : Infinity;
  const t = Math.min(tx, ty) + gap;
  return { x: shape.cx + ux * t, y: shape.cy + uy * t };
}

export function edgeGeometry(a, b, { gapA = 0.12, gapB = 0.14, head = 0.45 } = {}) {
  const dx = b.cx - a.cx, dy = b.cy - a.cy, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const p0 = clip(a, ux, uy, gapA), tip = clip(b, -ux, -uy, gapB);
  const base = { x: tip.x - ux * head, y: tip.y - uy * head }, px = -uy * head * 0.48, py = ux * head * 0.48;
  return {
    line: `M${r2(p0.x)},${r2(p0.y)} L${r2(base.x)},${r2(base.y)}`,
    head: `M${r2(tip.x)},${r2(tip.y)} L${r2(base.x + px)},${r2(base.y + py)} L${r2(base.x - px)},${r2(base.y - py)} Z`,
  };
}

function polyGeometry(points, head = 0.45) {
  const n = points.length, [x1, y1] = points[n - 2], [x2, y2] = points[n - 1];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const base = { x: x2 - ux * head, y: y2 - uy * head }, px = -uy * head * 0.48, py = ux * head * 0.48;
  const pts = points.slice(0, -1).map(([x, y]) => `${r2(x)},${r2(y)}`).concat(`${r2(base.x)},${r2(base.y)}`);
  return { line: "M" + pts.join(" L"), head: `M${r2(x2)},${r2(y2)} L${r2(base.x + px)},${r2(base.y + py)} L${r2(base.x - px)},${r2(base.y - py)} Z` };
}

const cls = (...parts) => parts.filter(Boolean).join(" ");
// Inline sizes: they are user units (one em of the reader's text) and must win over page-wide svg text rules.
const MONO = "var(--gitd-mono)", SANS = '"Space Grotesk", ui-sans-serif, system-ui, sans-serif';
const font = (size, family = MONO, weight) => ({ fontSize: `${size}px`, fontFamily: family, ...(weight ? { fontWeight: weight } : {}) });

export function GitScene({ label, w, h, items, className = "", describedBy }) {
  const shapes = new Map();
  for (const item of items) { const s = shapeOf(item); if (s && item.id) shapes.set(item.id, s); }
  const order = ["region", "line", "edge", "arrow", "commit", "box", "tag", "point", "text"];
  const sorted = [...items].sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t));
  return <svg className={cls("gitd-scene", className)} viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}em` }} role="img" aria-label={label} aria-describedby={describedBy}>
    {sorted.map((item, i) => {
      const key = `${item.t}:${item.key || item.id || i}`;
      if (item.t === "region") return <g key={key} className={cls("gitd-region", item.tone && `gitd-tone-${item.tone}`)}>
        <rect x={item.x} y={item.y} width={item.w} height={item.h} rx="0.3" />
        {item.label && <text x={item.x + 0.45} y={item.y + 1.05} className="gitd-region__label" style={font(0.78, SANS)}>{item.label}</text>}
      </g>;
      if (item.t === "edge") {
        const a = shapes.get(item.from), b = shapes.get(item.to);
        if (!a || !b) return null;
        const g = edgeGeometry(a, b, item);
        return <g key={key} className={cls("gitd-edge", `gitd-edge--${item.kind || "parent"}`, item.active && "is-active", item.dashed && "is-dashed", item.muted && "is-muted")} data-from={item.from} data-to={item.to}>
          <path className="gitd-edge__line" d={g.line} /><path className="gitd-edge__head" d={g.head} />
        </g>;
      }
      if (item.t === "arrow") {
        const g = polyGeometry(item.points);
        return <g key={key} className={cls("gitd-edge", `gitd-edge--${item.kind || "op"}`, item.active && "is-active", item.dashed && "is-dashed", item.muted && "is-muted")}>
          <path className="gitd-edge__line" d={g.line} /><path className="gitd-edge__head" d={g.head} />
        </g>;
      }
      if (item.t === "line") return <path key={key} className={cls("gitd-line", item.cls)} d={"M" + item.points.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" L")} />;
      if (item.t === "commit") return <g key={key} className={cls("gitd-commit", item.tone && `gitd-tone-${item.tone}`, item.dashed && "is-dashed", item.ring && "is-ringed")} data-node={item.id}>
        {item.ring && <circle className="gitd-commit__ring" cx={item.x} cy={item.y} r={(item.r ?? 1.05) + 0.32} />}
        <circle cx={item.x} cy={item.y} r={item.r ?? 1.05} />
        <text x={item.x} y={item.y + 0.36} textAnchor="middle" className="gitd-commit__label" style={font(0.95, MONO, 600)}>{item.text ?? item.id}</text>
      </g>;
      if (item.t === "box") {
        const hgt = item.h ?? boxHeight(item);
        const rows = [...(item.title ? [{ text: item.title, title: true }] : []), ...item.lines.map(l => typeof l === "string" ? { text: l } : l)];
        return <g key={key} className={cls("gitd-box", item.tone && `gitd-tone-${item.tone}`, item.dashed && "is-dashed", item.active && "is-active")} data-node={item.id}>
          <rect x={item.x} y={item.y} width={item.w} height={hgt} rx="0.2" />
          {rows.map((row, j) => <text key={j} x={item.x + BOX_PAD} y={r2(item.y + BOX_PAD + 0.74 + j * BOX_LH)} className={cls("gitd-box__row", row.title && "gitd-box__title", row.cls)} style={font(BOX_FS, MONO, row.title ? 600 : undefined)}>{row.text}</text>)}
        </g>;
      }
      if (item.t === "tag") {
        const tw = tagWidth(item.text);
        return <g key={key} className={cls("gitd-tag", `gitd-tag--${item.tone || "branch"}`, item.active && "is-active")} data-node={item.id}>
          <rect x={r2(item.x - tw / 2)} y={r2(item.y - TAG_H / 2)} width={tw} height={TAG_H} rx="0.65" />
          <text x={item.x} y={r2(item.y + 0.28)} textAnchor="middle" style={font(TAG_FS, MONO, item.tone === "head" ? 700 : undefined)}>{item.text}</text>
        </g>;
      }
      if (item.t === "text") return <text key={key} x={item.x} y={item.y} textAnchor={item.anchor || "start"} className={cls("gitd-text", item.cls)} style={font(/is-small/.test(item.cls || "") ? 0.68 : 0.74, /is-sans/.test(item.cls || "") ? SANS : MONO)}>{item.text}</text>;
      return null;
    })}
  </svg>;
}

// The three places Git compares, drawn left to right (stacked top to bottom in a
// narrow column). `links` describe the two boundaries: a forward and a backward
// operation, plus the short-status letter that compares the two sides.
export function GitAreas({ label, areas, links, active = [], className = "" }) {
  const uid = useId();
  const on = id => active.includes(id);
  return <div className={cls("gitd-areas-wrap", className)}>
    <div className="gitd-areas" role="group" aria-label={label} id={uid}>
      {areas.map((area, i) => [
        <div key={area.id} className={cls("gitd-area", `gitd-area--${area.id}`, area.changed && "is-changed")} data-node={area.id}>
          <span className="gitd-area__name">{area.name}</span>
          <span className="gitd-area__sub">{area.sub}</span>
          <div className="gitd-area__body">{area.body}</div>
        </div>,
        i < links.length && <div key={"link" + i} className="gitd-link">
          {links[i].ops.map(op => <div key={op.id} className={cls("gitd-op", `gitd-op--${op.dir}`, on(op.id) && "is-active")} data-op={op.id}>
            <code className="gitd-op__label">{op.text.replace(/-/g, "‑")}</code><span className="gitd-op__arrow" aria-hidden="true" />
          </div>)}
          {links[i].status && <div className="gitd-status" title={links[i].status.title}>
            <span className="gitd-status__cell">{links[i].status.value === " " ? " " : links[i].status.value}</span>
            <span className="gitd-status__label">{links[i].status.label}</span>
          </div>}
        </div>,
      ])}
    </div>
  </div>;
}

export function StackTable({ caption, headers, rows }) {
  return <div className="gitd-table">
    <div className="lesson-table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table><caption>{caption}</caption><thead><tr>{headers.map(h => <th scope="col" key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((v, j) => j === 0 ? <th scope="row" key={j} data-label={headers[j]}>{v}</th> : <td key={j} data-label={headers[j]}>{v}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </div>;
}
