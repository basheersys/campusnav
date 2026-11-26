# CampusNav

CampusNav is an SR University ECE capstone prototype for helping visitors get from a campus entrance to a building or room. The visitor app includes a searchable 2D map, indoor and outdoor directions, a 3D building view, and a panorama tour. A* is the default routing algorithm. Dijkstra provides a comparison on the same campus graph.

## Run locally

From the repository directory, use Bun 1.3.11 and Node.js 22.22.0 (the versions used to verify this setup). The React and Vite app reads campus data from the repository and runs without API keys, a database, or an environment file.

```sh
bun install --frozen-lockfile
bun run dev
```

Open the local address printed by Vite, normally `http://localhost:3000`. Choose the starting building and destination in **Campus Directions**. Under **Options**, enable wheelchair-accessible routing to try a step-free path.

## Verify the project

```sh
bun run lint
bun test
bun run build
bun run preview
```

The lint command runs the TypeScript checker. The routing tests compare both algorithms across the ten demo locations and check the elevator route to the first-floor CSE destination. The build writes the production site to `dist/`. Preview serves that build, normally at `http://localhost:4173`.

## QR signs and offline use

A sign can encode the visitor app URL with a known location ID in the `origin` query parameter. Try `http://localhost:4173/?origin=loc-central-library` in the preview. The route planner starts at the library and waits for a destination. An unrecognized ID leaves the origin open for manual selection. For a physical sign, encode the same path on a visitor-reachable HTTPS host. Visitors open the link using their phone’s camera. Location IDs are in [the location directory](src/data/locations.ts).

To check offline navigation, open the production preview once while online. In Chrome DevTools, wait for the service worker under **Application → Service workers** to activate. Switch the network to **Offline**, reload the page, and choose a destination. The map, campus graph, and route instructions are bundled locally. External panorama photos and the Google Maps embed require a connection. The development server uses hot reload and the production preview uses the service worker.

## Capstone scope

| Area from the abstract | Current implementation | Work needed for campus use |
| --- | --- | --- |
| Mapping and accessible routing | Ten demo destinations, floor views, graph search, step-free options and English speech cues | Survey real entrances, rooms, ramps, lifts and path lengths. Verify routes on site and translate visitor instructions. |
| QR and visual orientation | Location links, schematic 3D buildings and a tour with sample photographs | Publish the visitor URL, place verified signs and capture real equirectangular panoramas. |
| Facilities, events and closures | Visitors can search the bundled location directory | Add purpose-based destinations, events, parking records and temporary route restrictions. |
| Emergency assistance | Sample contact directory, assembly-point descriptions and a local SOS drill | Obtain campus-approved contacts and evacuation paths. A live dispatch service requires an operational integration. |
| Administration and analytics | The project stores campus records in TypeScript files | Add authenticated editing, persistent data, visitor feedback and navigation analytics. |
| Offline access | Production builds cache the app, map and routing data after the first online visit | Test on visitor devices and update the deployed build when campus data changes. |

The campus selector includes example sites. The routing dataset represents a single demonstration campus. Treat the emergency contacts, accessibility information and assembly points as sample data pending campus verification.

## Where to make changes

- [Campus locations](src/data/locations.ts) and [panorama scenes](src/data/panoramas.ts) hold the visitor-facing content.
- [Campus graph](src/graph/campus-graph-data.ts) defines nodes, edges, distances, floor transitions and location mappings.
- [Navigation routing service](src/routing/NavigationRoutingService.ts) connects the graph to the [route planner](src/components/routing/RoutePlanner.tsx).
- [Routing tests](tests/routing.test.ts) exercise the same routing service the visitor app uses.
