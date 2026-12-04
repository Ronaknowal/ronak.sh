"""Recompute every number the GPU-Accelerated Computing page states and check that no
practice answer is a reachable lab value.

The two lab models are re-implemented here from src/learn/data/gpu-computing-models.js
(gridOwnership, gpuAccounting) with exact fractions. Run: python -B numbers-check.py
"""
from fractions import Fraction as F

checks = []


def check(name, condition):
    checks.append((name, bool(condition)))
    print(("ok   " if condition else "FAIL ") + name)


def ownership(size, blocks, threads):
    stride = blocks * threads
    return [list(range(first, size, stride)) for first in range(stride)]


def account(elements, stages, resident, per_stage, host_gb_s, device_gb_s, launch_us):
    vector = 4 * elements
    host = vector * (2 if resident else 2 * stages)
    kernels = stages * per_stage
    device = 2 * kernels * vector
    transfer = F(host, host_gb_s * 1000)
    traffic = F(device, device_gb_s * 1000)
    launch = kernels * launch_us
    return dict(host=host, device=device, kernels=kernels, transfer=transfer,
                traffic=traffic, launch=launch, total=transfer + traffic + launch)


# ---------------------------------------------------------------- §1 drawing
check("§1 copy-every-stage route crosses the link 2 x 5 = 10 times", 2 * 5 == 10)

# ---------------------------------------------------------------- §2 prose and lab default
o = ownership(19, 2, 4)
check("N=19, 2x4: thread 2 visits 2, 10, 18", o[2] == [2, 10, 18])
check("N=19, 2x4: thread 7 visits 7, 15 and 23 is past the end", o[7] == [7, 15] and 7 + 2 * 8 == 23 >= 19)
check("19 = 2 x 8 + 3; threads 0-2 write 3, threads 3-7 write 2",
      divmod(19, 8) == (2, 3) and all(len(o[t]) == 3 for t in range(3)) and all(len(o[t]) == 2 for t in range(3, 8)))
check("dashed cells for N=19, stride 8 are 19-23", list(range(19, 3 * 8)) == [19, 20, 21, 22, 23])
o6 = ownership(6, 2, 4)
check("N=6, 2x4: threads 6 and 7 write nothing", o6[6] == [] and o6[7] == [] and all(o6[t] for t in range(6)))
o24 = ownership(24, 3, 4)
check("N=24, 3x4: every thread writes exactly two", all(len(v) == 2 for v in o24))
for size in range(1, 25):
    for blocks in (1, 2, 3):
        for threads in (2, 4):
            visits = sorted(i for v in ownership(size, blocks, threads) for i in v)
            assert visits == list(range(size))
check("every lab state (N 1-24, blocks 1-3, threads 2/4) has exactly one writer per index", True)

