"""Which assumption moves the buy-versus-API answer most? Move one input at a time.

The output is the monthly saving of buying nodes (with staff) instead of calling the API at
150,000 output MTok per month. A positive saving favours buying.
"""
import json

from tco_model import HERE, api_monthly, load_inputs, selfhost_monthly

VOLUME = 150_000
BASE = load_inputs()

# (label, input name or "volume", low value, high value). The ranges are what-if ranges,
# except electricity, whose two ends are EIA's industrial and commercial averages.
RANGES = [
    ("API output price", "api_output_per_mtok", BASE["api_output_per_mtok"] / 2, BASE["api_output_per_mtok"] * 2),
    ("input tokens per output token", "input_tokens_per_output_token", 0.5, 3.0),
    ("share of benchmark rate achieved", "achieved_fraction", 0.4, 0.8),
    ("engineers (full-time)", "engineer_fte", 0.5, 3.0),
    ("server price", "server_purchase_price", BASE["server_purchase_price"] * 0.8, BASE["server_purchase_price"] * 1.2),
    ("useful life (months)", "useful_life_months", 36, 60),
    ("electricity (USD per kWh)", "electricity_per_kwh", 0.0952, 0.1427),
    ("PUE", "pue", 1.2, 1.8),
    ("monthly volume (output MTok)", "volume", 75_000, 300_000),
]


def show(value):
    return f"{value:,.0f}" if value >= 1000 else f"{value:.4g}"


def saving(x, volume=VOLUME):
    return api_monthly(x, volume) - selfhost_monthly(x, volume, "buy")


base = saving(BASE)
print(f"base: saving ${base:,.0f} per month at {VOLUME:,} output MTok\n")
bars = []
for label, name, low, high in RANGES:
    ends = []
    for value in (low, high):
        if name == "volume":
            ends.append(saving(BASE, value))
        else:
            ends.append(saving({**BASE, name: value}))
    bars.append({"label": label, "low_value": low, "high_value": high, "low": ends[0], "high": ends[1],
                 "swing": abs(ends[1] - ends[0])})
bars.sort(key=lambda bar: -bar["swing"])
print(f"{'input':<34}{'low':>10}{'high':>10}{'saving at low':>16}{'saving at high':>16}")
for bar in bars:
    print(f"{bar['label']:<34}{show(bar['low_value']):>10}{show(bar['high_value']):>10}"
          f"{bar['low']:>16,.0f}{bar['high']:>16,.0f}")

(HERE / "sensitivity.json").write_text(json.dumps({"volume": VOLUME, "base": base, "bars": bars}, indent=1), encoding="utf-8")
