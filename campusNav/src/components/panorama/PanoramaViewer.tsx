import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Navigation,
  Info,
  Layers,
  MapPin,
  Sparkles,
  ArrowRight,
  Map,
} from 'lucide-react';
import { PANORAMA_DATA, type PanoramaHotspot } from '../../data/panoramas';
import { useNavigationStore } from '../../stores/navigation-store';

export function PanoramaViewer() {
  const {
    activePanoramaId,
    setActivePanoramaId,
    planRoute,
    setActiveView,
    setInspectedLocation,
    isNavigating,
    activeRoute,
    currentStepIndex,
  } = useNavigationStore();

  const currentPano = PANORAMA_DATA[activePanoramaId] || PANORAMA_DATA['pano-main-gate'] || PANORAMA_DATA['pano-library-atrium'];

  const [yaw, setYaw] = useState(currentPano.initialYaw || 0); // 0 - 360 degrees
  const [pitch, setPitch] = useState(currentPano.initialPitch || 0); // -45 to +45
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, yawStart: 0, pitchStart: 0 });
  const [activeHotspot, setActiveHotspot] = useState<PanoramaHotspot | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Sync orientation when active panorama changes (e.g. on navigation start or step change)
  useEffect(() => {
    const scene = PANORAMA_DATA[activePanoramaId];
    if (scene) {
      setYaw(scene.initialYaw || 0);
      setPitch(scene.initialPitch || 0);
      setZoom(1);
      setActiveHotspot(null);
    }
  }, [activePanoramaId]);

  const [touchDist, setTouchDist] = useState<number | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      yawStart: yaw,
      pitchStart: pitch,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;

    // Sensitivities
    const newYaw = (dragStart.yawStart - deltaX * 0.2 + 360) % 360;
    const newPitch = Math.max(-40, Math.min(40, dragStart.pitchStart + deltaY * 0.15));

    setYaw(newYaw);
    setPitch(newPitch);
  };

  const handleMouseUp = () => setIsDragging(false);

  // Mobile Touch Handlers (single finger pan, two-finger pinch-zoom)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        yawStart: yaw,
        pitchStart: pitch,
      });
      setTouchDist(null);
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setTouchDist(dist);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && isDragging) {
      const deltaX = e.touches[0].clientX - dragStart.x;
      const deltaY = e.touches[0].clientY - dragStart.y;
      const newYaw = (dragStart.yawStart - deltaX * 0.25 + 360) % 360;
      const newPitch = Math.max(-40, Math.min(40, dragStart.pitchStart + deltaY * 0.18));
      setYaw(newYaw);
      setPitch(newPitch);
    } else if (e.touches.length === 2 && touchDist !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = dist - touchDist;
      if (Math.abs(delta) > 5) {
        setZoom((z) => Math.max(0.75, Math.min(2.0, z + delta * 0.005)));
        setTouchDist(dist);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    setTouchDist(null);
  };

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.2, 1.8));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.8));
  const handleReset = () => {
    setYaw(currentPano.initialYaw || 0);
    setPitch(currentPano.initialPitch || 0);
    setZoom(1);
    setActiveHotspot(null);
  };

  // Switch scene
  const handleSelectScene = (id: string) => {
    setActivePanoramaId(id);
    const scene = PANORAMA_DATA[id];
    if (scene) {
      setYaw(scene.initialYaw || 0);
      setPitch(scene.initialPitch || 0);
      setZoom(1);
      setActiveHotspot(null);
    }
  };

  return (
    <div className="relative w-full h-[460px] sm:h-[600px] lg:h-[750px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 dark:bg-slate-950 select-none flex flex-col">
      {/* Top Scene Selection & Status Bar */}
      <div className="absolute top-2.5 sm:top-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-20 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar pointer-events-auto bg-white/95 dark:bg-slate-900/90 backdrop-blur-md p-1 sm:p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-lg max-w-full">
          {Object.values(PANORAMA_DATA).map((scene) => (
            <button
              key={scene.id}
              onClick={() => handleSelectScene(scene.id)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all ${
                activePanoramaId === scene.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {scene.buildingName}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2">
          {/* Compass Bearing */}
          <div className="flex items-center gap-1 sm:gap-1.5 bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-md font-mono text-[10px] sm:text-xs pointer-events-auto">
            <Compass
              className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 dark:text-indigo-400 transition-transform duration-100"
              style={{ transform: `rotate(${yaw}deg)` }}
            />
            <span>{Math.round(yaw)}°</span>
          </div>

          {/* Live Navigation Status Badge & 2D Map Shortcut */}
          {isNavigating && activeRoute && (
            <div className="flex items-center gap-1.5 pointer-events-auto bg-indigo-950/95 text-white backdrop-blur-md px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-indigo-700/80 shadow-lg animate-in fade-in">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[11px] sm:text-xs font-bold truncate max-w-[110px] sm:max-w-[160px]">
                {activeRoute.destinationName}
              </span>
              <button
                onClick={() => setActiveView('map')}
                className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] sm:text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                title="Switch to 2D Map View"
              >
                <Map className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>2D Map</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Panorama Viewport */}
      <div
        ref={containerRef}
        className="relative w-full h-full cursor-grab active:cursor-grabbing overflow-hidden flex items-center justify-center touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Simulated Spherical Image Projection via CSS Transform */}
        <div
          className="absolute w-[2800px] h-[1400px] pointer-events-none transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${currentPano.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translate3d(${-((yaw / 360) * 1600)}px, ${pitch * 10}px, 0px) scale(${zoom})`,
          }}
        />

        {/* Subtle Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/40 pointer-events-none" />

        {/* Hotspots Floating on the Virtual Space */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `scale(${zoom})`,
          }}
        >
          {currentPano.hotspots.map((hotspot) => {
            // Calculate screen x relative to current yaw
            let diffYaw = hotspot.yaw - yaw;
            while (diffYaw < -180) diffYaw += 360;
            while (diffYaw > 180) diffYaw -= 360;

            // Only render if in 120 degree front field-of-view
            if (Math.abs(diffYaw) > 60) return null;

            const screenX = 50 + (diffYaw / 60) * 45; // percentage
            const screenY = 50 - ((hotspot.pitch - pitch) / 45) * 35; // percentage

            const isSelected = activeHotspot?.id === hotspot.id;

            return (
              <div
                key={hotspot.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveHotspot(hotspot);
                }}
                className="absolute pointer-events-auto cursor-pointer transform -translate-x-1/2 -translate-y-1/2 group"
                style={{
                  left: `${screenX}%`,
                  top: `${screenY}%`,
                }}
              >
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md shadow-xl transition-all duration-200 ${
                    isSelected
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/40 scale-110'
                      : 'bg-slate-900/90 text-white hover:bg-indigo-700/90 border border-slate-700'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-indigo-400 fill-current animate-bounce" />
                  <span className="text-xs font-extrabold whitespace-nowrap">
                    {hotspot.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Scene Information & Hotspot Inspector */}
      <div className={`absolute ${isNavigating ? 'bottom-36 sm:bottom-40' : 'bottom-2.5 sm:bottom-4'} left-2.5 sm:left-4 right-2.5 sm:right-4 z-20 flex flex-col sm:flex-row items-stretch sm:items-end justify-between gap-2 sm:gap-3 pointer-events-none transition-all duration-300`}>
        {/* Scene Title Card */}
        <div className={`bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-200 dark:border-slate-800 ${isNavigating ? 'p-2.5 sm:p-3 max-w-sm' : 'p-3 sm:p-4 max-w-md'} shadow-2xl text-slate-900 dark:text-white pointer-events-auto transition-all`}>
          <div className="flex items-center gap-1.5 mb-0.5 sm:mb-1">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
              {isNavigating ? 'Live 360° Waypoint' : '360° Virtual Walkthrough'}
            </span>
            <span className="text-[11px] sm:text-xs font-mono text-slate-500 dark:text-slate-400">
              {currentPano.floorName}
            </span>
          </div>

          <h3 className="text-xs sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
            {currentPano.title}
          </h3>
          {!isNavigating ? (
            <>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5 sm:mt-1">
                {currentPano.subtitle}
              </p>
              <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-500 mt-1 sm:mt-2 italic hidden sm:block">
                Tip: Drag to look around. Touch pins to inspect rooms or walk forward.
              </p>
            </>
          ) : (
            <p className="text-[11px] sm:text-xs text-indigo-600 dark:text-indigo-400 mt-0.5 font-medium">
              360° Street-level view along your route.
            </p>
          )}
        </div>

        {/* Hotspot Popover if selected */}
        {activeHotspot && (
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-2xl border border-indigo-300 dark:border-indigo-500/50 p-3 sm:p-4 shadow-2xl max-w-sm text-slate-900 dark:text-white pointer-events-auto animate-in fade-in slide-in-from-bottom-2">
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 dark:text-indigo-400" />
                {activeHotspot.label}
              </h4>
              <button
                onClick={() => setActiveHotspot(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white text-xs p-0.5"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
              {activeHotspot.description}
            </p>

            <div className="flex items-center gap-2 mt-2 sm:mt-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              {activeHotspot.targetPanoramaId && (
                <button
                  onClick={() => handleSelectScene(activeHotspot.targetPanoramaId!)}
                  className="flex-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  Walk Inside <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}

              {activeHotspot.targetLocationId && (
                <button
                  onClick={() => {
                    planRoute(undefined, activeHotspot.targetLocationId!);
                    setActiveView('map');
                  }}
                  className="flex-1 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-700 dark:text-indigo-300 border border-slate-200 dark:border-slate-700 text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Route Here
                </button>
              )}
            </div>
          </div>
        )}

        {/* Right Camera Tools */}
        <div className="flex items-center gap-1 bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md rounded-2xl p-1 sm:p-1.5 border border-slate-200 dark:border-slate-700 shadow-md pointer-events-auto self-end">
          <button
            onClick={handleZoomIn}
            className="p-1.5 sm:p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-1.5 sm:p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 sm:p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            title="Reset Perspective"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
