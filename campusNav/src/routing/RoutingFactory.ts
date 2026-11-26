import type { RoutingAlgorithmType } from './types';
import type { RoutingEngine } from './RoutingEngine';
import { AStarRoutingEngine } from './AStarRoutingEngine';
import { DijkstraRoutingEngine } from './DijkstraRoutingEngine';

const astarEngine = new AStarRoutingEngine();
const dijkstraEngine = new DijkstraRoutingEngine();

/**
 * Factory that returns the appropriate Routing Engine instance.
 */
export function getRoutingEngine(algorithm: RoutingAlgorithmType = 'astar'): RoutingEngine {
  switch (algorithm) {
    case 'dijkstra':
      return dijkstraEngine;
    case 'astar':
    default:
      return astarEngine;
  }
}
