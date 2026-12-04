import { useCallback, useLayoutEffect, useRef, useState } from "react";
import "./decorator-drawing.css";

// Names-and-objects drawings for the Decorators & Context Managers lesson.
// Boxes, rows and arrow labels are HTML, so their text follows the reader's
// text size. Arrows are drawn in an SVG overlay measured from the boxes after
// layout. A drawing lists named grid layouts, widest first; the first that fits
// the reading column is used, and the last one shrinks to fit only if it must.

const NORMAL = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), Math.max(lo, hi));
const r1 = v => Math.round(v * 10) / 10;

function sidePoint(r, side, at) {
  if (side === "left") return { x: r.l, y: r.t + r.h * at };
  if (side === "right") return { x: r.l + r.w, y: r.t + r.h * at };
  if (side === "top") return { x: r.l + r.w * at, y: r.t };
  return { x: r.l + r.w * at, y: r.t + r.h };
}

function bezier(p0, c1, c2, p3, t) {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * p3.y,
  };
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
  const straight = (fromSide === "bottom" && toSide === "top" || fromSide === "top" && toSide === "bottom") && Math.abs(dx) < 0.5
    || (fromSide === "right" && toSide === "left" || fromSide === "left" && toSide === "right") && Math.abs(dy) < 0.5;
  const head = em * 0.62, half = head * 0.48;
  const end = { x: p3.x + n3[0] * head, y: p3.y + n3[1] * head };
  const c1 = straight ? p0 : { x: p0.x + n0[0] * d0, y: p0.y + n0[1] * d0 };
  const c2 = straight ? end : { x: p3.x + n3[0] * Math.max(d3, head), y: p3.y + n3[1] * Math.max(d3, head) };
  const px = -n3[1] * half, py = n3[0] * half;
  const mid = bezier(p0, c1, c2, end, 0.5);
  return {
    d: `M${r1(p0.x)},${r1(p0.y)} C${r1(c1.x)},${r1(c1.y)} ${r1(c2.x)},${r1(c2.y)} ${r1(end.x)},${r1(end.y)}`,
    head: `M${r1(p3.x)},${r1(p3.y)} L${r1(end.x + px)},${r1(end.y + py)} L${r1(end.x - px)},${r1(end.y - py)} Z`,
    mid: { x: r1(mid.x), y: r1(mid.y) },
  };
}

function isHidden(el) {
  return !el || el.getClientRects().length === 0 || getComputedStyle(el).visibility === "hidden";
}

function computePaths(outer, grid, specs) {
  const base = outer.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(grid).fontSize) || 16;
  const rect = el => { const r = el.getBoundingClientRect(); return { l: r.left - base.left + outer.scrollLeft, t: r.top - base.top, w: r.width, h: r.height, port: el.classList.contains("dcd-port") }; };
  return specs.filter(Boolean).flatMap(spec => {
    const a = grid.querySelector(`[data-node="${spec.from}"]`), b = grid.querySelector(`[data-node="${spec.to}"]`);
    if (isHidden(a) || isHidden(b)) return [];
    const geometry = route(rect(a), rect(b), spec, em);
    const cls = ["dcd-arrow", `dcd-arrow--${spec.kind || "ref"}`, spec.active ? "is-active" : "", spec.muted ? "is-muted" : ""].filter(Boolean).join(" ");
    return [{ key: spec.key || `${spec.from}>${spec.to}`, from: spec.from, to: spec.to, cls, label: spec.label || null, labelSide: spec.labelSide || "right", labelActive: !!spec.labelActive, ...geometry }];
  });
}

