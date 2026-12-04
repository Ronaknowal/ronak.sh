import { useId } from "react";
import './workflow-labs.css';

/** Inline in the reading flow: no frame and no visible banner. The title stays as a visually
 * hidden heading, so the section keeps its accessible name; the prose states the question. */
export function MechanismLab({id,title,children}) { const uid=useId(); return <section className="wc-lab" data-investigation={id} aria-labelledby={uid}><h3 id={uid} className="wc-lab-label">{title}</h3>{children}</section>; }

export function StatePanel({title,children}) {return <div className="wc-state"><strong>{title}</strong>{children}</div>;}

export function ExecutionLog({items}) {return <ol className="wc-timeline" aria-label="Execution trace">{items.map((text,i)=><li key={i}>{text}</li>)}</ol>;}
