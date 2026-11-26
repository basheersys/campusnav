import { euclideanDistanceMeters } from './distance';

/**
 * Calculates perpendicular distance from point P to line segment AB in meters.
 */
function distancePointToSegmentMeters(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const l2 = (bx - ax) * (bx - ax) + (by - ay) * (by - ay);
  if (l2 === 0) return euclideanDistanceMeters(px, py, ax, ay);

  // Project point onto line segment: t = [(p - a) . (b - a)] / |b - a|^2
  let t = ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / l2;
  t = Math.max(0, Math.min(1, t));

  const projX = ax + t * (bx - ax);
  const projY = ay + t * (by - ay);

  return euclideanDistanceMeters(px, py, projX, projY);
}

/**
 * Detects whether the user's current coordinate is off the active route.
 * @param userLocation Current coordinate { x, y } in campus percentage
 * @param routePoints Sequence of route coordinates { x, y }
 * @param thresholdMeters Maximum allowed off-route deviation in meters (default 25m)
 */
export function detectOffRoute(
  userLocation: { x: number; y: number },
  routePoints: Array<{ x: number; y: number }>,
  thresholdMeters: number = 25
): boolean {
  if (!userLocation || !routePoints || routePoints.length === 0) {
    return false;
  }

  if (routePoints.length === 1) {
    const dist = euclideanDistanceMeters(
      userLocation.x,
      userLocation.y,
      routePoints[0].x,
      routePoints[0].y
    );
    return dist > thresholdMeters;
  }

  let minDistance = Infinity;

  for (let i = 0; i < routePoints.length - 1; i++) {
    const a = routePoints[i];
    const b = routePoints[i + 1];
    const dist = distancePointToSegmentMeters(
      userLocation.x,
      userLocation.y,
      a.x,
      a.y,
      b.x,
      b.y
    );
    if (dist < minDistance) {
      minDistance = dist;
    }
  }

  return minDistance > thresholdMeters;
}