export function Drawing({ label, layouts, areas, arrows, children, className = "", after }) {
  const outer = useRef(null), grid = useRef(null);
  const [geo, setGeo] = useState({ layout: layouts[0], fit: 1, w: 0, h: 0, paths: [] });
  const latest = useRef(null), geoRef = useRef(geo);
  latest.current = { layouts, areas, arrows };
  geoRef.current = geo;
  const measure = useCallback(() => {
    const o = outer.current, g = grid.current;
    if (!o || !g) return;
    const { layouts: names, areas: templates, arrows: specsFor } = latest.current;
    const available = o.clientWidth;
    // Arrow labels sit outside the boxes; measure how far they reach at fit 1
    // (everything is in em, so positions scale with the current fit).
    const prev = geoRef.current, left = o.getBoundingClientRect().left - o.scrollLeft;
    let labelReach = 0;
    for (const l of o.querySelectorAll(".dcd-arrow-label")) labelReach = Math.max(labelReach, (l.getBoundingClientRect().right - left) / (prev.pathFit || 1));
    let chosen = names[names.length - 1], fit = 1;
    g.style.setProperty("--dcd-fit", "1");
    for (const name of names) {
      g.dataset.layout = name;
      g.style.gridTemplateAreas = templates[name];
      if (g.offsetWidth <= available + 0.5) { chosen = name; break; }
    }
    g.dataset.layout = chosen;
    g.style.gridTemplateAreas = templates[chosen];
    const natural = Math.max(g.offsetWidth, prev.layout === chosen && prev.paths.length ? labelReach + 2 : 0);
    if (natural > available + 0.5) fit = Math.max(0.45, Math.floor((available / natural) * 1000) / 1000);
    g.style.setProperty("--dcd-fit", String(fit));
    setGeo(prev => {
      if (prev.layout !== chosen || prev.fit !== fit) return { ...prev, layout: chosen, fit };
      const next = { layout: chosen, fit, pathFit: fit, w: Math.ceil(g.offsetWidth), h: Math.ceil(g.offsetHeight), paths: computePaths(o, g, specsFor(chosen)) };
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
  return <div className={`dcd ${className}`} ref={outer}>
    <div ref={grid} className="dcd__grid" data-layout={geo.layout} role="group" aria-label={label} style={{ gridTemplateAreas: areas[geo.layout], "--dcd-fit": geo.fit }}>
      {typeof children === "function" ? children(geo.layout) : children}
    </div>
    <svg className="dcd__arrows" width={geo.w || 1} height={geo.h || 1} aria-hidden="true" focusable="false">
      {geo.paths.map(path => <g key={path.key} className={path.cls} data-from={path.from} data-to={path.to}><path className="dcd-arrow__line" d={path.d} /><path className="dcd-arrow__head" d={path.head} /></g>)}
    </svg>
    {geo.paths.filter(path => path.label).map(path => <span key={`label-${path.key}`} aria-hidden="true" data-arrow-label={path.key}
      className={`dcd-arrow-label dcd-arrow-label--${path.labelSide}${path.labelActive ? " is-active" : ""}`}
      style={{ left: path.mid.x, top: path.mid.y, "--dcd-fit": geo.fit }}>{path.label}</span>)}
    {after}
  </div>;
}

export function Box({ node, area, tone = "n", kind = "obj", title, active, muted, hidden, gone, className = "", children }) {
  const cls = ["dcd-box", `dcd-box--${kind}`, `dcd-tone-${tone}`, active ? "is-active" : "", muted ? "is-muted" : "", hidden ? "is-hidden" : "", gone ? "is-gone" : "", className].filter(Boolean).join(" ");
  return <div className={cls} data-node={node} style={{ gridArea: area }}>
    {title && <div className="dcd-box__title">{title}</div>}
    {children}
  </div>;
}

export function Row({ k, v, port, node, active, struck, fresh, code, className = "" }) {
  const cls = ["dcd-row", active ? "is-active" : "", struck ? "is-struck" : "", fresh ? "is-fresh" : "", code ? "dcd-row--code" : "", className].filter(Boolean).join(" ");
  return <div className={cls} data-node={node}>
    <span className="dcd-row__key">{k}</span>
    {v != null && <span className="dcd-row__value">{v}</span>}
    {port && <span className="dcd-port" data-node={port} />}
  </div>;
}

export function Name({ node, area, text, active }) {
  return <div className="dcd-name-cell" style={{ gridArea: area }}><code data-node={node} className={`dcd-name${active ? " is-active" : ""}`}>{text}</code></div>;
}

export function ArrowKey({ items }) {
  return <p className="dcd-key">{items.map(([kind, text]) => <span key={kind} className="dcd-key__item"><svg viewBox="0 0 40 10" aria-hidden="true" className={`dcd-arrow dcd-arrow--${kind}`}><path className="dcd-arrow__line" d="M1,5 H31" /><path className="dcd-arrow__head" d="M39,5 L31,1.2 L31,8.8 Z" /></svg>{text}</span>)}</p>;
}
