"""Monthly total cost of ownership for serving one model: API, rented nodes or bought nodes.

Units: money in US dollars per month, volume V in millions of generated (output) tokens
per month ("output MTok"). Every input is read from tco_inputs.json, which names its source.
"""
import json
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent
NODE_OPTIONS = ("on_demand", "capacity_block", "committed_3y", "buy")


def load_inputs(path=HERE / "tco_inputs.json"):
    """Return {name: value} from the sourced input file."""
    raw = json.loads(Path(path).read_text(encoding="utf-8"))
    return {name: entry["value"] for name, entry in raw.items()}


def api_price_per_output_mtok(x):
    """What the API charges per million generated tokens, with their input tokens attached."""
    return x["api_output_per_mtok"] + x["input_tokens_per_output_token"] * x["api_input_per_mtok"]


def node_capacity(x):
    """Output MTok one node can deliver in a month at the planned share of the benchmark rate."""
    return x["node_tokens_per_second"] * 3600 * x["hours_per_month"] * x["achieved_fraction"] / 1e6


def power_monthly(x):
    """Electricity for one bought server at maximum draw, including cooling through PUE."""
    return x["server_max_power_kw"] * x["pue"] * x["hours_per_month"] * x["electricity_per_kwh"]


def node_monthly(x, option):
    """Cost of keeping one node for one month under a pricing option."""
    hours = x["hours_per_month"]
    if option == "on_demand":
        return x["node_on_demand_per_hour"] * hours
    if option == "capacity_block":
        return x["node_capacity_block_per_hour"] * hours
    if option == "committed_3y":
        return x["node_committed_3y_per_hour"] * hours
    if option == "buy":  # straight-line depreciation plus power; no rack space, network or spares
        return x["server_purchase_price"] / x["useful_life_months"] + power_monthly(x)
    raise ValueError(option)


def staff_monthly(x, fte=None):
    """Fully loaded engineering cost: wage divided by the wage share of total compensation."""
    fte = x["engineer_fte"] if fte is None else fte
    return fte * x["engineer_median_wage"] / x["wage_share_of_compensation"] / 12


def nodes_needed(x, volume):
    """Whole nodes for a monthly volume; an always-on service keeps at least one."""
    return max(1, math.ceil(volume / node_capacity(x) - 1e-12))


def selfhost_monthly(x, volume, option, fte=None):
    return nodes_needed(x, volume) * node_monthly(x, option) + staff_monthly(x, fte)


def api_monthly(x, volume):
    return api_price_per_output_mtok(x) * volume


def break_even(x, option, fte=None):
    """Where self-hosting first costs no more than the API, and from where it always does.

    On the stair with n nodes, self-hosting costs n*N + S and the API p*V, so they are
    equal at c_n = (n*N + S) / p, and self-hosting costs no more on that stair for
    V >= max(c_n, (n - 1) * K) up to n * K. That needs p * K > N: otherwise no volume
    works. Just past a stair's top the next node arrives and self-hosting can lose
    again, so there are two answers:
      first  - the smallest volume at which self-hosting costs no more,
      always - the volume from which it costs no more at every larger volume.
    Returns (first, always), or (None, None) when p * K <= N.
    """
    p, K = api_price_per_output_mtok(x), node_capacity(x)
    N, S = node_monthly(x, option), staff_monthly(x, fte)
    margin = p * K - N        # what a full node saves against the API
    if margin <= 0:
        return None, None
    crossing = lambda n: (n * N + S) / p
    # First stair on which the crossing lies at or below the stair's top: n * margin >= S.
    n1 = max(1, math.ceil(S / margin - 1e-12))
    first = max(crossing(n1), (n1 - 1) * K)
    # Every stair n with n * margin >= p * K + S is cheaper over its whole width.
    m0 = max(1, math.ceil((p * K + S) / margin - 1e-12))
    always = (m0 - 1) * K
    for n in range(m0 - 1, 0, -1):   # walk down while self-hosting stays cheaper
        if crossing(n) > n * K:
            break
        always = max(crossing(n), (n - 1) * K)
        if crossing(n) > (n - 1) * K:
            break
    return first, always


def cost_stack(x, volume, option, fte=None):
    """Monthly cost split into the parts a TCO comparison must name."""
    n = nodes_needed(x, volume)
    if option == "api":
        return {"api fees": api_monthly(x, volume)}
    stack = {}
    if option == "buy":
        stack["hardware (depreciation)"] = n * x["server_purchase_price"] / x["useful_life_months"]
        stack["power and cooling"] = n * power_monthly(x)
    else:
        stack["GPU rental"] = n * node_monthly(x, option)
    stack["engineering staff"] = staff_monthly(x, fte)
    return stack
