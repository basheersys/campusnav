import { CAMPUS_NAV_EDGES, CAMPUS_NAV_NODES } from '../../graph/campus-graph-data';

// These surroundings are illustrative. The campus paths use the same nodes as the route planner.
const nodes = new Map(CAMPUS_NAV_NODES.map((node) => [node.id, node]));
const groundEdges = CAMPUS_NAV_EDGES.filter((edge) => {
  const from = nodes.get(edge.from)!;
  const to = nodes.get(edge.to)!;
  return from.floor === 0 && to.floor === 0;
});
function edgePath(edge: (typeof groundEdges)[number]) {
  const a = nodes.get(edge.from)!;
  const b = nodes.get(edge.to)!;
  return `M${a.x * 10},${a.y * 7} L${b.x * 10},${b.y * 7}`;
}
const campusPaths = groundEdges.map(edgePath).join(' ');
const tactilePaths = groundEdges
  .filter((edge) => edge.accessibility?.tactilePaving)
  .map(edgePath)
  .join(' ');

const streets =
  'M-150 45 Q170 105 300 65 T680 25 Q875 5 1120 94 M-80 240 Q80 180 140 140 Q195 95 280 73 M110 -160 Q160 30 140 140 Q100 255 76 349 Q50 485 -50 601 M-180 615 Q106 550 232 583 Q345 605 453 651 Q590 695 790 641 Q941 599 1140 639 M770 -170 Q731 -10 827 111 Q904 203 945 300 Q1000 405 1035 725 M79 350 Q120 386 179 402 Q204 417 213 454 L232 583 M804 103 Q668 119 575 112 Q460 102 357 129 Q261 153 200 182 M945 300 Q898 318 867 349 Q839 382 853 414 Q899 486 871 575 Q854 612 813 635';
const parkTrails =
  'M324 265 Q379 257 419 277 T532 284 L587 305 M574 266 Q557 292 535 305 M104 479 Q136 446 174 436 M661 544 Q689 561 715 608 M366 429 Q418 430 446 466 T517 521 M580 132 Q634 157 685 148';
const groves = [
  [12, 122, 3, 3],
  [62, 206, 3, 3],
  [45, 287, 3, 4],
  [75, 413, 3, 2],
  [122, 540, 3, 3],
  [195, 531, 3, 2],
  [230, 113, 4, 2],
  [337, 124, 3, 3],
  [422, 100, 4, 2],
  [569, 146, 4, 2],
  [731, 119, 3, 3],
  [743, 284, 4, 2],
  [866, 251, 3, 3],
  [910, 441, 3, 4],
  [721, 433, 3, 2],
  [618, 372, 3, 3],
  [143, 301, 3, 3],
  [371, 398, 4, 2],
  [426, 473, 3, 3],
  [544, 552, 4, 3],
  [610, 619, 3, 2],
  [294, 543, 4, 2],
  [373, 575, 4, 3],
  [44, 644, 4, 2],
  [981, 203, 4, 3],
  [726, 73, 2, 2],
  [504, 251, 2, 2],
  [568, 273, 3, 2],
  [371, 218, 2, 2],
  [1023, 520, 3, 4],
];
const trees = groves.flatMap(([x, y, cols, rows], g) =>
  Array.from({ length: cols * rows }, (_, i) => ({
    x: x + (i % cols) * 14 + Math.sin(i * 8 + g) * 6,
    y: y + Math.floor(i / cols) * 12 + Math.cos(g + i * 3) * 5,
    size: 0.58 + ((i * 7 + g * 5) % 9) * 0.065,
    tone: (i + g) % 3,
  })),
);
const parcels = [
  'M-24 97 Q43 120 67 148 L40 197 -10 205Z',
  'M277 160 L360 136 390 171 355 218 297 221Z',
  'M343 263 Q385 245 430 255 L554 245 Q588 245 607 260 L577 296 416 296Z',
  'M99 405 Q151 392 179 419 L201 524 172 548 72 529Z',
  'M320 431 Q380 396 420 412 L477 457 543 523 485 563 353 542Z',
  'M533 136 Q583 123 648 128 L713 142 704 172 634 178 564 167Z',
  'M610 352 L704 349 747 405 721 455 642 441Z',
  'M735 455 Q814 436 849 465 L839 556 777 581 699 544Z',
  'M857 132 L923 158 952 261 913 281 851 218Z',
  'M304 585 Q412 574 473 621 L454 636 318 603Z',
];
const contextBlocks = [
  [50, 34, 42, 21],
  [222, 27, 67, 27],
  [399, 25, 46, 23],
  [490, 32, 54, 20],
  [680, -22, 80, 38],
  [894, 65, 85, 36],
  [930, 102, 51, 24],
  [993, 151, 38, 81],
  [970, 375, 64, 41],
  [989, 434, 55, 25],
  [27, 481, 39, 64],
  [105, 610, 61, 32],
  [188, 652, 84, 34],
  [579, 707, 112, 39],
  [58, 255, 30, 39],
  [336, 474, 32, 51],
  [690, 565, 54, 26],
  [875, 677, 56, 36],
];

