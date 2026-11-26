import type { NavigationGraph } from '../graph/NavigationGraph';

export interface ReconstructedPath {
  nodeIds: string[];
  edgeIds: string[];
  totalDistanceMeters: number;
}

/**
 * Reconstructs the node sequence and edge sequence from the predecessor map.
 */
export function reconstructPath(
  cameFrom: Map<string, { nodeId: string; edgeId: string; distanceMeters: number }>,
  startNodeId: string,
  destinationNodeId: string,
  _graph: NavigationGraph
): ReconstructedPath {
  if (startNodeId === destinationNodeId) {
    return {
      nodeIds: [startNodeId],
      edgeIds: [],
      totalDistanceMeters: 0,
    };
  }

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
    nodeIds,
    edgeIds,
    totalDistanceMeters: Math.round(totalDistanceMeters * 10) / 10,
  };
}
