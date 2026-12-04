"""Recompute practice 1 (three-row cross-pairing) and check practice 3 (fixed GPU target) with PyTorch."""
import torch
torch.manual_seed(0)
# practice 1: three rows
p = torch.tensor([2., 1., 5.], dtype=torch.float64).reshape(-1, 1).requires_grad_()
y = torch.tensor([1., 2., 3.], dtype=torch.float64)
pr = p - y[:, None]; cr = p - y
pl = .5 * pr.square().mean(); cl = .5 * cr.square().mean()
print('paired', pr.flatten().tolist(), pl.item(), torch.autograd.grad(pl, p)[0].flatten().tolist())
print('cross', cr.tolist(), cl.item(), torch.autograd.grad(cl, p)[0].flatten().tolist())
# practice 3: frozen teacher target on GPU
dev = 'cuda'
x = torch.randn(4, 3, device=dev)
teacher = torch.nn.Linear(3, 2).to(dev); student = torch.nn.Linear(3, 2).to(dev)
def run(kind):
    for m in (teacher, student):
        m.zero_grad(set_to_none=True)
    if kind == 'nograd':
        with torch.no_grad():
            t = teacher(x)
    else:
        t = teacher(x)
        if kind == 'detach': t = t.detach()
        if kind == 'detach_cpu': t = t.detach().cpu()
    try:
        loss = (student(x) - t).square().mean()
        loss.backward()
    except RuntimeError as e:
        return kind, 'error', str(e).splitlines()[0][:120]
    return kind, {'t_requires_grad': t.requires_grad, 't_grad_fn': type(t.grad_fn).__name__ if t.grad_fn else None,
                  't_device': str(t.device), 'teacher_grad_none': teacher.weight.grad is None,
                  'student_grad_none': student.weight.grad is None}
for k in ('direct', 'detach', 'detach_cpu', 'nograd'):
    print(run(k))
print(torch.__version__, torch.cuda.get_device_name(0))
