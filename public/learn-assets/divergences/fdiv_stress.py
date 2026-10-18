from fdiv_comparisons import comparisons

p, q = [0.99, 0.01], [1, 0]
values = comparisons(p, q)
print("Missing rare event:", {name: round(value, 6) for name, value in values.items()})
print("Chance 20 true-law observations contain no rare event:", round(0.99**20, 6))
loss = [0, 100]
risk_p = sum(mass * cost for mass, cost in zip(p, loss))
risk_q = sum(mass * cost for mass, cost in zip(q, loss))
print("Expected cost P / Q:", risk_p, risk_q)
print("Bound from loss range times TV:", round(100 * values["TV"], 6))
