"""Our tokens in the ready-made model of the transformers library. Random weights: only shapes and the mask are checked."""
import torch
import transformers
from torch.nn.functional import one_hot
from transformers import DecisionTransformerConfig, DecisionTransformerModel
from networks import make_notebook, tensors

torch.manual_seed(0)
config = DecisionTransformerConfig(state_dim=3, act_dim=4, max_ep_len=8, hidden_size=32, n_layer=1, n_head=2,
                                   action_tanh=False)       # scores of four choices, not one amount between -1 and 1
model = DecisionTransformerModel(config).eval()             # eval: no dropout
ask, place, action, _ = tensors(make_notebook("steady-whole", 5, 1))
time = torch.arange(8).expand(5, 8)


@torch.no_grad()
def scores(action):
    return model(states=one_hot(place, 3).float(), actions=one_hot(action, 4).float(), returns_to_go=ask[..., None] / 10,
                 timesteps=time, attention_mask=torch.ones(5, 8, dtype=torch.long)).action_preds


before, other = scores(action), action.clone()
other[:, 4] = (other[:, 4] + 1) % 4
moved = (scores(other) - before).abs().amax((0, 2))
print("transformers", transformers.__version__, "| scores", tuple(before.shape))
print("half-hours whose scores move when action 4 is changed:", [t for t in range(8) if moved[t] > 1e-5])
