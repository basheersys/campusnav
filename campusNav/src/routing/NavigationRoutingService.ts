import type { NavigationGraph } from '../graph/NavigationGraph';
import type { RouteResult, RoutingOptions, RoutingAlgorithmType, RoutingProfile, RoutePreferenceType } from './types';
import { ROUTING_PROFILES } from './types';
import { buildNavigationGraph } from '../graph/graph-builder';
import { validateGraph } from '../graph/graph-validator';
import { getRoutingEngine } from './RoutingFactory';
import { globalRouteCache } from './route-cache';
import { CAMPUS_NAV_NODES, CAMPUS_NAV_EDGES, LOCATION_TO_NODE_MAP } from '../graph/campus-graph-data';
import { CAMPUS_LOCATIONS } from '../data/locations';
import { findNearestNode } from '../geo/nearest-node';
import { createRoutingError } from './routing-errors';
import { calculateRouteDifference } from './route-explanation';

export class NavigationRoutingService {
  private currentRequestId: number = 0;
  private currentAbortController: AbortController | null = null;

  /**
   * Resolves origin identifier (locationId or coordinate) to a graph node ID.
   */
  public resolveOriginNode(
    origin: string | { x: number; y: number; floor?: number },
    nodes: typeof CAMPUS_NAV_NODES = CAMPUS_NAV_NODES
  ): string | null {
    if (typeof origin === 'string') {
      if (LOCATION_TO_NODE_MAP[origin]) {
        return LOCATION_TO_NODE_MAP[origin];
      }
      // Check if it's already a direct node ID
      const directNode = nodes.find((n) => n.id === origin);
      if (directNode) return directNode.id;

      // Check if it matches a location in CAMPUS_LOCATIONS
      const loc = CAMPUS_LOCATIONS.find((l) => l.id === origin);
      if (loc) {
        const nearest = findNearestNode({ x: loc.coordinates.x, y: loc.coordinates.y, floor: loc.floor }, nodes);
        return nearest ? nearest.id : null;
      }
      return null;
    }

    // Origin is an arbitrary coordinate
    const nearest = findNearestNode(origin, nodes);
    return nearest ? nearest.id : null;
  }

  /**
   * Resolves destination identifier to a graph node ID.
   */
  public resolveDestinationNode(
    destination: string | { x: number; y: number; floor?: number },
    nodes: typeof CAMPUS_NAV_NODES = CAMPUS_NAV_NODES
  ): string | null {
    return this.resolveOriginNode(destination, nodes);
  }

