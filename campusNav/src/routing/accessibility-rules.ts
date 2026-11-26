/**
 * CampusNav Accessibility Rule Engine
 * Handles Hard Constraints, Soft Preferences, Edge Validation, and Confidence Scoring
 */
import type {
  NavigationEdge,
  AccessibilityAttributes,
  RoutingProfile,
  RoutePreferences,
  EdgeType,
} from './types';

/**
 * Validates and normalizes accessibility attributes on a navigation edge.
 * If data is missing or invalid, populates safe 'unknown' or derived defaults.
 */
export function validateAccessibilityAttributes(
  edge: Partial<NavigationEdge>
): AccessibilityAttributes {
  const isStair = edge.isStair || edge.type === 'stairs';
  const isRamp = edge.isRamp || edge.type === 'ramp';
  const isElevator = edge.isElevator || edge.type === 'elevator';

  const raw = edge.accessibility;

  const wheelchairAccessible =
    raw?.wheelchairAccessible !== undefined
      ? Boolean(raw.wheelchairAccessible)
      : isRamp || isElevator || (edge.isAccessible !== undefined ? Boolean(edge.isAccessible) : !isStair);

  const hasStairs = raw?.hasStairs !== undefined ? Boolean(raw.hasStairs) : isStair;
  const hasRamp = raw?.hasRamp !== undefined ? Boolean(raw.hasRamp) : isRamp;
  const hasElevator = raw?.hasElevator !== undefined ? Boolean(raw.hasElevator) : isElevator;

  // Clamp steepness 0-100
  let steepness: number | undefined = raw?.steepness;
  if (typeof steepness === 'number') {
    steepness = Math.max(0, Math.min(100, steepness));
  } else if (isRamp) {
    steepness = 8; // Gentle ADA ramp default (~4.8 degrees)
  } else if (isStair) {
    steepness = 70; // High incline default for stairs
  } else {
    steepness = 0; // Flat walkway
  }

  const surface = raw?.surface || (isRamp ? 'concrete' : isElevator ? 'tile' : 'paved');
  const isVerified = raw?.isVerified !== undefined ? raw.isVerified : true;

  return {
    wheelchairAccessible,
    hasStairs,
    hasRamp,
    hasElevator,
    steepness,
    surface,
    isVerified,
    tactilePaving: raw?.tactilePaving ?? (isRamp || !isStair),
    handrails: raw?.handrails ?? (isRamp || isStair),
    doorType: raw?.doorType ?? (isElevator ? 'automatic' : 'standard'),
  };
}

export interface AccessibilityRuleEngine {
  isEdgeAllowed(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): boolean;

  getEdgeCost(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): number;
}

export class CampusAccessibilityRuleEngine implements AccessibilityRuleEngine {
  /**
   * Evaluates Hard Constraints for an edge.
   * Returns false if traversing this edge violates strict user requirements.
   */
  public isEdgeAllowed(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): boolean {
    const access = edge.accessibility || validateAccessibilityAttributes(edge);
    const edgeType: EdgeType = edge.type || (access.hasStairs ? 'stairs' : access.hasRamp ? 'ramp' : access.hasElevator ? 'elevator' : 'walkway');

    const avoidStairs = prefs?.avoidStairs ?? profile.avoidStairs;
    const allowAccessibleOnly = profile.allowAccessibleEdgesOnly;
    const avoidSteep = prefs?.avoidSteepPaths ?? profile.avoidSteepPaths;
    const maxSteepness = prefs?.maxSteepnessThreshold ?? profile.maxSteepness ?? 15;

    // Hard Constraint 1: Stairs Prohibited
    if (avoidStairs) {
      if (edgeType === 'stairs' || access.hasStairs || edge.isStair) {
        return false;
      }
    }

    // Hard Constraint 2: Strictly Accessible Edges Only (Wheelchair Mode)
    if (allowAccessibleOnly) {
      if (edgeType === 'stairs' || access.hasStairs || edge.isStair) {
        return false;
      }
      // If edge is not explicitly verified wheelchair accessible, block it
      if (!access.wheelchairAccessible || edge.isAccessible === false) {
        return false;
      }
    }

    // Hard Constraint 3: Steep Paths Avoidance
    if (avoidSteep) {
      const steepness = access.steepness ?? 0;
      if (steepness > maxSteepness) {
        return false;
      }
    }

    return true;
  }

