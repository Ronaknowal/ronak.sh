"""Time to first token on a local edge box against a cloud GPU, for one 7B-class model.

cloud: network round trip + queue + prefill on an H100 (analytic: 2 N P operations at
       a share u of the dense BF16 peak)
edge:  LAN round trip + queue + prefill at the rate llama.cpp measured on an M4 Pro
       (Llama 2 7B, Q4_0, pp512 = 439.78 tokens/s)
The queue is assumed equal on both sides, so it cancels in the crossover:
    edge is faster when RTT > LAN + P / edge_rate - 2 N P / (F u).
"""

N = 6.74e9            # Llama 2 7B parameters
PEAK = 989.5e12       # H100 SXM dense BF16 operations per second
UTILISATION = 0.5     # assumed share of peak reached by a long prefill
EDGE_RATE = 439.78    # measured prompt tokens per second, M4 Pro 20-core GPU, Q4_0
LAN_MS = 2.0          # assumed round trip on the site network
QUEUE_MS = 20.0       # assumed wait before prefill starts, the same on both sides


def cloud_ms(prompt_tokens, rtt_ms):
    return rtt_ms + QUEUE_MS + 1000 * 2 * N * prompt_tokens / (PEAK * UTILISATION)


def edge_ms(prompt_tokens):
    return LAN_MS + QUEUE_MS + 1000 * prompt_tokens / EDGE_RATE


def crossover_rtt_ms(prompt_tokens):
    return edge_ms(prompt_tokens) - cloud_ms(prompt_tokens, 0)


def main():
    rtts = [10, 40, 150, 600]
    print('time to first token in ms (edge | cloud at each round-trip time)')
    print(f'{"prompt":>7} {"edge":>8} ' + ''.join(f'{"RTT " + str(r):>10}' for r in rtts) + f'{"edge wins above":>17}')
    for p in [50, 100, 250, 500, 1000, 2000, 4000]:
        print(f'{p:>7} {edge_ms(p):>8.0f} ' + ''.join(f'{cloud_ms(p, r):>10.0f}' for r in rtts)
              + f'{crossover_rtt_ms(p):>14.0f} ms')
    print(f'\ncloud prefill per 1,000 prompt tokens: {cloud_ms(1000, 0) - QUEUE_MS:.1f} ms; '
          f'edge: {edge_ms(1000) - QUEUE_MS - LAN_MS:.0f} ms')


if __name__ == '__main__':
    main()
