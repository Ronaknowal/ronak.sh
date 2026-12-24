// Programs and tables above a section can load just after a jump and push it away.
// Keep the section in place while the page settles, and let go as soon as the reader acts.
const READER_ACTS = ["wheel", "touchstart", "touchmove", "pointerdown", "keydown"];

export function holdAnchor(element, milliseconds = 8000) {
  if (!("ResizeObserver" in window)) return () => {};
  const align = () => element.isConnected && element.scrollIntoView({ behavior: "instant", block: "start" });
  const observer = new ResizeObserver(align);
  const release = () => {
    observer.disconnect();
    window.clearTimeout(timeout);
    READER_ACTS.forEach(name => window.removeEventListener(name, release));
  };
  const timeout = window.setTimeout(release, milliseconds);
  READER_ACTS.forEach(name => window.addEventListener(name, release, { passive: true }));
  observer.observe(document.body);
  return release;
}
