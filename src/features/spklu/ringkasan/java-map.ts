// Ringkasan map frame. Keep in step with the province outlines in region-paths.ts.
export const JAVA_MAP = { width: 900, height: 305 };
const LNG0 = 105.05;
const LAT0 = -5.7;
const K = 90.7;
const PAD = 10;
const STRETCH = 1.008;

/** Coordinates → position in the Ringkasan map frame. */
export function projectJava([lat, lng]: [lat: number, lng: number]) {
  return { x: (lng - LNG0) * K + PAD, y: (LAT0 - lat) * K * STRETCH + PAD };
}
