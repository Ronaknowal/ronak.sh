/* Colours of the anatomy kit: the site's charcoal and amber, as in the neuroscience lessons.
 * Outlines are thin and quiet; tissue fills are solid so that a nearer part hides a farther one.
 * Highlights are chosen by the drawing that uses a part, never here. */
export const tone = {
  outline: '#8b857a',   // ordinary outlines
  faint: '#6e675c',     // folds, creases, inner lines
  dim: '#4a453e',       // hairlines: striations, folia, texture
  skin: '#1a1916',      // the body: skin seen from outside
  skinNear: '#22201c',  // a nearer part of the body, drawn over the trunk (an arm)
  tissue: '#211f1b',    // cut tissue, nerve tissue
  grey: '#2c2923',      // grey matter
  white: '#3b3730',     // white matter (lighter than grey, as in a stained section)
  tract: '#47423a',     // a dense bundle of white matter (the internal capsule)
  bone: '#2a2824',      // bone
  boneLine: '#7d776c',
  fluid: '#121417',     // fluid spaces: ventricles, the scala
  muscle: '#2e2622',    // muscle, a warm dark
  muscleLine: '#6f625a',
  fat: '#1f1d17',
  ink: '#f1ede4',       // a light mark: an active contact
  pale: '#cfc9bd',      // a pale device: an electrode array
};
export const line = (width = 1.1) => ({ strokeWidth: width, vectorEffect: 'non-scaling-stroke', strokeLinejoin: 'round', strokeLinecap: 'round' });
