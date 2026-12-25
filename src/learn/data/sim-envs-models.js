/* The calculations behind the drawings and labs of the simulation environments lesson.
 * Same formulas and order of operations as public/learn-code/sim-envs/paddle_ball.py. */

export const G = 9.81, KEEP = 0.8, HIGHEST = 0.4;
export const riseHeight = (z, u) => z + u * u / (2 * G);

/* ---- contact as a spring and damper */

function speedKept(k, c, contactTime) {
  const h = contactTime / 2000, start = Math.sqrt(2 * G);
  let z = 0, u = -start;
  while (!(z > 0 && u > 0)) {
    const push = z < 0 ? Math.max(0, -k * z - c * u) : 0;
    u += h * (push - G);
    z += h * u;
  }
  return Math.sqrt((u * u + 2 * G * z) / (2 * G));
}
const contacts = new Map();
/** Stiffness k and damping c, tuned so that a 1 m drop keeps `keep` of its speed. */
export function softContact(contactTime, keep = KEEP) {
  const key = `${contactTime}/${keep}`;
  if (!contacts.has(key)) {
    const k = (Math.PI / contactTime) ** 2;
    let low = 0, high = Math.sqrt(k);
    for (let i = 0; i < 30 && keep < 1; i++) {
      const c = (low + high) / 2;
      if (speedKept(k, c, contactTime) > keep) low = c; else high = c;
    }
    contacts.set(key, { k, c: keep < 1 ? (low + high) / 2 : 0 });
  }
  return contacts.get(key);
}

const acceleration = (z, u, y, paddle, { k, c }) => {
  const sunk = y - z;
  return (sunk > 0 ? Math.max(0, k * sunk - c * (u - paddle)) : 0) - G;
};
/** One physics step of h seconds; state is [z, u, y]. */
export function springStep([z, u, y], paddle, h, contact, rule = 'speed first') {
  if (rule === 'speed first') {
    const next = u + h * acceleration(z, u, y, paddle, contact);
    return [z + h * next, next, y + h * paddle];
  }
  if (rule === 'move first') return [z + h * u, u + h * acceleration(z, u, y, paddle, contact), y + h * paddle];
  const slopes = [];
  let dz = 0, du = 0, dy = 0;
  for (const part of [0.5, 0.5, 1, 0]) {
    const slope = [u + du, acceleration(z + dz, u + du, y + dy, paddle, contact)];
    slopes.push(slope);
    [dz, du, dy] = [part * h * slope[0], part * h * slope[1], part * h * paddle];
  }
  const mean = i => (slopes[0][i] + 2 * slopes[1][i] + 2 * slopes[2][i] + slopes[3][i]) / 6;
  return [z + h * mean(0), u + h * mean(1), y + h * paddle];
}
export function correctedStep([z, u, y], paddle, h) {
  const speed = u - h * G, floor = y + h * paddle, approach = paddle - speed;
  const touch = z + h * speed < floor && approach > 0;
  const next = touch ? paddle + (approach > 2 * G * h ? KEEP : 0) * approach : speed;
  return [Math.max(z + h * next, floor), next, floor];
}
/** Exact motion: jump from bounce to bounce. */
export function exactMotion([z, u, y], paddle, duration, keep = KEEP) {
  let gap = Math.max(z - y, 0), v = u - paddle, left = duration;
  while (left > 0) {
    if (gap <= 1e-12) {
      if (v < 0) v = -keep * v;
      if (2 * v <= G * (1 - keep) * left) { gap = 0; v = 0; break; }
    }
    const fall = (v + Math.sqrt(v * v + 2 * G * gap)) / G;
    if (fall > left) { gap += v * left - G * left * left / 2; v -= G * left; left = 0; } else { gap = 0; v -= G * fall; left -= fall; }
  }
  const end = y + paddle * duration;
  return [end + gap, v + paddle, end];
}

/* ---- the drop lab: a ball on a still paddle */

