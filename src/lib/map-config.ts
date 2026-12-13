export const DAPITAN_CENTER: [number, number] = [8.656, 123.424]; // [lat, lng]
export const DEFAULT_ZOOM = 12;
// Keeps panning loosely focused on Dapitan: [[south, west], [north, east]]
export const MAP_BOUNDS: [[number, number], [number, number]] = [
  [8.35, 123.15],
  [8.9, 123.7],
];
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';