# coalescing figure
sector = 8  # float32 values per 32-byte sector
contig = {k // sector for k in range(8)}
strided = {(4 * k) // sector for k in range(8)}
check("threads 0-7 contiguous: 1 sector, 32 of 32 bytes used", len(contig) == 1)
check("threads 0-7 stride 4: 4 sectors, 32 of 128 bytes used", len(strided) == 4 and 8 * 4 == 32 and 32 * len(strided) == 128)
full_c = {k // sector for k in range(32)}
full_s = {(4 * k) // sector for k in range(32)}
check("whole warp: contiguous 4 sectors = 128 bytes; stride 4: 16 sectors = 512 bytes for 128 used",
      len(full_c) == 4 and 32 * len(full_c) == 128 and len(full_s) == 16 and 32 * len(full_s) == 512 and 32 * 4 == 128)

# ---------------------------------------------------------------- §4 fusion figure and lab
check("fusion figure: 3 kernels x (1 read + 1 write) = 6 transfers, fused = 2", 3 * 2 == 6)
base = dict(elements=1_000_000, host_gb_s=16, device_gb_s=400, launch_us=10)
rf = account(stages=5, resident=True, per_stage=1, **base)
cu = account(stages=5, resident=False, per_stage=3, **base)
check("one vector = 4,000,000 bytes", 4 * 1_000_000 == 4_000_000)
check("5 stages: host 8 MB resident vs 40 MB copying", rf["host"] == 8_000_000 and cu["host"] == 40_000_000)
check("5 stages: device 40 MB fused vs 120 MB unfused",
      rf["device"] == 40_000_000 and account(stages=5, resident=True, per_stage=3, **base)["device"] == 120_000_000)
check("resident fused 500 + 100 + 50 = 650 us", (rf["transfer"], rf["traffic"], rf["launch"], rf["total"]) == (500, 100, 50, 650))
check("baseline 2,500 + 300 + 150 = 2,950 us", (cu["transfer"], cu["traffic"], cu["launch"], cu["total"]) == (2500, 300, 150, 2950))
one_r = account(stages=1, resident=True, per_stage=1, **base)
one_c = account(stages=1, resident=False, per_stage=1, **base)
check("one stage: residency choice gives the same host bytes", one_r["host"] == one_c["host"])

lab_numbers = set()
lab_axis_max = 0
for stages in range(1, 9):
    for resident in (True, False):
        for per_stage in (1, 3):
            r = account(stages=stages, resident=resident, per_stage=per_stage, **base)
            lab_axis_max = max(lab_axis_max, r["total"])
            lab_numbers |= {F(r["host"], 10**6), F(r["device"], 10**6), r["kernels"], r["transfer"], r["traffic"], r["launch"], r["total"], stages}
check("baseline is the largest bar in every lab state, so the common scale holds both bars",
      all(account(stages=s, resident=False, per_stage=3, **base)["total"] >= account(stages=s, resident=res, per_stage=k, **base)["total"]
          for s in range(1, 9) for res in (True, False) for k in (1, 3)))
check("largest reachable lab total is 4,720 us (right-gutter width)", lab_axis_max == 4720)

# ---------------------------------------------------------------- practice 1
p1 = ownership(62, 3, 8)
check("practice 1: 41 = 1 x 24 + 17, block 2 thread 1, second pass",
      divmod(41, 24) == (1, 17) and divmod(17, 8) == (2, 1) and p1[17] == [17, 41])
check("practice 1: global thread 20 writes 20, 44; 68 fails i < 62", p1[20] == [20, 44] and 20 + 2 * 24 == 68)
check("practice 1: threads 0-13 write three, 10 threads write two",
      [t for t in range(24) if len(p1[t]) == 3] == list(range(14)) and sum(len(v) == 2 for v in p1) == 10 and 14 * 3 + 10 * 2 == 62)
lab_strides = {b * t for b in (1, 2, 3) for t in (2, 4)}
lab_cells = set(range(24))  # every index a lab drawing can show (max cell 23)
check("practice 1 is outside the lab: stride 24, thread 17, indices 41/44 and threads 0-13 unreachable",
      24 not in lab_strides and max(lab_strides) == 12 and 41 not in lab_cells and 44 not in lab_cells and 13 >= max(lab_strides))

# ---------------------------------------------------------------- practice 2
pb = dict(elements=3_500_000, host_gb_s=25, device_gb_s=500, launch_us=8)
c4 = account(stages=7, resident=False, per_stage=4, **pb)
r2 = account(stages=7, resident=True, per_stage=2, **pb)
r4 = account(stages=7, resident=True, per_stage=4, **pb)
c2 = account(stages=7, resident=False, per_stage=2, **pb)
check("practice 2: vector 14 MB", 4 * 3_500_000 == 14_000_000)
check("practice 2: copy/4 kernels 196 MB, 28 kernels, 784 MB, 7,840 + 1,568 + 224 = 9,632 us",
      (c4["host"], c4["kernels"], c4["device"], c4["transfer"], c4["traffic"], c4["launch"], c4["total"]) ==
      (196_000_000, 28, 784_000_000, 7840, 1568, 224, 9632))
check("practice 2: resident/2 kernels 28 MB, 14 kernels, 392 MB, 1,120 + 784 + 112 = 2,016 us",
      (r2["host"], r2["kernels"], r2["device"], r2["transfer"], r2["traffic"], r2["launch"], r2["total"]) ==
      (28_000_000, 14, 392_000_000, 1120, 784, 112, 2016))
check("practice 2: residency alone 2,912 us (saves 6,720); fusion alone 8,736 us (saves 896)",
      r4["total"] == 2912 and c4["total"] - r4["total"] == 6720 and c2["total"] == 8736 and c4["total"] - c2["total"] == 896)
answers = {F(c4["host"], 10**6), F(r2["host"], 10**6), c4["kernels"], r2["kernels"], F(c4["device"], 10**6), F(r2["device"], 10**6),
           c4["transfer"], c4["traffic"], c4["launch"], c4["total"], r2["transfer"], r2["traffic"], r2["launch"], r2["total"],
           r4["total"], c2["total"], 6720, 896, 14}
body = {F(x) for x in (4, 8, 40, 120, 500, 100, 50, 650, 2500, 300, 150, 2950, 16, 400, 10, 19, 1, 5)}
leaks = sorted(str(a) for a in answers if a in lab_numbers or a in body)
check(f"practice 2: no answer equals a reachable lab number or a body number ({leaks or 'none'})", not leaks)

print(f"\n{sum(ok for _, ok in checks)} of {len(checks)} checks ok")
