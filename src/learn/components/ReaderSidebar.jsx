import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { topicMap } from "../data/catalogue";
import ProgressBar from "./ProgressBar";

function TopicItem({ id, isCurrent, done, onClick }) {
  const topic = topicMap[id];
  if (!topic) return null;
  const statusLabel = done ? "Completed" : topic.status === "published" ? "Published" : "Planned";
  return (
    <button
      type="button"
      onClick={() => onClick(id)}
      className={`reader-topic ${isCurrent ? "is-current" : ""} ${done ? "is-complete" : ""}`}
      aria-current={isCurrent ? "page" : undefined}
      data-topic-id={id}
    >
      <span>{topic.title}</span>
      <span className={`reader-topic__status reader-topic__status--${topic.status}`} role="img" aria-label={statusLabel} title={statusLabel}>{done ? "✓" : topic.status === "published" ? "●" : "○"}</span>
    </button>
  );
}

export default function ReaderSidebar({ contextLabel, contextType, navigationGroups, topicIds, currentTopicId, currentModuleId, isComplete, trackProgress, basePath }) {
  const navigate = useNavigate();
  const currentGroup = currentModuleId;
  const [openGroups, setOpenGroups] = useState(() => new Set(currentGroup ? [currentGroup] : []));
  const progress = trackProgress(topicIds);
  const groupsRef = useRef(null);
  const revealCurrent = useRef(true);
  // Phones only: the list starts closed so the lesson comes first.
  const [listOpen, setListOpen] = useState(false);
  const listId = useId();

  useEffect(() => {
    if (!currentGroup) return;
    setOpenGroups((groups) => groups.has(currentGroup) ? groups : new Set([...groups, currentGroup]));
  }, [currentGroup]);

  useEffect(() => {
    revealCurrent.current = true;
  }, [currentTopicId, currentGroup]);

  // Bring the current lesson into view once after moving to it, which may be a
  // render later while its module opens. Opening or closing a module by hand
  // must leave the list where the reader put it.
  useEffect(() => {
    if (!revealCurrent.current) return;
    const container = groupsRef.current;
    const selected = container?.querySelector('[aria-current="page"]');
    if (!selected || !container.getClientRects().length) return;
    revealCurrent.current = false;
    const bounds = container.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    // Scroll only the contents panel; never pull the lesson page back to the
    // sidebar on phones when moving to a new reading step.
    if (item.top < bounds.top || item.bottom > bounds.bottom) {
      container.scrollTop += item.top - bounds.top - 12;
    }
  }, [currentTopicId, currentGroup, openGroups, listOpen]);

  const handleTopicClick = (topicId, moduleId) => {
    navigate(`${basePath}/${topicId}?module=${encodeURIComponent(moduleId)}`);
    setListOpen(false);
    window.scrollTo(0, 0);
  };

  const toggleGroup = (groupId) => {
    revealCurrent.current = false;
    setOpenGroups((groups) => {
      const next = new Set(groups);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  };

  return (
    <aside className={`reader-sidebar${listOpen ? " is-open" : ""}`} aria-label="Course contents">
      <div className="reader-sidebar__header">
        <div className="reader-sidebar__type">{contextType}</div>
        <div className="reader-sidebar__title">{contextLabel}</div>
        <div className="reader-sidebar__progress">{progress.done} of {progress.total} complete</div>
        <div style={{ marginTop: 7 }}><ProgressBar percent={progress.percent} /></div>
        <button type="button" className="reader-sidebar__toggle" aria-expanded={listOpen} aria-controls={listId} onClick={() => { revealCurrent.current = !listOpen; setListOpen(!listOpen); }}>{listOpen ? "Close" : "Contents"}</button>
      </div>

      <div className="reader-sidebar__groups" id={listId} ref={groupsRef}>
        {navigationGroups.map((group) => {
          const isOpen = openGroups.has(group.id);
          const groupDone = group.topicIds.filter((id) => isComplete(id)).length;
          return (
            <section key={group.id} className="reader-group" data-module-id={group.id}>
              <button
                type="button"
                className="reader-group__toggle"
                onClick={() => toggleGroup(group.id)}
                aria-expanded={isOpen}
              >
                <span>{isOpen ? "▾" : "▸"} {group.label}</span>
                <span className="reader-group__size">
                  <span>{group.topicIds.length} {group.topicIds.length === 1 ? "topic" : "topics"}</span>
                  <span className="reader-group__completed">{groupDone} completed</span>
                </span>
              </button>
              {isOpen && (
                <div className="reader-group__topics">
                  {group.topicIds.length < group.totalTopicCount && <button type="button" className="reader-group__full" onClick={() => navigate(`/learn/track/${group.id}/${group.topicIds.includes(currentTopicId) ? currentTopicId : group.topicIds[0]}`)}>View all {group.totalTopicCount} module topics →</button>}
                  {group.topicIds.map((id) => (
                    <TopicItem
                      key={id}
                      id={id}
                      isCurrent={id === currentTopicId && group.id === currentGroup}
                      done={isComplete(id)}
                      onClick={id => handleTopicClick(id, group.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
