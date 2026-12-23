import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { topicMap } from "./data/catalogue";
import { getLearningRoute, learningPaths } from "./data/curriculum";
import useProgress from "./hooks/useProgress";
import LearningNav from "./components/LearningNav.jsx";
import { pageTitle } from "../app/pageMeta.js";

const isPublished = id => topicMap[id].status === "published";

function PathModule({ group, number, isFocus, isComplete, lessonUrl }) {
  const [open, setOpen] = useState(false);
  const published = group.topicIds.filter(isPublished).length;
  const done = group.topicIds.filter(isComplete).length;
  const entry = group.topicIds.find(id => !isComplete(id)) ?? group.topicIds[0];
  return (
    <li className="path-module" data-module-id={group.id}>
      <span className="workspace-path__number" aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div>
        <h3>{group.label}{isFocus && <span className="path-module__focus">Main focus</span>}</h3>
        <p className="workspace-meta"><span>{group.topicIds.length} {group.topicIds.length === 1 ? "topic" : "topics"}</span><span>{published} published</span><span>{done} completed</span></p>
        <details onToggle={event => setOpen(event.currentTarget.open)}>
          <summary>View topics</summary>
          {open && <ol>{group.topicIds.map(id => (
            <li key={id}><Link to={lessonUrl(id, group.id)}>{topicMap[id].title}</Link>{isComplete(id) ? " · completed" : isPublished(id) ? "" : " · planned"}</li>
          ))}</ol>}
        </details>
      </div>
      <Link className="workspace-text-link" to={lessonUrl(entry, group.id)} aria-label={`${done ? "Continue" : "Start"} ${group.label}`}>{done ? "Continue" : "Start here"} →</Link>
    </li>
  );
}

export default function PathOverview() {
  const { pathId } = useParams();
  const path = learningPaths.find(item => item.id === pathId);
  const { isComplete, trackProgress } = useProgress();

  useEffect(() => { if (path) document.title = pageTitle(path.title, "Learn"); }, [path]);
  if (!path) return <Navigate to="/learn/paths" replace />;

  const { topicIds, steps, navigationGroups } = getLearningRoute(path);
  const { done, total } = trackProgress(topicIds);
  const lessonUrl = (id, moduleId) => `/learn/path/${path.id}/${id}?module=${encodeURIComponent(moduleId)}`;
  const next = steps.find(step => !isComplete(step.topicId)) ?? steps[0];
  const focus = new Set(path.focusTrackIds);

  return (
    <div className="learn-shell learning-workspace">
      <LearningNav active="paths" />
      <main id="learning-main" className="workspace-main" tabIndex={-1}>
        <header className="workspace-page-heading path-overview__heading">
          <p className="workspace-eyebrow"><Link to="/learn/paths">LEARN / PATHS</Link></p>
          <h1>{path.title}</h1>
          <p>{path.description}</p>
          <p className="workspace-meta"><span>{navigationGroups.length} modules</span><span>{total.toLocaleString("en-US")} topics</span><span>{topicIds.filter(isPublished).length} published</span><span>{done} completed</span></p>
          <div className="path-overview__start">
            <Link className="workspace-button" to={lessonUrl(next.topicId, next.moduleId)}>{done ? "Continue path" : "Start from the beginning"}<span aria-hidden="true">→</span></Link>
            <span>{done ? "Next" : "First lesson"}: {topicMap[next.topicId].title}</span>
          </div>
        </header>
        {path.milestones && (
          <section className="path-overview__section" aria-labelledby="path-stages">
            <h2 id="path-stages">What you’ll work through</h2>
            <ol className="path-stages">{path.milestones.map(milestone => <li key={milestone}>{milestone}</li>)}</ol>
          </section>
        )}
        <section className="path-overview__section" aria-labelledby="path-modules">
          <h2 id="path-modules">Choose where to start</h2>
          <p>Already know the basics? Begin at any module. Lessons link back to the topics they rely on.</p>
          <ol className="path-modules">
            {navigationGroups.map((group, index) => <PathModule key={group.id} group={group} number={index + 1} isFocus={focus.has(group.id)} isComplete={isComplete} lessonUrl={lessonUrl} />)}
          </ol>
        </section>
      </main>
      <footer className="workspace-footer"><Link to="/learn/paths">← All learning paths</Link><Link to="/learn/modules">Browse modules →</Link></footer>
    </div>
  );
}
