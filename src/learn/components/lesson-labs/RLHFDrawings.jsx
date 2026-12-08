import { useEffect, useId, useRef, useState } from "react";

/* Drawing primitives and drawings for the RLHF lesson.
 *
 * Every drawing is laid out in CSS pixels at its measured width, so labels keep a
 * readable size (at least 13 px, at most three quarters of the reader's text size).
 * Colour meanings are the same in every view of the lesson:
 *   current policy (actor) and its sampled actions   amber
 *   value head and value predictions                  cyan
 *   fixed reference policy                            blue
 *   reward model and its scores                       violet
 *   gradient updates                                  orange, dashed
 *   frozen model                                      dashed outline
 * Response identities A, B and C in the small examples are amber, light blue and
 * violet, and are always printed with their letters. */

export const ink = {
  actor: "#efb66b",
  value: "#6fd6e3",
  reference: "#8fb2ff",
  reward: "#c5a3ed",
  update: "#f2925e",
  A: "#efb66b",
  B: "#86c9f1",
  C: "#c5a3ed",
  text: "#e8e5df",
  neutral: "#cfc9bd",
  muted: "#a9a397",
  axis: "#7d766a",
  grid: "#3b372f",
  box: "#8a8376",
  fill: "#161513",
  prompt: "#2b2c2f",
  action: "#3a2c1c",
};

const minus = (text) => String(text).replace(/-/g, "−");
/** Printed numbers: typographic minus, trailing zeros trimmed, never "−0". */
export const num = (value, digits = 3) => {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞";
  if (Math.abs(value) < 0.5 * 10 ** -digits) return "0";
  return minus(Number(value.toFixed(digits)).toString());
};

/* ------------------------------------------------------------ geometry */

function useGeometry(maxWidth) {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 600, rem: 16 });
  useEffect(() => {
    const update = () => {
      if (!ref.current) return;
      const width = Math.max(220, Math.min(maxWidth, ref.current.clientWidth));
      const rem =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setSize((old) =>
        old.width === width && old.rem === rem ? old : { width, rem },
      );
    };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    observer.observe(document.documentElement);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [maxWidth]);
  return { ref, ...size };
}

/** Label size in CSS pixels: at least 13 px, at most three quarters of the reader's text size. */
const labelSize = (width, rem, divisor) =>
  Math.max(13, Math.min(0.75 * rem, width / divisor));

/** Plain characters of a label written with _x or _{xy} subscripts. */
const plain = (text) =>
  String(text)
    .replace(/_\{([^}]*)\}/g, "$1")
    .replace(/_/g, "");
/** Generous width estimate of a label in pixels. */
export const tw = (text, fs) => plain(text).length * 0.6 * fs + 2;

/** A drawing at its measured width. `layout(width, fs)` returns geometry including `height`. */
export function Canvas({
  label,
  layout,
  children,
  maxWidth = 760,
  divisor = 24,
}) {
  const { ref, width, rem } = useGeometry(maxWidth);
  const fs = labelSize(width, rem, divisor);
  const geometry = layout(width, fs);
  const height = Math.max(1, Math.ceil(geometry.height));
  return (
    <div ref={ref} className="rlhf-canvas">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={label}
        style={{ fontSize: `${fs}px` }}
      >
        {children({ ...geometry, W: width, H: height, fs })}
      </svg>
    </div>
  );
}

/** Text with _x / _{xy} subscripts rendered as smaller lowered spans. */
function Rich({ text, fs }) {
  const parts = [];
  const pattern = /_(\{([^}]*)\}|([\p{L}\p{N}]+))/gu;
  let last = 0;
  let match;
  const sub = Math.max(12, 0.8 * fs);
  const drop = 0.28 * fs;
  while ((match = pattern.exec(text))) {
    // only a single-letter base takes a subscript (π_ref, y_A); code names such as shape_rewards stay literal
    if (match.index >= 2 && /[\p{L}\p{N}]/u.test(text[match.index - 2]))
      continue;
    if (match.index > last)
      parts.push({ t: text.slice(last, match.index), sub: false });
    parts.push({ t: match[2] ?? match[3], sub: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push({ t: text.slice(last), sub: false });
  // a subscript drops below the baseline; the next normal run comes back up
  let low = false;
  return parts.map((part, i) => {
    let dy = 0;
    if (part.sub && !low) {
      dy = drop;
      low = true;
    } else if (!part.sub && low) {
      dy = -drop;
      low = false;
    }
    return (
      <tspan
        key={i}
        dy={dy || undefined}
        style={part.sub ? { fontSize: `${sub}px` } : undefined}
      >
        {part.t}
      </tspan>
    );
  });
}

/** A label with a dark halo. */
export function Label({
  x,
  y,
  anchor = "start",
  fill = ink.neutral,
  children,
  weight,
  fs,
}) {
  const text = String(children);
  return (
    <text
      className="rlhf-label"
      x={x}
      y={y}
      textAnchor={anchor}
      style={{ fill, fontWeight: weight }}
    >
      {text.includes("_") ? <Rich text={text} fs={fs} /> : text}
    </text>
  );
}

/** An arrow along a polyline; the head sits on the last point. */
export function Arrow({
  points,
  colour = ink.muted,
  dash,
  width = 1.6,
  head = 7,
  curve,
}) {
  const n = points.length;
  const [x2, y2] = points[n - 1];
  const [px, py] = curve || points[n - 2];
  const angle = Math.atan2(y2 - py, x2 - px);
  const spread = head * 0.55;
  const bx = x2 - head * Math.cos(angle);
  const by = y2 - head * Math.sin(angle);
  const tip = `M${x2},${y2} L${bx - spread * Math.sin(angle)},${by + spread * Math.cos(angle)} L${bx + spread * Math.sin(angle)},${by - spread * Math.cos(angle)} Z`;
  const end = [
    x2 - (head - 1) * Math.cos(angle),
    y2 - (head - 1) * Math.sin(angle),
  ];
  const d = curve
    ? `M${points[0][0]},${points[0][1]} Q${curve[0]},${curve[1]} ${end[0]},${end[1]}`
    : `M${points
        .slice(0, -1)
        .map(([x, y]) => `${x},${y}`)
        .join(" L")} L${end[0]},${end[1]}`;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={colour}
        strokeWidth={width}
        strokeDasharray={dash}
      />
      <path d={tip} fill={colour} />
    </g>
  );
}

/** A box with centred text lines; a line may be [text, colour]. */
export function Box({
  x,
  y,
  w,
  h,
  lines = [],
  fs,
  stroke = ink.box,
  colour = ink.neutral,
  dash,
  fill = ink.fill,
  strokeWidth = 1.6,
  weight,
}) {
  const lineH = 1.5 * fs;
  const first = y + h / 2 - ((lines.length - 1) * lineH) / 2 + 0.35 * fs;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={4}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
      />
      {lines.map((line, i) => {
        const [text, tint] = Array.isArray(line) ? line : [line, colour];
        return (
          <Label
            key={i}
            x={x + w / 2}
            y={first + i * lineH}
            anchor="middle"
            fill={tint}
            fs={fs}
            weight={i === 0 ? weight : undefined}
          >
            {text}
          </Label>
        );
      })}
    </g>
  );
}
const boxHeight = (lines, fs) => lines * 1.5 * fs + 0.8 * fs;

/* ------------------------------------------------------------ D02: the training loop */

