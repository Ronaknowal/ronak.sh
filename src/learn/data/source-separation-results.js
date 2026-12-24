/* Means over the 20 clips of public/learn-code/source-separation/mask_limit.csv: [SI-SDR of the magnitude ratio mask in dB, power in shared cells in %]. */
export const windows = [
  {ms: 5, low: [10.85, 11.39], white: [11.45, 9.58], seven: [8.39, 20.62], same: [8.62, 19.39]},
  {ms: 10, low: [11.87, 8.02], white: [11.45, 9.25], seven: [8.83, 18.39], same: [9.13, 17.14]},
  {ms: 20, low: [13.05, 6.57], white: [12.12, 8.23], seven: [10.45, 13.6], same: [9.69, 14.53]},
  {ms: 32, low: [14.29, 5.24], white: [13.16, 6.7], seven: [12.54, 9.69], same: [11.7, 10.41]},
  {ms: 64, low: [15.66, 3.87], white: [14.16, 5.28], seven: [14.79, 6.17], same: [14.17, 6.26]},
  {ms: 128, low: [16.01, 3.55], white: [14.11, 5.29], seven: [15.42, 5.11], same: [15.06, 4.84]},
];
