import { useEffect, useMemo, useState } from 'react';

/* Saved results of the VQ-VAE lesson's programmes, fetched once and shared by the drawings. */

export const files = '/learn-code/vq-vae/';
const saved = new Map();

/** A JSON file written by one of the lesson's programmes: { data, error }. */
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

/** Shown while a saved file loads, or if it cannot be loaded. */
export function Waiting({ error, what }) {
  return <p className="vae-waiting" role="status">{error ? `The ${what} could not be loaded (${error.message}). Reload the page to try again.` : `Loading the ${what}…`}</p>;
}

/** The trained models (vqvae_torch.py). */
export const useModels = () => useSaved('vq-models.json');

/** A training image saved as 64 letters, 'a' for grey level 0 to 'q' for 16. */
export const pixelsOf = letters => letters.split('').map(ch => (ch.charCodeAt(0) - 97) / 16);

/** The priors over codes and the training images (code_priors.py). */
export function usePriors() {
  const { data, error } = useSaved('code-priors.json');
  const parsed = useMemo(() => (data ? { ...data, train: data.train_pixels.map(pixelsOf) } : null), [data]);
  return { data: parsed, error };
}