export function TrainingLoopDrawing() {
  return (
    <Canvas
      label="RLHF stages: demonstrations fit the SFT policy, comparisons fit the reward model, and the policy loop samples tokens, scores them with the frozen reward and reference, and sends a gradient update back to the current policy"
      maxWidth={720}
      layout={(W, fs) => {
        const m = 1.6 * fs;
        const cw = (W - 3 * m) / 2;
        const Lx = m;
        const Rx = 2 * m + cw;
        const h = boxHeight(2, fs);
        const head1 = 1.1 * fs;
        const r1 = head1 + 0.7 * fs;
        const r2 = r1 + h + 2.6 * fs;
        const head3 = r2 + h + 1.75 * fs;
        const r3 = r2 + h + 3.2 * fs;
        const r4 = r3 + h + 2.6 * fs;
        const r5 = r4 + h + 2.8 * fs;
        const loopY = r5 + h + 1.3 * fs;
        const loopLabel = loopY + 1.45 * fs;
        const xa = Lx + 0.85 * cw;
        const stage3 =
          ["3 · Policy optimization", "3 · Policy loop", "3 · RL loop"].find(
            (text) => tw(text, fs) < xa - Lx - 8,
          ) || "3 · RL";
        return {
          height: loopLabel + 0.6 * fs,
          m,
          cw,
          Lx,
          Rx,
          h,
          head1,
          head3,
          r1,
          r2,
          r3,
          r4,
          r5,
          loopY,
          loopLabel,
          xa,
          stage3,
        };
      }}
    >
      {({
        W,
        fs,
        m,
        cw,
        Lx,
        Rx,
        h,
        head1,
        head3,
        r1,
        r2,
        r3,
        r4,
        r5,
        loopY,
        loopLabel,
        xa,
        stage3,
      }) => {
        const mid = (x) => x + cw / 2;
        const gx = Lx + cw + m / 2;
        return (
          <g>
            <Label x={Lx} y={head1} fs={fs} weight={700} fill={ink.text}>
              1 · SFT
            </Label>
            <Label x={Rx} y={head1} fs={fs} weight={700} fill={ink.text}>
              2 · Reward fit
            </Label>
            <Label x={Lx} y={head3} fs={fs} weight={700} fill={ink.text}>
              {stage3}
            </Label>

            <Box
              x={Lx}
              y={r1}
              w={cw}
              h={h}
              fs={fs}
              lines={["Demonstrations", "x → y"]}
            />
            <Box
              x={Rx}
              y={r1}
              w={cw}
              h={h}
              fs={fs}
              lines={["Comparisons", "y_A over y_B"]}
            />
            <Arrow
              points={[
                [mid(Lx), r1 + h],
                [mid(Lx), r2],
              ]}
            />
            <Label
              x={mid(Lx) + 7}
              y={r1 + h + 1.55 * fs}
              fs={fs}
              fill={ink.muted}
            >
              fit
            </Label>
            <Arrow
              points={[
                [mid(Rx), r1 + h],
                [mid(Rx), r2],
              ]}
            />
            <Label
              x={mid(Rx) + 7}
              y={r1 + h + 1.55 * fs}
              fs={fs}
              fill={ink.muted}
            >
              fit
            </Label>
            <Box
              x={Lx}
              y={r2}
              w={cw}
              h={h}
              fs={fs}
              stroke={ink.actor}
              lines={[["SFT policy", ink.actor], "weights θ_0"]}
            />
            <Box
              x={Rx}
              y={r2}
              w={cw}
              h={h}
              fs={fs}
              stroke={ink.reward}
              lines={[["Reward model", ink.reward], "weights φ"]}
            />

            {/* SFT initializes the current policy; a frozen copy becomes the reference */}
            <Arrow
              points={[
                [xa, r2 + h],
                [xa, r3],
              ]}
              colour={ink.actor}
            />
            <Arrow
              points={[
                [Lx + cw, r2 + 0.5 * h],
                [gx, r2 + 0.5 * h],
                [gx, r4 + 0.3 * h],
                [Rx, r4 + 0.3 * h],
              ]}
              colour={ink.reference}
              dash="6 4"
            />
            {/* the trained reward model is frozen and reused */}
            <Arrow
              points={[
                [mid(Rx), r2 + h],
                [mid(Rx), r3],
              ]}
              colour={ink.reward}
              dash="6 4"
            />

            <Box
              x={Lx}
              y={r3}
              w={cw}
              h={h}
              fs={fs}
              stroke={ink.actor}
              strokeWidth={2.2}
              lines={[["Current π_θ", ink.actor], "starts at θ_0"]}
            />
            <Box
              x={Rx}
              y={r3}
              w={cw}
              h={h}
              fs={fs}
              stroke={ink.reward}
              dash="6 4"
              lines={[["Reward r(x, y)", ink.reward], "frozen φ"]}
            />
            <Arrow
              points={[
                [mid(Lx), r3 + h],
                [mid(Lx), r4],
              ]}
              colour={ink.actor}
            />
            <Label
              x={mid(Lx) + 7}
              y={r3 + h + 1.55 * fs}
              fs={fs}
              fill={ink.muted}
            >
              sample
            </Label>
            <Box
              x={Lx}
              y={r4}
              w={cw}
              h={h}
              fs={fs}
              lines={["Sampled tokens", ["Paris · EOS", ink.actor]]}
            />
            <Box
              x={Rx}
              y={r4}
              w={cw}
              h={h}
              fs={fs}
              stroke={ink.reference}
              dash="6 4"
              lines={[["Reference π_ref", ink.reference], "frozen θ_0"]}
            />

            {/* the completed response goes to the reward; the same tokens go to the reference */}
            <Arrow
              points={[
                [Lx + cw, r4 + 0.15 * h],
                [Rx + 0.22 * cw, r3 + h],
              ]}
            />
            <Arrow
              points={[
                [Lx + cw, r4 + 0.75 * h],
                [Rx, r4 + 0.75 * h],
              ]}
            />

            {/* everything meets in the objective */}
            <Arrow
              points={[
                [Lx + 0.35 * cw, r4 + h],
                [Lx + 0.35 * cw, r5],
              ]}
              colour={ink.actor}
            />
            <Label
              x={Lx + 0.35 * cw + 7}
              y={r4 + h + 1.65 * fs}
              fs={fs}
              fill={ink.actor}
            >
              log π_θ
            </Label>
            <Arrow
              points={[
                [Rx + 0.65 * cw, r4 + h],
                [Rx + 0.65 * cw, r5],
              ]}
              colour={ink.reference}
            />
            <Label
              x={Rx + 0.65 * cw - 7}
              y={r4 + h + 1.65 * fs}
              anchor="end"
              fs={fs}
              fill={ink.reference}
            >
              log π_ref
            </Label>
            <Arrow
              points={[
                [Rx + cw, r3 + 0.5 * h],
                [W - m / 2, r3 + 0.5 * h],
                [W - m / 2, r5 + 0.5 * h],
                [Rx + cw, r5 + 0.5 * h],
              ]}
              colour={ink.reward}
            />
            <Box
              x={Lx}
              y={r5}
              w={Rx + cw - Lx}
              h={h}
              fs={fs}
              lines={["Objective", "r − β · log(π_θ / π_ref)"]}
            />

            {/* the update returns to the current policy */}
            <Arrow
              points={[
                [Lx + 0.5 * cw, r5 + h],
                [Lx + 0.5 * cw, loopY],
                [m / 2, loopY],
                [m / 2, r3 + 0.5 * h],
                [Lx, r3 + 0.5 * h],
              ]}
              colour={ink.update}
              dash="7 5"
              width={2}
            />
            <Label x={m / 2 + 4} y={loopLabel} fs={fs} fill={ink.update}>
              gradient update changes π_θ
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D05 / D07: the reward head */

export function RewardHeadDrawing({ state, showGradient = false }) {
  const [hA, hB] = state.features;
  const vec = (values) =>
    `[${values.map((value) => num(value, 3)).join(", ")}]`;
  return (
    <Canvas
      label={`Responses A and B enter one shared reward head; scores ${num(state.scores[0])} and ${num(state.scores[1])}`}
      maxWidth={640}
      layout={(W, fs) => {
        const pad = 0.4 * fs;
        const bw = Math.min(0.44 * W, tw("h_A = [1, 0]", fs) + 2.6 * fs);
        const h = boxHeight(2, fs);
        const top = 0.3 * fs;
        const headY = top + h + 2.6 * fs;
        const headLines = ["shared reward head", `w = ${vec(state.w)}, b = 0`];
        const hw = Math.min(
          W - 2 * pad - (showGradient ? 3 * fs : 0),
          Math.max(...headLines.map((line) => tw(line, fs))) + 1.6 * fs,
        );
        const lineY = headY + h + 3.2 * fs;
        const tick = lineY + 1.5 * fs;
        const rowA = tick + 1.5 * fs;
        const rowB = rowA + 1.65 * fs;
        const rowD = rowB + 1.5 * fs;
        const grad = rowD + 2.0 * fs;
        const height = showGradient
          ? grad + 2.8 * fs + 0.6 * fs
          : rowD + 0.7 * fs;
        const x0 = pad + 1.2 * fs;
        const x1 = W - pad - (showGradient ? 2.6 * fs : 1.2 * fs);
        return {
          height,
          pad,
          bw,
          h,
          top,
          headY,
          headLines,
          hw,
          lineY,
          tick,
          rowA,
          rowB,
          rowD,
          grad,
          x0,
          x1,
        };
      }}
    >
      {({
        W,
        fs,
        pad,
        bw,
        h,
        top,
        headY,
        headLines,
        hw,
        lineY,
        tick,
        rowA,
        rowB,
        rowD,
        grad,
        x0,
        x1,
      }) => {
        const sx = (value) =>
          x0 + ((Math.max(-2.2, Math.min(2.2, value)) + 2.2) / 4.4) * (x1 - x0);
        const hx = (W - hw) / 2 - (showGradient ? 1.2 * fs : 0);
        const ax = pad;
        const bx = W - pad - bw - (showGradient ? 2.4 * fs : 0);
        const [rA, rB] = state.scores;
        const clampLabel = (x, text) =>
          Math.max(
            x0 - 0.8 * fs + tw(text, fs) / 2,
            Math.min(
              (showGradient ? W - 2.2 * fs : W - pad) - tw(text, fs) / 2,
              x,
            ),
          );
        const labelA = `r_A = ${num(rA)}`;
        const labelB = `r_B = ${num(rB)}`;
        const gapText = `d = r_A − r_B = ${num(state.gap)}`;
        return (
          <g>
            <Box
              x={ax}
              y={top}
              w={bw}
              h={h}
              fs={fs}
              stroke={ink.A}
              lines={[["x + y_A", ink.A], `h_A = ${vec(hA)}`]}
            />
            <Box
              x={bx}
              y={top}
              w={bw}
              h={h}
              fs={fs}
              stroke={ink.B}
              lines={[["x + y_B", ink.B], `h_B = ${vec(hB)}`]}
            />
            <Arrow
              points={[
                [ax + bw / 2, top + h],
                [hx + 0.3 * hw, headY],
              ]}
              colour={ink.A}
            />
            <Arrow
              points={[
                [bx + bw / 2, top + h],
                [hx + 0.7 * hw, headY],
              ]}
              colour={ink.B}
            />
            <Box
              x={hx}
              y={headY}
              w={hw}
              h={h}
              fs={fs}
              stroke={ink.reward}
              strokeWidth={2.2}
              lines={[[headLines[0], ink.reward], headLines[1]]}
            />
            <Arrow
              points={[
                [hx + (rA >= rB ? 0.6 : 0.4) * hw, headY + h],
                [sx(rA), lineY - 6],
              ]}
              colour={ink.A}
            />
            <Arrow
              points={[
                [hx + (rA >= rB ? 0.4 : 0.6) * hw, headY + h],
                [sx(rB), lineY - 6],
              ]}
              colour={ink.B}
            />
            <line
              x1={x0}
              x2={x1}
              y1={lineY}
              y2={lineY}
              stroke={ink.axis}
              strokeWidth={1.4}
            />
            {[-2, -1, 0, 1, 2].map((value) => (
              <g key={value}>
                <line
                  x1={sx(value)}
                  x2={sx(value)}
                  y1={lineY - 4}
                  y2={lineY + 4}
                  stroke={ink.axis}
                  strokeWidth={1.2}
                />
                <Label
                  x={sx(value)}
                  y={tick}
                  anchor="middle"
                  fs={fs}
                  fill={ink.muted}
                >
                  {num(value)}
                </Label>
              </g>
            ))}
            <circle
              cx={sx(rA)}
              cy={lineY}
              r={6}
              fill={ink.A}
              stroke="#111"
              strokeWidth={1}
            />
            <circle
              cx={sx(rB)}
              cy={lineY}
              r={rA === rB ? 3.5 : 6}
              fill={ink.B}
              stroke="#111"
              strokeWidth={1}
            />
            <Label
              x={clampLabel(sx(rA), labelA)}
              y={rowA}
              anchor="middle"
              fs={fs}
              fill={ink.A}
            >
              {labelA}
            </Label>
            <Label
              x={clampLabel(sx(rB), labelB)}
              y={rowB}
              anchor="middle"
              fs={fs}
              fill={ink.B}
            >
              {labelB}
            </Label>
            <Label
              x={W / 2 - (showGradient ? 1.2 * fs : 0)}
              y={rowD}
              anchor="middle"
              fs={fs}
              fill={ink.text}
            >
              {gapText}
            </Label>
            {showGradient && (
              <g>
                <Label x={pad} y={grad} fs={fs} fill={ink.update}>
                  gradient for w: (p − q)(h_A − h_B)
                </Label>
                <Label
                  x={pad}
                  y={grad + 1.6 * fs}
                  fs={fs}
                  fill={ink.update}
                >{`= ${vec(state.gradient)}`}</Label>
                <Arrow
                  points={[
                    [
                      pad + tw(`= ${vec(state.gradient)}`, fs) + 0.4 * fs,
                      grad + 1.25 * fs,
                    ],
                    [W - 1.2 * fs, grad + 1.25 * fs],
                    [W - 1.2 * fs, headY + 0.5 * h],
                    [hx + hw, headY + 0.5 * h],
                  ]}
                  colour={ink.update}
                  dash="7 5"
                  width={2}
                />
              </g>
            )}
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D06: sigmoid of the gap */

export function SigmoidDrawing({ gap, probability }) {
  return (
    <Canvas
      label={`Sigmoid curve: gap ${num(gap)} gives modeled A-over-B probability ${num(probability)}`}
      maxWidth={640}
      layout={(W, fs) => {
        const left = tw("0.5", fs) + 0.8 * fs;
        const right = W - 0.8 * fs;
        const top = 2.0 * fs;
        const plotH = Math.min(0.5 * W, 11 * fs);
        const bottom = top + plotH;
        return { height: bottom + 3.4 * fs, left, right, top, bottom };
      }}
    >
      {({ fs, left, right, top, bottom }) => {
        const X = (d) => left + ((d + 6) / 12) * (right - left);
        const Y = (p) => bottom - p * (bottom - top);
        const curve = Array.from({ length: 121 }, (_, i) => {
          const d = -6 + i * 0.1;
          return `${X(d)},${Y(1 / (1 + Math.exp(-d)))}`;
        }).join(" ");
        const px = X(Math.max(-6, Math.min(6, gap)));
        const py = Y(probability);
        return (
          <g>
            <line
              x1={left}
              x2={right}
              y1={bottom}
              y2={bottom}
              stroke={ink.axis}
              strokeWidth={1.3}
            />
            <line
              x1={left}
              x2={left}
              y1={top}
              y2={bottom}
              stroke={ink.axis}
              strokeWidth={1.3}
            />
            {[-6, -3, 0, 3, 6].map((d) => (
              <g key={d}>
                <line
                  x1={X(d)}
                  x2={X(d)}
                  y1={bottom}
                  y2={bottom + 5}
                  stroke={ink.axis}
                />
                <Label
                  x={X(d)}
                  y={bottom + 1.6 * fs}
                  anchor="middle"
                  fs={fs}
                  fill={ink.muted}
                >
                  {num(d)}
                </Label>
              </g>
            ))}
            {[0, 0.5, 1].map((p) => (
              <g key={p}>
                <line
                  x1={left - 5}
                  x2={left}
                  y1={Y(p)}
                  y2={Y(p)}
                  stroke={ink.axis}
                />
                <Label
                  x={left - 0.45 * fs}
                  y={Y(p) + 0.35 * fs}
                  anchor="end"
                  fs={fs}
                  fill={ink.muted}
                >
                  {num(p)}
                </Label>
              </g>
            ))}
            <Label
              x={(left + right) / 2}
              y={bottom + 2.9 * fs}
              anchor="middle"
              fs={fs}
              fill={ink.muted}
            >
              score gap d = r_A − r_B
            </Label>
            <polyline
              points={curve}
              fill="none"
              stroke={ink.reward}
              strokeWidth={2.4}
            />
            <line
              x1={px}
              x2={px}
              y1={py}
              y2={bottom}
              stroke={ink.neutral}
              strokeDasharray="3 4"
            />
            <line
              x1={left}
              x2={px}
              y1={py}
              y2={py}
              stroke={ink.neutral}
              strokeDasharray="3 4"
            />
            <circle cx={px} cy={py} r={6} fill={ink.A} stroke="#111" />
            <Label
              x={0}
              y={1.0 * fs}
              fs={fs}
              fill={ink.text}
            >{`at d = ${num(gap)}: p = σ(d) = ${num(probability)}`}</Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D13: a token tree */

export function TokenTreeDrawing({ first, afterParis }) {
  return (
    <Canvas
      label={`Token tree: Paris ${num(first[0], 2)}, Rome ${num(first[1], 2)}; after Paris, EOS ${num(afterParis[0], 2)}, more ${num(afterParis[1], 2)}`}
      maxWidth={620}
      layout={(W, fs) => {
        const h = boxHeight(1, fs);
        const top = 0.3 * fs;
        const level1 = top + h + 3.4 * fs;
        const level2 = level1 + h + 3.4 * fs;
        return { height: level2 + h + 1.9 * fs, h, top, level1, level2 };
      }}
    >
      {({ W, fs, h, top, level1, level2 }) => {
        const node = (cx, y, text, colour, selected) => {
          const w = tw(text, fs) + 1.4 * fs;
          return (
            <Box
              x={cx - w / 2}
              y={y}
              w={w}
              h={h}
              fs={fs}
              stroke={colour}
              strokeWidth={selected ? 2.4 : 1.4}
              lines={[[text, colour]]}
            />
          );
        };
        const root = W / 2;
        const paris = 0.3 * W;
        const rome = 0.74 * W;
        const eos = 0.14 * W;
        const more = 0.46 * W;
        const edge = (x1, y1, x2, y2, p, side, selected) => {
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const text = num(p, 2);
          return (
            <g>
              <Arrow
                points={[
                  [x1, y1],
                  [x2, y2],
                ]}
                colour={selected ? ink.actor : ink.muted}
                width={selected ? 2.6 : 1.4}
              />
              <Label
                x={side < 0 ? mx - 0.7 * fs : mx + 0.7 * fs}
                y={my + 0.35 * fs}
                anchor={side < 0 ? "end" : "start"}
                fs={fs}
                fill={selected ? ink.actor : ink.muted}
                weight={selected ? 700 : undefined}
              >
                {text}
              </Label>
            </g>
          );
        };
        return (
          <g>
            {node(root, top, "BOS one France", ink.neutral, true)}
            {edge(root - 0.1 * W, top + h, paris, level1, first[0], -1, true)}
            {edge(root + 0.1 * W, top + h, rome, level1, first[1], 1, false)}
            {node(paris, level1, "Paris", ink.actor, true)}
            {node(rome, level1, "Rome", ink.muted, false)}
            {edge(
              paris - 0.04 * W,
              level1 + h,
              eos,
              level2,
              afterParis[0],
              -1,
              true,
            )}
            {edge(
              paris + 0.04 * W,
              level1 + h,
              more,
              level2,
              afterParis[1],
              1,
              false,
            )}
            {node(eos, level2, "EOS", ink.actor, true)}
            {node(more, level2, "more", ink.muted, false)}
            <Label
              x={rome}
              y={level1 + h + 1.4 * fs}
              anchor="middle"
              fs={fs}
              fill={ink.muted}
            >
              not sampled
            </Label>
            <Label
              x={eos}
              y={level2 + h + 1.4 * fs}
              anchor="middle"
              fs={fs}
              fill={ink.actor}
            >
              stop
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D14: positions, roles and targets */

export function MaskGridDrawing({ state }) {
  const id = useId().replace(/:/g, "");
  const rows = [
    ["position", state.tokens.map((_, i) => String(i))],
    ["input token", state.tokens],
    [
      "role",
      state.roles.map((role) =>
        role === "action" ? "action" : role === "prompt" ? "prompt" : "pad",
      ),
    ],
    ["attention", state.attention.map(String)],
    ["response target", state.target.map(String)],
    [
      "predicting logit",
      state.predictor.map((value, i) => (value ? `${i}→${i + 1}` : "—")),
    ],
  ];
  return (
    <Canvas
      label={`Token positions 0 to ${state.tokens.length - 1} with roles, attention, response targets and predicting logits`}
      maxWidth={760}
      layout={(W, fs) => {
        const labelW =
          Math.max(...rows.map(([name]) => tw(name, fs))) + 0.6 * fs;
        const cellW =
          Math.max(tw("Paris", fs), tw("action", fs), tw("10→11", fs)) +
          0.6 * fs;
        const per = Math.max(1, Math.floor((W - labelW) / cellW));
        const groups = Math.ceil(state.tokens.length / per);
        const rowH = 1.75 * fs;
        const groupH = rows.length * rowH + 1.3 * fs;
        return {
          height: groups * groupH,
          labelW,
          cellW,
          per,
          groups,
          rowH,
          groupH,
        };
      }}
    >
      {({ fs, labelW, cellW, per, groups, rowH, groupH }) => (
        <g>
          <defs>
            <pattern
              id={`pad-${id}`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="7" height="7" fill="#24221f" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="#3b3832"
                strokeWidth="3"
              />
            </pattern>
          </defs>
          {Array.from({ length: groups }, (_, g) => {
            const start = g * per;
            const end = Math.min(state.tokens.length, start + per);
            const y0 = g * groupH;
            return (
              <g key={g}>
                {rows.map(([name], r) => (
                  <Label
                    key={name}
                    x={0}
                    y={y0 + r * rowH + 1.18 * fs}
                    fs={fs}
                    fill={ink.muted}
                  >
                    {name}
                  </Label>
                ))}
                {Array.from({ length: end - start }, (_, k) => {
                  const i = start + k;
                  const role = state.roles[i];
                  const x = labelW + k * cellW;
                  const fill =
                    role === "action"
                      ? ink.action
                      : role === "prompt"
                        ? ink.prompt
                        : `url(#pad-${id})`;
                  const stroke =
                    role === "action"
                      ? ink.actor
                      : role === "prompt"
                        ? "#77808c"
                        : "#5b564e";
                  return (
                    <g key={i}>
                      <rect
                        x={x + 1}
                        y={y0 + 0.15 * fs}
                        width={cellW - 2}
                        height={rows.length * rowH - 0.1 * fs}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={1.2}
                        rx={3}
                      />
                      {rows.map(([name, values], r) => (
                        <Label
                          key={name}
                          x={x + cellW / 2}
                          y={y0 + r * rowH + 1.18 * fs}
                          anchor="middle"
                          fs={fs}
                          fill={
                            role === "action" && r <= 2
                              ? ink.actor
                              : r >= 3 && values[i] === "0"
                                ? ink.muted
                                : ink.text
                          }
                          weight={r === 1 ? 700 : undefined}
                        >
                          {values[i]}
                        </Label>
                      ))}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      )}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D16: rewards along the token trajectory */

export function TrajectoryDrawing({ state }) {
  const prefixes = ["x", "x Paris", "x Paris .", "x Paris . EOS"];
  const lo = -0.6;
  const hi = 1.4;
  return (
    <Canvas
      label={`Token trajectory: states s0 to s3, actions ${state.actions.join(", ")}, values ${state.values.join(", ")}, shaped rewards ${state.rewards.map((v) => num(v)).join(", ")}`}
      maxWidth={680}
      layout={(W, fs) => {
        const sw = Math.min(0.4 * W, tw("x Paris . EOS", fs) + 1.2 * fs);
        const vx = sw + 0.8 * fs;
        const vw = tw("V = 0.6", fs);
        const bx0 = vx + vw + 0.9 * fs;
        const bx1 = W - 0.3 * fs;
        const h = boxHeight(2, fs);
        const head = 1.0 * fs;
        const first = head + 0.9 * fs;
        const step = h + 4.9 * fs;
        return {
          height: first + 3 * step + h + 0.4 * fs,
          sw,
          vx,
          vw,
          bx0,
          bx1,
          h,
          head,
          first,
          step,
        };
      }}
    >
      {({ fs, sw, vx, bx0, bx1, h, head, first, step }) => {
        const scale = (v) => bx0 + ((v - lo) / (hi - lo)) * (bx1 - bx0);
        const zero = scale(0);
        const bar = (y, value, colour, text) => (
          <g>
            <rect
              x={Math.min(zero, scale(value))}
              y={y}
              width={Math.max(4, Math.abs(scale(value) - zero))}
              height={0.65 * fs}
              fill={colour}
            />
            <line
              x1={zero}
              x2={zero}
              y1={y - 3}
              y2={y + 0.65 * fs + 3}
              stroke={ink.neutral}
              strokeWidth={1.2}
            />
            <Label
              x={bx1}
              y={y + 0.65 * fs + 1.15 * fs}
              anchor="end"
              fs={fs}
              fill={colour}
            >
              {text}
            </Label>
          </g>
        );
        return (
          <g>
            <Label x={0} y={head} fs={fs} fill={ink.muted}>
              state s_t
            </Label>
            <Label x={vx} y={head} fs={fs} fill={ink.value}>
              V(s_t)
            </Label>
            <Label x={bx0} y={head} fs={fs} fill={ink.muted}>
              reward r_t
            </Label>
            {prefixes.map((prefix, t) => {
              const y = first + t * step;
              return (
                <g key={t}>
                  <Box
                    x={0}
                    y={y}
                    w={sw}
                    h={h}
                    fs={fs}
                    stroke={t === 3 ? ink.neutral : ink.box}
                    lines={[t === 3 ? "s_3 · terminal" : `s_${t}`, prefix]}
                  />
                  {t < 3 && (
                    <Label
                      x={vx}
                      y={y + h / 2 + 0.35 * fs}
                      fs={fs}
                      fill={ink.value}
                    >{`V = ${num(state.values[t])}`}</Label>
                  )}
                  {t < 3 && (
                    <g>
                      <Arrow
                        points={[
                          [sw / 2, y + h],
                          [sw / 2, y + step],
                        ]}
                        colour={ink.actor}
                        width={2.2}
                      />
                      <Label
                        x={sw / 2 + 0.6 * fs}
                        y={y + h + 2.55 * fs}
                        fs={fs}
                        fill={ink.actor}
                        weight={700}
                      >
                        {state.actions[t] === "." ? "“.”" : state.actions[t]}
                      </Label>
                      {bar(
                        y + h + 0.6 * fs,
                        state.penalties[t],
                        ink.reference,
                        num(state.penalties[t]),
                      )}
                      {t === 2 &&
                        bar(
                          y + h + 2.95 * fs,
                          state.terminal[2],
                          ink.reward,
                          `+${num(state.terminal[2])} score`,
                        )}
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ D17 / D18: GAE runs backward */

export function GaeDrawing({ state, terminal = true }) {
  const lo = -0.4;
  const hi = 2.8;
  const n = state.rewards.length;
  return (
    <Canvas
      label={`GAE: residuals ${state.residuals.map((v) => num(v)).join(", ")} carried backward with factor ${num(state.gamma * state.lambda)} give advantages ${state.advantages.map((v) => num(v)).join(", ")}`}
      maxWidth={640}
      layout={(W, fs) => {
        const lw = tw("r_0 = −0.1", fs) + 0.4 * fs;
        const arc = 2.0 * fs;
        const aw = tw("−0.368", fs) + 1.2 * fs;
        const ax = W - arc - aw;
        const dx0 = lw + 0.8 * fs;
        const dx1 = ax - 1.6 * fs;
        const nodeH = boxHeight(2, fs);
        const rowH = nodeH + 1.9 * fs;
        const head = 1.0 * fs;
        const first = head + 0.9 * fs;
        const stop = first + n * rowH - 1.9 * fs + 0.8 * fs;
        return {
          height: stop + 3.4 * fs,
          lw,
          arc,
          aw,
          ax,
          dx0,
          dx1,
          nodeH,
          rowH,
          head,
          first,
          stop,
        };
      }}
    >
      {({ W, fs, aw, ax, dx0, dx1, nodeH, rowH, head, first, stop }) => {
        const scale = (v) =>
          dx0 +
          ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (dx1 - dx0);
        const zero = scale(0);
        const factor = state.gamma * state.lambda;
        return (
          <g>
            <Label x={0} y={head} fs={fs} fill={ink.muted}>
              r_t, V_t
            </Label>
            <Label x={dx0} y={head} fs={fs} fill={ink.muted}>
              residual δ_t
            </Label>
            <Label
              x={ax + aw / 2}
              y={head}
              anchor="middle"
              fs={fs}
              fill={ink.actor}
            >
              A_t
            </Label>
            {state.rewards.map((reward, t) => {
              const y = first + t * rowH;
              const mid = y + nodeH / 2;
              const d = state.residuals[t];
              return (
                <g key={t}>
                  <Label
                    x={0}
                    y={mid - 0.4 * fs}
                    fs={fs}
                    fill={ink.reward}
                  >{`r_${t} = ${num(reward)}`}</Label>
                  <Label
                    x={0}
                    y={mid + 1.2 * fs}
                    fs={fs}
                    fill={ink.value}
                  >{`V_${t} = ${num(state.values[t])}`}</Label>
                  <rect
                    x={Math.min(zero, scale(d))}
                    y={mid - 0.75 * fs}
                    width={Math.max(1.5, Math.abs(scale(d) - zero))}
                    height={0.6 * fs}
                    fill={ink.neutral}
                  />
                  <line
                    x1={zero}
                    x2={zero}
                    y1={mid - 0.75 * fs - 3}
                    y2={mid - 0.15 * fs + 3}
                    stroke={ink.muted}
                    strokeWidth={1.2}
                  />
                  <Label
                    x={dx0}
                    y={mid + 1.15 * fs}
                    fs={fs}
                    fill={ink.neutral}
                  >{`δ_${t} = ${num(d)}`}</Label>
                  <Arrow
                    points={[
                      [dx1 + 0.2 * fs, mid],
                      [ax, mid],
                    ]}
                    colour={ink.neutral}
                  />
                  <Box
                    x={ax}
                    y={y}
                    w={aw}
                    h={nodeH}
                    fs={fs}
                    stroke={ink.actor}
                    lines={[[`A_${t}`, ink.actor], num(state.advantages[t])]}
                  />
                  {t < n - 1 && (
                    <g>
                      <Arrow
                        points={[
                          [ax + aw, y + rowH + nodeH / 2],
                          [ax + aw + 2, mid + 0.25 * fs],
                        ]}
                        curve={[
                          ax + aw + 1.9 * fs,
                          (mid + y + rowH + nodeH / 2) / 2,
                        ]}
                        colour={ink.actor}
                        dash="5 4"
                        width={1.8}
                      />
                      <Label
                        x={ax + aw / 2}
                        y={y + nodeH + 1.3 * fs}
                        anchor="middle"
                        fs={fs}
                        fill={ink.actor}
                      >{`× ${num(factor)}`}</Label>
                    </g>
                  )}
                </g>
              );
            })}
            <line
              x1={ax - 0.3 * fs}
              x2={ax + aw + 0.3 * fs}
              y1={stop}
              y2={stop}
              stroke={ink.reward}
              strokeWidth={3}
            />
            <Label
              x={W - 0.2 * fs}
              y={stop + 1.35 * fs}
              anchor="end"
              fs={fs}
              fill={ink.reward}
            >
              trace stops
            </Label>
            <Label
              x={0}
              y={stop + 1.35 * fs}
              fs={fs}
              fill={terminal ? ink.text : ink.value}
            >
              {terminal
                ? "terminal: V(next) = 0"
                : `cutoff: V(next) = ${num(state.bootstrap)}`}
            </Label>
            <Label x={0} y={stop + 2.75 * fs} fs={fs} fill={ink.muted}>
              {terminal ? "no future return" : "enters δ_2 only"}
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/* ------------------------------------------------------------ plots */

function Axes({
  left,
  right,
  top,
  bottom,
  fs,
  xTicks,
  yTicks,
  X,
  Y,
  xFormat = num,
  yFormat = num,
}) {
  return (
    <g>
      <line
        x1={left}
        x2={right}
        y1={bottom}
        y2={bottom}
        stroke={ink.axis}
        strokeWidth={1.3}
      />
      <line
        x1={left}
        x2={left}
        y1={top}
        y2={bottom}
        stroke={ink.axis}
        strokeWidth={1.3}
      />
      {xTicks.map((value) => (
        <g key={`x${value}`}>
          <line
            x1={X(value)}
            x2={X(value)}
            y1={bottom}
            y2={bottom + 5}
            stroke={ink.axis}
          />
          <Label
            x={X(value)}
            y={bottom + 1.6 * fs}
            anchor="middle"
            fs={fs}
            fill={ink.muted}
          >
            {xFormat(value)}
          </Label>
        </g>
      ))}
      {yTicks.map((value) => (
        <g key={`y${value}`}>
          <line
            x1={left - 5}
            x2={left}
            y1={Y(value)}
            y2={Y(value)}
            stroke={ink.axis}
          />
          <Label
            x={left - 0.45 * fs}
            y={Y(value) + 0.35 * fs}
            anchor="end"
            fs={fs}
            fill={ink.muted}
          >
            {yFormat(value)}
          </Label>
        </g>
      ))}
    </g>
  );
}

/** D20: one clipped-surrogate plot. */
export function ClipDrawing({ advantage, ratio, epsilon, clip }) {
  const current = clip(ratio, advantage, epsilon);
  return (
    <Canvas
      label={`Clipped surrogate for advantage ${num(advantage)}: ratio ${num(ratio)} gives ${num(current.surrogate)}`}
      maxWidth={620}
      layout={(W, fs) => {
        const left = tw("−4", fs) + 0.9 * fs;
        const right = W - 0.9 * fs;
        const top = 2.0 * fs;
        const bottom = top + Math.min(0.5 * W, 10 * fs);
        return { height: bottom + 6.9 * fs, left, right, top, bottom };
      }}
    >
      {({ fs, left, right, top, bottom }) => {
        const X = (r) => left + (r / 2) * (right - left);
        const Y = (v) => top + ((4.4 - v) / 8.8) * (bottom - top);
        const ratios = Array.from({ length: 81 }, (_, i) => i / 40);
        const raw = ratios.map((r) => `${X(r)},${Y(r * advantage)}`).join(" ");
        const capped = ratios
          .map((r) => `${X(r)},${Y(clip(r, advantage, epsilon).surrogate)}`)
          .join(" ");
        const lowX = X(1 - epsilon);
        const highX = X(1 + epsilon);
        const legend = bottom + 3.3 * fs;
        return (
          <g>
            <Label
              x={0}
              y={1.0 * fs}
              fs={fs}
              fill={ink.text}
              weight={700}
            >{`advantage A = ${advantage > 0 ? "+" : ""}${num(advantage)}`}</Label>
            <line
              x1={lowX}
              x2={lowX}
              y1={top}
              y2={bottom}
              stroke={ink.muted}
              strokeDasharray="2 5"
            />
            <line
              x1={highX}
              x2={highX}
              y1={top}
              y2={bottom}
              stroke={ink.muted}
              strokeDasharray="2 5"
            />
            <Label
              x={lowX - 0.3 * fs}
              y={top + 0.9 * fs}
              anchor="end"
              fs={fs}
              fill={ink.muted}
            >
              1 − ε
            </Label>
            <Label
              x={highX + 0.3 * fs}
              y={top + 0.9 * fs}
              fs={fs}
              fill={ink.muted}
            >
              1 + ε
            </Label>
            <Axes
              left={left}
              right={right}
              top={top}
              bottom={bottom}
              fs={fs}
              X={X}
              Y={Y}
              xTicks={[0, 0.5, 1, 1.5, 2]}
              yTicks={[-4, 0, 4]}
            />
            <line
              x1={left}
              x2={right}
              y1={Y(0)}
              y2={Y(0)}
              stroke={ink.grid}
              strokeWidth={1}
            />
            <polyline
              points={raw}
              fill="none"
              stroke={ink.neutral}
              strokeWidth={1.8}
              strokeDasharray="7 5"
            />
            <polyline
              points={capped}
              fill="none"
              stroke={ink.actor}
              strokeWidth={3}
            />
            <circle
              cx={X(ratio)}
              cy={Y(current.surrogate)}
              r={6}
              fill="#fff3d6"
              stroke="#30281e"
              strokeWidth={1.5}
            />
            <line
              x1={0}
              x2={1.8 * fs}
              y1={legend - 0.35 * fs}
              y2={legend - 0.35 * fs}
              stroke={ink.neutral}
              strokeWidth={1.8}
              strokeDasharray="7 5"
            />
            <Label x={2.3 * fs} y={legend} fs={fs} fill={ink.neutral}>
              unclipped ρ · A
            </Label>
            <line
              x1={0}
              x2={1.8 * fs}
              y1={legend + 1.05 * fs}
              y2={legend + 1.05 * fs}
              stroke={ink.actor}
              strokeWidth={3}
            />
            <Label x={2.3 * fs} y={legend + 1.4 * fs} fs={fs} fill={ink.actor}>
              clipped surrogate (the minimum)
            </Label>
            <Label x={0} y={legend + 2.8 * fs} fs={fs} fill={ink.muted}>
              horizontal: ratio ρ = π / π_old
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/** D21: two observations share one parameter. */
export function SharedRatioDrawing({ state }) {
  const ratio1 = (theta) => 1 / (1 + Math.exp(-theta)) / 0.5;
  const ratio2 = (theta) => 1 / (1 + Math.exp(0.1 * theta + Math.log(4))) / 0.2;
  return (
    <Canvas
      label={`Ratios of two states as the shared parameter moves from ${num(state.theta)} to ${num(state.next)}: state 1 ${num(state.ratios[0])} to ${num(state.afterRatios[0])}, state 2 ${num(state.ratios[1])} to ${num(state.afterRatios[1])}`}
      maxWidth={620}
      layout={(W, fs) => {
        const left = tw("1.4", fs) + 0.9 * fs;
        const right = W - 0.9 * fs;
        const top = 0.6 * fs;
        const bottom = top + Math.min(0.55 * W, 11 * fs);
        return { height: bottom + 3.4 * fs, left, right, top, bottom };
      }}
    >
      {({ fs, left, right, top, bottom }) => {
        const X = (t) => left + t * (right - left);
        const Y = (r) => bottom - ((r - 0.7) / 0.9) * (bottom - top); // ratios 0.7 to 1.6
        const line = (f) =>
          Array.from(
            { length: 101 },
            (_, i) => `${X(i / 100)},${Y(f(i / 100))}`,
          ).join(" ");
        const points = [
          [state.theta, state.ratios[0], ink.A],
          [state.theta, state.ratios[1], ink.B],
        ];
        const after = [
          [state.next, state.afterRatios[0], ink.A],
          [state.next, state.afterRatios[1], ink.B],
        ];
        return (
          <g>
            <Axes
              left={left}
              right={right}
              top={top}
              bottom={bottom}
              fs={fs}
              X={X}
              Y={Y}
              xTicks={[0, 0.5, 1]}
              yTicks={[0.8, 1, 1.2, 1.4]}
            />
            <line
              x1={left}
              x2={right}
              y1={Y(1.2)}
              y2={Y(1.2)}
              stroke={ink.muted}
              strokeDasharray="2 5"
            />
            <line
              x1={left}
              x2={right}
              y1={Y(0.8)}
              y2={Y(0.8)}
              stroke={ink.muted}
              strokeDasharray="2 5"
            />
            <Label x={X(0.03)} y={Y(1.2) - 0.45 * fs} fs={fs} fill={ink.muted}>
              clip edge 1.2
            </Label>
            <Label x={X(0.03)} y={Y(0.8) - 0.45 * fs} fs={fs} fill={ink.muted}>
              clip edge 0.8
            </Label>
            <polyline
              points={line(ratio1)}
              fill="none"
              stroke={ink.A}
              strokeWidth={2.4}
            />
            <polyline
              points={line(ratio2)}
              fill="none"
              stroke={ink.B}
              strokeWidth={2.4}
            />
            <Label x={X(0.03)} y={Y(1.53)} fs={fs} fill={ink.A}>
              state 1, A = +1
            </Label>
            <Label
              x={X(0.97)}
              y={Y(ratio2(1)) + 1.35 * fs}
              anchor="end"
              fs={fs}
              fill={ink.B}
            >
              state 2, A = −1
            </Label>
            <line
              x1={X(state.theta)}
              x2={X(state.theta)}
              y1={Y(1.55)}
              y2={Y(1)}
              stroke={ink.muted}
              strokeDasharray="2 4"
            />
            <line
              x1={X(state.next)}
              x2={X(state.next)}
              y1={Y(1.55)}
              y2={Y(1)}
              stroke={ink.actor}
              strokeDasharray="6 4"
            />
            {points.map(([t, r, colour], i) => (
              <circle
                key={`b${i}`}
                cx={X(t)}
                cy={Y(r)}
                r={6}
                fill="none"
                stroke={colour}
                strokeWidth={2}
              />
            ))}
            {after.map(([t, r, colour], i) => (
              <circle
                key={`a${i}`}
                cx={X(t)}
                cy={Y(r)}
                r={4.5}
                fill={colour}
                stroke="#111"
              />
            ))}
            <Label
              x={(left + right) / 2}
              y={bottom + 2.9 * fs}
              anchor="middle"
              fs={fs}
              fill={ink.muted}
            >
              shared parameter θ
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/** D26: five measurements on one round axis. */
export function MeasuredPanels({ panels, selected }) {
  return (
    <Canvas
      label={`Measurements by PPO round, round ${selected} marked`}
      maxWidth={680}
      layout={(W, fs) => {
        const tick = (value) => num(value, 2);
        const left =
          Math.max(
            ...panels.flatMap((panel) =>
              panel.points.map((p) => tw(tick(p[1]), fs)),
            ),
          ) +
          1.0 * fs;
        const right = W - 0.9 * fs;
        const panelH = Math.max(3.6 * fs, Math.min(0.17 * W, 6 * fs));
        const titleH = 1.5 * fs;
        const block = titleH + panelH + 1.0 * fs;
        return {
          height: panels.length * block + 3.0 * fs,
          left,
          right,
          panelH,
          titleH,
          block,
          tick,
        };
      }}
    >
      {({ fs, left, right, panelH, titleH, block, tick }) => {
        const X = (round) => left + (round / 20) * (right - left);
        const lastBottom = (panels.length - 1) * block + titleH + panelH;
        return (
          <g>
            {panels.map((panel, k) => {
              const values = panel.points.map((p) => p[1]);
              const low = Math.min(...values);
              const high = Math.max(...values);
              const span = high - low || 1;
              const top = k * block + titleH;
              const bottom = top + panelH;
              const Y = (v) =>
                bottom - 0.08 * panelH - ((v - low) / span) * 0.84 * panelH;
              const at = panel.points.find((p) => p[0] === selected);
              return (
                <g key={panel.label}>
                  <Label x={left} y={top - 0.45 * fs} fs={fs} fill={ink.text}>
                    {panel.label}
                  </Label>
                  <line
                    x1={left}
                    x2={right}
                    y1={bottom}
                    y2={bottom}
                    stroke={ink.axis}
                    strokeWidth={1.2}
                  />
                  <line
                    x1={left}
                    x2={left}
                    y1={top}
                    y2={bottom}
                    stroke={ink.axis}
                    strokeWidth={1.2}
                  />
                  {[low, high].map((value) => (
                    <g key={value}>
                      <line
                        x1={left - 5}
                        x2={left}
                        y1={Y(value)}
                        y2={Y(value)}
                        stroke={ink.axis}
                      />
                      <Label
                        x={left - 0.45 * fs}
                        y={Y(value) + 0.35 * fs}
                        anchor="end"
                        fs={fs}
                        fill={ink.muted}
                      >
                        {tick(value)}
                      </Label>
                    </g>
                  ))}
                  <polyline
                    points={panel.points
                      .map((p) => `${X(p[0])},${Y(p[1])}`)
                      .join(" ")}
                    fill="none"
                    stroke={panel.colour}
                    strokeWidth={2.2}
                  />
                  {panel.points.map((p) => (
                    <circle
                      key={p[0]}
                      cx={X(p[0])}
                      cy={Y(p[1])}
                      r={p[0] === selected ? 6 : 3}
                      fill={p[0] === selected ? "#fff3d6" : panel.colour}
                      stroke="#111"
                    />
                  ))}
                  {at && (
                    <line
                      x1={X(selected)}
                      x2={X(selected)}
                      y1={top}
                      y2={bottom}
                      stroke={ink.actor}
                      strokeDasharray="4 4"
                      strokeWidth={1.4}
                    />
                  )}
                </g>
              );
            })}
            {[0, 5, 10, 15, 20].map((round) => (
              <g key={round}>
                <line
                  x1={X(round)}
                  x2={X(round)}
                  y1={lastBottom}
                  y2={lastBottom + 5}
                  stroke={ink.axis}
                />
                <Label
                  x={X(round)}
                  y={lastBottom + 1.35 * fs}
                  anchor="middle"
                  fs={fs}
                  fill={ink.muted}
                >
                  {String(round)}
                </Label>
              </g>
            ))}
            <Label
              x={(left + right) / 2}
              y={lastBottom + 2.85 * fs}
              anchor="middle"
              fs={fs}
              fill={ink.muted}
            >
              PPO round
            </Label>
          </g>
        );
      }}
    </Canvas>
  );
}

/** D23: the functions a rollout passes through. */
export function OperationChainDrawing() {
  const steps = [
    [
      "collect",
      "sample tokens; store old, reference and value arrays",
      ink.actor,
    ],
    ["shape_rewards", "reference terms plus the final score", ink.reward],
    ["gae", "advantages and value targets", ink.value],
    ["current_action_outputs", "recompute the current actor", ink.actor],
    ["update", "clipped loss plus value loss; AdamW step", ink.update],
  ];
  return (
    <Canvas
      label="One training round: collect, shape_rewards, gae, current_action_outputs, update, then collect again with the changed policy"
      maxWidth={620}
      layout={(W, fs) => {
        const h = boxHeight(1, fs);
        const gap = 1.6 * fs;
        const bw = Math.min(
          W - 3.2 * fs,
          tw("current_action_outputs", fs) + 1.4 * fs,
        );
        return { height: steps.length * (h + gap) + 0.4 * fs, h, gap, bw };
      }}
    >
      {({ fs, h, gap, bw }) => {
        const x = 2.2 * fs;
        return (
          <g>
            {steps.map(([name, , colour], i) => {
              const y = 0.2 * fs + i * (h + gap);
              return (
                <g key={name}>
                  <Box
                    x={x}
                    y={y}
                    w={bw}
                    h={h}
                    fs={fs}
                    stroke={colour}
                    lines={[[name, colour]]}
                  />
                  {i < steps.length - 1 && (
                    <Arrow
                      points={[
                        [x + bw / 2, y + h],
                        [x + bw / 2, y + h + gap],
                      ]}
                    />
                  )}
                </g>
              );
            })}
            <Arrow
              points={[
                [x, 0.2 * fs + (steps.length - 1) * (h + gap) + h / 2],
                [0.8 * fs, 0.2 * fs + (steps.length - 1) * (h + gap) + h / 2],
                [0.8 * fs, 0.2 * fs + h / 2],
                [x, 0.2 * fs + h / 2],
              ]}
              colour={ink.update}
              dash="7 5"
              width={2}
            />
          </g>
        );
      }}
    </Canvas>
  );
}
export const operationNotes = [
  ["collect", "samples tokens and stores old, reference and value arrays"],
  ["shape_rewards", "adds the reference terms and the final score"],
  ["gae", "builds advantages and value targets"],
  ["current_action_outputs", "recomputes the current actor"],
  ["update", "applies the clipped loss plus value loss and an AdamW step"],
];

/** D23: per-action tensors as a grid, wrapped into groups of actions. */
export function ValueGridDrawing({ label, tokens, rows }) {
  return (
    <Canvas
      label={label}
      maxWidth={760}
      layout={(W, fs) => {
        const labelW =
          Math.max(tw("action", fs), ...rows.map((row) => tw(row.label, fs))) +
          0.7 * fs;
        const cellW =
          Math.max(tw("−0.000", fs), ...tokens.map((token) => tw(token, fs))) +
          0.7 * fs;
        const per = Math.max(1, Math.floor((W - labelW) / cellW));
        const groups = Math.ceil(tokens.length / per);
        const rowH = 1.6 * fs;
        const groupH = (rows.length + 1) * rowH + 1.0 * fs;
        return {
          height: groups * groupH,
          labelW,
          cellW,
          per,
          groups,
          rowH,
          groupH,
        };
      }}
    >
      {({ fs, labelW, cellW, per, groups, rowH, groupH }) => (
        <g>
          {Array.from({ length: groups }, (_, g) => {
            const start = g * per;
            const end = Math.min(tokens.length, start + per);
            const y0 = g * groupH;
            const base = (r) => y0 + r * rowH + 1.1 * fs;
            return (
              <g key={g}>
                <Label x={0} y={base(0)} fs={fs} fill={ink.muted}>
                  action
                </Label>
                {rows.map((row, r) => (
                  <Label
                    key={row.label}
                    x={0}
                    y={base(r + 1)}
                    fs={fs}
                    fill={row.colour}
                  >
                    {row.label}
                  </Label>
                ))}
                <line
                  x1={0}
                  x2={labelW + (end - start) * cellW}
                  y1={y0 + rowH + 0.25 * fs}
                  y2={y0 + rowH + 0.25 * fs}
                  stroke={ink.grid}
                />
                {Array.from({ length: end - start }, (_, k) => {
                  const i = start + k;
                  const x = labelW + k * cellW + cellW / 2;
                  return (
                    <g key={i}>
                      <Label
                        x={x}
                        y={base(0)}
                        anchor="middle"
                        fs={fs}
                        fill={ink.actor}
                        weight={700}
                      >
                        {tokens[i]}
                      </Label>
                      {rows.map((row, r) => (
                        <Label
                          key={row.label}
                          x={x}
                          y={base(r + 1)}
                          anchor="middle"
                          fs={fs}
                          fill={ink.text}
                        >
                          {num(row.values[i], 3)}
                        </Label>
                      ))}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>
      )}
    </Canvas>
  );
}
