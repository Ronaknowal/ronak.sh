import { useCallback, useLayoutEffect, useRef, useState } from "react";
import "./api-design.css";

// Drawing primitive for the API design lesson.
// Boxes, code and labels are HTML, so their text follows the reader's text size.
// Arrows are drawn in an SVG overlay measured from the boxes after layout.
// A drawing offers named grid layouts (widest first); the first one that fits
// the reading column is used, and the last one shrinks to fit if it must.

const NORMAL = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const r1 = v => Math.round(v * 10) / 10;

function sidePoint(r, side, at) {
  if (side === "left") return { x: r.l, y: r.t + r.h * at };
  if (side === "right") return { x: r.l + r.w, y: r.t + r.h * at };
  if (side === "top") return { x: r.l + r.w * at, y: r.t };
  return { x: r.l + r.w * at, y: r.t + r.h };
}

function route(a, b, spec, em) {
  const acx = a.l + a.w / 2, acy = a.t + a.h / 2, bcx = b.l + b.w / 2, bcy = b.t + b.h / 2;
  let fromSide = spec.fromSide;
  if (!fromSide) fromSide = a.port ? "right" : Math.abs(bcx - acx) >= Math.abs(bcy - acy) ? (bcx > acx ? "right" : "left") : (bcy > acy ? "bottom" : "top");
  let toSide = spec.toSide;
  if (!toSide) {
    if (fromSide === "right") toSide = b.l >= a.l + a.w + em ? "left" : "right";
    else if (fromSide === "left") toSide = b.l + b.w <= a.l - em ? "right" : "left";
    else toSide = fromSide === "bottom" ? "top" : "bottom";
  }
  const n0 = NORMAL[fromSide], n3 = NORMAL[toSide];
  const p0 = a.port ? { x: acx + n0[0] * a.w / 2, y: acy + n0[1] * a.h / 2 } : sidePoint(a, fromSide, spec.fromAt ?? 0.5);
  let p3;
  if (spec.toAt != null) p3 = sidePoint(b, toSide, spec.toAt);
  else if (toSide === "left" || toSide === "right") {
    const pad = Math.min(em * 0.75, b.h / 2);
    p3 = { x: toSide === "left" ? b.l : b.l + b.w, y: clamp(p0.y, b.t + pad, b.t + b.h - pad) };
  } else {
    const pad = Math.min(em, b.w / 2);
    p3 = { x: clamp(p0.x, b.l + pad, b.l + b.w - pad), y: toSide === "top" ? b.t : b.t + b.h };
  }
  const dx = p3.x - p0.x, dy = p3.y - p0.y;
  let d0, d3;
  if (fromSide === toSide) {
    const horizontal = fromSide === "left" || fromSide === "right";
    const span = Math.abs(horizontal ? dy : dx);
    const ext = em * (spec.loop ?? 1.1) + Math.min(em * 2.6, span * 0.07);
    if (fromSide === "right") { const xm = Math.max(p0.x, p3.x) + ext; d0 = xm - p0.x; d3 = xm - p3.x; }
    else if (fromSide === "left") { const xm = Math.min(p0.x, p3.x) - ext; d0 = p0.x - xm; d3 = p3.x - xm; }
    else if (fromSide === "bottom") { const ym = Math.max(p0.y, p3.y) + ext; d0 = ym - p0.y; d3 = ym - p3.y; }
    else { const ym = Math.min(p0.y, p3.y) - ext; d0 = p0.y - ym; d3 = p3.y - ym; }
    d0 *= 4 / 3; d3 *= 4 / 3;
  } else {
    d0 = Math.max(em * 0.9, Math.abs(n0[0] * dx + n0[1] * dy) * 0.5);
    d3 = Math.max(em * 0.9, Math.abs(n3[0] * dx + n3[1] * dy) * 0.5);
  }
  const head = em * 0.62, half = head * 0.48;
  const end = { x: p3.x + n3[0] * head, y: p3.y + n3[1] * head };
  const c1 = { x: p0.x + n0[0] * d0, y: p0.y + n0[1] * d0 };
  const c2 = { x: p3.x + n3[0] * Math.max(d3, head), y: p3.y + n3[1] * Math.max(d3, head) };
  const px = -n3[1] * half, py = n3[0] * half;
  return {
    d: `M${r1(p0.x)},${r1(p0.y)} C${r1(c1.x)},${r1(c1.y)} ${r1(c2.x)},${r1(c2.y)} ${r1(end.x)},${r1(end.y)}`,
    head: spec.noHead ? "" : `M${r1(p3.x)},${r1(p3.y)} L${r1(end.x + px)},${r1(end.y + py)} L${r1(end.x - px)},${r1(end.y - py)} Z`,
  };
}

function isHidden(el) {
  return !el || el.getClientRects().length === 0 || getComputedStyle(el).visibility === "hidden";
}

function computePaths(outer, grid, specs) {
  const base = outer.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(grid).fontSize) || 16;
  const rect = el => { const r = el.getBoundingClientRect(); return { l: r.left - base.left + outer.scrollLeft, t: r.top - base.top, w: r.width, h: r.height, port: el.classList.contains("apid-port") }; };
  return specs.flatMap(spec => {
    const a = grid.querySelector(`[data-node="${spec.from}"]`), b = grid.querySelector(`[data-node="${spec.to}"]`);
    if (isHidden(a) || isHidden(b)) return [];
    const geometry = route(rect(a), rect(b), spec, em);
    const cls = ["apid-arrow", `apid-arrow--${spec.kind || "ref"}`, spec.active ? "is-active" : "", spec.muted ? "is-muted" : ""].filter(Boolean).join(" ");
    return [{ key: spec.key || `${spec.from}>${spec.to}`, from: spec.from, to: spec.to, cls, ...geometry }];
  });
}

