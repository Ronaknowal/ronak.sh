// Cut the names that languages and countries use for themselves.
// The names come from Unicode's CLDR data, which ships inside Node and every browser.
// Run:  node own_names.mjs
const code = (text) => [...text].length;                            // code points
const bytes = (text) => new TextEncoder().encode(text).length;       // UTF-8
const clusters = new Intl.Segmenter("und", { granularity: "grapheme" });
const graphemes = (text) => [...clusters.segment(text)].map((part) => part.segment);

const letters = "abcdefghijklmnopqrstuvwxyz";
const pairs = [...letters].flatMap((a) => [...letters].map((b) => a + b));
const nameOrNull = (names, id) => { const name = names.of(id); return name === id ? null : name; };

const own = pairs.flatMap((id) => {
  try {
    if (new Intl.Locale(id).language !== id) return [];              // an old alias
    if (Intl.DisplayNames.supportedLocalesOf([id])[0] !== id) return [];
    const name = nameOrNull(new Intl.DisplayNames([id], { type: "language", fallback: "code" }), id);
    return name ? [{ id, name }] : [];
  } catch { return []; }
});

console.log(`Node ${process.versions.node}, CLDR ${process.versions.cldr}, Unicode ${process.versions.unicode}`);
console.log(`languages naming themselves: ${own.length}`);
console.log(`  names that are not plain ASCII: ${own.filter(({ name }) => /[^\x00-\x7f]/.test(name)).length}`);
console.log(`  names already in NFC: ${own.filter(({ name }) => name === name.normalize("NFC")).length}`);
console.log(`  names that NFD writes differently: ${own.filter(({ name }) => name !== name.normalize("NFD")).length}`);

console.log("\nname          bytes  code points  graphemes");
for (const id of ["en", "vi", "el", "hi", "ta", "th", "ja"]) {
  const { name } = own.find((entry) => entry.id === id);
  console.log(`${name.padEnd(12)}  ${String(bytes(name)).padStart(5)}  ${String(code(name)).padStart(11)}  ${String(graphemes(name).length).padStart(9)}`);
}

// Keep the first 4 code points of every country name. Does the cut fall inside a grapheme?
const regions = pairs.map((id) => id.toUpperCase()).filter((id) => {
  if (new Intl.Locale(`und-${id}`).region !== id) return false;
  return nameOrNull(new Intl.DisplayNames(["en"], { type: "region", fallback: "code" }), id);
});
console.log(`\ncountry and region names cut after 4 code points, ${regions.length} per language`);
console.log("language    longer than 4   cut inside a grapheme");
for (const id of ["en", "fr", "vi", "ko", "hi", "ta", "th"]) {
  const names = new Intl.DisplayNames([id], { type: "region", fallback: "code" });
  const long = regions.map((region) => names.of(region)).filter((name) => code(name) > 4);
  const broken = long.filter((name) => {
    let at = 0;
    for (const part of graphemes(name)) { at += code(part); if (at >= 4) return at !== 4; }
    return false;
  });
  const label = new Intl.DisplayNames(["en"], { type: "language" }).of(id);
  console.log(`${label.padEnd(12)}${String(long.length).padStart(13)}${String(broken.length).padStart(24)}`);
}
