import React, { useRef, useEffect } from 'react';
import type { LightingConfig, LightingEnvironment } from './types';
import { calculateShadowVector } from './lighting-engine';
import { CAMPUS_LOCATIONS } from '../../data/locations';

interface GroundPlaneCanvasProps {
  config: LightingConfig;
  environment: LightingEnvironment;
  isDarkTheme: boolean;
  selectedBuildingId?: string;
  hoveredBuildingId?: string;
}

// Fixed campus tree positions
export const CAMPUS_TREES = [
  { x: 140, y: 120, r: 14 },
  { x: 140, y: 190, r: 16 },
  { x: 140, y: 360, r: 15 },
  { x: 140, y: 440, r: 14 },
  { x: 480, y: 110, r: 16 },
  { x: 480, y: 460, r: 15 },
  { x: 620, y: 150, r: 14 },
  { x: 620, y: 410, r: 16 },
  { x: 260, y: 230, r: 12 },
  { x: 340, y: 230, r: 13 },
  { x: 740, y: 220, r: 15 },
  { x: 740, y: 390, r: 14 },
];

// Campus street lamp coordinates along paths
export const CAMPUS_STREET_LAMPS = [
  { x: 160, y: 150 },
  { x: 160, y: 270 },
  { x: 160, y: 410 },
  { x: 300, y: 270 },
  { x: 440, y: 270 },
  { x: 570, y: 270 },
  { x: 570, y: 150 },
  { x: 570, y: 410 },
  { x: 700, y: 270 },
];

export function GroundPlaneCanvas({
  config,
  environment,
  isDarkTheme,
  selectedBuildingId,
  hoveredBuildingId,
}: GroundPlaneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const ripplePhaseRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isSubscribed = true;

    const render = () => {
      if (!isSubscribed) return;
      ripplePhaseRef.current += 0.03;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // -------------------------------------------------------------
      // 1. BASE GROUND TEXTURE PASS
      // -------------------------------------------------------------
      if (config.aoDebugMode) {
        // Pure white background in AO Debug Mode to see only occlusion
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
      } else if (config.groundTextureMode === 'blueprint') {
        // Architectural Blueprint Grid Mode
        renderBlueprintTerrain(ctx, width, height, isDarkTheme);
      } else {
        // Realistic Turf & Paving or Architectural Mode
        renderRealisticTerrain(
          ctx,
          width,
          height,
          config,
          environment,
          isDarkTheme,
          ripplePhaseRef.current
        );
      }

      // -------------------------------------------------------------
      // 2. DIRECTIONAL SUN / MOON CAST SHADOWS PASS
      // -------------------------------------------------------------
      if (config.castShadows && !config.aoDebugMode) {
        renderCastShadows(ctx, config, environment);
      }

      // -------------------------------------------------------------
      // 3. GROUND CONTACT AMBIENT OCCLUSION (AO) PASS
      // -------------------------------------------------------------
      if (config.aoEnabled) {
        renderAmbientOcclusion(ctx, config, isDarkTheme);
      }

      // -------------------------------------------------------------
      // 4. NIGHT / SUNSET STREET LAMP ILLUMINATION POOLS
      // -------------------------------------------------------------
      if (
        config.showStreetLamps &&
        environment.streetLightIntensity > 0 &&
        !config.aoDebugMode
      ) {
        renderStreetLightPools(ctx, environment);
      }

      // Keep animating water ripples if water feature is visible
      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      isSubscribed = false;
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [config, environment, isDarkTheme, selectedBuildingId, hoveredBuildingId]);

  return (
    <canvas
      ref={canvasRef}
      width={820}
      height={640}
      className="absolute inset-0 w-full h-full pointer-events-none rounded-3xl"
      style={{
        transform: 'translateZ(0px)',
      }}
    />
  );
}

/**
 * ------------------------------------------------------------------
 * Realistic Ground Terrain Rendering:
 * Grass with mower stripes & stippling, paved plazas, asphalt roads,
 * pedestrian crossings, track & courts, central fountain pond.
 * ------------------------------------------------------------------
 */
function renderRealisticTerrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  config: LightingConfig,
  env: LightingEnvironment,
  isDarkTheme: boolean,
  ripplePhase: number
) {
  const isNight = config.timeOfDay === 'night';
  const isSunset = config.timeOfDay === 'sunset';
  const isFog = config.timeOfDay === 'fog';

  // Base grass colors
  let grassLight = '#3b7a57';
  let grassDark = '#2d6a4f';
  let roadAsphalt = '#334155';
  let roadBorder = '#475569';
  let plazaStone = '#e2e8f0';
  let plazaJoint = '#cbd5e1';

  if (isNight) {
    grassLight = '#0f241d';
    grassDark = '#091813';
    roadAsphalt = '#0f172a';
    roadBorder = '#1e293b';
    plazaStone = '#1e293b';
    plazaJoint = '#0f172a';
  } else if (isSunset) {
    grassLight = '#4d6836';
    grassDark = '#385126';
    roadAsphalt = '#3f3938';
    roadBorder = '#574d4b';
    plazaStone = '#fed7aa';
    plazaJoint = '#fdba74';
  } else if (isFog) {
    grassLight = '#4b5e54';
    grassDark = '#3d4d44';
    roadAsphalt = '#475569';
    roadBorder = '#64748b';
    plazaStone = '#cbd5e1';
    plazaJoint = '#94a3b8';
  } else if (isDarkTheme) {
    grassLight = '#183b2b';
    grassDark = '#10281d';
    roadAsphalt = '#1e293b';
    roadBorder = '#334155';
    plazaStone = '#334155';
    plazaJoint = '#1e293b';
  }

  // A. Grass field with alternating mower stripes
  ctx.fillStyle = grassLight;
  ctx.fillRect(0, 0, width, height);

  if (config.groundTextureMode === 'realistic') {
    const stripeWidth = 24;
    ctx.fillStyle = grassDark;
    for (let x = 0; x < width; x += stripeWidth * 2) {
      ctx.fillRect(x, 0, stripeWidth, height);
    }

    // Subtle diagonal lawn aeration stipple lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    for (let d = -width; d < width * 2; d += 16) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + height, height);
      ctx.stroke();
    }
  }

  // B. Asphalt Roadways Network
  // West perimeter loop
  drawAsphaltRoad(ctx, 16, 20, 50, 500, roadAsphalt, roadBorder, isNight, isSunset);
  // East perimeter loop
  drawAsphaltRoad(ctx, 540, 20, 50, 500, roadAsphalt, roadBorder, isNight, isSunset);
  // Central cross road
  drawAsphaltRoad(ctx, 16, 260, 788, 50, roadAsphalt, roadBorder, isNight, isSunset);
  // North entrance driveway
  drawAsphaltRoad(ctx, 16, 20, 300, 45, roadAsphalt, roadBorder, isNight, isSunset);

  // Pedestrian Zebra Crossings at intersections
  drawZebraCrossing(ctx, 16, 265, 50, 40);
  drawZebraCrossing(ctx, 540, 265, 50, 40);
  drawZebraCrossing(ctx, 180, 265, 30, 40);
  drawZebraCrossing(ctx, 420, 265, 30, 40);

  // C. Central Quad Plaza & Cobblestone Pavers
  const quadX = 220;
  const quadY = 120;
  const quadW = 280;
  const quadH = 260;

  // Plaza base platform
  ctx.save();
  ctx.fillStyle = plazaStone;
  ctx.strokeStyle = plazaJoint;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, quadX, quadY, quadW, quadH, 20);
  ctx.fill();
  ctx.stroke();

  // Decorative Paver Grid Pattern
  if (config.groundTextureMode === 'realistic') {
    ctx.strokeStyle = isNight ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    const paverSize = 14;
    for (let px = quadX + 10; px < quadX + quadW - 10; px += paverSize) {
      ctx.beginPath();
      ctx.moveTo(px, quadY + 10);
      ctx.lineTo(px, quadY + quadH - 10);
      ctx.stroke();
    }
    for (let py = quadY + 10; py < quadY + quadH - 10; py += paverSize) {
      ctx.beginPath();
      ctx.moveTo(quadX + 10, py);
      ctx.lineTo(quadX + quadW - 10, py);
      ctx.stroke();
    }
  }

  // Inner manicured lawn inside Quad
  const innerLawnW = quadW - 60;
  const innerLawnH = quadH - 60;
  ctx.fillStyle = isNight ? '#0b1d16' : isDarkTheme ? '#133023' : '#40916c';
  drawRoundedRect(ctx, quadX + 30, quadY + 30, innerLawnW, innerLawnH, 14);
  ctx.fill();

  // D. Central Water Fountain Feature with Animated Waves
  const fountainCenterX = quadX + quadW / 2;
  const fountainCenterY = quadY + quadH / 2;
  const outerRadius = 38;

  // Stone basin border
  ctx.beginPath();
  ctx.arc(fountainCenterX, fountainCenterY, outerRadius + 4, 0, Math.PI * 2);
  ctx.fillStyle = isNight ? '#334155' : '#94a3b8';
  ctx.fill();

  // Water body with radial depth gradient
  const waterGrad = ctx.createRadialGradient(
    fountainCenterX,
    fountainCenterY,
    4,
    fountainCenterX,
    fountainCenterY,
    outerRadius
  );
  if (isNight) {
    waterGrad.addColorStop(0, '#38bdf8');
    waterGrad.addColorStop(0.5, '#0284c7');
    waterGrad.addColorStop(1, '#0c4a6e');
  } else if (isSunset) {
    waterGrad.addColorStop(0, '#fed7aa');
    waterGrad.addColorStop(0.4, '#f97316');
    waterGrad.addColorStop(1, '#9a3412');
  } else {
    waterGrad.addColorStop(0, '#e0f2fe');
    waterGrad.addColorStop(0.3, '#38bdf8');
    waterGrad.addColorStop(1, '#0284c7');
  }

  ctx.beginPath();
  ctx.arc(fountainCenterX, fountainCenterY, outerRadius, 0, Math.PI * 2);
  ctx.fillStyle = waterGrad;
  ctx.fill();

  // Water concentric ripple waves
  const ripple1 = ((ripplePhase * 12) % outerRadius);
  const ripple2 = (((ripplePhase * 12) + outerRadius / 2) % outerRadius);

  ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.45)' : 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.arc(fountainCenterX, fountainCenterY, Math.max(3, ripple1), 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(fountainCenterX, fountainCenterY, Math.max(3, ripple2), 0, Math.PI * 2);
  ctx.stroke();

  // Center jet stone pedestal
  ctx.beginPath();
  ctx.arc(fountainCenterX, fountainCenterY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();

  // E. Sports Arena Running Track & Outdoor Court (Lower Right)
  renderSportsComplexSurfaces(ctx, isNight, isDarkTheme);

  // F. Garden Flower Beds & Shrubbery
  renderGardenFlowerBeds(ctx, isNight, isSunset);
}

