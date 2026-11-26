export interface DijkstraNodeState {
  nodeId: string;
  distance: number;
  parent: string | null;
  edgeId: string | null;
}