  /**
   * Primary route calculation service method.
   */
  public async calculateRoute(
    origin: string | { x: number; y: number; floor?: number },
    destination: string | { x: number; y: number; floor?: number },
    options?: RoutingOptions
  ): Promise<RouteResult> {
    // Increment request ID and cancel previous in-flight calculation
    this.currentRequestId++;
    const requestId = this.currentRequestId;

    if (this.currentAbortController) {
      this.currentAbortController.abort();
    }
    this.currentAbortController = new AbortController();
    const abortSignal = options?.abortSignal || this.currentAbortController.signal;

    // Resolve Origin & Destination Names and Node IDs
    const startNodeId = this.resolveOriginNode(origin);
    const destNodeId = this.resolveDestinationNode(destination);

    const originLoc = typeof origin === 'string' ? CAMPUS_LOCATIONS.find((l) => l.id === origin) : null;
    const destLoc = typeof destination === 'string' ? CAMPUS_LOCATIONS.find((l) => l.id === destination) : null;

    const originIdStr = typeof origin === 'string' ? origin : 'custom-origin';
    const destIdStr = typeof destination === 'string' ? destination : 'custom-destination';

    const originName = originLoc?.name || (typeof origin === 'string' ? origin : 'Selected Map Point');
    const destinationName = destLoc?.name || (typeof destination === 'string' ? destination : 'Selected Destination');

    const profile = options?.profile || ROUTING_PROFILES.normal;
    const routePreference = options?.routePreference || 'fastest';

    if (!startNodeId) {
      return {
        id: `route-err-${Date.now()}`,
        success: false,
        algorithm: options?.algorithm || 'astar',
        profileId: profile.id,
        routePreference,
        startNodeId: '',
        destinationNodeId: destNodeId || '',
        originId: originIdStr,
        originName,
        destinationId: destIdStr,
        destinationName,
        nodeIds: [],
        edgeIds: [],
        geometry: { type: 'LineString', coordinates: [] },
        pathPoints: [],
        distanceMeters: 0,
        estimatedDurationMinutes: 0,
        estimatedDurationSeconds: 0,
        navigationSteps: [],
        isWheelchairAccessible: true,
        hasElevators: false,
        hasRamps: false,
        hasStairs: false,
        warnings: [],
        metrics: {
          algorithm: options?.algorithm || 'astar',
          nodesVisited: 0,
          edgesEvaluated: 0,
          executionTimeMs: 0,
          pathLengthMeters: 0,
        },
        error: createRoutingError('INVALID_ORIGIN', `Could not resolve origin "${originIdStr}" to a navigation node.`),
      };
    }

    if (!destNodeId) {
      return {
        id: `route-err-${Date.now()}`,
        success: false,
        algorithm: options?.algorithm || 'astar',
        profileId: profile.id,
        routePreference,
        startNodeId,
        destinationNodeId: '',
        originId: originIdStr,
        originName,
        destinationId: destIdStr,
        destinationName,
        nodeIds: [],
        edgeIds: [],
        geometry: { type: 'LineString', coordinates: [] },
        pathPoints: [],
        distanceMeters: 0,
        estimatedDurationMinutes: 0,
        estimatedDurationSeconds: 0,
        navigationSteps: [],
        isWheelchairAccessible: true,
        hasElevators: false,
        hasRamps: false,
        hasStairs: false,
        warnings: [],
        metrics: {
          algorithm: options?.algorithm || 'astar',
          nodesVisited: 0,
          edgesEvaluated: 0,
          executionTimeMs: 0,
          pathLengthMeters: 0,
        },
        error: createRoutingError('INVALID_DESTINATION', `Could not resolve destination "${destIdStr}" to a navigation node.`),
      };
    }

    // Check Cache
    const cacheKey = globalRouteCache.generateKey(startNodeId, destNodeId, options);
    const cachedResult = globalRouteCache.get(cacheKey);
    if (cachedResult && !abortSignal.aborted) {
      return {
        ...cachedResult,
        id: `route-cached-${Date.now()}`,
        originId: originIdStr,
        originName,
        destinationId: destIdStr,
        destinationName,
      };
    }

    // Build & Validate Graph with routing options
    const graph: NavigationGraph = buildNavigationGraph(CAMPUS_NAV_NODES, CAMPUS_NAV_EDGES, options);
    const validation = validateGraph(graph.nodes, graph.edges);

    if (!validation.isValid) {
      return {
        id: `route-err-graph-${Date.now()}`,
        success: false,
        algorithm: options?.algorithm || 'astar',
        profileId: profile.id,
        routePreference,
        startNodeId,
        destinationNodeId: destNodeId,
        originId: originIdStr,
        originName,
        destinationId: destIdStr,
        destinationName,
        nodeIds: [],
        edgeIds: [],
        geometry: { type: 'LineString', coordinates: [] },
        pathPoints: [],
        distanceMeters: 0,
        estimatedDurationMinutes: 0,
        estimatedDurationSeconds: 0,
        navigationSteps: [],
        isWheelchairAccessible: true,
        hasElevators: false,
        hasRamps: false,
        hasStairs: false,
        warnings: validation.warnings,
        metrics: {
          algorithm: options?.algorithm || 'astar',
          nodesVisited: 0,
          edgesEvaluated: 0,
          executionTimeMs: 0,
          pathLengthMeters: 0,
        },
        error: createRoutingError('INVALID_GRAPH', validation.errors.join(' ')),
      };
    }

    // Execute Selected Routing Engine
    const algorithm: RoutingAlgorithmType = options?.algorithm || 'astar';
    const engine = getRoutingEngine(algorithm);

    const mergedOptions: RoutingOptions = {
      ...options,
      algorithm,
      abortSignal,
      timeoutMs: options?.timeoutMs || 5000,
    };

    const routeResult = await engine.calculateRoute(
      graph,
      startNodeId,
      destNodeId,
      originIdStr,
      originName,
      destIdStr,
      destinationName,
      mergedOptions
    );

    // Race condition protection: Ignore if a newer request was dispatched
    if (requestId !== this.currentRequestId) {
      return {
        ...routeResult,
        success: false,
        error: createRoutingError('CANCELLED', 'Ignored stale route response.'),
      };
    }

    // If this is an accessible route and succeeded, compute difference vs normal route
    if (
      routeResult.success &&
      (options?.profile?.allowAccessibleEdgesOnly || options?.avoidStairs || options?.wheelchairAccessibleOnly)
    ) {
      try {
        const normalGraph = buildNavigationGraph(CAMPUS_NAV_NODES, CAMPUS_NAV_EDGES, {
          ...options,
          profile: ROUTING_PROFILES.normal,
          avoidStairs: false,
          wheelchairAccessibleOnly: false,
        });

        const normalRoute = await engine.calculateRoute(
          normalGraph,
          startNodeId,
          destNodeId,
          originIdStr,
          originName,
          destIdStr,
          destinationName,
          {
            ...options,
            profile: ROUTING_PROFILES.normal,
            avoidStairs: false,
            wheelchairAccessibleOnly: false,
          }
        );

        if (normalRoute.success && routeResult.accessibility) {
          const diff = calculateRouteDifference(normalRoute, routeResult);
          routeResult.accessibility.differenceVsNormal = diff;
        }
      } catch (e) {
        console.warn('Could not compute route difference vs normal:', e);
      }
    }

    // Cache successful route
    if (routeResult.success) {
      globalRouteCache.set(cacheKey, routeResult);
    }

    return routeResult;
  }