/**
 * Asphalt road drawer with centerline dashes and curbs
 */
function drawAsphaltRoad(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roadColor: string,
  borderColor: string,
  isNight: boolean,
  isSunset: boolean
) {
  ctx.save();
  // Road pavement
  ctx.fillStyle = roadColor;
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  // Dashed lane divider
  ctx.strokeStyle = isNight ? '#fbbf24' : isSunset ? '#fef08a' : '#facc15';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);

  if (w > h) {
    // Horizontal road
    ctx.beginPath();
    ctx.moveTo(x + 10, y + h / 2);
    ctx.lineTo(x + w - 10, y + h / 2);
    ctx.stroke();
  } else {
    // Vertical road
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 10);
    ctx.lineTo(x + w / 2, y + h - 10);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Zebra pedestrian crossing
 */
function drawZebraCrossing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  const barWidth = 6;
  const gap = 5;
  for (let bx = x; bx < x + w - barWidth; bx += barWidth + gap) {
    ctx.fillRect(bx, y, barWidth, h);
  }
  ctx.restore();
}

/**
 * Outdoor running track & sports courts near Indoor Sports Arena
 */
function renderSportsComplexSurfaces(
  ctx: CanvasRenderingContext2D,
  isNight: boolean,
  isDarkTheme: boolean
) {
  const trackX = 660;
  const trackY = 460;
  const trackW = 130;
  const trackH = 150;

  ctx.save();
  // Running Track (Brick-red polyurethane oval)
  ctx.fillStyle = isNight ? '#450a0a' : '#b91c1c';
  drawRoundedRect(ctx, trackX, trackY, trackW, trackH, 40);
  ctx.fill();

  // Inner field (Green grass infield)
  ctx.fillStyle = isNight ? '#0b1d16' : isDarkTheme ? '#123021' : '#22c55e';
  drawRoundedRect(ctx, trackX + 18, trackY + 18, trackW - 36, trackH - 36, 25);
  ctx.fill();

  // White lane curves
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, trackX + 6, trackY + 6, trackW - 12, trackH - 12, 34);
  ctx.stroke();
  drawRoundedRect(ctx, trackX + 12, trackY + 12, trackW - 24, trackH - 24, 30);
  ctx.stroke();

  // Basketball court inside field
  const courtX = trackX + 32;
  const courtY = trackY + 45;
  ctx.fillStyle = isNight ? '#1e3a8a' : '#2563eb';
  ctx.fillRect(courtX, courtY, 66, 60);

  // Court lines
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(courtX, courtY, 66, 60);
  ctx.beginPath();
  ctx.moveTo(courtX + 33, courtY);
  ctx.lineTo(courtX + 33, courtY + 60);
  ctx.stroke();

  ctx.restore();
}

