/* Measured results drawn on the page, in percent. Sources: one_encoder.stdout.txt and label_wording.stdout.txt.
   Order of the rows: linear on words, best simple method, frozen encoder, fine-tuned encoder. */
export const fewLabels = [
  { rows: 200, shown: [[70.3, 70.3, 69.9], [74.7, 73.0, 74.9], [85.9, 85.6, 84.8], [87.6, 85.8, 87.1]] },
  { rows: 800, shown: [[82.4, 82.6, 82.4], [83.5, 83.1, 83.6], [88.4, 87.9, 88.2], [88.9, 88.7, 88.5]] },
];
export const wordings = [
  { name: 'closest description', values: [63.8, 70.2, 71.1, 77.8, 48.7], chosen: 3 },
  { name: 'word in the blank', values: [45.4, 59.2, 61.2, 66.6, 54.7], chosen: 1 },
];
