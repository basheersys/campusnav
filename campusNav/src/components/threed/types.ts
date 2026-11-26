import type React from 'react';

export type TimeOfDay = 'day' | 'sunset' | 'night' | 'fog';
export type ViewMode = '3d-vector' | 'google-satellite';
export type GroundTextureMode = 'realistic' | 'architectural' | 'blueprint';

export interface LightingConfig {
  timeOfDay: TimeOfDay;
  sunAzimuth: number; // 0 - 360 degrees
  sunElevation: number; // 15 - 80 degrees
  aoEnabled: boolean;
  aoIntensity: number; // 0 - 1
  aoRadius: number; // 4 - 24 px
  castShadows: boolean;
  shadowSoftness: number; // 0 - 10 px
  groundTextureMode: GroundTextureMode;
  showStreetLamps: boolean;
  showTreesAndProps: boolean;
  showRooftopDetails: boolean;
  aoDebugMode: boolean; // View pure ambient occlusion pass in grayscale
}

export interface LightingEnvironment {
  bg: string;
  skyGradient: string;
  sunColor: string;
  sunDisc: {
    color: string;
    glow: string;
    show: boolean;
  };
  ambientSky: string;
  groundBounce: string;
  shadowColor: string;
  shadowOpacity: number;
  windowGlow: string;
  windowInterior: string;
  streetLightIntensity: number; // 0 - 1
  fogDensity: number;
  lensSpecular: string;
}

export interface BuildingFaceLighting {
  roofBackground: string;
  roofBrightness: number;
  sunnyWallBackground: string;
  shadedWallBackground: string;
  specularSheen: string;
  cornerHighlight: string;
  creviceAO: string;
}