  /**
   * Compares A* and Dijkstra on the exact same origin & destination points.
   */
  public async compareAlgorithms(
    origin: string | { x: number; y: number; floor?: number },
    destination: string | { x: number; y: number; floor?: number },
    options?: RoutingOptions
  ): Promise<{ astar: RouteResult; dijkstra: RouteResult }> {
    const astarResult = await this.calculateRoute(origin, destination, {
      ...options,
      algorithm: 'astar',
    });

    const dijkstraResult = await this.calculateRoute(origin, destination, {
      ...options,
      algorithm: 'dijkstra',
    });

    return {
      astar: astarResult,
      dijkstra: dijkstraResult,
    };
  }

  /**
   * Compares different Routing Profiles (Normal vs Accessible vs Reduced-Mobility vs Fast).
   */
  public async compareProfiles(
    origin: string | { x: number; y: number; floor?: number },
    destination: string | { x: number; y: number; floor?: number },
    algorithm: RoutingAlgorithmType = 'astar'
  ): Promise<Record<string, RouteResult>> {
    const results: Record<string, RouteResult> = {};

    for (const [key, profile] of Object.entries(ROUTING_PROFILES)) {
      results[key] = await this.calculateRoute(origin, destination, {
        algorithm,
        profile,
        avoidStairs: profile.avoidStairs,
        wheelchairAccessibleOnly: profile.allowAccessibleEdgesOnly,
        preferElevators: profile.preferElevators,
        preferRamps: profile.preferRamps,
      });
    }

    return results;
  }

  /**
   * Clears in-flight calculation and caches.
   */
  public cancelCurrentCalculation(): void {
    if (this.currentAbortController) {
      this.currentAbortController.abort();
      this.currentAbortController = null;
    }
    this.currentRequestId++;
  }
}

export const navigationRoutingService = new NavigationRoutingService();