  /**
   * Computes dynamic traversal cost incorporating Soft Preferences and Modifiers.
   * Hard constraints must have already been verified by isEdgeAllowed.
   */
  public getEdgeCost(
    edge: NavigationEdge,
    profile: RoutingProfile,
    prefs?: Partial<RoutePreferences>
  ): number {
    const baseDistance = Math.max(0.1, edge.distanceMeters);
    const access = edge.accessibility || validateAccessibilityAttributes(edge);
    const edgeType: EdgeType = edge.type || (access.hasStairs ? 'stairs' : access.hasRamp ? 'ramp' : access.hasElevator ? 'elevator' : 'walkway');

    const routePreference = prefs?.routePreference || 'fastest';
    const preferRamps = prefs?.preferRamps ?? profile.preferRamps;
    const preferElevators = prefs?.preferElevators ?? profile.preferElevators;

    let costMultiplier = 1.0;

    // 1. Soft Preference: Ramp Preference Bonus
    if (preferRamps && (access.hasRamp || edgeType === 'ramp')) {
      // 20% cost reduction bonus so a slightly longer ramp is favored over an uneven path
      costMultiplier *= 0.8;
    }

    // 2. Soft Preference: Elevator Preference Bonus
    if (preferElevators && (access.hasElevator || edgeType === 'elevator')) {
      // 40% cost reduction bonus for elevators
      costMultiplier *= 0.6;
    }

    // 3. Stairs penalty (when stairs are allowed but discouraged)
    if ((access.hasStairs || edgeType === 'stairs') && !profile.avoidStairs) {
      if (profile.id === 'reduced-mobility') {
        costMultiplier *= 5.0; // severe penalty
      } else if (routePreference === 'fastest') {
        costMultiplier *= 1.2; // slight effort/vertical factor
      }
    }

    // 4. Surface Penalties (Wheelchair and mobility resistance)
    if (profile.allowAccessibleEdgesOnly || profile.id === 'reduced-mobility') {
      if (access.surface === 'gravel') costMultiplier *= 1.8;
      if (access.surface === 'grass') costMultiplier *= 2.5;
      if (access.surface === 'unknown') costMultiplier *= 1.3;
    }

    // 5. Steepness Soft Penalty
    if (access.steepness && access.steepness > 0) {
      // Gradual linear steepness resistance
      const steepnessFactor = 1 + (access.steepness / 100) * 0.4;
      costMultiplier *= steepnessFactor;
    }

    // 6. Route Preference Factor (Fastest vs Shortest)
    if (routePreference === 'shortest') {
      // Shortest mode prioritizes pure metric distance with minimal soft dampening
      return baseDistance * Math.max(0.5, costMultiplier);
    }

    // 'fastest' or 'accessible' mode
    return baseDistance * costMultiplier;
  }
}

export const defaultAccessibilityRuleEngine = new CampusAccessibilityRuleEngine();

/**
 * Computes accessibility data confidence score for a set of route edges.
 */
export function calculateAccessibilityConfidence(
  edges: NavigationEdge[]
): 'high' | 'medium' | 'low' {
  if (!edges || edges.length === 0) return 'high';

  let verifiedCount = 0;
  let unknownCount = 0;

  for (const edge of edges) {
    const access = edge.accessibility;
    if (!access || access.surface === 'unknown' || access.isVerified === false) {
      unknownCount++;
    } else {
      verifiedCount++;
    }
  }

  const ratio = verifiedCount / edges.length;
  if (ratio >= 0.95 && unknownCount === 0) return 'high';
  if (ratio >= 0.7) return 'medium';
  return 'low';
}
