import React, { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  BookOpen,
  Box,
  CirclePlus,
  Dumbbell,
  ExternalLink,
  GraduationCap,
  Grid2X2,
  HeartPulse,
  Landmark,
  LocateFixed,
  MapPin,
  Microscope,
  Minus,
  Plus,
  ScanEye,
  Theater,
  Trees,
  Utensils,
} from 'lucide-react';
import { CAMPUS_NAV_NODES, LOCATION_TO_NODE_MAP } from '../../graph/campus-graph-data';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';
import { usePreferencesStore } from '../../stores/preferences-store';
import { FloorSelector } from './FloorSelector';
import { CampusBasemap } from './CampusBasemap';
import { Embedded360TourPanel } from '../panorama/Embedded360TourPanel';

const places = [
  {
    id: 'loc-main-gate',
    name: 'North Gate',
    w: 45,
    h: 22,
    angle: 24,
    group: 'Campus',
    icon: MapPin,
    color: '#476e66',
  },
  {
    id: 'loc-admin-block',
    name: 'Admin Block',
    w: 88,
    h: 46,
    angle: -13,
    group: 'Campus',
    icon: Landmark,
    color: '#64778c',
  },
  {
    id: 'loc-cse-block',
    name: 'CSE Block',
    w: 105,
    h: 48,
    angle: -10,
    group: 'Academic',
    icon: GraduationCap,
    color: '#427993',
  },
  {
    id: 'loc-ece-block',
    name: 'ECE Complex',
    w: 89,
    h: 47,
    angle: 8,
    group: 'Academic',
    icon: GraduationCap,
    color: '#427993',
  },
  {
    id: 'loc-mech-robotics-lab',
    name: 'Robotics Lab',
    w: 75,
    h: 39,
    angle: 14,
    group: 'Academic',
    icon: Microscope,
    color: '#427993',
  },
  {
    id: 'loc-central-library',
    name: 'Central Library',
    w: 94,
    h: 49,
    angle: -11,
    group: 'Academic',
    icon: BookOpen,
    color: '#84659e',
  },
  {
    id: 'loc-grand-auditorium',
    name: 'Grand Auditorium',
    w: 105,
    h: 51,
    angle: -12,
    group: 'Campus',
    icon: Theater,
    color: '#92647c',
  },
  {
    id: 'loc-health-center',
    name: 'Health Centre',
    w: 72,
    h: 38,
    angle: -7,
    group: 'Health',
    icon: HeartPulse,
    color: '#ba646a',
  },
  {
    id: 'loc-central-cafeteria',
    name: 'Green Canopy Food Court',
    w: 78,
    h: 37,
    angle: 13,
    group: 'Food',
    icon: Utensils,
    color: '#b67034',
  },
  {
    id: 'loc-indoor-sports-complex',
    name: 'Sports Arena',
    w: 82,
    h: 41,
    angle: 13,
    group: 'Sports',
    icon: Dumbbell,
    color: '#418165',
  },
].flatMap((place) => {
  const location = CAMPUS_LOCATIONS.find((item) => item.id === place.id);
  const node = CAMPUS_NAV_NODES.find((item) => item.id === LOCATION_TO_NODE_MAP[place.id]);
  return location && node ? [{ ...place, location, x: node.x * 10, y: node.y * 7 }] : [];
});
const filters = [
  { label: 'All places', icon: Grid2X2 },
  { label: 'Academic', icon: GraduationCap },
  { label: 'Food', icon: Utensils },
  { label: 'Health', icon: CirclePlus },
  { label: 'Sports', icon: Dumbbell },
];

