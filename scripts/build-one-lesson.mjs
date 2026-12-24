// Fast authoring build: bundle only the named lessons and serve them.
// Usage: node scripts/build-one-lesson.mjs <out-dir> <port|0> <topic-id> [topic-id...]
// Port 0 builds without serving. The real site build is `npm run build`;
// run it before a release, because this one leaves the other lessons out.
import { createReadStream, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { build, preview } from "vite";
import react from "@vitejs/plugin-react";

const root = fileURLToPath(new URL("..", import.meta.url));
const [outDir, port, ...topicIds] = process.argv.slice(2);
if (!/^dist-[a-z0-9-]+$/.test(outDir ?? "") || !/^\d+$/.test(port ?? "") || !topicIds.length) {
  console.error("Usage: node scripts/build-one-lesson.mjs dist-<name> <port|0> <topic-id> [topic-id...]");
  process.exit(1);
}
execFileSync(process.execPath, ["scripts/generate-learning-artifacts.mjs"], { cwd: root, stdio: "inherit" });

const onlyNamedLessons = {
  name: "only-named-lessons",
  enforce: "pre",
  transform(code, id) {
    if (!id.replaceAll("\\", "/").endsWith("/generated/lesson-imports.js")) return null;
    const lines = code.split(/\r?\n/);
    const kept = lines.filter(line => !line.includes("import(") || topicIds.some(topic => line.includes(`"${topic}":`)));
    const found = kept.filter(line => line.includes("import(")).length;
    if (found !== topicIds.length) throw new Error(`Found ${found} of ${topicIds.length} lessons. Is each one in lesson-manifest.json?`);
    return { code: kept.join("\n"), map: null };
  },
};
const types = { ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".wav": "audio/wav", ".mp3": "audio/mpeg", ".css": "text/css", ".html": "text/html", ".zip": "application/zip", ".ico": "image/x-icon" };
// Read public/ in place instead of copying 12,000 files for each build.
const servePublicFolder = {
  name: "serve-public-folder",
  configurePreviewServer(server) {
    server.middlewares.use((request, response, next) => {
      const publicRoot = path.join(root, "public");
      let file;
      try { file = path.join(publicRoot, decodeURIComponent(request.url.split("?")[0])); } catch { return next(); }
      if (!file.startsWith(publicRoot + path.sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return next();
      response.setHeader("Content-Type", types[path.extname(file).toLowerCase()] ?? "text/plain; charset=utf-8");
      createReadStream(file).pipe(response);
    });
  },
};
const shared = { root, configFile: false, base: "/", logLevel: "warn", build: { outDir, emptyOutDir: true, copyPublicDir: false, reportCompressedSize: false, chunkSizeWarningLimit: 5000 } };
const started = Date.now();
await build({ ...shared, plugins: [onlyNamedLessons, react()] });
console.log(`Built ${topicIds.length} lesson(s) into ${outDir} in ${((Date.now() - started) / 1000).toFixed(1)} s, peak memory ${Math.round(process.resourceUsage().maxRSS / 1024)} MB`);
if (Number(port)) {
  await preview({ ...shared, plugins: [servePublicFolder], preview: { port: Number(port), strictPort: true } });
  console.log(`Serving http://localhost:${port}/learn/topic/${topicIds[0]}  (process ${process.pid})`);
}
