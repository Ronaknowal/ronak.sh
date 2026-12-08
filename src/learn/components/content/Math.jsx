import "katex/dist/katex.min.css";
import "./math-block.css";
import { useLayoutEffect, useRef, useState } from "react";
import katex from "katex";
import { colors, fonts } from "../../styles";

export function Math({ children }) {
  const html = katex.renderToString(String(children), {
    displayMode: false,
    throwOnError: false,
  });
  // rem follows the reader's default text size; 0.8125rem is 13px at the default 16px.
  return (
    <span
      className="lesson-inline-math"
      style={{ fontSize: "0.8125rem" }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathBlock({ children, caption }) {
  const html = katex.renderToString(String(children), {
    displayMode: true,
    throwOnError: false,
  });
  // A display equation wider than its column scrolls inside its own box (math-block.css) instead of
  // being clipped or widening the page. Only a box that does scroll becomes a focusable, labelled
  // region, so the keyboard can reach it. The width is measured again when the column resizes and
  // when KaTeX's web fonts finish loading, because fallback-font glyphs have different widths.
  const box = useRef(null);
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return undefined;
    const measure = () => setScrolls(element.scrollWidth > element.clientWidth + 1);
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    const formula = element.querySelector(".katex-html");
    if (formula) observer?.observe(formula);
    const fontSet = document.fonts;
    let live = true;
    fontSet?.ready?.then(() => { if (live) measure(); });
    fontSet?.addEventListener?.("loadingdone", measure);
    return () => {
      live = false;
      observer?.disconnect();
      fontSet?.removeEventListener?.("loadingdone", measure);
    };
  }, [html]);
  return (
    <div style={{ margin: "20px 0", textAlign: "center" }}>
      <div
        ref={box}
        className="lesson-math-display"
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? "Equation; scroll sideways to read all of it" : undefined}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {caption && (
        <div style={{
          fontFamily: fonts.mono,
          fontSize: "0.6875rem", // 11px at the default 16px
          color: colors.textDim,
          marginTop: 8,
        }}>
          {caption}
        </div>
      )}
    </div>
  );
}
