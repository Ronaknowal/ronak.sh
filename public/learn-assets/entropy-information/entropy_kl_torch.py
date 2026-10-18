import math

import torch
import torch.nn.functional as F

# Two examples, three classes. The teacher supplies probability rows P;
# the student supplies raw scores whose softmax is Q.
teacher = torch.tensor([[0.7, 0.2, 0.1], [0.5, 0.5, 0.0]], dtype=torch.float64)
student_logits = torch.tensor([[2.0, 0.0, -2.0], [0.0, 1.0, 0.0]],
                              dtype=torch.float64, requires_grad=True)
student_log_q = F.log_softmax(student_logits, dim=1)


def row_kl(p_row, log_q_row):
    """KL(P || Q) in nats, skipping outcomes with P = 0."""
    return math.fsum(p * (math.log(p) - lq)
                     for p, lq in zip(p_row, log_q_row) if p > 0)


manual = [row_kl(p, lq) for p, lq in zip(teacher.tolist(), student_log_q.tolist())]
print("manual KL(P||Q) per row:", [round(x, 6) for x in manual])

# kl_div takes the MODEL's log-probabilities first and the target P second.
batchmean = F.kl_div(student_log_q, teacher, reduction="batchmean")
mean_over_cells = F.kl_div(student_log_q, teacher, reduction="mean")
print("batchmean:", round(batchmean.item(), 6),
      "= mean of rows", round(sum(manual) / len(manual), 6))
print("reduction='mean':", round(mean_over_cells.item(), 6),
      "= batchmean / 3 classes")

# Soft-target cross-entropy differs from KL by the teacher's entropy,
# which does not depend on the student.
soft_ce = F.cross_entropy(student_logits, teacher, reduction="none")
teacher_entropy = [-math.fsum(p * math.log(p) for p in row if p > 0)
                   for row in teacher.tolist()]
print("soft CE - KL per row:", [round(c - k, 6) for c, k in zip(soft_ce.tolist(), manual)],
      "teacher entropy:", [round(h, 6) for h in teacher_entropy])

# The gradient of the summed soft-target cross-entropy is Q - P, row by row.
soft_ce.sum().backward()
q = student_log_q.exp().detach()
print("autograd gradient row 1:", [round(g, 6) for g in student_logits.grad[0].tolist()])
print("Q - P row 1:           ", [round(g, 6) for g in (q - teacher)[0].tolist()])
