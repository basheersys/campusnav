import React, { useState, useRef, useEffect } from 'react';
import {
  Compass,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Navigation,
  Eye,
  Maximize2,
  Minimize2,
  X,
  MapPin,
  Sparkles,
  Columns,
  Layers,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { PANORAMA_DATA, type PanoramaHotspot } from '../../data/panoramas';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';

interface Embedded360TourPanelProps {
  layoutMode?: 'pip' | 'split' | 'inline';
  onClose?: () => void;
  onToggleLayout?: () => void;
  className?: string;
  autoFocusLocationId?: string;
}

export function Embedded360TourPanel({
  layoutMode = 'pip',
  onClose,
  onToggleLayout,
  className = '',
  autoFocusLocationId,
}: Embedded360TourPanelProps) {
  const {
    activePanoramaId,
    setActivePanoramaId,
    setMap360CurrentHeading,
    closeMap360Tour,
    planRoute,
    setInspectedLocation,
    originId,
  } = useNavigationStore();

  const currentPano = PANORAMA_DATA[activePanoramaId] || PANORAMA_DATA['pano-library-atrium'];

  // Associated campus location
  const associatedLocation = CAMPUS_LOCATIONS.find(
    (loc) => loc.panoramaId === currentPano.id || loc.id === currentPano.id
  ) || CAMPUS_LOCATIONS.find((loc) => loc.name.toLowerCase().includes(currentPano.buildingName.toLowerCase()));

  const [yaw, setYaw] = useState<number>(currentPano.initialYaw || 0);
  const [pitch, setPitch] = useState<number>(currentPano.initialPitch || 0);
  const [zoom, setZoom] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number; yawStart: number; pitchStart: number }>({
    x: 0,
    y: 0,
    yawStart: 0,
    pitchStart: 0,
  });
  const [activeHotspot, setActiveHotspot] = useState<PanoramaHotspot | null>(null);
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync yaw to global store for 2D map FOV radar cone rendering
  useEffect(() => {
    setMap360CurrentHeading(yaw);
  }, [yaw, setMap360CurrentHeading]);

  // If autoFocusLocationId is provided, switch scene if different
  useEffect(() => {
    if (autoFocusLocationId) {
      const targetLoc = CAMPUS_LOCATIONS.find((l) => l.id === autoFocusLocationId);
      if (targetLoc?.panoramaId && targetLoc.panoramaId !== activePanoramaId && PANORAMA_DATA[targetLoc.panoramaId]) {
        setActivePanoramaId(targetLoc.panoramaId);
        const nextScene = PANORAMA_DATA[targetLoc.panoramaId];
        setYaw(nextScene.initialYaw || 0);
        setPitch(nextScene.initialPitch || 0);
      }
    }
  }, [autoFocusLocationId, activePanoramaId, setActivePanoramaId]);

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

    const newYaw = (dragStart.yawStart - deltaX * 0.22 + 360) % 360;
    const newPitch = Math.max(-38, Math.min(38, dragStart.pitchStart + deltaY * 0.18));

    setYaw(newYaw);
    setPitch(newPitch);
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        yawStart: yaw,
        pitchStart: pitch,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || e.touches.length !== 1) return;
    const deltaX = e.touches[0].clientX - dragStart.x;
    const deltaY = e.touches[0].clientY - dragStart.y;

    const newYaw = (dragStart.yawStart - deltaX * 0.25 + 360) % 360;
    const newPitch = Math.max(-38, Math.min(38, dragStart.pitchStart + deltaY * 0.2));

    setYaw(newYaw);
    setPitch(newPitch);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((z) => Math.max(0.75, Math.min(1.8, z + delta)));
  };

  const handleSelectScene = (sceneId: string) => {
    setActivePanoramaId(sceneId);
    const scene = PANORAMA_DATA[sceneId];
    if (scene) {
      setYaw(scene.initialYaw || 0);
      setPitch(scene.initialPitch || 0);
      setZoom(1);
      setActiveHotspot(null);
    }
  };

  const handleResetCamera = () => {
    setYaw(currentPano.initialYaw || 0);
    setPitch(currentPano.initialPitch || 0);
    setZoom(1);
    setActiveHotspot(null);
  };

  const handleNavigateToScene = () => {
    if (associatedLocation) {
      planRoute(originId, associatedLocation.id);
    }
  };

  // Convert yaw to compass direction string
  const getCompassDirection = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(((deg % 360) / 45)) % 8;
    return directions[index];
  };

  // If minimized state in PiP mode
  if (isMinimized) {
    return (
      <div className={`fixed sm:absolute bottom-4 right-4 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-2xl p-2.5 shadow-2xl flex items-center gap-2.5 animate-in fade-in zoom-in-95 duration-200 ${className}`}>
        <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
          <Eye className="w-4 h-4" />
        </div>
        <div className="min-w-0 pr-2">
          <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[140px]">
            {currentPano.buildingName}
          </p>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
            360° Tour Minimized
          </span>
        </div>
        <button
          onClick={() => setIsMinimized(false)}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          title="Expand 360° Tour"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onClose || closeMap360Tour}
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          title="Close Tour"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      id="embedded-360-tour-panel"
      className={`relative flex flex-col bg-slate-950 text-white overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xl select-none ${
        layoutMode === 'pip'
          ? 'w-full sm:w-[420px] md:w-[460px] h-[300px] sm:h-[390px] max-w-full'
          : layoutMode === 'split'
          ? 'w-full h-full min-h-[300px] sm:min-h-[360px]'
          : 'w-full h-[300px] sm:h-[380px]'
      } ${className}`}
    >
      {/* Sleek Header Bar */}
      <div className="absolute top-0 inset-x-0 z-30 flex items-center justify-between gap-2 p-2 sm:p-2.5 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-transparent pointer-events-none">
        {/* Location Info Pill */}
        <div className="flex items-center gap-1.5 sm:gap-2 pointer-events-auto bg-slate-900/85 backdrop-blur-md px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border border-white/10 shadow-lg min-w-0">
          <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs shrink-0">
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
          </div>
          <div className="min-w-0 pr-1">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white truncate max-w-[120px] sm:max-w-[200px]">
                {currentPano.buildingName}
              </span>
              <span className="text-[9px] uppercase font-mono font-bold px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                360°
              </span>
            </div>
            <p className="text-[10px] text-slate-300 truncate max-w-[120px] sm:max-w-[220px]">
              {currentPano.floorName} • {currentPano.title}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 pointer-events-auto bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg text-xs">
          {/* Compass Bearing */}
          <div
            className="hidden sm:flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-300"
            title={`Looking ${getCompassDirection(yaw)} (${Math.round(yaw)}°)`}
          >
            <Compass
              className="w-3.5 h-3.5 text-indigo-400 transition-transform duration-100"
              style={{ transform: `rotate(${-yaw}deg)` }}
            />
            <span>{Math.round(yaw)}° {getCompassDirection(yaw)}</span>
          </div>

          {onToggleLayout && (
            <button
              onClick={onToggleLayout}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
              title={layoutMode === 'pip' ? 'Switch to Split Screen' : 'Switch to Picture-in-Picture'}
            >
              <Columns className="w-3.5 h-3.5" />
            </button>
          )}

          {layoutMode === 'pip' && (
            <button
              onClick={() => setIsMinimized(true)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
              title="Minimize to Widget"
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={onClose || closeMap360Tour}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-rose-400 transition-colors"
            title="Close 360° View"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 360 Viewport Canvas */}
      <div
        ref={containerRef}
        className="relative w-full flex-1 overflow-hidden cursor-grab active:cursor-grabbing flex items-center justify-center"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        onWheel={handleWheel}
      >
        {/* Spherical Projection Simulation */}
        <div
          className="absolute w-[2400px] h-[1200px] pointer-events-none transition-transform duration-75 ease-out"
          style={{
            backgroundImage: `url(${currentPano.imageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translate3d(${-((yaw / 360) * 1400)}px, ${pitch * 8}px, 0px) scale(${zoom})`,
          }}
        />

        {/* Ambient Vignette Overlay */}
        <div className="absolute inset-0 bg-radial from-transparent via-black/20 to-black/60 pointer-events-none" />

        {/* Hotspots in Virtual Space */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          {currentPano.hotspots.map((hs) => {
            // Calculate screen offset relative to current yaw & pitch
            let diffYaw = hs.yaw - yaw;
            while (diffYaw > 180) diffYaw -= 360;
            while (diffYaw < -180) diffYaw += 360;

            // Only render if in current field of view (-65 to +65 degrees)
            if (Math.abs(diffYaw) > 65) return null;

            const screenX = 50 + (diffYaw / 65) * 45; // percentage
            const screenY = 50 + (hs.pitch - pitch) * 2.2; // percentage

            return (
              <div
                key={hs.id}
                className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 z-20 group"
                style={{
                  left: `${screenX}%`,
                  top: `${screenY}%`,
                }}
              >
                <button
                  onClick={() => {
                    if (hs.targetPanoramaId && PANORAMA_DATA[hs.targetPanoramaId]) {
                      handleSelectScene(hs.targetPanoramaId);
                    } else if (hs.targetLocationId) {
                      const loc = CAMPUS_LOCATIONS.find((l) => l.id === hs.targetLocationId);
                      if (loc) setInspectedLocation(loc);
                    } else {
                      setActiveHotspot(activeHotspot?.id === hs.id ? null : hs);
                    }
                  }}
                  className="relative flex items-center justify-center p-2 rounded-full focus:outline-hidden"
                  title={hs.label}
                >
                  <span className="absolute w-7 h-7 rounded-full bg-indigo-500/40 animate-ping" />
                  <span className="w-4 h-4 rounded-full bg-indigo-500 border-2 border-white shadow-lg flex items-center justify-center" />
                </button>

                {/* Hotspot Hover / Active Floating Card */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-slate-900/95 backdrop-blur-md rounded-xl p-2 border border-slate-700 shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-opacity z-30 text-center">
                  <p className="text-[11px] font-bold text-white leading-snug">{hs.label}</p>
                  <p className="text-[9px] text-slate-300 mt-0.5 line-clamp-2">{hs.description}</p>
                  {hs.targetPanoramaId && (
                    <span className="inline-block mt-1 text-[9px] font-bold text-indigo-400">
                      Click to walk here →
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Viewport Floating Zoom & Reset Overlay Controls */}
        <div className="absolute right-2.5 bottom-14 z-20 flex flex-col gap-1 bg-slate-900/80 backdrop-blur-md p-1 rounded-xl border border-white/10 shadow-lg text-white">
          <button
            onClick={() => setZoom((z) => Math.min(z + 0.2, 1.8))}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(z - 0.2, 0.75))}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetCamera}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
            title="Reset Orientation"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>

        {/* Drag Hint Overlay */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 pointer-events-none bg-black/40 backdrop-blur-xs px-2.5 py-0.5 rounded-full text-[10px] text-slate-300 border border-white/10 hidden sm:block">
          Drag to look 360° around
        </div>
      </div>

      {/* Bottom Scene Ribbon & Route Action Bar */}
      <div className="z-30 p-2 bg-gradient-to-t from-slate-950 via-slate-950/90 to-transparent border-t border-white/10 flex flex-col gap-1.5">
        {/* Fast Scene Ribbon */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {Object.values(PANORAMA_DATA).map((scene) => {
            const isSelected = activePanoramaId === scene.id;
            return (
              <button
                key={scene.id}
                onClick={() => handleSelectScene(scene.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                <Eye className="w-2.5 h-2.5 opacity-70" />
                <span>{scene.buildingName}</span>
              </button>
            );
          })}
        </div>

        {/* Navigation Action Strip */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5 text-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300 truncate">
            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
            <span className="truncate">{associatedLocation?.name || currentPano.buildingName}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {associatedLocation && (
              <button
                onClick={() => setInspectedLocation(associatedLocation)}
                className="px-2 py-1 rounded-lg text-[10px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                Floor Plans
              </button>
            )}

            <button
              onClick={handleNavigateToScene}
              className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs flex items-center gap-1 transition-all"
            >
              <Navigation className="w-3 h-3" />
              <span>Route Here</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
