import { FileName, addFileNameBreaks, labelScrollingCode } from './FileName.jsx';
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState } from 'react';
import { codeFilename, downloadText, localCodeAsset, titleWithoutFile } from './code-downloads.js';

const RegistrationContext = createContext(null);
const EntriesContext = createContext([]);

export function LessonCodeProvider({ topicId, children }) {
  const [entries, setEntries] = useState(new Map());
  const ordinals = useRef(new Map());
  const register = useCallback((id, entry) => {
    if (!ordinals.current.has(id)) ordinals.current.set(id, ordinals.current.size + 1);
    const filename = codeFilename({ ...entry, topicId, ordinal: ordinals.current.get(id) });
    setEntries(previous => new Map(previous).set(id, { ...entry, id, filename }));
    return filename;
  }, [topicId]);
  const unregister = useCallback(id => setEntries(previous => {
    if (!previous.has(id)) return previous;
    const next = new Map(previous); next.delete(id); return next;
  }), []);
  const registration = useMemo(() => ({ topicId, register, unregister }), [topicId, register, unregister]);
  const list = useMemo(() => [...entries.values()], [entries]);
  return <RegistrationContext.Provider value={registration}><EntriesContext.Provider value={list}>{children}</EntriesContext.Provider></RegistrationContext.Provider>;
}

export function useCodeDownload({ filename, language, kind = 'code', downloadUrl, title, getText, inPractice }) {
  const context = useContext(RegistrationContext), id = useId();
  const [registeredFilename, setRegisteredFilename] = useState(null);
  useEffect(() => {
    if (!context) return;
    setRegisteredFilename(context.register(id, { filename, language, kind, downloadUrl, title, getText, practice: Boolean(inPractice?.()) }));
    return () => context.unregister(id);
  }, [context, id, filename, language, kind, downloadUrl, title, getText, inPractice]);
  return filename ? codeFilename({ filename }) : registeredFilename || codeFilename({ language, kind, topicId: context?.topicId });
}

/** One active lesson only. Existing canonical asset links are indexed without
 * fetching programs or loading other lessons. Inline examples register directly. */
export function LessonCodeDownloads({ articleRef, content }) {
  const entries = useContext(EntriesContext);
  const [assets, setAssets] = useState([]);
  useEffect(() => {
    const article = articleRef.current;
    if (!article || !content) return;
    addFileNameBreaks(article);
    const found = new Map();
    for (const anchor of article.querySelectorAll('a[href]')) {
      if (anchor.closest('[data-code-downloads], .lesson-code')) continue;
      const downloadUrl = localCodeAsset(anchor.getAttribute('href'), window.location.href);
      if (!downloadUrl || found.has(downloadUrl)) continue;
      const filename = decodeURIComponent(downloadUrl.split('?')[0].split('/').at(-1));
      found.set(downloadUrl, { downloadUrl, filename, title: anchor.textContent.trim(), kind: 'asset', practice: Boolean(anchor.closest('details, [data-lesson-exercise], [data-lesson-ending="practice"], .lesson-check, .neural-practice')) });
    }
    setAssets([...found.values()]);
  }, [articleRef, content]);
  // Elements that mount after the lesson (labs, panels, loaded programs) get the same file-name break
  // points, and a lesson's own <pre> that scrolls sideways is made focusable and named. Re-checked
  // when a disclosure opens, the window resizes or web fonts finish loading, since each changes widths.
  useEffect(() => {
    const article = articleRef.current;
    if (!article || !content) return undefined;
    let frame = 0, pending = new Set(), measure = false;
    const flush = () => {
      frame = 0;
      for (const node of pending) if (node.isConnected) addFileNameBreaks(node);
      pending = new Set();
      if (measure) labelScrollingCode(article);
      measure = false;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(flush); };
    const remeasure = () => { measure = true; schedule(); };
    const observer = new MutationObserver(records => {
      for (const record of records) {
        const target = record.target.nodeType === Node.ELEMENT_NODE ? record.target : record.target.parentElement;
        if (!target) continue;
        if (record.type === 'attributes') {
          // A class or hidden change can reveal a <pre> or change its width.
          if (target.matches('pre') || target.querySelector('pre')) measure = true;
          continue;
        }
        for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) {
          pending.add(node);
          if (node.matches('pre') || node.querySelector('pre')) measure = true;
        }
        // Text React rewrote in place (characterData) or replaced (childList) is checked again.
        const host = target.closest('a, code');
        if (host) pending.add(host);
        if (target.closest('pre')) measure = true;
      }
      if (pending.size || measure) schedule();
    });
    observer.observe(article, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    const fonts = document.fonts;
    article.addEventListener('toggle', remeasure, true);
    window.addEventListener('resize', remeasure);
    fonts?.addEventListener?.('loadingdone', remeasure);
    remeasure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      article.removeEventListener('toggle', remeasure, true);
      window.removeEventListener('resize', remeasure);
      fonts?.removeEventListener?.('loadingdone', remeasure);
    };
  }, [articleRef, content]);
  const files = useMemo(() => {
    const seen = new Set();
    return [...assets, ...entries.filter(entry => entry.kind !== 'output')].filter(entry => {
      const key = entry.downloadUrl || entry.id;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    });
  }, [assets, entries]);
  if (!files.length) return null;
  const renderFiles = items => <ul>{items.map(entry => <li key={entry.downloadUrl || entry.id}>
    <div><span className="lesson-code-downloads__filename"><FileName name={entry.filename} /></span>
      <span className="lesson-code-downloads__description">{titleWithoutFile(entry.title, entry.filename) || (entry.downloadUrl ? 'Lesson file' : `${entry.language || 'Text'} example`)}</span></div>
    {entry.downloadUrl ? <a href={entry.downloadUrl} download={entry.filename} aria-label={`Download ${entry.filename}`}>Download</a>
      : <button type="button" onClick={() => downloadText(entry.getText(), entry.filename)} aria-label={`Download ${entry.filename}`}>Download</button>}
  </li>)}</ul>;
  const practice = files.filter(entry => entry.practice);
  return <aside className="lesson-code-downloads" data-code-downloads="" aria-labelledby="lesson-code-downloads-title">
    <h2 id="lesson-code-downloads-title">Code &amp; supporting files</h2>
    <p>Download a complete program or save an example to work with locally. Example snippets keep the setup and dependencies explained beside them; saving a snippet does not make it a standalone program.</p>
    {renderFiles(files.filter(entry => !entry.practice))}
    {practice.length > 0 && <details><summary>Practice and optional files · {practice.length}</summary>{renderFiles(practice)}</details>}
  </aside>;
}
