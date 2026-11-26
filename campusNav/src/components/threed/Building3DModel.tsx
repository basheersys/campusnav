import React from 'react';
import type { CampusLocation } from '../../types/location';
import type { LightingConfig, LightingEnvironment } from './types';
import { calculateBuildingFaceLighting } from './lighting-engine';
import { Sparkles, Zap, Box, Shield, HeartPulse, Utensils, Trophy, Wrench, Warehouse } from 'lucide-react';

interface Building3DModelProps {
  location: CampusLocation;
  isSelected: boolean;
  isHovered: boolean;
  config: LightingConfig;
  environment: LightingEnvironment;
  isDarkTheme: boolean;
  explodeFactor: number;
  rotation: number;
  pitch: number;
  onSelect: () => void;
  onHover: (hover: boolean) => void;
}

export function Building3DModel({
  location,
  isSelected,
  isHovered,
  config,
  environment,
  isDarkTheme,
  explodeFactor,
  rotation,
  pitch,
  onSelect,
  onHover,
}: Building3DModelProps) {
  const floorCount = location.totalFloors || 3;
  const floorHeight = 18;

  // Canvas coordinates
  const posX = location.coordinates.x * 7.5;
  const posY = location.coordinates.y * 5.6;

  // Face lighting calculation
  const faceLighting = calculateBuildingFaceLighting(
    config,
    isDarkTheme,
    isSelected,
    isHovered
  );

  const isNight = config.timeOfDay === 'night';
  const isSunset = config.timeOfDay === 'sunset';

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className="absolute cursor-pointer group"
      style={{
        left: `${posX}px`,
        top: `${posY}px`,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Ground Selection & Hover Glowing Ring */}
      {(isSelected || isHovered) && (
        <div
          className={`absolute -inset-3 rounded-2xl border-2 pointer-events-none transition-all duration-300 ${
            isSelected
              ? 'border-indigo-400 bg-indigo-500/25 shadow-[0_0_25px_rgba(99,102,241,0.6)] animate-pulse'
              : 'border-indigo-300/80 bg-indigo-500/15'
          }`}
          style={{ transform: 'translateZ(0px)' }}
        />
      )}

      {/* Stacked Floor Slabs */}
      {Array.from({ length: floorCount }).map((_, floorIdx) => {
        const elevationZ = floorIdx * (floorHeight + explodeFactor);
        const isTopFloor = floorIdx === floorCount - 1;

        return (
          <div
            key={`floor-${floorIdx}`}
            className="absolute transition-all duration-300 ease-out"
            style={{
              transform: `translateZ(${elevationZ}px)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Ambient Occlusion shadow under floor slab when exploding */}
            {config.aoEnabled && explodeFactor > 0 && floorIdx > 0 && (
              <div
                className="absolute inset-0 rounded-xl pointer-events-none"
                style={{
                  transform: `translateZ(-${Math.min(explodeFactor, 8)}px)`,
                  background: `radial-gradient(ellipse at center, ${faceLighting.creviceAO} 0%, rgba(0,0,0,0) 80%)`,
                  filter: 'blur(3px)',
                }}
              />
            )}

            {/* Building Floor Box */}
            <div
              className={`w-24 h-20 rounded-xl transition-all duration-200 relative overflow-hidden border ${
                isSelected
                  ? 'border-indigo-300 ring-2 ring-indigo-400 shadow-2xl'
                  : isHovered
                  ? 'border-indigo-300 shadow-lg'
                  : isDarkTheme
                  ? 'border-slate-700 shadow-md'
                  : 'border-slate-300/90 shadow-md'
              }`}
              style={{
                background: faceLighting.roofBackground,
                transform: 'translateZ(8px)',
                boxShadow: isSelected
                  ? '0 0 30px rgba(99, 102, 241, 0.8), inset 0 0 15px rgba(255,255,255,0.2)'
                  : undefined,
              }}
            >
              {/* Specular Highlight Sheen across roof */}
              {!config.aoDebugMode && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: faceLighting.specularSheen,
                  }}
                />
              )}

              {/* Architectural Glass Windows with Lighting Model */}
              <div className="w-full h-full p-2 grid grid-cols-4 gap-1 relative z-10">
                {Array.from({ length: 8 }).map((_, wIdx) => {
                  // Individual window interior state (mostly lit, some unlit at night)
                  const isLitWindow = (wIdx + floorIdx * 3) % 4 !== 0;

                  return (
                    <div
                      key={wIdx}
                      className="rounded-2xs transition-colors duration-500 relative overflow-hidden border border-black/10"
                      style={{
                        backgroundColor: config.aoDebugMode
                          ? '#cbd5e1'
                          : isNight
                          ? isLitWindow
                            ? environment.windowInterior
                            : '#090d16'
                          : isSunset
                          ? isLitWindow
                            ? environment.windowInterior
                            : 'rgba(251, 146, 60, 0.4)'
                          : isDarkTheme
                          ? 'rgba(56, 189, 248, 0.35)'
                          : 'rgba(186, 230, 253, 0.75)',
                        boxShadow:
                          (isNight || isSunset) && isLitWindow && !config.aoDebugMode
                            ? `0 0 8px ${environment.windowInterior}`
                            : undefined,
                      }}
                    >
                      {/* Window Reflection diagonal stripe */}
                      {!config.aoDebugMode && !isNight && (
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Floor Base Crevice Ambient Occlusion */}
              {config.aoEnabled && (
                <div
                  className="absolute inset-x-0 bottom-0 h-2 pointer-events-none"
                  style={{
                    background: `linear-gradient(to top, ${faceLighting.creviceAO}, transparent)`,
                  }}
                />
              )}

              {/* Top Rooftop Architecture on highest floor */}
              {isTopFloor && config.showRooftopDetails && (
                <RooftopStructure
                  buildingId={location.id}
                  isDarkTheme={isDarkTheme}
                  config={config}
                />
              )}
            </div>

            {/* Floor Separation Explode Tag */}
            {explodeFactor > 6 && (
              <div
                className={`absolute -right-14 top-1/2 -translate-y-1/2 text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border shadow-md whitespace-nowrap transition-transform ${
                  isDarkTheme
                    ? 'text-indigo-300 bg-slate-900/90 border-indigo-800'
                    : 'text-indigo-900 bg-white/95 border-indigo-200'
                }`}
                style={{ transform: `rotateZ(-${rotation}deg)` }}
              >
                F{floorIdx} • {location.floorsDetail[floorIdx]?.floorName?.split(' ')[0] || `L${floorIdx}`}
              </div>
            )}
          </div>
        );
      })}

      {/* 3D Billboard Building Tag Banner */}
      <div
        className="absolute -top-14 left-1/2 -translate-x-1/2 transition-all select-none pointer-events-none z-20"
        style={{
          transform: `translateZ(${
            floorCount * (floorHeight + explodeFactor) + 25
          }px) rotateZ(-${rotation}deg) rotateX(-${pitch}deg)`,
        }}
      >
        <div
          className={`px-3 py-1.5 rounded-2xl text-[11px] font-black whitespace-nowrap shadow-xl flex items-center gap-1.5 transition-all ${
            isSelected
              ? 'bg-indigo-600 text-white border-2 border-white scale-110 shadow-indigo-600/50'
              : isDarkTheme
              ? 'bg-slate-900/95 text-white border border-slate-700 shadow-slate-950/80'
              : 'bg-white/95 text-slate-900 border border-slate-300 shadow-md'
          }`}
        >
          <BuildingCategoryIcon category={location.category} />
          <span>{location.name.split('&')[0].trim()}</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Custom Rooftop Architectural Structure for each building
 */
function RooftopStructure({
  buildingId,
  isDarkTheme,
  config,
}: {
  buildingId: string;
  isDarkTheme: boolean;
  config: LightingConfig;
}) {
  const isNight = config.timeOfDay === 'night';

  switch (buildingId) {
    case 'loc-admin-block':
      // Helipad + Glass Atrium Skylight Dome
      return (
        <div className="absolute inset-x-2 top-2 h-8 rounded-full border border-sky-400/70 bg-gradient-to-tr from-sky-400/40 via-indigo-300/30 to-white/80 backdrop-blur-xs flex items-center justify-center shadow-md">
          <div className="w-6 h-6 rounded-full border border-dashed border-white flex items-center justify-center text-[9px] font-black text-slate-900 dark:text-white">
            H
          </div>
        </div>
      );

    case 'loc-cse-block':
      // Solar Panel Matrix + Glowing AI Antenna
      return (
        <div className="absolute inset-2 flex flex-col items-center justify-between p-1 bg-slate-950/90 rounded-md border border-blue-500/50">
          <div className="grid grid-cols-4 gap-0.5 w-full h-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="bg-blue-600/90 border border-blue-400/60 rounded-2xs"
              />
            ))}
          </div>
          <div
            className={`w-1.5 h-3 rounded-full ${
              isNight
                ? 'bg-cyan-300 shadow-[0_0_10px_#22d3ee] animate-ping'
                : 'bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)]'
            }`}
          />
        </div>
      );

    case 'loc-ece-block':
      // RF Microwave Satellite Dish & Beacon
      return (
        <div className="absolute top-1 right-2 w-7 h-7 rounded-full border-2 border-slate-400 bg-slate-300 dark:bg-slate-700 flex items-center justify-center shadow-md">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
        </div>
      );

    case 'loc-central-library':
      // Iconic Central Pyramid Glass Skylight
      return (
        <div className="absolute inset-x-4 top-2 h-7 bg-amber-400/35 border border-amber-300/70 rounded-t-xl backdrop-blur-xs flex items-center justify-center shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
        </div>
      );

    case 'loc-grand-auditorium':
      // Arched Amphitheater Vaulted Roof Shell
      return (
        <div className="absolute inset-1 rounded-t-full bg-gradient-to-r from-purple-600/40 via-pink-500/40 to-purple-600/40 border border-pink-400/60 flex items-center justify-center shadow-inner">
          <span className="text-[8px] font-mono uppercase tracking-widest text-pink-300 font-black">
            STAGE
          </span>
        </div>
      );

    case 'loc-central-cafeteria':
      // Dining Patio Terrace & Parasols
      return (
        <div className="absolute inset-1 flex items-center justify-around p-1 bg-amber-950/20 rounded-md">
          <div className="w-3.5 h-3.5 rounded-full bg-red-500 border border-white shadow-xs" />
          <div className="w-3.5 h-3.5 rounded-full bg-amber-500 border border-white shadow-xs" />
          <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border border-white shadow-xs" />
        </div>
      );

    case 'loc-health-center':
      // Urgent Care Medical Cross
      return (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-5 h-5 bg-red-600 rounded-sm flex items-center justify-center shadow-md border border-white">
            <span className="text-white font-black text-xs leading-none">+</span>
          </div>
        </div>
      );

    case 'loc-indoor-sports-complex':
      // Sports Arena Vaulted Truss Barrel Roof
      return (
        <div className="absolute inset-2 rounded-t-2xl bg-gradient-to-b from-blue-500/30 to-blue-700/30 border border-blue-400/50 flex items-center justify-center">
          <Trophy className="w-3 h-3 text-amber-400" />
        </div>
      );

    case 'loc-mech-robotics-lab':
      // Industrial Skylight & Exhaust Chimney Stack
      return (
        <div className="absolute inset-2 flex items-center justify-between px-1.5 bg-slate-800/40 rounded border border-slate-500/40">
          <Wrench className="w-3 h-3 text-slate-400" />
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
        </div>
      );

    case 'loc-main-gate':
      // Monumental Arch Gate
      return (
        <div className="absolute inset-x-1 top-0 h-3 bg-emerald-700 rounded-t-full flex items-center justify-center border-t border-emerald-400">
          <span className="text-[7px] font-bold text-white tracking-widest uppercase">
            GATE
          </span>
        </div>
      );

    default:
      return (
        <div className="absolute inset-2 border border-slate-400/30 rounded bg-slate-500/10 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-slate-400/40" />
        </div>
      );
  }
}

/**
 * Category Icon Helper
 */
function BuildingCategoryIcon({ category }: { category: string }) {
  switch (category) {
    case 'department':
      return <Zap className="w-3.5 h-3.5 text-indigo-400" />;
    case 'library':
      return <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
    case 'health':
      return <HeartPulse className="w-3.5 h-3.5 text-red-500" />;
    case 'cafeteria':
      return <Utensils className="w-3.5 h-3.5 text-amber-500" />;
    case 'sports':
      return <Trophy className="w-3.5 h-3.5 text-yellow-500" />;
    case 'laboratory':
      return <Wrench className="w-3.5 h-3.5 text-cyan-400" />;
    case 'facility':
      return <Shield className="w-3.5 h-3.5 text-emerald-400" />;
    default:
      return <Box className="w-3.5 h-3.5 text-slate-400" />;
  }
}