/**
 * Landscaped garden flower beds with blooming clusters
 */
function renderGardenFlowerBeds(
  ctx: CanvasRenderingContext2D,
  isNight: boolean,
  isSunset: boolean
) {
  if (isNight) return; // In night, flowers are in dark silhouette

  const beds = [
    { x: 190, y: 140, w: 20, h: 90 },
    { x: 508, y: 140, w: 20, h: 90 },
    { x: 230, y: 388, w: 120, h: 18 },
    { x: 380, y: 388, w: 120, h: 18 },
  ];

  ctx.save();
  beds.forEach((bed) => {
    // Mulch border
    ctx.fillStyle = isSunset ? '#451a03' : '#78350f';
    drawRoundedRect(ctx, bed.x, bed.y, bed.w, bed.h, 6);
    ctx.fill();

    // Flower clusters
    const colors = ['#ec4899', '#f59e0b', '#a855f7', '#ffffff', '#ef4444'];
    for (let fx = bed.x + 4; fx < bed.x + bed.w - 4; fx += 7) {
      for (let fy = bed.y + 4; fy < bed.y + bed.h - 4; fy += 7) {
        const col = colors[(fx + fy) % colors.length];
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  ctx.restore();
}

/**
 * ------------------------------------------------------------------
 * Blueprint Grid Terrain Mode
 * ------------------------------------------------------------------
 */
function renderBlueprintTerrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  isDarkTheme: boolean
) {
  ctx.save();
  ctx.fillStyle = isDarkTheme ? '#0b1329' : '#0369a1';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = isDarkTheme ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1;

  const gridSize = 25;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Large coordinate axes crosshairs
  ctx.strokeStyle = isDarkTheme ? '#38bdf8' : '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width / 2, 0);
  ctx.lineTo(width / 2, height);
  ctx.moveTo(0, height / 2);
  ctx.lineTo(width, height / 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * ------------------------------------------------------------------
 * Directional Sun / Moon Cast Shadows:
 * Trigonometrically projected from each building footprint and trees
 * ------------------------------------------------------------------
 */
function renderCastShadows(
  ctx: CanvasRenderingContext2D,
  config: LightingConfig,
  env: LightingEnvironment
) {
  const shadowColor = env.shadowColor;
  ctx.save();

  // Soft penumbra blurring
  if (config.shadowSoftness > 0) {
    ctx.filter = `blur(${config.shadowSoftness}px)`;
  }

  // 1. Building Cast Shadows
  CAMPUS_LOCATIONS.forEach((loc) => {
    const floorCount = loc.totalFloors || 3;
    const floorHeight = 18;
    const buildingHeight = floorCount * floorHeight;

    const { dx, dy } = calculateShadowVector(config, buildingHeight);
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;

    const posX = loc.coordinates.x * 7.5;
    const posY = loc.coordinates.y * 5.6;
    const bldW = 96; // 24 * 4 (matching building width w-24)
    const bldH = 80; // 20 * 4 (matching building height h-20)

    // Base coordinates
    const p0 = { x: posX, y: posY };
    const p1 = { x: posX + bldW, y: posY };
    const p2 = { x: posX + bldW, y: posY + bldH };
    const p3 = { x: posX, y: posY + bldH };

    // Projected top coordinates
    const q0 = { x: p0.x + dx, y: p0.y + dy };
    const q1 = { x: p1.x + dx, y: p1.y + dy };
    const q2 = { x: p2.x + dx, y: p2.y + dy };
    const q3 = { x: p3.x + dx, y: p3.y + dy };

    // Shadow polygon projection
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(q1.x, q1.y);
    ctx.lineTo(q2.x, q2.y);
    ctx.lineTo(q3.x, q3.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    ctx.fill();

    // Connect top projection
    ctx.beginPath();
    ctx.moveTo(q0.x, q0.y);
    ctx.lineTo(q1.x, q1.y);
    ctx.lineTo(q2.x, q2.y);
    ctx.lineTo(q3.x, q3.y);
    ctx.closePath();
    ctx.fill();
  });

  // 2. Tree Cast Shadows
  if (config.showTreesAndProps) {
    const treeHeight = 28;
    const { dx, dy } = calculateShadowVector(config, treeHeight);

    CAMPUS_TREES.forEach((tree) => {
      ctx.beginPath();
      ctx.ellipse(
        tree.x + dx * 0.7,
        tree.y + dy * 0.7,
        tree.r * 1.1,
        tree.r * 0.7,
        Math.atan2(dy, dx),
        0,
        Math.PI * 2
      );
      ctx.fillStyle = shadowColor;
      ctx.fill();
    });
  }

  ctx.restore();
}

/**
 * ------------------------------------------------------------------
 * Ground Contact Ambient Occlusion (AO):
 * Rich contact occlusion skirts under building foundations,
 * internal crevices, and tree roots.
 * ------------------------------------------------------------------
 */
function renderAmbientOcclusion(
  ctx: CanvasRenderingContext2D,
  config: LightingConfig,
  isDarkTheme: boolean
) {
  const { aoIntensity, aoRadius, aoDebugMode } = config;
  const alpha = Math.min(1.0, aoIntensity * 0.85);

  ctx.save();

  CAMPUS_LOCATIONS.forEach((loc) => {
    const posX = loc.coordinates.x * 7.5;
    const posY = loc.coordinates.y * 5.6;
    const bldW = 96;
    const bldH = 80;

    // Contact AO Skirt around building foundation
    const rad = aoRadius;
    const aoGrad = ctx.createRadialGradient(
      posX + bldW / 2,
      posY + bldH / 2,
      Math.min(bldW, bldH) / 2,
      posX + bldW / 2,
      posY + bldH / 2,
      Math.max(bldW, bldH) / 2 + rad
    );

    const baseColor = aoDebugMode
      ? `rgba(0, 0, 0, ${alpha})`
      : isDarkTheme
      ? `rgba(0, 0, 0, ${alpha})`
      : `rgba(15, 23, 42, ${alpha * 0.8})`;

    aoGrad.addColorStop(0, baseColor);
    aoGrad.addColorStop(0.5, `rgba(0, 0, 0, ${alpha * 0.4})`);
    aoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = aoGrad;
    ctx.fillRect(posX - rad, posY - rad, bldW + rad * 2, bldH + rad * 2);

    // Dark tight contact line immediately under building edge
    ctx.strokeStyle = aoDebugMode
      ? `rgba(0, 0, 0, ${alpha})`
      : `rgba(0, 0, 0, ${alpha * 0.9})`;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, posX - 1, posY - 1, bldW + 2, bldH + 2, 12);
    ctx.stroke();
  });

  // Contact AO under trees
  if (config.showTreesAndProps) {
    CAMPUS_TREES.forEach((tree) => {
      const treeAOGrad = ctx.createRadialGradient(
        tree.x,
        tree.y,
        1,
        tree.x,
        tree.y,
        tree.r + 4
      );
      treeAOGrad.addColorStop(0, `rgba(0, 0, 0, ${alpha * 0.75})`);
      treeAOGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = treeAOGrad;
      ctx.beginPath();
      ctx.arc(tree.x, tree.y, tree.r + 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

/**
 * ------------------------------------------------------------------
 * Street Lamp Illumination Cones during Night / Sunset
 * ------------------------------------------------------------------
 */
function renderStreetLightPools(
  ctx: CanvasRenderingContext2D,
  env: LightingEnvironment
) {
  const intensity = env.streetLightIntensity;
  if (intensity <= 0) return;

  ctx.save();
  CAMPUS_STREET_LAMPS.forEach((lamp) => {
    const lampRadius = 45;
    const lampGrad = ctx.createRadialGradient(
      lamp.x,
      lamp.y,
      3,
      lamp.x,
      lamp.y,
      lampRadius
    );
    lampGrad.addColorStop(0, `rgba(254, 240, 138, ${0.75 * intensity})`);
    lampGrad.addColorStop(0.35, `rgba(251, 191, 36, ${0.35 * intensity})`);
    lampGrad.addColorStop(0.7, `rgba(245, 158, 11, ${0.12 * intensity})`);
    lampGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');

    ctx.fillStyle = lampGrad;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lampRadius, 0, Math.PI * 2);
    ctx.fill();

    // Center bulb glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

/**
 * Utility helper for rounded rectangle path
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
