import type {
  LightingConfig,
  LightingEnvironment,
  BuildingFaceLighting,
  TimeOfDay,
} from './types';

// Default presets for lighting and environment
export const LIGHTING_PRESETS: Record<
  TimeOfDay,
  {
    sunAzimuth: number;
    sunElevation: number;
    aoIntensity: number;
    aoRadius: number;
    shadowSoftness: number;
  }
> = {
  day: {
    sunAzimuth: 135, // South-East sun
    sunElevation: 58, // High crisp daylight
    aoIntensity: 0.75,
    aoRadius: 14,
    shadowSoftness: 4,
  },
  sunset: {
    sunAzimuth: 250, // West-South-West golden sun
    sunElevation: 24, // Low grazing golden hour
    aoIntensity: 0.82,
    aoRadius: 18,
    shadowSoftness: 7,
  },
  night: {
    sunAzimuth: 45, // Moon from North-East
    sunElevation: 42,
    aoIntensity: 0.88,
    aoRadius: 16,
    shadowSoftness: 8,
  },
  fog: {
    sunAzimuth: 180,
    sunElevation: 45,
    aoIntensity: 0.92, // AO strongly dominates in overcast/mist
    aoRadius: 22,
    shadowSoftness: 12,
  },
};

export function getLightingEnvironment(
  config: LightingConfig,
  isDarkTheme: boolean
): LightingEnvironment {
  const { timeOfDay } = config;

  switch (timeOfDay) {
    case 'sunset':
      return {
        bg: isDarkTheme
          ? 'from-amber-950/80 via-orange-950/50 to-slate-950'
          : 'from-amber-100 via-orange-50 to-sky-100',
        skyGradient: 'from-amber-500/25 via-orange-400/15 to-transparent',
        sunColor: '#f97316',
        sunDisc: {
          color: '#fbbf24',
          glow: 'rgba(251, 146, 60, 0.45)',
          show: true,
        },
        ambientSky: 'rgba(254, 215, 170, 0.35)',
        groundBounce: 'rgba(245, 158, 11, 0.2)',
        shadowColor: isDarkTheme ? 'rgba(40, 15, 5, 0.75)' : 'rgba(124, 45, 18, 0.45)',
        shadowOpacity: config.castShadows ? 0.65 : 0,
        windowGlow: 'bg-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.85)]',
        windowInterior: 'rgba(251, 191, 36, 0.75)',
        streetLightIntensity: 0.65,
        fogDensity: 0.1,
        lensSpecular: 'rgba(254, 240, 138, 0.4)',
      };

    case 'night':
      return {
        bg: 'from-slate-950 via-indigo-950/70 to-slate-900',
        skyGradient: 'from-indigo-600/20 via-blue-900/15 to-transparent',
        sunColor: '#93c5fd', // Moonlight
        sunDisc: {
          color: '#e2e8f0',
          glow: 'rgba(147, 197, 253, 0.3)',
          show: true,
        },
        ambientSky: 'rgba(99, 102, 241, 0.22)',
        groundBounce: 'rgba(15, 23, 42, 0.6)',
        shadowColor: 'rgba(2, 6, 23, 0.88)',
        shadowOpacity: config.castShadows ? 0.5 : 0,
        windowGlow: 'bg-sky-300 shadow-[0_0_16px_rgba(56,189,248,0.95)]',
        windowInterior: 'rgba(56, 189, 248, 0.85)',
        streetLightIntensity: 0.95,
        fogDensity: 0.05,
        lensSpecular: 'rgba(186, 230, 253, 0.2)',
      };

    case 'fog':
      return {
        bg: isDarkTheme
          ? 'from-slate-900 via-slate-950 to-slate-900'
          : 'from-slate-200 via-slate-100 to-sky-100/70',
        skyGradient: 'from-slate-400/20 via-slate-300/10 to-transparent',
        sunColor: '#cbd5e1',
        sunDisc: {
          color: '#e2e8f0',
          glow: 'rgba(226, 232, 240, 0.2)',
          show: false,
        },
        ambientSky: 'rgba(203, 213, 225, 0.45)',
        groundBounce: 'rgba(148, 163, 184, 0.2)',
        shadowColor: 'rgba(71, 85, 105, 0.25)',
        shadowOpacity: config.castShadows ? 0.25 : 0,
        windowGlow: 'bg-sky-200/50 shadow-[0_0_8px_rgba(186,230,253,0.5)]',
        windowInterior: 'rgba(186, 230, 253, 0.45)',
        streetLightIntensity: 0.4,
        fogDensity: 0.65,
        lensSpecular: 'rgba(255, 255, 255, 0.15)',
      };

    default: // Day
      return {
        bg: isDarkTheme
          ? 'from-slate-900 via-slate-950 to-slate-900'
          : 'from-sky-100 via-indigo-50/50 to-emerald-50/30',
        skyGradient: 'from-sky-400/12 via-indigo-300/8 to-transparent',
        sunColor: '#fef08a',
        sunDisc: {
          color: '#fef08a',
          glow: 'rgba(254, 240, 138, 0.5)',
          show: true,
        },
        ambientSky: isDarkTheme ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.85)',
        groundBounce: 'rgba(16, 185, 129, 0.12)',
        shadowColor: isDarkTheme ? 'rgba(0, 0, 0, 0.65)' : 'rgba(30, 41, 59, 0.38)',
        shadowOpacity: config.castShadows ? 0.55 : 0,
        windowGlow: isDarkTheme ? 'bg-sky-400/60' : 'bg-sky-300/70',
        windowInterior: 'rgba(125, 211, 252, 0.6)',
        streetLightIntensity: 0,
        fogDensity: 0,
        lensSpecular: 'rgba(255, 255, 255, 0.45)',
      };
  }
}

