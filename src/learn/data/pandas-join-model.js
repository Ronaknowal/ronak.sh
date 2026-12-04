export const joinOrders = [
  { order: 101, customer: "C1" },
  { order: 102, customer: "C2" },
  { order: 103, customer: "C9" },
];
// The optional second C1 row repeats the first one exactly, as the merge example's
// pd.concat([customers, customers.iloc[[0]]]) does; it is listed beside the first C1 row.
export function lookupRows(duplicate = false) {
  const rows = [
    { customer: "C1", region: "North" },
    { customer: "C2", region: "South" },
    { customer: "C3", region: "West" },
  ];
  return duplicate ? [rows[0], { customer: "C1", region: "North" }, rows[1], rows[2]] : rows;
}
// Bounded teaching model: non-null string keys, inner/left/outer joins. Each result row records
// the position of the order row (left) and lookup row (right) it came from, or null when absent.
export function modelJoin(how, duplicate, validate) {
  const lookup = lookupRows(duplicate);
  if (validate && new Set(lookup.map(r => r.customer)).size !== lookup.length) {
    return { error: "MergeError: right-hand customer keys are not unique.", rows: [] };
  }
  const rows = [];
  const used = new Set();
  joinOrders.forEach((order, left) => {
    const matches = lookup.map((row, i) => ({ ...row, i })).filter(row => row.customer === order.customer);
    for (const match of matches) {
      rows.push({ ...order, region: match.region, match: "both", left, right: match.i });
      used.add(match.i);
    }
    if (!matches.length && how !== "inner") rows.push({ ...order, region: null, match: "left_only", left, right: null });
  });
  if (how === "outer") lookup.forEach((row, i) => {
    if (!used.has(i)) rows.push({ order: null, ...row, match: "right_only", left: null, right: i });
  });
  // Like pandas, an outer merge returns its rows sorted by the join key (C3 before C9).
  if (how === "outer") rows.sort((a, b) => (a.customer < b.customer ? -1 : a.customer > b.customer ? 1 : 0));
  return { error: null, rows };
}
