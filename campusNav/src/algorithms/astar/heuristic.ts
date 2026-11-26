import type { NavigationNode } from '../../graph/NavigationGraph';
import { euclideanDistanceMeters, haversineDistance } from '../../geo/distance';

/**
 * A* Admissible Heuristic Function:
 * Calculates estimated lower-bound straight-line distance from currentNode to destinationNode in meters.
 *
 * Mathematical Properties:
 * 1. Admissible: h(n) <= d*(n, goal) because the straight-line distance is always less than
 *    or equal to the actual walking path distance through campus corridors.
 * 2. Consistent (Monotonic): h(n) <= c(n, p) + h(p) satisfying the triangle inequality,
 *    ensuring that nodes are expanded at most once and the first path found to any node is optimal.
 */
export function heuristic(
  currentNode: NavigationNode,
  destinationNode: NavigationNode
): number {
  // If both nodes have geographic coordinates, prefer Haversine distance
  if (
    typeof currentNode.lat === 'number' &&
    typeof currentNode.lng === 'number' &&
    typeof destinationNode.lat === 'number' &&
    typeof destinationNode.lng === 'number'
  ) {
    const geoDist = haversineDistance(
      currentNode.lat,
      currentNode.lng,
      destinationNode.lat,
      destinationNode.lng
    );

    // If different floors, add vertical transition lower bound (3.5m per floor)
    const floorDiff = Math.abs(currentNode.floor - destinationNode.floor);
    const verticalDist = floorDiff * 3.5;

    return geoDist + verticalDist;
  }

  // Fallback to 2D campus grid Euclidean distance in meters
  const planarDist = euclideanDistanceMeters(
    currentNode.x,
    currentNode.y,
    destinationNode.x,
    destinationNode.y
  );

  const floorDiff = Math.abs(currentNode.floor - destinationNode.floor);
  const verticalDist = floorDiff * 3.5;

  return planarDist + verticalDist;
}
