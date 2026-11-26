import type { NavigationGraph } from '../graph/NavigationGraph';
import type { RouteResult, RoutingOptions } from './types';

/**
 * Common Routing Engine Interface
 */
export interface RoutingEngine {
  readonly algorithmName: 'astar' | 'dijkstra';

  calculateRoute(
    graph: NavigationGraph,
    startNodeId: string,
    destinationNodeId: string,
    originId: string,
    originName: string,
    destinationId: string,
    destinationName: string,
    options?: RoutingOptions
  ): Promise<RouteResult>;
}
