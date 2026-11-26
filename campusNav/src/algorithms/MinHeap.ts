/**
 * Generic Binary Min-Heap Priority Queue
 * Used by Dijkstra and A* pathfinding algorithms for O(log V) extract-min and insert operations.
 */
export interface HeapItem<T> {
  key: number;
  value: T;
}

export class MinHeap<T> {
  private heap: HeapItem<T>[] = [];

  constructor() {}

  public get size(): number {
    return this.heap.length;
  }

  public isEmpty(): boolean {
    return this.heap.length === 0;
  }

  public peek(): HeapItem<T> | null {
    return this.heap.length > 0 ? this.heap[0] : null;
  }

  public insert(key: number, value: T): void {
    const item: HeapItem<T> = { key, value };
    this.heap.push(item);
    this.bubbleUp(this.heap.length - 1);
  }

  public extractMin(): HeapItem<T> | null {
    if (this.heap.length === 0) return null;
    if (this.heap.length === 1) return this.heap.pop()!;

    const min = this.heap[0];
    this.heap[0] = this.heap.pop()!;
    this.bubbleDown(0);
    return min;
  }

  public clear(): void {
    this.heap = [];
  }

  private bubbleUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[index].key >= this.heap[parentIndex].key) {
        break;
      }
      this.swap(index, parentIndex);
      index = parentIndex;
    }
  }

  private bubbleDown(index: number): void {
    const length = this.heap.length;
    while (true) {
      let smallest = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (leftChild < length && this.heap[leftChild].key < this.heap[smallest].key) {
        smallest = leftChild;
      }
      if (rightChild < length && this.heap[rightChild].key < this.heap[smallest].key) {
        smallest = rightChild;
      }

      if (smallest === index) {
        break;
      }

      this.swap(index, smallest);
      index = smallest;
    }
  }

  private swap(i: number, j: number): void {
    const temp = this.heap[i];
    this.heap[i] = this.heap[j];
    this.heap[j] = temp;
  }
}
