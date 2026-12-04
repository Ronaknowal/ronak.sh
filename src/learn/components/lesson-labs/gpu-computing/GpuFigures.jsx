import { Canvas, Label, Lines, Markers, ink, textWidth, wrap } from './GpuShared.jsx';

/* Static drawings for the GPU-Accelerated Computing lesson. Host side cyan, device
 * side violet, host-link copies amber, kernels neutral outlines (see GpuShared.jsx). */

/* ============================================================ §1 · host memory, the link and device memory */

const STAGES = 5;

function routeLayout(W, fs, copy, top) {
  const gw = Math.max(textWidth('host RAM', fs), textWidth('400 GB/s', fs)) + 1.4 * fs;
  const x0 = gw, x1 = W - 4;
  const slot = (x1 - x0) / STAGES;
  let y = top;
  const title = wrap(copy ? 'Copy in and out around every stage' : 'Keep all five stages on the device', fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs;
  const count = wrap(copy ? `${2 * STAGES} crossings of the link` : '2 crossings of the link', fs, W - 4);
  const countY = y; y += count.length * 1.3 * fs + 0.4 * fs;
  const hostY = y, hostH = 2.3 * fs; y += hostH;
  const linkY = y, linkH = 3 * fs; y += linkH;
  const devY = y, devH = 4.4 * fs; y += devH;
  const boxW = Math.min(slot * 0.62, 3.4 * fs), boxH = 2 * fs;
  const boxY = devY + 1.2 * fs;
  const d = Math.min(boxW * 0.28, 0.8 * fs);
  const centres = Array.from({ length: STAGES }, (_, k) => x0 + slot * (k + 0.5));
  return { gw, x0, x1, slot, title, titleY, count, countY, hostY, hostH, linkY, linkH, devY, devH, boxW, boxH, boxY, d, centres, bottom: y };
}

export function HostDeviceFigure() {
  const describe = 'Two routes for five stages of elementwise work. Each route shows host RAM holding the NumPy array at the top, the host link in the middle and device memory with stages 1 to 5 at the bottom. Upper route: the array is copied down before every stage and back up after it, 10 crossings of the link. Lower route: one copy down into stage 1, stages 1 to 5 hand their arrays to each other inside device memory, and one copy back up after stage 5, 2 crossings.';
  const height = (W, fs) => {
    const a = routeLayout(W, fs, true, 2);
    return routeLayout(W, fs, false, a.bottom + 1.6 * fs).bottom + 4;
  };
  return <Canvas label={describe} maxWidth={760} height={height}>{({ width: W, fs }) => {
    const panel = (copy, top) => {
      const L = routeLayout(W, fs, copy, top);
      const out = [];
      out.push(<Lines key="t" x={2} y={L.titleY + 0.95 * fs} lines={L.title} fs={fs} fill={ink.text} />);
      out.push(<Lines key="c" x={2} y={L.countY + 0.95 * fs} lines={L.count} fs={fs} fill={ink.link} />);
      out.push(<rect key="host" x={2} y={L.hostY} width={W - 4} height={L.hostH} fill={ink.hostFill} stroke={ink.host} strokeWidth="1.4" />);
      out.push(<Label key="hl" x={0.4 * fs + 2} y={L.hostY + 1.45 * fs} fill={ink.host}>host RAM</Label>);
      out.push(<Label key="hx" x={L.x0} y={L.hostY + 1.45 * fs} fill={ink.host}>NumPy array x</Label>);
      out.push(<rect key="link" x={2} y={L.linkY} width={W - 4} height={L.linkH} fill={ink.linkFill} />);
      out.push(<Label key="ll1" x={0.4 * fs + 2} y={L.linkY + 1.25 * fs} fill={ink.link}>link</Label>);
      out.push(<Label key="ll2" x={0.4 * fs + 2} y={L.linkY + 2.55 * fs} fill={ink.link}>16 GB/s</Label>);
      out.push(<rect key="dev" x={2} y={L.devY} width={W - 4} height={L.devH} fill={ink.deviceFill} stroke={ink.device} strokeWidth="1.4" />);
      out.push(<Label key="dl1" x={0.4 * fs + 2} y={L.devY + 1.35 * fs} fill={ink.device}>device</Label>);
      out.push(<Label key="dl2" x={0.4 * fs + 2} y={L.devY + 2.65 * fs} fill={ink.device}>400 GB/s</Label>);
      L.centres.forEach((cx, k) => {
        out.push(<rect key={`b${k}`} x={cx - L.boxW / 2} y={L.boxY} width={L.boxW} height={L.boxH} fill={ink.ground} stroke={ink.op} strokeWidth="1.3" rx="3" />);
        out.push(<Label key={`bl${k}`} x={cx} y={L.boxY + 1.35 * fs} anchor="middle" fill={ink.op}>{String(k + 1)}</Label>);
      });
      const hostBottom = L.hostY + L.hostH;
      const down = (x, key) => <line key={key} x1={x} x2={x} y1={hostBottom + 2} y2={L.boxY - 2} stroke={ink.link} strokeWidth="2" markerEnd="url(#gpu-route-link)" />;
      const up = (x, key) => <line key={key} x1={x} x2={x} y1={L.boxY - 2} y2={hostBottom + 2} stroke={ink.link} strokeWidth="2" markerEnd="url(#gpu-route-link)" />;
      if (copy) {
        L.centres.forEach((cx, k) => { out.push(down(cx - L.d, `d${k}`)); out.push(up(cx + L.d, `u${k}`)); });
      } else {
        out.push(down(L.centres[0] - L.d, 'd0'));
        out.push(up(L.centres[STAGES - 1] + L.d, 'u4'));
        for (let k = 0; k + 1 < STAGES; k += 1) {
          const a = L.centres[k] + L.boxW / 2 + 1, b = L.centres[k + 1] - L.boxW / 2 - 2;
          out.push(<line key={`c${k}`} x1={a} x2={b} y1={L.boxY + L.boxH / 2} y2={L.boxY + L.boxH / 2} stroke={ink.device} strokeWidth="1.8" markerEnd="url(#gpu-route-device)" />);
        }
      }
      return { out, bottom: L.bottom };
    };
    const a = panel(true, 2);
    const b = panel(false, a.bottom + 1.6 * fs);
    return <><Markers id="gpu-route" />{a.out}{b.out}</>;
  }}</Canvas>;
}

/* ============================================================ §2 · a warp reading contiguous and strided floats */

const SHOWN_THREADS = 8;
const CELLS = 32;
const SECTOR = 8; // float32 values per 32-byte sector

function coalesceLayout(W, fs, top, stride) {
  let y = top;
  const title = wrap(stride === 1 ? 'Contiguous: thread k reads x[k]' : `Stride ${stride}: thread k reads x[${stride}k]`, fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs + 0.3 * fs;
  const tY = y, tH = 1.7 * fs; y += tH;
  const mY = y + 3.2 * fs, mH = 1.5 * fs; y = mY + mH;
  const sectors = new Set(Array.from({ length: SHOWN_THREADS }, (_, k) => Math.floor((k * stride) / SECTOR)));
  const result = wrap(`${sectors.size} sector${sectors.size > 1 ? 's' : ''} fetched: 32 of ${32 * sectors.size} bytes used`, fs, W - 4);
  const resultY = y + 0.3 * fs; y = resultY + result.length * 1.3 * fs;
  return { title, titleY, tY, tH, mY, mH, sectors, result, resultY, bottom: y };
}

export function CoalescingFigure() {
  const describe = 'Threads 0 to 7 of one warp read float32 values from a strip of 32 values grouped into four 32-byte sectors. Upper panel, contiguous: thread k reads value k, all eight reads fall in sector 0, so one sector is fetched and all 32 of its bytes are used. Lower panel, stride 4: thread k reads value 4k, the reads spread over all four sectors, so four sectors are fetched and only 32 of 128 bytes are used.';
  const height = (W, fs) => {
    const a = coalesceLayout(W, fs, 2, 1);
    return coalesceLayout(W, fs, a.bottom + 1.6 * fs, 4).bottom + 4;
  };
  return <Canvas label={describe} maxWidth={760} height={height}>{({ width: W, fs }) => {
    const cw = (W - 4) / CELLS;
    const tw = (W - 4) / SHOWN_THREADS;
    const panel = (stride, top, key) => {
      const L = coalesceLayout(W, fs, top, stride);
      const out = [];
      out.push(<Lines key={`${key}t`} x={2} y={L.titleY + 0.95 * fs} lines={L.title} fs={fs} fill={ink.text} />);
      for (let k = 0; k < SHOWN_THREADS; k += 1) {
        const cx = 2 + tw * (k + 0.5);
        const target = 2 + cw * (k * stride + 0.5);
        out.push(<line key={`${key}l${k}`} x1={cx} x2={target} y1={L.tY + L.tH} y2={L.mY - 1} stroke={ink.axis} strokeWidth="1.3" />);
        out.push(<rect key={`${key}b${k}`} x={cx - tw * 0.4} y={L.tY} width={tw * 0.8} height={L.tH} fill={ink.ground} stroke={ink.op} strokeWidth="1.2" rx="3" />);
        out.push(<Label key={`${key}n${k}`} x={cx} y={L.tY + 1.2 * fs} anchor="middle" fill={ink.op}>{String(k)}</Label>);
      }
      const read = new Set(Array.from({ length: SHOWN_THREADS }, (_, k) => k * stride));
      for (let c = 0; c < CELLS; c += 1) {
        out.push(<rect key={`${key}c${c}`} x={2 + c * cw} y={L.mY} width={cw} height={L.mH}
          fill={read.has(c) ? ink.device : 'none'} fillOpacity={read.has(c) ? 0.7 : undefined} stroke={ink.dim} strokeWidth="0.8" />);
      }
      for (let s = 0; s < CELLS / SECTOR; s += 1) {
        const fetched = L.sectors.has(s);
        out.push(<rect key={`${key}s${s}`} x={2 + s * SECTOR * cw + 1} y={L.mY - 1} width={SECTOR * cw - 2} height={L.mH + 2} fill="none"
          stroke={fetched ? ink.device : ink.dim} strokeWidth={fetched ? 2.4 : 1.2} strokeDasharray={fetched ? undefined : '4 3'} />);
      }
      out.push(<Lines key={`${key}r`} x={2} y={L.resultY + 0.95 * fs} lines={L.result} fs={fs} fill={ink.device} />);
      return { out, bottom: L.bottom };
    };
    const a = panel(1, 2, 'a');
    const b = panel(4, a.bottom + 1.6 * fs, 'b');
    return <>{a.out}{b.out}</>;
  }}</Canvas>;
}

/* ============================================================ §4 · three kernels versus one fused kernel */

function fusionLayout(W, fs, top, fused) {
  let y = top;
  const title = wrap(fused ? 'One fused kernel: 1 read + 1 write' : 'Three kernels: 3 reads + 3 writes', fs, W - 4);
  const titleY = y; y += title.length * 1.3 * fs;
  const count = wrap(fused ? '= 2 vector transfers' : '= 6 vector transfers', fs, W - 4);
  const countY = y; y += count.length * 1.3 * fs + 0.5 * fs;
  const kY = y, kH = 2 * fs; y += kH;
  const vY = y + 3 * fs, vH = 2 * fs; y = vY + vH;
  const note = wrap(fused ? 'a × x + b stays in each thread’s registers' : 'every arrow moves a whole vector through device memory', fs, W - 4);
  const noteY = y + 0.4 * fs; y = noteY + note.length * 1.3 * fs;
  return { title, titleY, count, countY, kY, kH, vY, vH, note, noteY, bottom: y };
}

export function FusionFigure() {
  const describe = 'One stage of the operation in device memory. Upper panel: three kernels. Multiply by a reads x and writes t1, add b reads t1 and writes t2, max with 0 reads t2 and writes z: six full-vector transfers. Lower panel: one fused kernel reads x once, keeps a times x plus b in registers and writes z once: two transfers.';
  const height = (W, fs) => {
    const a = fusionLayout(W, fs, 2, false);
    return fusionLayout(W, fs, a.bottom + 1.6 * fs, true).bottom + 4;
  };
  return <Canvas label={describe} maxWidth={760} height={height}>{({ width: W, fs }) => {
    const span = W - 4;
    const vx = i => 2 + span * (i + 0.5) / 4;
    const kx = i => 2 + span * (i + 1) / 4;
    const box = (cx, y, w, h, text, colour, fill, key) => <g key={key}>
      <rect x={cx - w / 2} y={y} width={w} height={h} fill={fill} stroke={colour} strokeWidth="1.4" rx="3" />
      <Label x={cx} y={y + h / 2 + 0.35 * fs} anchor="middle" fill={colour}>{text}</Label>
    </g>;
    const arrow = (x1, y1, x2, y2, key) => <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={ink.device} strokeWidth="1.8" markerEnd="url(#gpu-fuse-device)" />;
    const vw = Math.min(span / 4 - 0.8 * fs, textWidth('t₁', fs) + 2 * fs);
    const panel = (fused, top, key) => {
      const L = fusionLayout(W, fs, top, fused);
      const out = [];
      out.push(<Lines key={`${key}t`} x={2} y={L.titleY + 0.95 * fs} lines={L.title} fs={fs} fill={ink.text} />);
      out.push(<Lines key={`${key}c`} x={2} y={L.countY + 0.95 * fs} lines={L.count} fs={fs} fill={ink.device} />);
      const kTop = L.kY + L.kH, vTop = L.vY;
      if (!fused) {
        const names = ['× a', '+ b', 'max 0'];
        const vectors = ['x', 't₁', 't₂', 'z'];
        const kw = Math.min(span / 4 - 0.6 * fs, textWidth('max 0', fs) + 1.4 * fs);
        vectors.forEach((name, i) => out.push(box(vx(i), L.vY, vw, L.vH, name, ink.device, ink.deviceFill, `${key}v${i}`)));
        names.forEach((name, i) => {
          out.push(box(kx(i), L.kY, kw, L.kH, name, ink.op, ink.ground, `${key}k${i}`));
          out.push(arrow(vx(i) + vw * 0.2, vTop - 1, kx(i) - kw * 0.25, kTop + 2, `${key}r${i}`));
          out.push(arrow(kx(i) + kw * 0.25, kTop + 1, vx(i + 1) - vw * 0.2, vTop - 2, `${key}w${i}`));
        });
      } else {
        const text = 'max(0, a×x+b)';
        const kw = Math.min(span - 0.4 * fs, textWidth(text, fs) + 1.4 * fs);
        out.push(box(vx(0), L.vY, vw, L.vH, 'x', ink.device, ink.deviceFill, `${key}v0`));
        out.push(box(vx(3), L.vY, vw, L.vH, 'z', ink.device, ink.deviceFill, `${key}v3`));
        out.push(box(2 + span / 2, L.kY, kw, L.kH, text, ink.op, ink.ground, `${key}k`));
        out.push(arrow(vx(0) + vw * 0.2, vTop - 1, 2 + span / 2 - kw * 0.3, kTop + 2, `${key}r`));
        out.push(arrow(2 + span / 2 + kw * 0.3, kTop + 1, vx(3) - vw * 0.2, vTop - 2, `${key}w`));
      }
      out.push(<Lines key={`${key}n`} x={2} y={L.noteY + 0.95 * fs} lines={L.note} fs={fs} fill={ink.muted} />);
      return { out, bottom: L.bottom };
    };
    const a = panel(false, 2, 'u');
    const b = panel(true, a.bottom + 1.6 * fs, 'f');
    return <><Markers id="gpu-fuse" />{a.out}{b.out}</>;
  }}</Canvas>;
}

/* ============================================================ §5 · what each timer measures */

const T = { start: 0.02, submitted: 0.16, waitFrom: 0.19, kernelFrom: 0.26, kernelTo: 0.82, ready: 0.88 };

function timingLayout(W, fs) {
  const gw = textWidth('host', fs) + 0.6 * fs;
  const x0 = gw, x1 = W - 6;
  const at = f => x0 + f * (x1 - x0);
  let y = 2 + 0.6 * fs;
  const hostY = y, laneH = 1.6 * fs; y += laneH + 2.8 * fs;
  const gpuY = y; y += laneH + 1.2 * fs;
  const brackets = [
    { from: T.start, to: T.submitted, colour: ink.link, text: 'host timer, no synchronize: only the submission' },
    { from: T.kernelFrom, to: T.kernelTo, colour: ink.device, text: 'CUDA events: the kernel on the device' },
    { from: T.start, to: T.ready, colour: ink.host, text: 'host timer around launch and synchronize: until the result is ready' },
  ].map(bracket => {
    const lines = wrap(bracket.text, fs, W - 4);
    const textY = y; y += lines.length * 1.3 * fs + 0.2 * fs;
    const lineY = y; y += 1.1 * fs;
    return { ...bracket, lines, textY, lineY };
  });
  const axisY = y + 0.2 * fs; y = axisY + 1.6 * fs;
  return { gw, x0, x1, at, hostY, gpuY, laneH, brackets, axisY, bottom: y };
}

export function TimingFigure() {
  const describe = 'Two timelines, not to scale. Host lane: the host starts a timer, submits the kernel launch, which returns quickly, then waits in synchronize until the GPU finishes. GPU stream lane: a start event, the kernel running, an end event. A host timer stopped right after the launch covers only the submission. The CUDA event interval covers the kernel on the device. A host timer stopped after synchronize covers submission, waiting and the kernel, until the result is ready.';
  return <Canvas label={describe} maxWidth={760} height={(W, fs) => timingLayout(W, fs).bottom + 4}>{({ width: W, fs }) => {
    const L = timingLayout(W, fs);
    const out = [];
    out.push(<Label key="hl" x={2} y={L.hostY + 1.15 * fs} fill={ink.host}>host</Label>);
    out.push(<Label key="gl" x={2} y={L.gpuY + 1.15 * fs} fill={ink.device}>GPU</Label>);
    out.push(<rect key="sub" x={L.at(T.start)} y={L.hostY} width={L.at(T.submitted) - L.at(T.start)} height={L.laneH} fill={ink.host} fillOpacity="0.55" stroke={ink.host} strokeWidth="1.2" />);
    out.push(<rect key="wait" x={L.at(T.waitFrom)} y={L.hostY} width={L.at(T.ready) - L.at(T.waitFrom)} height={L.laneH} fill="none" stroke={ink.host} strokeWidth="1.2" strokeDasharray="5 4" />);
    out.push(<rect key="kern" x={L.at(T.kernelFrom)} y={L.gpuY} width={L.at(T.kernelTo) - L.at(T.kernelFrom)} height={L.laneH} fill={ink.device} fillOpacity="0.55" stroke={ink.device} strokeWidth="1.2" />);
    [T.kernelFrom, T.kernelTo].forEach((f, i) => out.push(<line key={`e${i}`} x1={L.at(f)} x2={L.at(f)} y1={L.gpuY - 0.5 * fs} y2={L.gpuY + L.laneH + 0.5 * fs} stroke={ink.trace} strokeWidth="2.2" />));
    out.push(<line key="enq" x1={L.at(T.submitted)} y1={L.hostY + L.laneH + 2} x2={L.at(T.kernelFrom) - 3} y2={L.gpuY - 0.6 * fs} stroke={ink.axis} strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#gpu-time-axis)" />);
    out.push(<line key="done" x1={L.at(T.kernelTo) + 3} y1={L.gpuY - 0.6 * fs} x2={L.at(T.ready)} y2={L.hostY + L.laneH + 2} stroke={ink.axis} strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#gpu-time-axis)" />);
    L.brackets.forEach((b, i) => {
      const a = L.at(b.from), c = L.at(b.to);
      out.push(<Lines key={`bt${i}`} x={2} y={b.textY + 0.95 * fs} lines={b.lines} fs={fs} fill={b.colour} />);
      out.push(<g key={`bl${i}`}>
        <line x1={a} x2={c} y1={b.lineY + 0.5 * fs} y2={b.lineY + 0.5 * fs} stroke={b.colour} strokeWidth="2.2" />
        <line x1={a} x2={a} y1={b.lineY} y2={b.lineY + fs} stroke={b.colour} strokeWidth="2.2" />
        <line x1={c} x2={c} y1={b.lineY} y2={b.lineY + fs} stroke={b.colour} strokeWidth="2.2" />
      </g>);
    });
    out.push(<line key="ax" x1={L.x0} x2={L.x1} y1={L.axisY} y2={L.axisY} stroke={ink.axis} strokeWidth="1.2" markerEnd="url(#gpu-time-axis)" />);
    out.push(<Label key="axl" x={L.x0} y={L.axisY + 1.3 * fs} fill={ink.muted}>time, not to scale</Label>);
    return <><Markers id="gpu-time" />{out}</>;
  }}</Canvas>;
}
