import type { NavigationNode } from '../../graph/NavigationGraph';

export interface AStarNodeState {
  nodeId: string;
  gScore: number;
  hScore: number;
  fScore: number;
  parent: string | null;
  edgeId: string | null;
}

export type HeuristicFunction = (
  currentNode: NavigationNode,
  destinationNode: NavigationNode
) => number;
