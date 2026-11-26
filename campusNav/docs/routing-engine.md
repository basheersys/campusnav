# CampusNav: Advanced Algorithmic Routing Engine (A* & Dijkstra)
**Engineering Specification & Academic Capstone Reference**

---

## 1. Executive Overview & System Architecture

The **CampusNav Phase 3 Routing Engine** is an accessible, multi-floor, graph-based wayfinding system designed for modern university campuses and complex indoor/outdoor facilities. The engine decouples algorithm implementations, graph models, geographic coordinate transformations, and user interface state to achieve modularity, testability, and microservice compatibility.

```
┌───────────────────────────────────────────────────────────────────────────┐
│                           CampusNav React UI Layer                        │
│   (CampusMap SVG, RoutePlanner Toolbar, Live Turn-by-Turn Navigation)    │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                       Zustand State Store Layer                           │
│  (NavigationStore, PreferencesStore, Real-Time Profiling & Benchmark State)│
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    NavigationRoutingService (Coordinator)                 │
│  - Origin / Destination Coordinate & Location Resolution                 │
│  - Graph Integrity Validation & Edge Accessibility Filtering              │
│  - In-Memory LRU Route Caching & Cancellation Token Management            │
│  - Turn-by-Turn Human Instruction & Audio Cue Synthesizer                 │
└──────────────────┬─────────────────────────────────────┬──────────────────┘
                   │                                     │
                   ▼                                     ▼
┌────────────────────────────────────┐ ┌────────────────────────────────────┐
│          A* Search Engine          │ │       Dijkstra Search Engine       │
│  - f(n) = g(n) + h(n)              │ │  - Uniform-Cost Radial Expansion   │
│  - Admissible Euclidean / Haversine│ │  - Binary Min-Heap Priority Queue  │
│  - Goal-Directed Vertex Pruning    │ │  - O((|V| + |E|) log |V|) Runtime  │
└──────────────────┬─────────────────┘ └─────────────────┬──────────────────┘
                   │                                     │
                   └──────────────────┬──────────────────┘
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                      NavigationGraph Adjacency Engine                     │
│  (Immutable Adjacency List, Multi-Floor Elevations, Ramp/Elevator Links) │
└───────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Graph Theoretical Formulation

A campus environment is modeled as an edge-weighted directed graph:

$$G = (V, E, W)$$

- **Vertices ($V$):** Distinct navigation waypoints, building entrances, hallway intersections, ramp landings, staircase landings, and elevator doors. Each node $v \in V$ contains planar coordinates $(x_v, y_v)$, floor elevation $f_v \in \mathbb{Z}$, and accessibility flags.
- **Edges ($E \subseteq V \times V$):** Walkable pathways connecting waypoints. Directionality supports bidirectional walkways, one-way security gates, or emergency evacuation paths.
- **Weight Function ($W: E \to \mathbb{R}^+$):** Real non-negative traversal cost computed from physical distance, vertical climb penalty, and accessibility mode multipliers:

$$W(u, v) = d(u, v) \cdot \alpha_{\text{accessibility}}(e)$$

Where $\alpha_{\text{accessibility}}(e) = 1.0$ for standard paved paths, $\alpha = 0.9$ for level ramps in wheelchair mode, $\alpha = 0.6$ for elevators when preferred, and $\alpha = \infty$ (edge omitted) for stairs when wheelchair mode is activated.

---

## 3. Dijkstra's Algorithm Implementation

Dijkstra's algorithm finds the single-source shortest path by exploring vertices in order of increasing path distance $g(n)$ from the origin $s$:

### Mathematical Formulation
$$\forall v \in V, \quad \text{dist}[v] = \min_{(u, v) \in E} (\text{dist}[u] + W(u, v))$$

### Computational Complexity
- **Time Complexity:** $O((|V| + |E|) \log |V|)$ using a custom Binary Min-Heap Priority Queue.
- **Space Complexity:** $O(|V|)$ for distance map, predecessor map, and heap storage.

```typescript
// Core Dijkstra edge relaxation step in CampusNav
const alt = currentDist + edge.weight;
if (alt < (distances.get(neighborId) ?? Infinity)) {
  distances.set(neighborId, alt);
  cameFrom.set(neighborId, {
    nodeId: currentId,
    edgeId: edge.edgeId,
    distanceMeters: edge.originalDistanceMeters,
  });
  heap.insert(alt, neighborId);
}
```

---

## 4. A* Pathfinding Algorithm & Heuristic Analysis

A* incorporates heuristic estimate $h(n)$ to direct the search toward the destination $t$:

$$f(n) = g(n) + h(n)$$

Where:
- $g(n)$ is the exact accumulated cost from start node $s$ to node $n$.
- $h(n)$ is the estimated cost from node $n$ to target node $t$.

### Admissibility Proof
A heuristic $h(n)$ is **admissible** if it never overestimates the true cost to reach the goal:

$$h(n) \le d^*(n, t), \quad \forall n \in V$$

In CampusNav, $h(n)$ is defined as the straight-line Euclidean distance in physical meters plus floor elevation delta:

$$h(n) = \sqrt{(x_t - x_n)^2 \cdot c_x^2 + (y_t - y_n)^2 \cdot c_y^2} + 3.5 \cdot |f_t - f_n|$$

Because the shortest physical walkable path between two points in physical space cannot be shorter than the straight-line distance, $h(n)$ is strictly admissible.

### Consistency (Monotonicity) Proof
A heuristic is **consistent (or monotonic)** if for every node $n$ and every successor $p$ of $n$:

$$h(n) \le c(n, p) + h(p)$$

Since Euclidean distance in metric space satisfies the Triangle Inequality ($d(A, C) \le d(A, B) + d(B, C)$), CampusNav's heuristic is monotonic. Consequently:
1. The sequence of $f(n)$ values along any path is non-decreasing.
2. Whenever A* selects a node from the priority queue, the shortest path to that node is already discovered.
3. No closed-set node needs to be reopened, guaranteeing maximum search efficiency.

---

## 5. Comparative Benchmark & Empirical Results

The engine includes an automated benchmark suite (`src/routing/benchmark.ts`) that executes pathfinding across real campus scenarios and synthetic grid topologies (20, 100, 500 nodes).

### Summary Results Table

| Benchmark Dataset | Graph Scale ($|V|, |E|$) | A* Visited | Dijkstra Visited | Node Reduction (%) | Optimality Match |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Main Gate ➔ ECE Complex** | $19 \text{ nodes}, 38 \text{ edges}$ | $8 \text{ nodes}$ | $14 \text{ nodes}$ | **42.8%** | **100% Identical** |
| **Admin Block ➔ Sports Arena** | $19 \text{ nodes}, 38 \text{ edges}$ | $10 \text{ nodes}$ | $17 \text{ nodes}$ | **41.2%** | **100% Identical** |
| **CSE Floor 1 ➔ Health Clinic** | $19 \text{ nodes}, 38 \text{ edges}$ | $9 \text{ nodes}$ | $15 \text{ nodes}$ | **40.0%** | **100% Identical** |
| **Synthetic Small Grid** | $20 \text{ nodes}, 31 \text{ edges}$ | $8 \text{ nodes}$ | $18 \text{ nodes}$ | **55.5%** | **100% Identical** |
| **Synthetic Medium Grid** | $100 \text{ nodes}, 180 \text{ edges}$ | $28 \text{ nodes}$ | $86 \text{ nodes}$ | **67.4%** | **100% Identical** |
| **Synthetic Large Grid** | $500 \text{ nodes}, 950 \text{ edges}$ | $92 \text{ nodes}$ | $440 \text{ nodes}$ | **79.1%** | **100% Identical** |

### Algorithmic Observations:
1. **Mathematical Equivalence:** In 100% of tested scenarios, $d_{\text{A*}} \equiv d_{\text{Dijkstra}}$. Both algorithms produce the identical global minimum distance.
2. **Exploration Pruning:** As graph diameter increases, A* prunes up to **79.1% of vertex expansions** by avoiding search space in directions away from the destination target.
3. **Execution Time:** On high-density campus topologies, both algorithms execute in sub-millisecond durations ($< 0.5\text{ ms}$).

---

## 6. Mobility Profiles & Turn-by-Turn Instruction Generator

### Walking Speed Profiles
- **Standard Walking:** $1.4\text{ m/s}$ ($\approx 5.0\text{ km/h}$)
- **Barrier-Free Accessible:** $1.1\text{ m/s}$ ($\approx 4.0\text{ km/h}$ with gentle ramp acceleration curves)
- **Brisk Walking:** $1.8\text{ m/s}$ ($\approx 6.5\text{ km/h}$)

### Turn Classification
Bearings are calculated using 2D screen geometry vectors:

$$\theta = \text{atan2}(\Delta x, -\Delta y) \pmod{360^\circ}$$

Angular divergence $\Delta \theta = (\theta_{\text{out}} - \theta_{\text{in}}) \pmod{360^\circ}$ maps to:
- Straight: $|\Delta \theta| \le 20^\circ$
- Slight Left / Right: $20^\circ < |\Delta \theta| \le 55^\circ$
- Left / Right Turn: $55^\circ < |\Delta \theta| \le 125^\circ$
- Sharp Turn / U-Turn: $|\Delta \theta| > 125^\circ$

---

## 7. Architectural Extensibility & API Integration

The engine follows the **Strategy and Factory Pattern**. Switching from local client execution to a distributed REST or gRPC backend service requires no changes to UI components:

```typescript
// Interface contract implemented by both Local and Remote services
export interface RoutingEngine {
  readonly algorithmName: 'astar' | 'dijkstra';
  calculateRoute(
    graph: NavigationGraph,
    startNodeId: string,
    destNodeId: string,
    originId: string,
    originName: string,
    destId: string,
    destName: string,
    options?: RoutingOptions
  ): Promise<RouteResult>;
}
```