/**
 * Calculates physical Lambertian face brightness and ambient occlusion for a building
 */
export function calculateBuildingFaceLighting(
  config: LightingConfig,
  isDarkTheme: boolean,
  isSelected: boolean,
  isHovered: boolean
): BuildingFaceLighting {
  const { sunAzimuth, sunElevation, aoIntensity, aoEnabled, timeOfDay } = config;

  if (config.aoDebugMode) {
    // In AO Debug mode, show pure grayscale ambient occlusion
    return {
      roofBackground: '#e2e8f0',
      roofBrightness: 0.9,
      sunnyWallBackground: '#cbd5e1',
      shadedWallBackground: '#94a3b8',
      specularSheen: 'none',
      cornerHighlight: 'rgba(255, 255, 255, 0.2)',
      creviceAO: `rgba(0, 0, 0, ${aoIntensity * 0.9})`,
    };
  }

  const azRad = (sunAzimuth * Math.PI) / 180;
  const elRad = (sunElevation * Math.PI) / 180;

  // Sun unit vector (Z is up)
  const sunX = Math.cos(elRad) * Math.sin(azRad);
  const sunY = -Math.cos(elRad) * Math.cos(azRad);
  const sunZ = Math.sin(elRad);

  // Dot product with roof normal [0, 0, 1]
  const roofDot = Math.max(0.2, sunZ);

  // Dot products for walls facing cardinal directions
  const southWallDot = Math.max(0.15, -sunY);
  const eastWallDot = Math.max(0.15, sunX);

  const directLightMultiplier = timeOfDay === 'night' ? 0.35 : timeOfDay === 'fog' ? 0.4 : 1.0;

  // Roof illumination
  const roofBrightness = Math.min(1.0, 0.4 + roofDot * 0.6 * directLightMultiplier);

  // Ambient occlusion factor
  const aoFactor = aoEnabled ? aoIntensity : 0;
  const creviceAlpha = aoFactor * (timeOfDay === 'night' ? 0.65 : 0.85);

  let roofBg: string;
  let sunnyWallBg: string;
  let shadedWallBg: string;

  if (isSelected) {
    roofBg = 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)';
    sunnyWallBg = '#6366f1';
    shadedWallBg = '#3730a3';
  } else if (isHovered) {
    roofBg = 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)';
    sunnyWallBg = '#818cf8';
    shadedWallBg = '#4338ca';
  } else if (isDarkTheme) {
    if (timeOfDay === 'sunset') {
      roofBg = 'linear-gradient(135deg, #33231d 0%, #1c1917 100%)';
      sunnyWallBg = '#442b23';
      shadedWallBg = '#1c1917';
    } else if (timeOfDay === 'night') {
      roofBg = 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)';
      sunnyWallBg = '#312e81';
      shadedWallBg = '#090d16';
    } else {
      roofBg = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
      sunnyWallBg = '#334155';
      shadedWallBg = '#0b1320';
    }
  } else {
    if (timeOfDay === 'sunset') {
      roofBg = 'linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%)';
      sunnyWallBg = '#ffedd5';
      shadedWallBg = '#e2d5c5';
    } else if (timeOfDay === 'night') {
      roofBg = 'linear-gradient(135deg, #334155 0%, #1e293b 100%)';
      sunnyWallBg = '#475569';
      shadedWallBg = '#0f172a';
    } else {
      roofBg = 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)';
      sunnyWallBg = '#f1f5f9';
      shadedWallBg = '#cbd5e1';
    }
  }

  const specularSheen =
    timeOfDay === 'day'
      ? 'linear-gradient(120deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.05) 50%, rgba(255,255,255,0) 100%)'
      : timeOfDay === 'sunset'
      ? 'linear-gradient(120deg, rgba(254,215,170,0.5) 0%, rgba(251,146,60,0.15) 50%, rgba(255,255,255,0) 100%)'
      : 'linear-gradient(120deg, rgba(147,197,253,0.3) 0%, rgba(99,102,241,0.08) 50%, rgba(255,255,255,0) 100%)';

  const cornerHighlight =
    timeOfDay === 'night'
      ? 'rgba(147, 197, 253, 0.3)'
      : 'rgba(255, 255, 255, 0.55)';

  return {
    roofBackground: roofBg,
    roofBrightness,
    sunnyWallBackground: sunnyWallBg,
    shadedWallBackground: shadedWallBg,
    specularSheen,
    cornerHighlight,
    creviceAO: `rgba(0, 0, 0, ${creviceAlpha})`,
  };
}

/**
 * Computes projected shadow polygon on the ground plane from building base and height
 */
export function calculateShadowVector(config: LightingConfig, height: number): {
  dx: number;
  dy: number;
  length: number;
} {
  const { sunAzimuth, sunElevation, castShadows } = config;
  if (!castShadows) return { dx: 0, dy: 0, length: 0 };

  const azRad = (sunAzimuth * Math.PI) / 180;
  const elRad = Math.max(0.26, (sunElevation * Math.PI) / 180); // clamp min elevation to prevent infinite shadows

  const length = Math.min(180, height / Math.tan(elRad));
  // Shadow casts in opposite direction of sun
  const dx = -Math.sin(azRad) * length;
  const dy = Math.cos(azRad) * length;

  return { dx, dy, length };
}
