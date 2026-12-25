import './off-policy-reader.css';

/* Drawing and table primitives are shared with the camera geometry lesson.
 * Colours here: run amber, service blue, the ordinary estimate coral, the weighted estimate violet, the true value white. */
export { Canvas, Clip, Dot, Figure, Key, L, Mark, R, T, C, Table, num } from '../camera-geometry-reading-flow/CameraShared.jsx';
export { Axis, box } from '../camera-geometry-reading-flow/CameraFigures.jsx';
export { ink } from '../camera-geometry-reading-flow/CameraShared.jsx';

export const hue = { run: '#e4b752', service: '#7dd5e9', ordinary: '#f08a7a', weighted: '#c7a5ee', truth: '#ffffff', text: '#cfc9bd', muted: '#a9a397', line: '#8b857a', axis: '#6e675c' };
export const dark = { run: '#4a3b18', service: '#1d3f47', ordinary: '#55302a', weighted: '#3b2f4a' };
