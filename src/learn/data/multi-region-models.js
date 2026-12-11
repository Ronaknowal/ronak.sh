// Models behind the Multi-Region & Global Inference Infrastructure lesson.
// They mirror public/learn-code/multi-region/*.py; both use the same data and the
// same seeded generator, so the page and the programmes print the same numbers.

export const FIBRE_KM_PER_S = 200000;
export const EARTH_RADIUS_KM = 6371;

export const SITES = {
  Frankfurt: [50.1, 8.7],
  Amsterdam: [52.4, 4.9],
  Virginia: [36.7, -78.4],
  Tokyo: [35.7, 139.7],
  Sydney: [-33.9, 151.2],
};
export const REGIONS = ['Frankfurt', 'Amsterdam', 'Virginia', 'Tokyo'];
export const USER_SITES = ['Frankfurt', 'Virginia', 'Tokyo', 'Sydney'];
export const JURISDICTION = { Frankfurt: 'EU', Amsterdam: 'EU', Virginia: 'US', Tokyo: 'JP' };

// Median round trips (ms), source -> destination; Azure network round-trip latency
// statistics, 30 days ending 30 July 2026.
const M = {
  'Frankfurt>Amsterdam': 11, 'Amsterdam>Frankfurt': 11,
  'Frankfurt>Virginia': 94, 'Virginia>Frankfurt': 94,
  'Amsterdam>Virginia': 85, 'Virginia>Amsterdam': 83,
  'Frankfurt>Tokyo': 235, 'Tokyo>Frankfurt': 236,
  'Amsterdam>Tokyo': 233, 'Tokyo>Amsterdam': 234,
  'Virginia>Tokyo': 162, 'Tokyo>Virginia': 162,
  'Sydney>Frankfurt': 267, 'Sydney>Amsterdam': 264,
  'Sydney>Virginia': 202, 'Sydney>Tokyo': 104,
};
export const measuredRtt = (a, b) => M[`${a}>${b}`];
export const rttMs = (site, region) => (site === region ? 0 : M[`${site}>${region}`]);

const rad = d => d * Math.PI / 180;
export function greatCircleKm(a, b) {
  const [lat1, lon1] = SITES[a], [lat2, lon2] = SITES[b];
  const p1 = rad(lat1), p2 = rad(lat2), dp = p2 - p1, dl = rad(lon2 - lon1);
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}
export const fibreFloorMs = (a, b) => 2 * greatCircleKm(a, b) / FIBRE_KM_PER_S * 1000;

export const FLOOR_PAIRS = [
  ['Frankfurt', 'Amsterdam'], ['Frankfurt', 'Virginia'], ['Virginia', 'Tokyo'],
  ['Frankfurt', 'Tokyo'], ['Sydney', 'Tokyo'], ['Sydney', 'Virginia'], ['Sydney', 'Frankfurt'],
];

/* Time to first token (latency_floor.py, part 2). */
export const ACCESS_RTT_MS = 20;
export const SERVER_MS = 250;
export function ttftParts(site, region, connection) {
  const near = ACCESS_RTT_MS, far = ACCESS_RTT_MS + rttMs(site, region);
  if (connection === 'direct') return [['TCP handshake', far], ['TLS handshake', far], ['request and first token', far], ['queue and prefill', SERVER_MS]];
  if (connection === 'edge') return [['TCP handshake', near], ['TLS handshake', near], ['request and first token', far], ['queue and prefill', SERVER_MS]];
  return [['request and first token', far], ['queue and prefill', SERVER_MS]];
}
export const total = parts => parts.reduce((s, [, v]) => s + v, 0);

/* Seeded generator, identical to mr_common.Mulberry32. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1) >>> 0;
    t = ((t + Math.imul(t ^ (t >>> 7), t | 61)) >>> 0) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Failover (failover_sim.py). */
export const HOLD = 600;
export const THRESHOLD = 3;
export function failoverClients(n = 30, seed = 11) {
  const rng = mulberry32(seed);
  const out = [];
  for (let i = 0; i < n; i += 1) { const phase = rng(); const draw = rng(); out.push([phase, draw]); }
  return out;
}
export function switchTime(phase, draw, ttl, detect, share) {
  const period = draw < share ? HOLD : ttl;
  if (period === 0) return detect;
  let expiry = phase * period;
  while (expiry < detect) expiry += period;
  return expiry;
}
export function failover(ttl, interval, share, clients = failoverClients()) {
  const detect = interval * THRESHOLD;
  const geo = clients.map(([p, d]) => ({ at: switchTime(p, d, ttl, detect, share), ignores: d < share }));
  const mean = geo.reduce((s, c) => s + c.at, 0) / geo.length;
  const worst = Math.max(...geo.map(c => c.at));
  return { detect, geo, mean, worst, anycast: detect };
}

/* Availability (capacity.py, part 1). */
export const HOURS_PER_YEAR = 8760;
export const EVENT_HOURS = 1;
export function downtime(a, n, rate) {
  const independent = (1 - a) ** n;
  const correlated = rate * EVENT_HOURS / HOURS_PER_YEAR;
  // Expanded form of 1 − (1 − U_ind)(1 − c): no cancellation when U_ind is tiny.
  const unavailable = independent + correlated - independent * correlated;
  return { independent: independent * HOURS_PER_YEAR * 3600, correlated: correlated * HOURS_PER_YEAR * 3600, unavailable, nines: -Math.log10(unavailable) };
}

/* Headroom (capacity.py, part 2). */
export const survivorLoad = (u, n, k) => (n - k > 0 ? u * n / (n - k) : Infinity);
export const safeUtilisation = (n, k) => (n - k) / n;
