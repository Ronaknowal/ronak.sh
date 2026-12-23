import { useEffect, useRef, useState } from "react";
import "./lesson-sections.css";

// Keeps the lesson's own section list within reach: a side column when there is
// room beside the text, otherwise a button that opens the same list.
export default function LessonSections({ sections }) {
  const [active, setActive] = useState(0);
  const [pastOpening, setPastOpening] = useState(false);
  const [open, setOpen] = useState(false);
  const railRef = useRef(null);
  const jumpRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!sections.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = sections.map(({ id }) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
      setActive(Math.max(0, tops.findLastIndex(top => top <= 140)));
      setPastOpening(tops[0] <= window.innerHeight * .5);
    };
    const schedule = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); };
  }, [sections]);

  useEffect(() => {
    // Scroll only the list itself, never the lesson.
    for (const list of [railRef.current, open && jumpRef.current?.querySelector("nav")]) {
      const item = list && list.querySelector("[aria-current]");
      if (!item) continue;
      const bounds = list.getBoundingClientRect(), row = item.getBoundingClientRect();
      if (row.top < bounds.top + 40 || row.bottom > bounds.bottom - 40) list.scrollTop += row.top - bounds.top - bounds.height / 2;
    }
  }, [active, open]);

  useEffect(() => { if (!pastOpening) setOpen(false); }, [pastOpening]);
  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!jumpRef.current?.contains(event.target)) setOpen(false); };
    const escape = event => { if (event.key === "Escape") { setOpen(false); toggleRef.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  if (sections.length < 2) return null;

  const follow = (event, id) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // The anchor owns the address and scrolling; focus follows for keyboard use.
    document.getElementById(id)?.focus({ preventScroll: true });
    setOpen(false);
  };
  const list = <ul>{sections.map((section, index) => (
    <li key={section.id}><a href={`#${section.id}`} aria-current={index === active ? "location" : undefined} onClick={event => follow(event, section.id)}>
      <span aria-hidden={section.number ? undefined : true}>{section.number ? `${section.number}.` : "—"}</span><span>{section.title}</span>
    </a></li>
  ))}</ul>;

  return <>
    <nav className="lesson-rail" aria-label="On this page" ref={railRef}><p>On this page</p>{list}</nav>
    {pastOpening && <div className="lesson-jump" ref={jumpRef}>
      {open && <nav id="lesson-jump-list" aria-label="Lesson sections">{list}</nav>}
      <button type="button" ref={toggleRef} aria-expanded={open} aria-controls={open ? "lesson-jump-list" : undefined} onClick={() => setOpen(value => !value)}>
        Sections <span aria-hidden="true">{active + 1}/{sections.length}</span><span className="sr-only">, {active + 1} of {sections.length}</span>
      </button>
    </div>}
  </>;
}
