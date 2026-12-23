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

// A shared lesson has a position in every module that lists it, so order is checked per module.
const position = new Map(nav.tracks.map((track) => [track.id, new Map(track.topicIds.map((id, index) => [id, index]))]));
const outOfOrder = (t, track) => (t.prerequisiteIds || [])
  .map((id) => byId.get(id))
  .filter((p) => p && position.get(track).get(p.id) > position.get(track).get(t.id));

if (process.argv[2] === "--violations") {
  const rows = nav.tracks.flatMap((track) => track.topicIds.map((id) => byId.get(id)).flatMap((t) => outOfOrder(t, track.id)
    .map((p) => `${track.id}\t${t.status} ${t.id}\t<- ${p.status} ${p.id}`)));
  console.log(rows.join("\n") || "No prerequisite sits after the lesson that needs it.");
  console.log(`\n${rows.length} violation(s)`);
} else {
  const [track, count = "10"] = process.argv.slice(2);
  if (!track) throw new Error("usage: next-topics.mjs <track-id> [count] | --violations");
  const module = nav.tracks.find((item) => item.id === track);
  if (!module) throw new Error(`Unknown module: ${track}`);
  const next = module.topicIds.map((id) => byId.get(id)).filter((t) => t.status !== "published").slice(0, Number(count));
  for (const t of next) {
    const notes = [
      ...outOfOrder(t, track).map((p) => `prerequisite later in order: ${p.id}`),
      ...(t.trackIds.length > 1 ? [`shared lesson, also shown in: ${t.trackIds.filter((id) => id !== track).join(", ")}`] : []),
      ...(t.prerequisiteIds || []).map((id) => byId.get(id)).filter((p) => p && p.status !== "published" && !next.includes(p)).map((p) => `unpublished prerequisite outside this batch: ${p.id}`),
    ];
    console.log(`${module.topicIds.indexOf(t.id) + 1}\t${module.sections.find((s) => s.topicIds.includes(t.id)).name}\t${t.id}${notes.length ? `\n\t! ${notes.join("\n\t! ")}` : ""}`);
  }
}
