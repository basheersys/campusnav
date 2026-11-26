/**
 * CampusNav Route Explanation & Comparison Engine
 * Produces deterministic, accessibility-aware route explanations and difference metrics.
 */
import type {
  RouteResult,
  RoutingProfile,
  RoutePreferences,
  RouteDifferenceVsNormal,
} from './types';

/**
 * Generates a concise, deterministic explanation for a calculated route.
 */
export function generateRouteExplanation(
  route: RouteResult,
  profile: RoutingProfile,
  prefs?: Partial<RoutePreferences>
): string {
  if (!route.success) {
    return 'Route calculation failed or no traversable path exists.';
  }

  const isAccessible = profile.allowAccessibleEdgesOnly || profile.avoidStairs || prefs?.avoidStairs;
  const usesElevators = route.hasElevators;
  const usesRamps = route.hasRamps;
  const hasStairs = route.hasStairs;

  const parts: string[] = [];

  if (isAccessible) {
    parts.push('This barrier-free route avoids all stairs');
    if (usesElevators && usesRamps) {
      parts.push('and utilizes dedicated access ramps and elevator shafts for multi-floor transit.');
    } else if (usesElevators) {
      parts.push('and uses accessible elevator bays for vertical movement.');
    } else if (usesRamps) {
      parts.push('and utilizes low-incline accessibility ramps.');
    } else {
      parts.push('along flat, level campus walkways.');
    }
  } else if (profile.id === 'reduced-mobility') {
    parts.push('This gentle mobility route avoids staircases and minimizes steep inclines for comfortable walking.');
  } else if (prefs?.routePreference === 'shortest') {
    parts.push('This route minimizes overall walking distance along the shortest available paths.');
  } else {
    parts.push('Standard campus walking route along main concourses, walkways, and stairwells.');
  }

  if (hasStairs && !isAccessible) {
    parts.push('Note: This route includes stair sections.');
  }

  return parts.join(' ');
}

/**
 * Calculates physical and temporal differences between a normal route and an accessible route.
 */
export function calculateRouteDifference(
  normalRoute: RouteResult,
  accessibleRoute: RouteResult
): RouteDifferenceVsNormal | undefined {
  if (!normalRoute.success || !accessibleRoute.success) {
    return undefined;
  }

  const distDiff = Math.max(0, accessibleRoute.distanceMeters - normalRoute.distanceMeters);
  const timeDiff = Math.max(0, accessibleRoute.estimatedDurationSeconds - normalRoute.estimatedDurationSeconds);

  // Count stair steps in normal route
  const normalStairsCount = normalRoute.navigationSteps.filter(
    (s) => s.type === 'stairs_up' || s.type === 'stairs_down' || s.movementType === 'stairs_up' || s.movementType === 'stairs_down'
  ).length;

  const accessibleRamps = accessibleRoute.navigationSteps.filter(
    (s) => s.type === 'ramp_up' || s.type === 'ramp_down'
  ).length;

  const accessibleElevators = accessibleRoute.navigationSteps.filter(
    (s) => s.type === 'elevator_up' || s.type === 'elevator_down'
  ).length;

  return {
    distanceDiffMeters: Math.round(distDiff),
    durationDiffSeconds: Math.round(timeDiff),
    stairsAvoidedCount: normalStairsCount,
    extraRampsCount: accessibleRamps,
    extraElevatorsCount: accessibleElevators,
  };
}
