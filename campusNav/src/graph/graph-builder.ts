import type {
  NavigationNode,
  NavigationEdge,
  NavigationGraph,
  GraphAdjacencyEdge,
} from './NavigationGraph';
import type { RoutingOptions, EdgeType } from '../routing/types';
import { ROUTING_PROFILES } from '../routing/types';
import { CAMPUS_NAV_NODES, CAMPUS_NAV_EDGES } from './campus-graph-data';
import { defaultRoutingCostProvider } from '../routing/RoutingCostProvider';
import { validateAccessibilityAttributes } from '../routing/accessibility-rules';

let cachedDefaultGraph: NavigationGraph | null = null;

/**
 * Builds an optimized adjacency representation of the Navigation Graph.
 * Handles bidirectional and directed edges, accessibility weight penalties, and elevator/ramp flags.
 */
export function buildNavigationGraph(
  nodes: NavigationNode[] = CAMPUS_NAV_NODES,
  edges: NavigationEdge[] = CAMPUS_NAV_EDGES,
  options?: RoutingOptions
): NavigationGraph {
  const nodeMap = new Map<string, NavigationNode>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  const edgeMap = new Map<string, NavigationEdge>();
  for (const edge of edges) {
    edgeMap.set(edge.id, edge);
  }

  const adjacency = new Map<string, GraphAdjacencyEdge[]>();
  for (const node of nodes) {
    adjacency.set(node.id, []);
  }

  const profile = options?.profile || ROUTING_PROFILES.normal;
  const prefs = {
    profile,
    routePreference: options?.routePreference || 'fastest',
    avoidStairs: options?.avoidStairs ?? (options?.wheelchairAccessibleOnly || profile.avoidStairs),
    preferRamps: options?.preferRamps ?? profile.preferRamps,
    preferElevators: options?.preferElevators ?? profile.preferElevators,
    avoidSteepPaths: options?.avoidSteepPaths ?? profile.avoidSteepPaths,
    maxSteepnessThreshold: options?.maxSteepnessThreshold ?? profile.maxSteepness,
    walkingSpeedMetersPerSecond: options?.walkingSpeedMetersPerSecond ?? profile.walkingSpeedMetersPerSecond,
  };

  for (const edge of edges) {
    const access = edge.accessibility || validateAccessibilityAttributes(edge);
    const edgeType: EdgeType =
      edge.type ||
      (access.hasStairs
        ? 'stairs'
        : access.hasRamp
        ? 'ramp'
        : access.hasElevator
        ? 'elevator'
        : 'walkway');

    // Check if traversable with selected options
    if (options && !defaultRoutingCostProvider.isTraversable(edge, profile, prefs)) {
      continue;
    }

    const weight = options
      ? defaultRoutingCostProvider.getCost(edge, profile, prefs)
      : Math.max(0.1, edge.distanceMeters);

    const direction = edge.direction || 'bidirectional';

    const isStair = access.hasStairs || edgeType === 'stairs' || !!edge.isStair;
    const isRamp = access.hasRamp || edgeType === 'ramp' || !!edge.isRamp;
    const isElevator = access.hasElevator || edgeType === 'elevator' || !!edge.isElevator;
    const isAccessible = access.wheelchairAccessible && !isStair;

    // Forward edge (from -> to)
    if (direction === 'bidirectional' || direction === 'forward') {
      const adjList = adjacency.get(edge.from);
      if (adjList) {
        adjList.push({
          edgeId: edge.id,
          sourceNodeId: edge.from,
          targetNodeId: edge.to,
          weight,
          originalDistanceMeters: edge.distanceMeters,
          type: edgeType,
          accessibility: access,
          isRamp,
          isElevator,
          isStair,
          isAccessible,
          movementType: edge.movementType || 'straight',
          instruction: edge.instruction || 'Continue along walkway.',
          spokenCue: edge.spokenCue || 'Continue forward.',
        });
      }
    }

    // Reverse edge (to -> from)
    if (direction === 'bidirectional' || direction === 'reverse') {
      const adjList = adjacency.get(edge.to);
      if (adjList) {
        const reverseMovement =
          edge.movementType === 'ramp_up'
            ? 'ramp_down'
            : edge.movementType === 'ramp_down'
            ? 'ramp_up'
            : edge.movementType === 'elevator_up'
            ? 'elevator_down'
            : edge.movementType === 'elevator_down'
            ? 'elevator_up'
            : edge.movementType === 'stairs_up'
            ? 'stairs_down'
            : edge.movementType === 'stairs_down'
            ? 'stairs_up'
            : edge.movementType === 'turn_left'
            ? 'turn_right'
            : edge.movementType === 'turn_right'
            ? 'turn_left'
            : edge.movementType || 'straight';

        adjList.push({
          edgeId: `${edge.id}-rev`,
          sourceNodeId: edge.to,
          targetNodeId: edge.from,
          weight,
          originalDistanceMeters: edge.distanceMeters,
          type: edgeType,
          accessibility: access,
          isRamp,
          isElevator,
          isStair,
          isAccessible,
          movementType: reverseMovement,
          instruction: edge.instruction || 'Continue along walkway.',
          spokenCue: edge.spokenCue || 'Continue forward.',
        });
      }
    }
  }

  return {
    nodes,
    edges,
    nodeMap,
    edgeMap,
    adjacency,
  };
}

/**
 * Returns cached singleton default campus navigation graph.
 */
export function getDefaultCampusGraph(): NavigationGraph {
  if (!cachedDefaultGraph) {
    cachedDefaultGraph = buildNavigationGraph(CAMPUS_NAV_NODES, CAMPUS_NAV_EDGES);
  }
  return cachedDefaultGraph;
}

/**
 * Clear cached default graph (useful during runtime reconfiguration or tests).
 */
export function clearDefaultCampusGraphCache(): void {
  cachedDefaultGraph = null;
}
