import type { RoutingEngine } from './RoutingEngine';
import type { NavigationGraph, NavigationEdge } from '../graph/NavigationGraph';
import type { RouteResult, RoutingOptions, RouteAccessibilityDetails } from './types';
import { ROUTING_PROFILES } from './types';
import { DijkstraAlgorithm } from '../algorithms/dijkstra/DijkstraAlgorithm';
import { buildRouteGeometry } from './route-geometry';
import { generateNavigationSteps } from './navigation-steps';
import { calculateAccessibilityConfidence } from './accessibility-rules';
import { generateRouteExplanation } from './route-explanation';

export class DijkstraRoutingEngine implements RoutingEngine {
  public readonly algorithmName = 'dijkstra' as const;
  private dijkstra = new DijkstraAlgorithm();

  public async calculateRoute(
    graph: NavigationGraph,
    startNodeId: string,
    destinationNodeId: string,
    originId: string,
    originName: string,
    destinationId: string,
    destinationName: string,
    options?: RoutingOptions
  ): Promise<RouteResult> {
    const profile = options?.profile || ROUTING_PROFILES.normal;
    const routePreference = options?.routePreference || 'fastest';

    const pathResult = this.dijkstra.findPath(graph, startNodeId, destinationNodeId, options);

    if (!pathResult.success) {
      return {
        id: `route-dijkstra-err-${Date.now()}`,
        success: false,
        algorithm: 'dijkstra',
        profileId: profile.id,
        routePreference,
        startNodeId,
        destinationNodeId,
        originId,
        originName,
        destinationId,
        destinationName,
        nodeIds: [],
        edgeIds: [],
        geometry: { type: 'LineString', coordinates: [] },
        pathPoints: [],
        distanceMeters: 0,
        estimatedDurationMinutes: 0,
        estimatedDurationSeconds: 0,
        navigationSteps: [],
        isWheelchairAccessible: false,
        hasElevators: false,
        hasRamps: false,
        hasStairs: false,
        warnings: [],
        metrics: pathResult.metrics,
        exploredNodes: pathResult.exploredNodes,
        error: pathResult.error,
      };
    }

    const { geometry, pathPoints } = buildRouteGeometry(pathResult.nodeIds, graph);
    const navigationSteps = generateNavigationSteps(
      pathResult.nodeIds,
      pathResult.edgeIds,
      originName,
      destinationName,
      graph,
      profile
    );

    const walkingSpeed = options?.walkingSpeedMetersPerSecond || profile.walkingSpeedMetersPerSecond || 1.4;
    const estimatedDurationSeconds = Math.max(15, Math.round(pathResult.totalCostMeters / walkingSpeed));
    const estimatedDurationMinutes = Math.max(1, Math.ceil(estimatedDurationSeconds / 60));

    // Analyze accessibility characteristics
    let hasElevators = false;
    let hasRamps = false;
    let hasStairs = false;
    let stairsCount = 0;
    let rampsCount = 0;
    let elevatorsCount = 0;

    const routeEdges: NavigationEdge[] = [];
    for (const edgeId of pathResult.edgeIds) {
      const cleanEdgeId = edgeId.replace('-rev', '');
      const edge = graph.edgeMap.get(cleanEdgeId);
      if (edge) routeEdges.push(edge);
    }

    for (const step of navigationSteps) {
      if (step.movementType === 'elevator_up' || step.movementType === 'elevator_down') {
        hasElevators = true;
        elevatorsCount++;
      }
      if (step.movementType === 'ramp_up' || step.movementType === 'ramp_down') {
        hasRamps = true;
        rampsCount++;
      }
      if (step.movementType === 'stairs_up' || step.movementType === 'stairs_down') {
        hasStairs = true;
        stairsCount++;
      }
    }

    const warnings: string[] = [];
    if (options?.wheelchairAccessibleOnly && hasStairs) {
      warnings.push('Warning: Route contains stairs and is not fully barrier-free.');
    }
    if (!options?.wheelchairAccessibleOnly && hasStairs) {
      warnings.push('Route includes stairways. Switch to Accessible Mode for ramp/elevator routing.');
    }

    const accessibilityConfidence = calculateAccessibilityConfidence(routeEdges);

    const preliminaryResult: RouteResult = {
      id: `route-dijkstra-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      success: true,
      algorithm: 'dijkstra',
      profileId: profile.id,
      routePreference,
      startNodeId,
      destinationNodeId,
      originId,
      originName,
      destinationId,
      destinationName,
      nodeIds: pathResult.nodeIds,
      edgeIds: pathResult.edgeIds,
      geometry,
      pathPoints,
      distanceMeters: Math.round(pathResult.totalCostMeters),
      estimatedDurationMinutes,
      estimatedDurationSeconds,
      navigationSteps,
      isWheelchairAccessible: !hasStairs,
      hasElevators,
      hasRamps,
      hasStairs,
      warnings,
      metrics: pathResult.metrics,
      exploredNodes: pathResult.exploredNodes,
    };

    const explanation = generateRouteExplanation(preliminaryResult, profile, options);

    const accessibilityDetails: RouteAccessibilityDetails = {
      avoidsStairs: !hasStairs,
      usesRamps: hasRamps,
      usesElevators: hasElevators,
      accessibilityConfidence,
      stairsCount,
      rampsCount,
      elevatorsCount,
      unknownSegmentsCount: routeEdges.filter((e) => !e.accessibility || e.accessibility.surface === 'unknown').length,
      verifiedSegmentsCount: routeEdges.filter((e) => e.accessibility?.isVerified).length,
      explanation,
    };

    return {
      ...preliminaryResult,
      accessibility: accessibilityDetails,
    };
  }
}
