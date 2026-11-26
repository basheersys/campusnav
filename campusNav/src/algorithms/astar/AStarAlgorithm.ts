import type { NavigationGraph } from '../../graph/NavigationGraph';
import type { PathfindingResult, RoutingOptions } from '../../routing/types';
import { MinHeap } from '../MinHeap';
import { heuristic } from './heuristic';
import { createRoutingError } from '../../routing/routing-errors';

export interface PathfindingAlgorithm {
  findPath(
    graph: NavigationGraph,
    startNodeId: string,
    destinationNodeId: string,
    options?: RoutingOptions
  ): PathfindingResult;
}

export class AStarAlgorithm implements PathfindingAlgorithm {
  public findPath(
    graph: NavigationGraph,
    startNodeId: string,
    destinationNodeId: string,
    options?: RoutingOptions
  ): PathfindingResult {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

    const startNode = graph.nodeMap.get(startNodeId);
    const destNode = graph.nodeMap.get(destinationNodeId);

    // Validate nodes exist
    if (!startNode) {
      return {
        success: false,
        algorithm: 'astar',
        startNodeId,
        destinationNodeId,
        nodeIds: [],
        edgeIds: [],
        totalCostMeters: 0,
        metrics: {
          algorithm: 'astar',
          nodesVisited: 0,
          edgesEvaluated: 0,
          executionTimeMs: 0,
          pathLengthMeters: 0,
        },
        exploredNodes: [],
        error: createRoutingError('INVALID_ORIGIN', `Start node "${startNodeId}" does not exist in graph.`),
      };
    }

    if (!destNode) {
      return {
        success: false,
        algorithm: 'astar',
        startNodeId,
        destinationNodeId,
        nodeIds: [],
        edgeIds: [],
        totalCostMeters: 0,
        metrics: {
          algorithm: 'astar',
          nodesVisited: 0,
          edgesEvaluated: 0,
          executionTimeMs: 0,
          pathLengthMeters: 0,
        },
        exploredNodes: [],
        error: createRoutingError('INVALID_DESTINATION', `Destination node "${destinationNodeId}" does not exist in graph.`),
      };
    }

    // Trivial case: Start === Destination
    if (startNodeId === destinationNodeId) {
      const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
      return {
        success: true,
        algorithm: 'astar',
        startNodeId,
        destinationNodeId,
        nodeIds: [startNodeId],
        edgeIds: [],
        totalCostMeters: 0,
        metrics: {
          algorithm: 'astar',
          nodesVisited: 1,
          edgesEvaluated: 0,
          executionTimeMs: Math.max(0.01, endTime - startTime),
          pathLengthMeters: 0,
          graphNodeCount: graph.nodes.length,
          graphEdgeCount: graph.edges.length,
        },
        exploredNodes: [startNodeId],
      };
    }

    // A* Data Structures
    const openHeap = new MinHeap<string>();
    const gScore = new Map<string, number>();
    const fScore = new Map<string, number>();
    const cameFrom = new Map<string, { nodeId: string; edgeId: string; distanceMeters: number }>();
    const closedSet = new Set<string>();
    const exploredNodes: string[] = [];

    let edgesEvaluated = 0;
    const timeoutLimitMs = options?.timeoutMs || 5000;
    const abortSignal = options?.abortSignal;

    // Initialize start node
    const startH = heuristic(startNode, destNode);
    gScore.set(startNodeId, 0);
    fScore.set(startNodeId, startH);
    openHeap.insert(startH, startNodeId);

    let foundDestination = false;

    while (!openHeap.isEmpty()) {
      // Check cancellation and timeout
      if (abortSignal?.aborted) {
        return {
          success: false,
          algorithm: 'astar',
          startNodeId,
          destinationNodeId,
          nodeIds: [],
          edgeIds: [],
          totalCostMeters: 0,
          metrics: {
            algorithm: 'astar',
            nodesVisited: closedSet.size,
            edgesEvaluated,
            executionTimeMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime,
            pathLengthMeters: 0,
          },
          exploredNodes,
          error: createRoutingError('CANCELLED', 'Calculation was cancelled by user.'),
        };
      }

      const currentTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (currentTime - startTime > timeoutLimitMs) {
        return {
          success: false,
          algorithm: 'astar',
          startNodeId,
          destinationNodeId,
          nodeIds: [],
          edgeIds: [],
          totalCostMeters: 0,
          metrics: {
            algorithm: 'astar',
            nodesVisited: closedSet.size,
            edgesEvaluated,
            executionTimeMs: currentTime - startTime,
            pathLengthMeters: 0,
          },
          exploredNodes,
          error: createRoutingError('TIMEOUT', `A* path search timed out after ${timeoutLimitMs}ms.`),
        };
      }

      const current = openHeap.extractMin();
      if (!current) break;

      const currentId = current.value;

      if (closedSet.has(currentId)) {
        continue;
      }

      closedSet.add(currentId);
      exploredNodes.push(currentId);

      // Destination reached!
      if (currentId === destinationNodeId) {
        foundDestination = true;
        break;
      }

      const currentG = gScore.get(currentId) ?? Infinity;
      const neighbors = graph.adjacency.get(currentId) || [];

      for (const edge of neighbors) {
        edgesEvaluated++;
        const neighborId = edge.targetNodeId;

        if (closedSet.has(neighborId)) {
          continue;
        }

        const neighborNode = graph.nodeMap.get(neighborId);
        if (!neighborNode) continue;

        // Weight validation (negative weight guard)
        if (edge.weight < 0) {
          return {
            success: false,
            algorithm: 'astar',
            startNodeId,
            destinationNodeId,
            nodeIds: [],
            edgeIds: [],
            totalCostMeters: 0,
            metrics: {
              algorithm: 'astar',
              nodesVisited: closedSet.size,
              edgesEvaluated,
              executionTimeMs: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - startTime,
              pathLengthMeters: 0,
            },
            exploredNodes,
            error: createRoutingError('NEGATIVE_WEIGHT', `Negative edge weight detected on edge ${edge.edgeId}.`),
          };
        }

        const tentativeG = currentG + edge.weight;
        const neighborCurrentG = gScore.get(neighborId) ?? Infinity;

        if (tentativeG < neighborCurrentG) {
          cameFrom.set(neighborId, {
            nodeId: currentId,
            edgeId: edge.edgeId,
            distanceMeters: edge.originalDistanceMeters,
          });
          gScore.set(neighborId, tentativeG);

          const h = heuristic(neighborNode, destNode);
          const f = tentativeG + h;
          fScore.set(neighborId, f);

          openHeap.insert(f, neighborId);
        }
      }
    }

    const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const executionTimeMs = Math.max(0.01, endTime - startTime);

    if (!foundDestination) {
      const isAccessibleMode =
        options?.profile?.allowAccessibleEdgesOnly ||
        options?.profile?.avoidStairs ||
        options?.wheelchairAccessibleOnly ||
        options?.avoidStairs;

      return {
        success: false,
        algorithm: 'astar',
        startNodeId,
        destinationNodeId,
        nodeIds: [],
        edgeIds: [],
        totalCostMeters: 0,
        metrics: {
          algorithm: 'astar',
          nodesVisited: closedSet.size,
          edgesEvaluated,
          executionTimeMs,
          pathLengthMeters: 0,
          graphNodeCount: graph.nodes.length,
          graphEdgeCount: graph.edges.length,
        },
        exploredNodes,
        error: isAccessibleMode
          ? createRoutingError(
              'NO_ACCESSIBLE_ROUTE',
              `No barrier-free accessible path exists between ${startNodeId} and ${destinationNodeId}.`,
              true,
              true
            )
          : createRoutingError('NO_PATH', `No walkable path found between ${startNodeId} and ${destinationNodeId}.`),
      };
    }

    // Reconstruct Path
    const nodeIds: string[] = [];
    const edgeIds: string[] = [];
    let totalDistanceMeters = 0;
    let curr: string | null = destinationNodeId;

    while (curr && cameFrom.has(curr)) {
      nodeIds.unshift(curr);
      const prev: { nodeId: string; edgeId: string; distanceMeters: number } = cameFrom.get(curr)!;
      edgeIds.unshift(prev.edgeId);
      totalDistanceMeters += prev.distanceMeters;
      curr = prev.nodeId;
    }
    if (curr) {
      nodeIds.unshift(curr);
    }

    return {
      success: true,
      algorithm: 'astar',
      startNodeId,
      destinationNodeId,
      nodeIds,
      edgeIds,
      totalCostMeters: Math.round(totalDistanceMeters * 10) / 10,
      metrics: {
        algorithm: 'astar',
        nodesVisited: closedSet.size,
        edgesEvaluated,
        executionTimeMs: Math.round(executionTimeMs * 100) / 100,
        pathLengthMeters: Math.round(totalDistanceMeters * 10) / 10,
        graphNodeCount: graph.nodes.length,
        graphEdgeCount: graph.edges.length,
      },
      exploredNodes,
    };
  }
}
