// Lists the next unpublished topics of a module in the reader order the Learn UI shows,
// and reports prerequisites that sit later in that order (or are unpublished).
// Run from the repository root after a build or `node scripts/generate-learning-artifacts.mjs`:
//   node docs/teaching/authoring-pipeline/scripts/next-topics.mjs <track-id> [count=10]
//   node docs/teaching/authoring-pipeline/scripts/next-topics.mjs --violations
import { pathToFileURL } from "node:url";
import path from "node:path";

const nav = await import(pathToFileURL(path.resolve("src/learn/data/generated/navigation.js")).href);
const topics = nav.allTopicsOrdered;
const byId = new Map(topics.map((t) => [t.id, t]));

const outOfOrder = (t) => (t.prerequisiteIds || [])
  .map((id) => byId.get(id))
  .filter((p) => p && p.trackId === t.trackId && p.order > t.order);

if (process.argv[2] === "--violations") {
  const rows = topics.flatMap((t) => outOfOrder(t).map((p) => `${t.trackId}\t${t.order} ${t.status} ${t.id}\t<- ${p.order} ${p.status} ${p.id}`));
  console.log(rows.join("\n") || "No prerequisite sits after the lesson that needs it.");
  console.log(`\n${rows.length} violation(s)`);
} else {
  const [track, count = "10"] = process.argv.slice(2);
  if (!track) throw new Error("usage: next-topics.mjs <track-id> [count] | --violations");
  const next = topics.filter((t) => t.trackId === track && t.status !== "published").slice(0, Number(count));
  for (const t of next) {
    const notes = [
      ...outOfOrder(t).map((p) => `prerequisite later in order: ${p.id} (${p.order})`),
      ...(t.prerequisiteIds || []).map((id) => byId.get(id)).filter((p) => p && p.status !== "published" && !next.includes(p)).map((p) => `unpublished prerequisite outside this batch: ${p.id}`),
    ];
    console.log(`${t.order}\t${t.section}\t${t.id}${notes.length ? `\n\t! ${notes.join("\n\t! ")}` : ""}`);
  }
}
