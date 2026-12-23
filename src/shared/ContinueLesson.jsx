import { useState } from "react";
import { Link } from "react-router-dom";
import { readLastLesson } from "./lastLesson.js";

// Shown only once this browser has opened a lesson.
export default function ContinueLesson({ className }) {
  const [lesson] = useState(readLastLesson);
  if (!lesson) return null;
  return <Link className={className} to={lesson.href}><span>Continue where you left off</span><strong>{lesson.title} <span aria-hidden="true">→</span></strong></Link>;
}
