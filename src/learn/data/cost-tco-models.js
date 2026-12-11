// Browser copy of the cost model in public/learn-code/cost-tco/tco_model.py and reserve_mix.py.
// Money is US dollars per month; volume is millions of generated (output) tokens per month.
import { TCO_DATA } from './cost-tco-data.js';

export const X = TCO_DATA.inputs;
export const OPTIONS = ['on_demand', 'capacity_block', 'committed_3y', 'buy'];
export const OPTION_NAME = {
  on_demand: 'rent on demand',
  capacity_block: 'rent a capacity block',
  committed_3y: 'rent, 3-year commitment',
  buy: 'buy, 5-year life',
};

export const apiPrice = (x = X) => x.api_output_per_mtok + x.input_tokens_per_output_token * x.api_input_per_mtok;
export const benchmarkCapacity = (x = X) => x.node_tokens_per_second * 3600 * x.hours_per_month / 1e6;
export const nodeCapacity = (x = X) => benchmarkCapacity(x) * x.achieved_fraction;
export const powerMonthly = (x = X) => x.server_max_power_kw * x.pue * x.hours_per_month * x.electricity_per_kwh;

export function nodeMonthly(option, x = X) {
  const h = x.hours_per_month;
  if (option === 'on_demand') return x.node_on_demand_per_hour * h;
  if (option === 'capacity_block') return x.node_capacity_block_per_hour * h;
  if (option === 'committed_3y') return x.node_committed_3y_per_hour * h;
  if (option === 'buy') return x.server_purchase_price / x.useful_life_months + powerMonthly(x);
  throw new Error(option);
}

export const staffMonthly = (fte, x = X) => fte * x.engineer_median_wage / x.wage_share_of_compensation / 12;
export const nodesNeeded = (volume, capacity) => Math.max(1, Math.ceil(volume / capacity - 1e-12));

/**
 * The two monthly cost lines; `volume`, the first volume where self-hosting costs no more;
 * and `always`, the volume from which it costs no more at every larger volume (both null
 * when a full node costs at least what the API charges for its output). Same closed form
 * as break_even() in tco_model.py.
 */
export function breakEvenModel({ option, fraction, fte, price }) {
  const x = { ...X, achieved_fraction: fraction };
  const K = nodeCapacity(x), N = nodeMonthly(option, x), S = staffMonthly(fte, x);
  const self = v => nodesNeeded(v, K) * N + S;
  const margin = price * K - N;
  let volume = null, always = null;
  if (margin > 0) {
    const crossing = n => (n * N + S) / price;
    const n1 = Math.max(1, Math.ceil(S / margin - 1e-12));
    volume = Math.max(crossing(n1), (n1 - 1) * K);
    const m0 = Math.max(1, Math.ceil((price * K + S) / margin - 1e-12));
    always = (m0 - 1) * K;
    for (let n = m0 - 1; n >= 1; n -= 1) {
      if (crossing(n) > n * K) break;
      always = Math.max(crossing(n), (n - 1) * K);
      if (crossing(n) > (n - 1) * K) break;
    }
  }
  return { K, N, S, self, api: v => price * v, volume, always, perMtokFull: N / K };
}

/** Monthly cost of committing to `reserved` nodes for the demand trace, burst bought by the hour. */
export function reserveCost(reserved, burst, data = TCO_DATA.reserve) {
  const rate = data.burst[burst].rate;
  let burstHours = 0, idleHours = 0, used = 0;
  for (const n of data.nodes) {
    burstHours += Math.max(n - reserved, 0);
    idleHours += Math.max(reserved - n, 0);
    used += Math.min(n, reserved);
  }
  const committed = reserved * data.committedRate * data.hours;
  return { committed, burst: burstHours * rate, total: committed + burstHours * rate, burstHours, idleHours, used };
}
