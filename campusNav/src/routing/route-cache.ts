import type { RouteResult, RoutingOptions } from './types';

interface CacheEntry {
  result: RouteResult;
  timestamp: number;
}

export class RouteCache {
  private cache = new Map<string, CacheEntry>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries: number = 100, ttlMs: number = 300000) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  public generateKey(
    startNodeId: string,
    destinationNodeId: string,
    options?: RoutingOptions
  ): string {
    const algo = options?.algorithm || 'astar';
    const profileId = options?.profile?.id || 'normal';
    const pref = options?.routePreference || 'fastest';
    const wheelchair = options?.wheelchairAccessibleOnly ? '1' : '0';
    const stairs = options?.avoidStairs ? '1' : '0';
    const elevators = options?.preferElevators ? '1' : '0';
    const ramps = options?.preferRamps ? '1' : '0';
    const steep = options?.avoidSteepPaths ? '1' : '0';

    return `${algo}:${startNodeId}:${destinationNodeId}:${profileId}:${pref}:wc${wheelchair}:st${stairs}:el${elevators}:rm${ramps}:sp${steep}`;
  }

  public get(key: string): RouteResult | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() - entry.timestamp > this.ttlMs) {
      this.cache.delete(key);
      return null;
    }

    return entry.result;
  }

  public set(key: string, result: RouteResult): void {
    if (this.cache.size >= this.maxEntries) {
      // Evict oldest entry
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    this.cache.set(key, {
      result,
      timestamp: Date.now(),
    });
  }

  public clear(): void {
    this.cache.clear();
  }

  public get size(): number {
    return this.cache.size;
  }
}

export const globalRouteCache = new RouteCache();
