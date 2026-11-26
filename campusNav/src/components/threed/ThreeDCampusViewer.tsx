import React, { useState, useRef } from 'react';
import {
  RotateCcw,
  Layers,
  Eye,
  Box,
  Compass,
  MapPin,
  ExternalLink,
  Globe,
  Sliders,
  Accessibility,
  Navigation,
  Car,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import type { CampusLocation } from '../../types/location';
import { useNavigationStore } from '../../stores/navigation-store';
import { usePreferencesStore } from '../../stores/preferences-store';
import { useCampusStore } from '../../stores/campus-store';
import type { LightingConfig, ViewMode } from './types';
import { LIGHTING_PRESETS, getLightingEnvironment } from './lighting-engine';
import { GroundPlaneCanvas, CAMPUS_TREES, CAMPUS_STREET_LAMPS } from './GroundPlaneCanvas';
import { Building3DModel } from './Building3DModel';
import { LightingControlPanel } from './LightingControlPanel';

const GOOGLE_MAPS_LOCATION_URL = 'https://maps.app.goo.gl/znQ9XT9dD2FhLaos8';

export function ThreeDCampusViewer() {
  const [viewMode, setViewMode] = useState<ViewMode>('3d-vector');
  const [rotation, setRotation] = useState<number>(35); // Yaw degrees (0 - 360)
  const [pitch, setPitch] = useState<number>(52); // Pitch degrees (25 - 78)
  const [zoom, setZoom] = useState<number>(1);
  const [explodeFactor, setExplodeFactor] = useState<number>(0); // Floor explode separation px

  // High-fidelity Lighting & Ambient Occlusion state
  const [lightingConfig, setLightingConfig] = useState<LightingConfig>({
    timeOfDay: 'day',
    sunAzimuth: LIGHTING_PRESETS.day.sunAzimuth,
    sunElevation: LIGHTING_PRESETS.day.sunElevation,
    aoEnabled: true,
    aoIntensity: LIGHTING_PRESETS.day.aoIntensity,
    aoRadius: LIGHTING_PRESETS.day.aoRadius,
    castShadows: true,
    shadowSoftness: LIGHTING_PRESETS.day.shadowSoftness,
    groundTextureMode: 'realistic',
    showStreetLamps: true,
    showTreesAndProps: true,
    showRooftopDetails: true,
    aoDebugMode: false,
  });

  const [selectedBuilding, setSelectedBuilding] = useState<CampusLocation | null>(
    CAMPUS_LOCATIONS[1] // Default to Computer Science Block
  );
  const [hoveredBuilding, setHoveredBuilding] = useState<CampusLocation | null>(null);

  // Orbit Dragging State
  const [isOrbiting, setIsOrbiting] = useState<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; rot: number; pitch: number }>({
    x: 0,
    y: 0,
    rot: 35,
    pitch: 52,
  });

  const { activeCampus } = useCampusStore();
  const {
    setInspectedLocation,
    planRoute,
    setActiveView,
    setActivePanoramaId,
  } = useNavigationStore();

  const { theme } = usePreferencesStore();
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const environment = getLightingEnvironment(lightingConfig, isDark);

  const [touchDistance, setTouchDistance] = useState<number | null>(null);

  // Drag to orbit handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (viewMode !== '3d-vector') return;
    setIsOrbiting(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: rotation,
      pitch: pitch,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isOrbiting) return;
    const deltaX = e.clientX - dragStartRef.current.x;
    const deltaY = e.clientY - dragStartRef.current.y;

    const newRot = (dragStartRef.current.rot + deltaX * 0.4 + 360) % 360;
    const newPitch = Math.max(25, Math.min(78, dragStartRef.current.pitch - deltaY * 0.3));

    setRotation(newRot);
    setPitch(newPitch);
  };

  const handleMouseUp = () => {
    setIsOrbiting(false);
  };

  // Touch handlers for mobile devices
  const handleTouchStart = (e: React.TouchEvent) => {
    if (viewMode !== '3d-vector') return;
    if (e.touches.length === 1) {
      setIsOrbiting(true);
      dragStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
        rot: rotation,
        pitch: pitch,
      };
      setTouchDistance(null);
    } else if (e.touches.length === 2) {
      setIsOrbiting(false);
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      setTouchDistance(dist);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (viewMode !== '3d-vector') return;
    if (e.touches.length === 1 && isOrbiting) {
      const deltaX = e.touches[0].clientX - dragStartRef.current.x;
      const deltaY = e.touches[0].clientY - dragStartRef.current.y;
      const newRot = (dragStartRef.current.rot + deltaX * 0.45 + 360) % 360;
      const newPitch = Math.max(25, Math.min(78, dragStartRef.current.pitch - deltaY * 0.35));
      setRotation(newRot);
      setPitch(newPitch);
    } else if (e.touches.length === 2 && touchDistance !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = dist - touchDistance;
      if (Math.abs(delta) > 4) {
        setZoom((z) => Math.max(0.65, Math.min(2.2, z + delta * 0.005)));
        setTouchDistance(dist);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsOrbiting(false);
    setTouchDistance(null);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (viewMode !== '3d-vector') return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setZoom((z) => Math.max(0.65, Math.min(2.2, z + delta)));
  };

  const handleReset = () => {
    setRotation(35);
    setPitch(52);
    setZoom(1);
    setExplodeFactor(0);
  };

  return (
    <div
      id="threed-campus-viewer-root"
      className="relative w-full h-[520px] sm:h-[680px] lg:h-[780px] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 select-none flex flex-col shadow-2xl"
    >
      {/* Real Location Banner Header & View Mode Switcher */}
      <div className="absolute top-2.5 sm:top-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-30 flex flex-wrap items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl p-2.5 sm:p-3 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-lg">
        {/* Campus Identity & Location Info */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 shrink-0">
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h3 className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate max-w-[140px] sm:max-w-none">
                {activeCampus.name || 'SR University Main Campus'}
              </h3>
              <span className="hidden sm:inline text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 font-bold border border-emerald-300 dark:border-emerald-800">
                18.0664° N, 79.5529° E
              </span>
            </div>
            <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 sm:gap-1.5 mt-0.5">
              <span className="truncate max-w-[150px] sm:max-w-none">Warangal, Telangana</span>
              <span>•</span>
              <a
                href={GOOGLE_MAPS_LOCATION_URL}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline flex items-center gap-0.5"
                title="View on Google Maps"
              >
                <span>Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>
        </div>

        {/* View Modes Switcher: 3D Interactive Campus | Google Satellite Map */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <button
            onClick={() => setViewMode('3d-vector')}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-bold flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs transition-all ${
              viewMode === '3d-vector'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>3D <span className="hidden sm:inline">Campus</span></span>
          </button>

          <button
            onClick={() => setViewMode('google-satellite')}
            className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg font-bold flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs transition-all ${
              viewMode === 'google-satellite'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Satellite<span className="hidden sm:inline"> Map</span></span>
          </button>

          <a
            href={GOOGLE_MAPS_LOCATION_URL}
            target="_blank"
            rel="noreferrer"
            className="px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs transition-all shadow-md shadow-emerald-600/30"
          >
            <span>Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Main Content Area */}
      {viewMode === 'google-satellite' ? (
        /* Google Maps Satellite Hybrid Frame */
        <div className="w-full h-full pt-20 pb-4 px-4 flex flex-col bg-slate-900">
          <div className="w-full h-full rounded-2xl overflow-hidden border border-slate-700 relative shadow-2xl">
            <iframe
              title="SR University Google Maps Satellite View"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              src="https://maps.google.com/maps?q=18.0664,79.5529&z=17&t=k&ie=UTF8&iwloc=&output=embed"
            />
            <div className="absolute bottom-4 right-4 bg-slate-900/90 text-white backdrop-blur-md px-3 py-2 rounded-xl border border-slate-700 text-xs flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              <span>SR University Campus (Google High-Res Satellite)</span>
            </div>
          </div>
        </div>
      ) : (
        /* 3D Interactive Vector Viewport */
        <div className="relative w-full h-full flex flex-col">
          {/* Controls Bar (Toolbar underneath Header) */}
          <div className="absolute top-28 sm:top-20 left-2.5 sm:left-4 right-2.5 sm:right-auto z-20 flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Camera Orbit & Preset Buttons */}
            <div className="flex items-center gap-0.5 sm:gap-1 bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md rounded-xl p-1 border border-slate-200 dark:border-slate-700 shadow-md text-xs font-semibold">
              <button
                onClick={() => setRotation((r) => (r - 20 + 360) % 360)}
                className="px-2 sm:px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] sm:text-xs transition-colors"
                title="Rotate View Left (↺ 20°)"
              >
                ↺ 20°
              </button>
              <button
                onClick={() => setRotation((r) => (r + 20) % 360)}
                className="px-2 sm:px-2.5 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] sm:text-xs transition-colors"
                title="Rotate View Right (↻ 20°)"
              >
                ↻ 20°
              </button>
              <div className="w-px h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
              <button
                onClick={() => setPitch((p) => Math.min(p + 10, 75))}
                className="px-1.5 sm:px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-[11px] sm:text-xs"
                title="Tilt Camera Up"
              >
                ▲
              </button>
              <button
                onClick={() => setPitch((p) => Math.max(p - 10, 25))}
                className="px-1.5 sm:px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-[11px] sm:text-xs"
                title="Tilt Camera Down"
              >
                ▼
              </button>
              <button
                onClick={handleReset}
                className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400 hover:text-slate-900 dark:hover:text-white"
                title="Reset Camera View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Refined Lighting Models & Ambient Occlusion Control Panel */}
            <LightingControlPanel
              config={lightingConfig}
              onChangeConfig={setLightingConfig}
              rotation={rotation}
            />

            {/* Floor Separation Explode Control */}
            <div className="hidden sm:flex items-center gap-2 bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md rounded-xl px-3 py-1.5 border border-slate-200 dark:border-slate-700 shadow-md text-xs font-semibold">
              <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="text-[11px] font-bold uppercase text-slate-600 dark:text-slate-300">
                Explode:
              </span>
              <input
                type="range"
                min="0"
                max="35"
                value={explodeFactor}
                onChange={(e) => setExplodeFactor(Number(e.target.value))}
                className="w-20 accent-indigo-600 cursor-pointer"
              />
              <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {explodeFactor}px
              </span>
            </div>

            {/* Dynamic Compass Indicator */}
            <div
              className="bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white backdrop-blur-md rounded-xl px-2 sm:px-2.5 py-1 sm:py-1.5 border border-slate-200 dark:border-slate-700 shadow-md text-[10px] sm:text-xs font-mono font-bold flex items-center gap-1 sm:gap-1.5"
              title="Camera Bearing Direction"
            >
              <Compass
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-600 dark:text-indigo-400 transition-transform duration-300"
                style={{ transform: `rotate(${-rotation}deg)` }}
              />
              <span>{Math.round((360 - rotation) % 360)}° N</span>
            </div>
          </div>

          {/* Orbit Navigation Tip Overlay */}
          <div className="absolute top-20 right-4 z-20 pointer-events-none hidden md:flex items-center gap-1.5 bg-slate-900/75 text-slate-300 backdrop-blur-md px-3 py-1 rounded-full text-[11px] border border-slate-700">
            <Sliders className="w-3 h-3 text-indigo-400" />
            <span>Drag canvas to orbit camera • Wheel to zoom</span>
          </div>

          {/* Interactive 3D Canvas Viewport */}
          <div
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className={`w-full h-full bg-gradient-to-b ${environment.bg} flex items-center justify-center overflow-hidden transition-colors duration-700 cursor-grab touch-none ${
              isOrbiting ? 'cursor-grabbing' : ''
            }`}
            style={{ perspective: '1200px' }}
          >
            {/* Celestial Sun / Moon Disc in the Background */}
            {environment.sunDisc.show && !lightingConfig.aoDebugMode && (
              <div
                className="absolute pointer-events-none rounded-full transition-all duration-700"
                style={{
                  top: `${Math.max(10, 80 - lightingConfig.sunElevation * 0.8)}px`,
                  left: `${((lightingConfig.sunAzimuth + rotation) % 360) * 2.8}px`,
                  width: '40px',
                  height: '40px',
                  backgroundColor: environment.sunDisc.color,
                  boxShadow: `0 0 50px 20px ${environment.sunDisc.glow}`,
                  opacity: 0.85,
                }}
              />
            )}

            {/* 3D Ground Transform Plane */}
            <div
              className="relative w-[820px] h-[640px] transition-transform duration-100 ease-out"
              style={{
                transform: `rotateX(${pitch}deg) rotateZ(${rotation}deg) scale(${zoom})`,
                transformStyle: 'preserve-3d',
              }}
            >
              {/* High-Fidelity Procedural Ground Plane with Textures, Ambient Occlusion, and Dynamic Shadows */}
              <div
                className="absolute inset-0 rounded-3xl overflow-hidden border-2 border-black/20"
                style={{
                  transform: 'translateZ(-15px)',
                  boxShadow: `0 45px 75px ${environment.shadowColor}`,
                }}
              >
                <GroundPlaneCanvas
                  config={lightingConfig}
                  environment={environment}
                  isDarkTheme={isDark}
                  selectedBuildingId={selectedBuilding?.id}
                  hoveredBuildingId={hoveredBuilding?.id}
                />
              </div>

              {/* 3D Foliage Trees & Props */}
              {lightingConfig.showTreesAndProps &&
                CAMPUS_TREES.map((tree, idx) => (
                  <div
                    key={`tree-${idx}`}
                    className="absolute pointer-events-none"
                    style={{
                      left: `${tree.x}px`,
                      top: `${tree.y}px`,
                      transform: 'translateZ(12px)',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* Tree Trunk */}
                    <div className="w-2.5 h-6 bg-amber-950 mx-auto rounded-full shadow-md" />
                    {/* 3D Foliage Crown */}
                    <div
                      className={`w-9 h-9 -mt-7 rounded-full border shadow-lg transition-colors ${
                        lightingConfig.aoDebugMode
                          ? 'bg-slate-400 border-slate-300'
                          : lightingConfig.timeOfDay === 'night'
                          ? 'bg-emerald-950 border-emerald-900 opacity-80'
                          : lightingConfig.timeOfDay === 'sunset'
                          ? 'bg-amber-900 border-amber-700 opacity-90'
                          : 'bg-emerald-600 border-emerald-400'
                      }`}
                      style={{
                        boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.25)',
                      }}
                    />
                  </div>
                ))}

              {/* 3D Street Lamps along Walkways */}
              {lightingConfig.showStreetLamps &&
                CAMPUS_STREET_LAMPS.map((lamp, idx) => (
                  <div
                    key={`lamp-${idx}`}
                    className="absolute pointer-events-none"
                    style={{
                      left: `${lamp.x}px`,
                      top: `${lamp.y}px`,
                      transform: 'translateZ(10px)',
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    {/* Lamp Post Mast */}
                    <div className="w-1 h-6 bg-slate-700 mx-auto rounded-full" />
                    {/* Lamp Head Lantern */}
                    <div
                      className={`w-3.5 h-3.5 -mt-2 -ml-1 rounded-full border border-white/60 transition-colors ${
                        environment.streetLightIntensity > 0
                          ? 'bg-amber-300 shadow-[0_0_12px_#fde047]'
                          : 'bg-slate-400'
                      }`}
                    />
                  </div>
                ))}

              {/* Animated Campus Electric Shuttle EV on Roadway */}
              <div
                className="absolute left-20 top-68 z-10 w-9 h-5 rounded-md bg-emerald-500 border-2 border-white shadow-xl flex items-center justify-center animate-pulse"
                style={{ transform: 'translateZ(6px)' }}
                title="Campus Autonomous Electric Shuttle EV"
              >
                <Car className="w-3.5 h-3.5 text-white" />
              </div>

              {/* 3D Extruded Buildings with Physically Inspired Face Lighting and AO */}
              {CAMPUS_LOCATIONS.map((loc) => {
                const isSelected = selectedBuilding?.id === loc.id;
                const isHovered = hoveredBuilding?.id === loc.id;

                return (
                  <Building3DModel
                    key={`bld-${loc.id}`}
                    location={loc}
                    isSelected={isSelected}
                    isHovered={isHovered}
                    config={lightingConfig}
                    environment={environment}
                    isDarkTheme={isDark}
                    explodeFactor={explodeFactor}
                    rotation={rotation}
                    pitch={pitch}
                    onSelect={() => setSelectedBuilding(loc)}
                    onHover={(h) => setHoveredBuilding(h ? loc : null)}
                  />
                );
              })}
            </div>
          </div>

          {/* Selected Building Details Dock */}
          {selectedBuilding && (
            <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 p-3 sm:p-5 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-slate-900 dark:text-white animate-in slide-in-from-bottom-4 duration-300">
              {/* Building Info Header */}
              <div className="flex items-start gap-2.5 sm:gap-3.5 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0 shadow-md">
                  <Box className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                    <span className="text-[9px] sm:text-[10px] uppercase font-black tracking-wider px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-800">
                      {selectedBuilding.category}
                    </span>
                    <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
                      {selectedBuilding.totalFloors} Floors
                    </span>
                    {selectedBuilding.accessibility.wheelchairAccessible && (
                      <span className="text-[11px] sm:text-xs text-blue-600 dark:text-blue-400 flex items-center gap-1 font-extrabold bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                        <Accessibility className="w-3.5 h-3.5" />
                        Accessible
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm sm:text-lg font-black text-slate-900 dark:text-white mt-0.5 sm:mt-1 truncate">
                    {selectedBuilding.name}
                  </h4>
                  <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 truncate max-w-lg mt-0.5 font-medium">
                    {selectedBuilding.shortDescription}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-end flex-wrap">
                {selectedBuilding.panoramaId && (
                  <button
                    onClick={() => {
                      setActivePanoramaId(selectedBuilding.panoramaId!);
                      setActiveView('panorama');
                    }}
                    className="px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-700 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    <span>360° VR</span>
                  </button>
                )}

                <button
                  onClick={() => setInspectedLocation(selectedBuilding)}
                  className="px-2.5 sm:px-3.5 py-1.5 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-white border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  Floor Plans
                </button>

                <button
                  onClick={() => {
                    planRoute(undefined, selectedBuilding.id);
                    setActiveView('map');
                  }}
                  className="px-3 sm:px-4 py-1.5 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-black bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
                >
                  <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Navigate</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
