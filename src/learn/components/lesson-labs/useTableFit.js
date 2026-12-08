import { useLayoutEffect } from "react";

/** Chooses, from the space a table really has, whether it is shown as a table or as one labelled
 * block per row. The wrapper gets data-layout="table" or "stack". The table is first laid out as a
 * table (data-layout="measure", which the stylesheet must never stack); it stays a table when its
 * narrowest layout fits the wrapper without sideways scrolling and every column can be at least
 * `minColumnEm` of the table's own text wide. Text size, web-font loading and the column's width
 * all change the answer, so it is measured again when any of them, or `content`, change. Before the first
 * measurement (no data-layout) the stylesheet's own fallback applies. */
export function useTableFit(ref, columns, content, minColumnEm = 5) {
  useLayoutEffect(() => {
    const wrap = ref.current;
    if (!wrap || columns < 2 || typeof ResizeObserver === "undefined") return undefined;
    let lastWidth = -1, lastFont = -1, frame = 0;
    const measure = () => {
      const table = wrap.querySelector("table");
      if (!table) return;
      const width = wrap.clientWidth;
      const font = parseFloat(getComputedStyle(table).fontSize) || 16;
      lastWidth = width; lastFont = font;
      const previous = wrap.dataset.layout;
      wrap.dataset.layout = "measure";
      const fits = table.offsetWidth <= width + 1 && width >= columns * minColumnEm * font;
      const next = fits ? "table" : "stack";
      wrap.dataset.layout = next;
      if (previous !== next) wrap.scrollLeft = 0;
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    const observer = new ResizeObserver(() => {
      const table = wrap.querySelector("table");
      const font = table ? parseFloat(getComputedStyle(table).fontSize) : lastFont;
      if (wrap.clientWidth !== lastWidth || font !== lastFont) schedule();
    });
    observer.observe(wrap);
    const table = wrap.querySelector("table");
    if (table) observer.observe(table);
    const fonts = typeof document !== "undefined" ? document.fonts : undefined;
    let live = true;
    fonts?.ready?.then(() => { if (live) schedule(); });
    fonts?.addEventListener?.("loadingdone", schedule);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      fonts?.removeEventListener?.("loadingdone", schedule);
    };
  }, [ref, columns, content, minColumnEm]);
}
