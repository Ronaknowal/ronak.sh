"""Write four streams with an offset, undo it, and compare with the table that the transformers library uses for MusicGen."""
EMPTY = "."


def offset(streams):
    """Stream k moves k steps later. Returns one row per stream, one column per run of the model."""
    extra = len(streams) - 1
    return [[EMPTY] * k + list(row) + [EMPTY] * (extra - k) for k, row in enumerate(streams)]


def undo(rows):
    extra = len(rows) - 1
    return [row[k:len(row) - extra + k] for k, row in enumerate(rows)]


def seen_by(stream, frame, streams, frames):
    """Tokens (stream, frame) that exist before the step in which token (stream, frame) is written."""
    now = frame + stream
    return [(k, t) for k in range(streams) for t in range(frames) if t + k < now]


if __name__ == "__main__":
    streams = [[f"{name}{t}" for t in range(8)] for name in "abcd"]
    rows = offset(streams)
    for row in rows:
        print(" ".join(f"{x:>2}" for x in row))
    print("runs of the model:", len(rows[0]), "  undone correctly:", undo(rows) == streams)
    print("token b3 is written after:", " ".join("abcd"[k] + str(t) for k, t in seen_by(1, 3, 4, 8)))

    import torch
    from transformers import MusicgenDecoderConfig, MusicgenForCausalLM
    small = MusicgenDecoderConfig(vocab_size=32, hidden_size=16, num_hidden_layers=1, num_attention_heads=2, ffn_dim=16)
    model, start = MusicgenForCausalLM(small), torch.full((4, 1), 32)     # an untrained model: only its order is used
    numbers = torch.arange(32).view(4, 8)                                 # a0 is 0, ..., d7 is 31
    _, table = model.build_delay_pattern_mask(torch.cat([start, numbers], 1), pad_token_id=32, max_length=12)
    ours = [[32 if x == EMPTY else "abcd".index(x[0]) * 8 + int(x[1]) for x in row] for row in rows]
    print("same as the library after its start column:", table[:, 1:].tolist() == ours)