export const RULES = [['move first', 'move first'], ['speed first', 'speed first'], ['runge-kutta', 'Runge–Kutta']];
/** Follow a dropped ball. `rises` holds the height reached after each bounce, `touching` the physics steps in the first contact. */
export function dropBall(rule, h, drop, seconds, contactTime = 0.02, keep = KEEP) {
  const contact = softContact(contactTime, keep), path = [[0, drop]], rises = [], steps = Math.round(seconds / h);
  let state = [drop, 0, 0], touching = 0, deepest = 0, before = false;
  for (let i = 1; i <= steps; i++) {
    const inside = state[0] < 0;
    if (inside && !rises.length) touching += 1;
    state = rule === 'corrected' ? correctedStep(state, 0, h) : springStep(state, 0, h, contact, rule);
    deepest = Math.min(deepest, state[0]);
    path.push([i * h, state[0]]);
    const flying = state[0] > 0 && state[1] > 0;
    if (flying && !before) rises.push(riseHeight(state[0], state[1]));
    before = flying;
  }
  return { path, rises, touching, deepest };
}
/** Exact heights of the same drop, for a drawing. */
export const exactDrop = (drop, seconds, points = 400, keep = KEEP) => Array.from({ length: points + 1 }, (_, i) => {
  const t = seconds * i / points;
  return [t, exactMotion([drop, 0, 0], 0, t, keep)[0]];
});
export const energyFactor = (h, contactTime) => Math.exp(Math.PI * Math.PI / contactTime * h);
/** Height after one bounce divided by the drop height, for many drops. */
export function bounceSpread(rule, h, count = 101, contactTime = 0.02) {
  return Array.from({ length: count }, (_, i) => {
    const drop = 0.5 + i / (count - 1);
    return [drop, dropBall(rule, h, drop, Math.sqrt(2 * drop / G) + contactTime * 2.5 + 2 * h, contactTime).rises[0] / drop];
  });
}

/* ---- a stack of equal boxes, forces in box weights; force[i] acts below box i */

export function sweepStack(force, count) {
  const f = [...force], n = f.length;
  for (let s = 0; s < count; s++) {
    for (let i = 0; i < n; i++) {
      const above = i + 1 < n ? f[i + 1] : 0;
      f[i] = Math.max(0, i === 0 ? 1 + above : (f[i - 1] + above) / 2);
    }
  }
  return f;
}
export const stackForces = (boxes, sweeps, physicsSteps) => sweepStack(Array(boxes).fill(0), sweeps * physicsSteps);
export const stackError = force => Math.max(...force.map((f, i) => Math.abs(f / (force.length - i) - 1)));

/* ---- the policy and the three clocks */

export const POLICY = [0.45, 1.15, 0.4];
export function choose([z, u, y], [speed, gain, window] = POLICY) {
  const landsIn = (u + Math.sqrt(Math.max(u * u + 2 * G * Math.max(z - y, 0), 0))) / G;
  return landsIn < window ? speed + gain * (1 - riseHeight(z, u)) : -1;
}
export const paddleSpeed = (y, action, duration) => (Math.min(HIGHEST, Math.max(0, y + Math.min(1, Math.max(-1, action)) * duration)) - y) / duration;
export const rewardFor = (z, u) => 1 - Math.min(1, Math.abs(riseHeight(z, u) - 1) / 0.5);

/** Play 10 s. h = null means exact physics. Returns a path [t, z, y], the actions and the mean reward per control step. */
export function playEpisode(control, h, start = 0.8, seconds = 10, contactTime = 0.02) {
  const contact = softContact(contactTime), steps = Math.round(seconds / control), inner = h ? Math.round(control / h) : Math.max(1, Math.round(control / 0.0125));
  const path = [[0, start, 0]], actions = [];
  let state = [start, 0, 0], total = 0;
  for (let i = 0; i < steps; i++) {
    const paddle = paddleSpeed(state[2], choose(state), control), from = state;
    actions.push([i * control, paddle]);
    for (let j = 1; j <= inner; j++) {
      state = h ? springStep(state, paddle, h, contact) : exactMotion(from, paddle, control * j / inner);
      path.push([i * control + control * j / inner, state[0], state[2]]);
    }
    total += rewardFor(state[0], state[1]);
  }
  return { path, actions, score: total / steps, steps, physicsSteps: h ? steps * inner : 0 };
}