export function CampusBasemap({ showAccess }: { showAccess: boolean }) {
  return (
    <g aria-hidden="true">
      <defs>
        <pattern
          id="town-grid"
          width="147"
          height="116"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(-15)"
        >
          <rect width="147" height="116" fill="var(--land)" />
          <path d="M0 0H147 M0 0V116" stroke="var(--minor-road)" strokeWidth="7" fill="none" />
          <path
            d="M15 19h34v16H15z M65 19h21v33H65z M104 29h28v17h-28z M37 80h32v19H37z M87 78h40v20H87z"
            fill="var(--town-block)"
          />
        </pattern>
        <pattern id="pitch-stripes" width="16" height="10" patternUnits="userSpaceOnUse">
          <rect width="16" height="10" fill="#92bb8b" />
          <rect width="8" height="10" fill="#9bc292" />
        </pattern>
        <g id="map-tree">
          <ellipse cx="2" cy="3" rx="9" ry="7" fill="var(--tree-shadow)" />
          <circle r="7.5" fill="currentColor" />
          <circle cx="-2.5" cy="-2.5" r="4" fill="var(--leaf-light)" opacity=".47" />
        </g>
        <path id="campus-streets" d={streets} />
        <path id="campus-walks" d={campusPaths} />
      </defs>
      <rect x="-2000" y="-1500" width="5000" height="4000" fill="url(#town-grid)" />
      <path
        d="M76 345 Q111 221 144 140 Q181 87 281 76 Q446 37 634 26 Q720 21 765 42 Q774 84 841 159 Q938 276 947 325 L1011 617 Q927 613 805 639 Q604 706 448 644 Q286 561 139 568 Q102 570 30 581Z"
        fill="var(--land)"
      />
      {parcels.map((d) => (
        <path key={d} d={d} fill="var(--grass)" />
      ))}
      <g fill="var(--town-block)" stroke="var(--block-edge)" strokeWidth="1.2">
        {contextBlocks.map(([x, y, w, h]) => (
          <rect
            key={x + ',' + y}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="2"
            transform={`rotate(-13 ${x} ${y})`}
          />
        ))}
      </g>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <use href="#campus-streets" stroke="var(--road-edge)" strokeWidth="17" />
        <use href="#campus-streets" stroke="var(--road)" strokeWidth="14" />
        <use href="#campus-walks" stroke="var(--road-edge)" strokeWidth="9" />
        <use href="#campus-walks" stroke="var(--road)" strokeWidth="7" />
        {showAccess && <path d={tactilePaths} stroke="#a76424" strokeWidth="2.5" strokeDasharray="2 4" />}
        <path d={parkTrails} stroke="var(--trail)" strokeWidth="3" strokeDasharray="3 4" />
      </g>
      <g transform="translate(720 539) rotate(16)">
        <rect
          x="-47"
          y="-22"
          width="94"
          height="44"
          rx="20"
          fill="#c6a58e"
          stroke="#b99a84"
          strokeWidth="1.5"
        />
        <rect x="-41" y="-17" width="82" height="34" rx="15" fill="none" stroke="#f3d8c1" />
        <rect
          x="-32"
          y="-13"
          width="64"
          height="26"
          fill="url(#pitch-stripes)"
          stroke="white"
          strokeWidth="1.2"
        />
        <path d="M0 -13v26" stroke="white" />
        <circle r="6" stroke="white" fill="none" />
      </g>
      <g transform="translate(812 159) rotate(-17)" fill="#a1c6a8" stroke="#f8f4de" strokeWidth="1.3">
        <rect width="48" height="24" />
        <rect x="3" y="3" width="42" height="18" />
        <path d="M24 0v24M7 12h34" />
      </g>
      {trees.map((t, i) => (
        <use
          key={i}
          href="#map-tree"
          transform={`translate(${t.x} ${t.y}) scale(${t.size})`}
          style={{ color: `var(--leaf-${t.tone})` }}
        />
      ))}
      <g className="land-label">
        <text x="477" y="281" transform="rotate(-4 477 281)">
          Central quadrangle
        </text>
        <text x="725" y="588" transform="rotate(12 725 588)">
          Sports grounds
        </text>
      </g>
      <text className="road-label" x="408" y="116" transform="rotate(-9 408 116)">
        Campus road
      </text>
    </g>
  );
}
