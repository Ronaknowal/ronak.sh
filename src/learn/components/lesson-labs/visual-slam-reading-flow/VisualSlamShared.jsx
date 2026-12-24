import { useEffect, useState } from 'react';
import './visual-slam-reader.css';

/* The drawing and table primitives are those of the camera geometry lesson, so both lessons look alike:
 * camera 1 cyan, camera 2 amber, the world violet, a scene point white, an error coral. */
export { Canvas, Clip, Dot, Figure, Key, L, Mark, R, T, Table, Waiting, ink, num, usePicture, useUnits } from '../camera-geometry-reading-flow/CameraShared.jsx';
export { Axis, Frame, box } from '../camera-geometry-reading-flow/CameraFigures.jsx';

export const files = '/learn-code/visual-slam/';
const saved = new Map();
/** A JSON file written by one of the lesson's programs: { data, error }. */
export function useSaved(file) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    if (!saved.has(file)) saved.set(file, fetch(files + file).then(response => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    }).catch(error => { saved.delete(file); throw error; }));
    saved.get(file).then(data => live && setState({ data, error: null }), error => live && setState({ data: null, error }));
    return () => { live = false; };
  }, [file]);
  return state;
}
