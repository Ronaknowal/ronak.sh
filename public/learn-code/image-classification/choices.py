"""What was chosen on validation pictures. The reasons are in test-plan.md."""
from network import POLICIES

POLICY = "mirror, mild crop, colour"
STEPS = POLICIES[POLICY]
C = 1e-3
FINE_TUNE, RATE = "new last layer", 1e-3
