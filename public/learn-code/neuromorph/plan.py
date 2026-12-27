"""Everything fixed before the final runs: worlds, splits, arms and the lists searched."""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
RUNS = os.environ.get("NM_RUNS", os.path.join(HERE, "runs"))

N_TRAIN, N_VAL, N_TEST = 6000, 1000, 2000
FINAL_WORLDS = list(range(3001, 3011))     # the SNN lesson's final worlds: train seed w, test seed w + 500
SETTINGS_WORLDS = [3491, 3492]             # this lesson's settings worlds: train seed w, validation seed w + 50
TWIN_WORLDS = FINAL_WORLDS[:5]             # the twin on five worlds: a cut made before the finals to stay within the processor budget
HIDDEN, BATCH, STEPS = 32, 128, 3000

# The SNN lesson's chosen settings (its runs/chosen.json), used as they are.
SPIKE = dict(tau_syn=1.0, tau_m=5.0, lr=0.03, k_psi=1.0, mode="spike")
TWIN = dict(tau_syn=1.0, tau_m=5.0, lr=0.01, s_tw=1.0, mode="twin")
TABLE = dict(dt_c=3, C=0.0001)

WIDTHS = [8, 6, 5, 4, 3, 2]                # weight bits B_w
STATE_BITS = 6                             # B_V of the reference chip arm
CLIP_FRACTIONS = [1.0, 0.8, 0.6, 0.45, 0.35]
CLIP_WIDE = [0.25, 0.18]                   # added for every width if 0.35 wins anywhere
TUNE_WIDTHS = [4, 3, 2]                    # searched at all three; the finals at 2 bits were not run (budget), every settings score there was at chance
TUNE_STEPS = [300, 600, 1200]              # checkpoints of one 1200-step run
TUNE_WIDE = 2400                           # the run is continued to 2400 steps if 1200 wins anywhere
TUNE_LR = [0.001, 0.003, 0.01]
CHIP_WIDTHS = [8, 6, 4, 3]                 # on-chip learning
ETAS = [0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1.0, 3.0]   # 0.0003 added after the first settings run: two arms chose 0.001, the end of the list
WMAXES = [0.5, 1.0, 2.0]
OFFCHIP_C = [0.01, 0.1, 1.0, 10.0]
SEEDS_STOCHASTIC = 3                     # 5 planned; cut to 3 before the finals to stay within the processor budget