export function Drawing({ label, layouts, areas, arrows, children, className = "", before, after, minFit = 0.4 }) {
  const outer = useRef(null), grid = useRef(null);
  const [geo, setGeo] = useState({ layout: layouts[0], fit: 1, w: 0, h: 0, paths: [] });
  const latest = useRef(null);
  latest.current = { layouts, areas, arrows, minFit };
  const measure = useCallback(() => {
    const o = outer.current, g = grid.current;
    if (!o || !g) return;
    const { layouts: names, areas: templates, arrows: specsFor, minFit: lowest } = latest.current;
    const available = o.clientWidth;
    let chosen = names[names.length - 1], fit = 1;
    g.style.setProperty("--apid-fit", "1");
    for (const name of names) {
      g.dataset.layout = name;
      g.style.gridTemplateAreas = templates[name];
      if (g.offsetWidth <= available + 0.5) { chosen = name; break; }
    }
    g.dataset.layout = chosen;
    g.style.gridTemplateAreas = templates[chosen];
    if (g.offsetWidth > available + 0.5) fit = Math.max(lowest, Math.floor((available / g.offsetWidth) * 1000) / 1000);
    g.style.setProperty("--apid-fit", String(fit));
    setGeo(prev => {
      if (prev.layout !== chosen || prev.fit !== fit) return { ...prev, layout: chosen, fit };
      const next = { layout: chosen, fit, w: Math.ceil(o.scrollWidth), h: Math.ceil(o.offsetHeight), paths: computePaths(o, g, specsFor(chosen)) };
      return JSON.stringify(next) === JSON.stringify(prev) ? prev : next;
    });
  }, []);
  useLayoutEffect(() => { measure(); });
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => measure());
    observer.observe(outer.current);
    document.fonts?.ready?.then(() => measure());
    return () => observer.disconnect();
  }, [measure]);
  return <div className={`apid ${className}`} ref={outer}>
    {before}
    <div ref={grid} className="apid__grid" data-layout={geo.layout} role="group" aria-label={label} style={{ gridTemplateAreas: areas[geo.layout], "--apid-fit": geo.fit }}>
      {typeof children === "function" ? children(geo.layout) : children}
    </div>
    <svg className="apid__arrows" width={geo.w || 1} height={geo.h || 1} aria-hidden="true" focusable="false">
      {geo.paths.map(path => <g key={path.key} className={path.cls} data-from={path.from} data-to={path.to}><path className="apid-arrow__line" d={path.d} />{path.head && <path className="apid-arrow__head" d={path.head} />}</g>)}
    </svg>
    {after}
  </div>;
}

export function Box({ node, area, tone = "n", kind = "obj", title, active, muted, hidden, className = "", children }) {
  const cls = ["apid-box", `apid-box--${kind}`, `apid-tone-${tone}`, active ? "is-active" : "", muted ? "is-muted" : "", hidden ? "is-hidden" : "", className].filter(Boolean).join(" ");
  return <div className={cls} data-node={node} style={{ gridArea: area }}>
    {title && <div className="apid-box__title">{title}</div>}
    {children}
  </div>;
}

export function Row({ k, v, port, node, active, miss, fresh, className = "" }) {
  const cls = ["apid-row", active ? "is-active" : "", miss ? "is-miss" : "", fresh ? "is-fresh" : "", className].filter(Boolean).join(" ");
  return <div className={cls} data-node={node}>
    <span className="apid-row__key">{k}</span>
    {v != null && <span className="apid-row__value">{v}</span>}
    {port && <span className="apid-port" data-node={port} />}
  </div>;
}

export function Names({ area, names, stack = false }) {
  return <div className={`apid-names${stack ? " apid-names--stack" : ""}`} style={{ gridArea: area }}>
    {names.map(name => <code key={name.id} data-node={name.id} className={[name.active ? "is-active" : "", name.muted ? "is-muted" : ""].filter(Boolean).join(" ")}>{name.text}</code>)}
  </div>;
}

/** List cells. A cell is a value, or {ref: nodeId} for a cell that refers to another object. */
export function Cells({ values, fresh = -1, portPrefix }) {
  if (!values.length) return <span className="apid-cells"><span className="apid-cell apid-cell--empty">empty</span></span>;
  return <span className="apid-cells">{values.map((value, index) => value && typeof value === "object"
    ? <span key={index} className="apid-cell apid-cell--ref"><span className="apid-port" data-node={`${portPrefix}-${index}`} /></span>
    : <span key={index} className={`apid-cell${index === fresh ? " is-fresh" : ""}`}>{value}</span>)}</span>;
}

export function ArrowKey({ items }) {
  return <p className="apid-key">{items.map(([kind, text]) => <span key={kind} className="apid-key__item"><svg viewBox="0 0 40 10" aria-hidden="true" className={`apid-arrow apid-arrow--${kind}`}><path className="apid-arrow__line" d="M1,5 H31" /><path className="apid-arrow__head" d="M39,5 L31,1.2 L31,8.8 Z" /></svg>{text}</span>)}</p>;
}
