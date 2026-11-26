/**
 * Geographic and Euclidean Distance Utilities for CampusNav
 */

const EARTH_RADIUS_METERS = 6371000;

/**
 * Calculates the great-circle distance between two points on the Earth's surface using the Haversine formula.
 * Used as an admissible heuristic for geographic coordinate pathfinding.
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/**
 * Calculates 2D Euclidean distance scaled to campus meters.
 * Campus coordinate frame: (0..100, 0..100) maps to approx 800m x 800m campus envelope.
 * 1% unit ≈ 8.0 meters.
 */
export const CAMPUS_METERS_PER_PERCENT = 8.0;

export function euclideanDistanceMeters(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = (x2 - x1) * CAMPUS_METERS_PER_PERCENT;
  const dy = (y2 - y1) * CAMPUS_METERS_PER_PERCENT;
  return Math.sqrt(dx * dx + dy * dy);
}