export function CampusMap() {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [category, setCategory] = useState('All places');
  const [showLayers, setShowLayers] = useState(false);
  const {
    selectedFloor,
    setInspectedLocation,
    activeRoute,
    isNavigating,
    currentStepIndex,
    activePanoramaId,
    setActiveView,
    isMap360TourOpen,
    map360LayoutMode,
    map360CurrentHeading,
    openMap360Tour,
    closeMap360Tour,
    setMap360LayoutMode,
  } = useNavigationStore();
  const { wheelchairAccessibleOnly, showAccessibilityDebugOverlay } = usePreferencesStore();
  const panoramaLocation = CAMPUS_LOCATIONS.find((l) => l.panoramaId === activePanoramaId);
  const panoramaPin = places.find((p) => p.id === panoramaLocation?.id);
  const viewport = useRef<HTMLDivElement>(null);
  const pointerStart = useRef({ x: 0, y: 0 });
  const dragged = useRef(false);
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      setZoom((value) => Math.max(0.6, Math.min(2.5, value * Math.exp(-e.deltaY * 0.002))));
    };
    element.addEventListener('wheel', onWheel, { passive: false });
    return () => element.removeEventListener('wheel', onWheel);
  }, []);
  const [touchDistance, setTouchDistance] = useState<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Touch handlers for mobile devices (single finger pan, two-finger pinch-zoom)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - pan.x,
        y: e.touches[0].clientY - pan.y,
      });
      setTouchDistance(null);
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      setTouchDistance(dist);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      setPan({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    } else if (e.touches.length === 2 && touchDistance !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY,
      );
      const delta = dist - touchDistance;
      if (Math.abs(delta) > 4) {
        setZoom((prev) => Math.max(0.6, Math.min(2.5, prev + delta * 0.005)));
        setTouchDistance(dist);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouchDistance(null);
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 2.5));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.6));
  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Convert percentage route path points to SVG 1000x700 coordinates
  const routePolylinePoints = activeRoute?.pathPoints?.map((pt) => `${pt.x * 10},${pt.y * 7}`).join(' ');

  return (
    <div
      className={`campus-canvas ${isMap360TourOpen && map360LayoutMode === 'split' ? 'map-split' : ''}`}
    >
      <div className="map-viewport">
        <div className="filter-strip" aria-label="Filter map places">
          {filters.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className="filter-chip"
              aria-pressed={category === label}
              onClick={() => setCategory(category === label ? 'All places' : label)}
            >
              <Icon size={15} />
              {label}
            </button>
          ))}
        </div>
        <FloorSelector />
        <div
          ref={viewport}
          className="map-gestures"
          onPointerDown={(e) => {
            pointerStart.current = { x: e.clientX, y: e.clientY };
            dragged.current = false;
          }}
          onPointerMove={(e) => {
            if (
              e.buttons &&
              Math.hypot(e.clientX - pointerStart.current.x, e.clientY - pointerStart.current.y) > 5
            )
              dragged.current = true;
          }}
          onClickCapture={(e) => {
            if (e.detail && dragged.current) e.stopPropagation();
          }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <svg
            className="campus-cartography"
            viewBox="52 48 903 592"
            aria-label="Schematic campus map with selectable buildings"
            style={{ transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})` }}
          >
            <CampusBasemap showAccess={showAccessibilityDebugOverlay || wheelchairAccessibleOnly} />
            {places.map(({ id, x, y, w, h, angle, location, group }, i) => {
              // A recessed wing and raised roof distinguish buildings from the surrounding town blocks.
              const footprint =
                i % 3 === 0
                  ? `0,0 ${w},0 ${w},${h} ${w * 0.65},${h} ${w * 0.65},${h * 0.55} ${w * 0.32},${h * 0.55} ${w * 0.32},${h} 0,${h}`
                  : i % 3 === 1
                    ? `0,0 ${w},0 ${w},${h * 0.56} ${w * 0.48},${h * 0.56} ${w * 0.48},${h} 0,${h}`
                    : `0,0 ${w * 0.77},0 ${w * 0.77},${h * 0.25} ${w},${h * 0.25} ${w},${h} 0,${h}`;
              const visible =
                (category === 'All places' || category === group) &&
                (!selectedFloor || location.floorsDetail.some((f) => f.floorNumber === selectedFloor));
              return (
                <g
                  key={id}
                  className={visible ? 'cursor-pointer' : undefined}
                  onClick={visible ? () => setInspectedLocation(location) : undefined}
                  transform={`translate(${x},${y - 11}) rotate(${angle}) translate(${-w / 2},${-h / 2})`}
                  aria-hidden="true"
                >
                  <polygon points={footprint} transform="translate(3 6)" fill="var(--building-shadow)" />
                  <polygon
                    points={footprint}
                    transform="translate(0 3.5)"
                    fill="var(--wall)"
                    stroke="var(--roof-edge)"
                    strokeWidth="1.7"
                  />
                  <polygon
                    points={footprint}
                    fill={`var(--roof-${i % 3})`}
                    stroke="var(--roof-edge)"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d={`M3 3 L${w * 0.15} ${h * 0.25} H${w * 0.65} L${w * 0.73} 3 M${w * 0.15} ${h * 0.25} V${h * 0.48}`}
                    fill="none"
                    stroke="var(--roof-edge)"
                    opacity=".65"
                  />
                  <rect
                    x={w * 0.23}
                    y="4"
                    width={w * 0.25}
                    height="4"
                    rx=".8"
                    fill="var(--skylight)"
                    opacity=".8"
                  />
                </g>
              );
            })}
            {activeRoute && routePolylinePoints && (
              <g
                fill="none"
                pointerEvents="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <polyline points={routePolylinePoints} stroke="white" strokeWidth="9" />
                <polyline points={routePolylinePoints} stroke="#3376d2" strokeWidth="5" />
              </g>
            )}
            {isMap360TourOpen && panoramaPin && (
              <path
                transform={`translate(${panoramaPin.x},${panoramaPin.y}) rotate(${map360CurrentHeading})`}
                d="M0 0L-35 -55A65 65 0 0 1 35 -55Z"
                fill="#4b8bd3"
                opacity=".35"
              />
            )}
            {places.map(({ id, x, y, group, name, color, icon: Icon, location: loc }) => {
              if (
                (category !== 'All places' && category !== group) ||
                (selectedFloor > 0 && !loc.floorsDetail.some((f) => f.floorNumber === selectedFloor))
              )
                return null;
              return (
                <g
                  className="campus-pin"
                  key={id}
                  transform={`translate(${x},${y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open ${name}`}
                  onClick={() => setInspectedLocation(loc)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setInspectedLocation(loc);
                    }
                  }}
                >
                  <title>{loc.name}</title>
                  <rect x="-19" y="-21" width="38" height="38" fill="transparent" />
                  <circle cy="-5" r="13" fill={color} stroke="white" strokeWidth="2.5" />
                  <Icon x="-7.5" y="-12.5" width="15" height="15" stroke="white" strokeWidth="1.9" />
                  <text y="22" className="place-label" style={{ pointerEvents: 'auto' }}>
                    {name}
                  </text>
                  {(showAccessibilityDebugOverlay || wheelchairAccessibleOnly) && (
                    <text y="35" className="access-label">
                      {[loc.accessibility.hasRamp && 'Ramp', loc.accessibility.hasElevator && 'Lift']
                        .filter(Boolean)
                        .join(' · ')}
                    </text>
                  )}
                </g>
              );
            })}
            {activeRoute &&
              [activeRoute.pathPoints[0], activeRoute.pathPoints[activeRoute.pathPoints.length - 1]].map(
                (p, i) =>
                  p && (
                    <g
                      key={i}
                      transform={`translate(${p.x * 10},${p.y * 7})`}
                      pointerEvents="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M0 0 Q-12 -12 -12 -20 A12 12 0 1 1 12 -20 Q12 -12 0 0Z"
                        fill={i ? '#de6a4b' : '#276cba'}
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text y="-16" textAnchor="middle" fill="white" fontSize="11" fontWeight="700">
                        {i ? 'B' : 'A'}
                      </text>
                    </g>
                  ),
              )}
            {isNavigating &&
              activeRoute &&
              (() => {
                const p =
                  activeRoute.pathPoints[
                    Math.min(
                      activeRoute.pathPoints.length - 1,
                      Math.floor(
                        (currentStepIndex / Math.max(activeRoute.steps.length, 1)) *
                          activeRoute.pathPoints.length,
                      ),
                    )
                  ];
                return (
                  p && (
                    <circle
                      cx={p.x * 10}
                      cy={p.y * 7}
                      r="7"
                      fill="#216ccc"
                      stroke="white"
                      strokeWidth="3"
                    />
                  )
                );
              })()}
          </svg>
        </div>
        <div className="map-lower-left">
          {showLayers && (
            <div className="layers-menu map-surface">
              <button
                onClick={() => {
                  openMap360Tour();
                  setShowLayers(false);
                }}
              >
                <ScanEye />
                360° tour
              </button>
              <button onClick={() => setActiveView('threed')}>
                <Box />
                3D campus
              </button>
              <a href="https://maps.app.goo.gl/znQ9XT9dD2FhLaos8" target="_blank" rel="noreferrer">
                <ExternalLink />
                Google Maps
              </a>
            </div>
          )}
          <button
            className="map-layers map-surface"
            aria-expanded={showLayers}
            onClick={() => setShowLayers(!showLayers)}
          >
            <span className="layer-swatch">
              <Trees size={19} />
            </span>
            Layers
          </button>
        </div>
        <div className="map-compass" aria-label="North is up">
          <b>N</b>
          <i />
        </div>
        <div className="map-zoom">
          <div className="map-surface">
            <button aria-label="Zoom in" onClick={handleZoomIn} disabled={zoom >= 2.5}>
              <Plus />
            </button>
            <button aria-label="Zoom out" onClick={handleZoomOut} disabled={zoom <= 0.6}>
              <Minus />
            </button>
          </div>
          <button
            className="map-surface"
            onClick={handleResetView}
            aria-label="Reset map view"
            title="Reset map view"
          >
            <LocateFixed />
          </button>
        </div>
        <div className="map-attribution">
          {wheelchairAccessibleOnly && (
            <>
              <Accessibility size={12} /> Step-free ·{' '}
            </>
          )}
          CampusNav · Demo campus map
        </div>
      </div>
      {/* Embedded 360 Tour Panel in Split Screen Mode */}
      {isMap360TourOpen && map360LayoutMode === 'split' && (
        <div className="w-full md:w-1/2 min-h-0 flex-1 md:h-full border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 flex flex-col z-30">
          <Embedded360TourPanel
            layoutMode="split"
            onToggleLayout={() => setMap360LayoutMode('pip')}
            onClose={closeMap360Tour}
          />
        </div>
      )}

      {/* Floating Picture-in-Picture 360 Tour Panel in PiP Mode */}
      {isMap360TourOpen && map360LayoutMode === 'pip' && (
        <div className="absolute bottom-2 left-2 right-2 sm:left-auto sm:right-4 sm:bottom-4 z-40 max-w-full sm:max-w-none animate-in fade-in slide-in-from-bottom-3 duration-200">
          <Embedded360TourPanel
            layoutMode="pip"
            onToggleLayout={() => setMap360LayoutMode('split')}
            onClose={closeMap360Tour}
          />
        </div>
      )}
    </div>
  );
}
