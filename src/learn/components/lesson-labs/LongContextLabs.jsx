import RemoteCodeBlock from '../content/RemoteCodeBlock.jsx';
import { useEffect, useState } from 'react';
import './long-context-labs.css';

export const longContextAsset = '/learn-code/long-context-sequence-models-transformer-xl-griffin-perceiver/';
const resources = new Map();
export function useLongContextResource(file, open, json = false) {
  const [state, setState] = useState({ data: null, error: null }), [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!open) return;
    let live = true;
    setState({ data: null, error: null });
    const key = file + ':' + json;
    if (!resources.has(key)) resources.set(key, fetch(longContextAsset + file).then(response => {
      if (!response.ok) throw new Error('This saved lesson resource could not be loaded.');
      return json ? response.json() : response.text();
    }).catch(error => { resources.delete(key); throw error; }));
    resources.get(key).then(data => { if (live) setState({ data, error: null }); })
      .catch(error => { if (live) setState({ data: null, error: error.message }); });
    return () => { live = false; };
  }, [file, open, json, attempt]);
  return { ...state, retry: () => setAttempt(value => value + 1) };
}
export function LongContextProgram({ file, title }) {
  return <>
    <RemoteCodeBlock source={longContextAsset + file} language="python" filename={file} title={(title)} />
  </>;
}
