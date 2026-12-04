// The alcohol measurements of the 106 training specimens in this lesson's split
// (wine.csv rows selected by the study's two seeded stratified splits), sorted.
// The scaler drawing computes its mean and standard deviation from these values,
// so the statistics it prints are exact for the ticks it draws.
export const trainingAlcohol = [
  11.03, 11.41, 11.45, 11.46, 11.62, 11.64, 11.66, 11.79, 11.81, 11.82, 11.84, 11.87, 12.0, 12.0, 12.0, 12.04,
  12.08, 12.08, 12.08, 12.08, 12.16, 12.21, 12.22, 12.25, 12.25, 12.25, 12.29, 12.29, 12.33, 12.33, 12.37, 12.37,
  12.42, 12.43, 12.45, 12.51, 12.52, 12.53, 12.58, 12.6, 12.64, 12.7, 12.72, 12.77, 12.77, 12.79, 12.81, 12.85,
  12.87, 12.96, 12.99, 13.03, 13.05, 13.05, 13.05, 13.05, 13.11, 13.11, 13.17, 13.2, 13.23, 13.24, 13.28, 13.29,
  13.32, 13.36, 13.39, 13.4, 13.41, 13.45, 13.48, 13.49, 13.49, 13.5, 13.5, 13.56, 13.56, 13.58, 13.62, 13.64,
  13.67, 13.68, 13.71, 13.72, 13.76, 13.77, 13.82, 13.83, 13.83, 13.84, 13.86, 13.87, 13.88, 13.9, 14.02, 14.06,
  14.12, 14.16, 14.19, 14.21, 14.22, 14.3, 14.37, 14.38, 14.39, 14.75,
];

/** Mean and population standard deviation, as StandardScaler computes them. */
export function meanAndScale(values) {
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return { mean, scale: variance ** 0.5 };
}
