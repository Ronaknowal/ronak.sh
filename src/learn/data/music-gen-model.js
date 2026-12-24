/* Models behind the music generation lesson. Same rules as public/learn-code/music-gen/{tunes,streams,offset_order}.py. */

const PHRASE = 8;
export const names = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
const semitones = [0, 2, 4, 5, 7, 9, 11, 12];
export const pitch = step => 440 * 2 ** ((60 + semitones[step] - 69) / 12);

/** Both neighbour rules for the move from note i to note i + 1 of a phrase. */
export function moveOk(phrase, i) {
  const move = phrase[i + 1] - phrase[i];
  if (Math.abs(move) > 2) return false;
  const before = i ? phrase[i] - phrase[i - 1] : 0;
  return Math.abs(before) !== 2 || move === -before / 2;
}
const part = (tune, phrase) => tune.slice(PHRASE * (phrase - 1), PHRASE * phrase);
/** Broken moves inside phrases 2 to 4, of 21. */
export const brokenMoves = tune => [2, 3, 4].reduce((sum, k) => sum + [0, 1, 2, 3, 4, 5, 6].filter(i => !moveOk(part(tune, k), i)).length, 0);
/** Places 1 to 7 at which a phrase equals the opening. */
export const equalPlaces = (tune, phrase) => part(tune, phrase).slice(0, 7).filter((v, i) => v === tune[i]).length;

export const orders = { after: 'one after another', side: 'side by side', offset: 'offset' };
/** The run of the model, counted from 1, that writes token (stream, frame), both counted from 0. */
export const stepOf = (order, stream, frame, streams) => 1 + { after: frame * streams + stream, side: frame, offset: frame + stream }[order];
export const runs = (order, frames, streams) => ({ after: frames * streams, side: frames, offset: frames + streams - 1 })[order];

/** The 32 notes as sine tones with soft edges, peak 0.15. */
export function tuneSound(tune, rate) {
  const length = Math.round(0.22 * rate), edge = 0.02 * rate, data = new Float32Array(length * tune.length);
  tune.forEach((step, n) => { const f = pitch(step); for (let i = 0; i < length; i++) data[n * length + i] = 0.15 * Math.sin(2 * Math.PI * f * i / rate) * Math.min(1, i / edge, (length - 1 - i) / edge); });
  return data;
}
