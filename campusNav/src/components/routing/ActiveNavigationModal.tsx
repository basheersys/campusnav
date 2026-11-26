import React, { useEffect, useState, useRef } from 'react';
import {
  X,
  Volume2,
  ChevronRight,
  ChevronLeft,
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  TrendingUp,
  TrendingDown,
  Building,
  CheckCircle,
  Accessibility,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Sparkles,
  Eye,
  Map,
} from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';
import { usePreferencesStore } from '../../stores/preferences-store';
import { voiceGuidance } from '../../lib/voice-guidance';
import type { MovementType } from '../../types/route';

export function ActiveNavigationModal() {
  const {
    activeRoute,
    isNavigating,
    currentStepIndex,
    isAutoPlayingNav,
    setIsAutoPlayingNav,
    nextStep,
    prevStep,
    stopNavigation,
    openMap360Tour,
    activeView,
    setActiveView,
  } = useNavigationStore();

  const { distanceUnit, autoAdvanceNavigation } = usePreferencesStore();

  const [simSpeedMultiplier, setSimSpeedMultiplier] = useState<number>(1);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(4);

  // Auto-Pilot Step Advancing Timer
  useEffect(() => {
    if (!isNavigating || !activeRoute) return;

    if (!isAutoPlayingNav || !autoAdvanceNavigation) {
      return;
    }

    const totalSteps = activeRoute.steps.length;
    if (currentStepIndex >= totalSteps - 1) {
      return;
    }

    const currentStep = activeRoute.steps[currentStepIndex];
    // Base step duration: between 3s and 6s based on distance, divided by speed multiplier
    const stepDurationSecs = Math.max(3, Math.min(6, Math.round((currentStep.distanceMeters || 20) / 10))) / simSpeedMultiplier;

    setSecondsRemaining(Math.round(stepDurationSecs));

    const countdownInterval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const advanceTimeout = setTimeout(() => {
      nextStep();
    }, stepDurationSecs * 1000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(advanceTimeout);
    };
  }, [
    isNavigating,
    currentStepIndex,
    isAutoPlayingNav,
    autoAdvanceNavigation,
    simSpeedMultiplier,
    activeRoute,
    nextStep,
  ]);

  if (!isNavigating || !activeRoute) return null;

  const currentStep = activeRoute.steps[currentStepIndex];
  if (!currentStep) return null;

  const totalSteps = activeRoute.steps.length;
  const isLastStep = currentStepIndex === totalSteps - 1;
  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  // Check if current step has an associated 360 tour location
  const stepPano = CAMPUS_LOCATIONS.find(
    (loc) =>
      loc.panoramaId &&
      (currentStep.instruction.toLowerCase().includes(loc.name.toLowerCase()) ||
        (currentStep.subInstruction &&
          currentStep.subInstruction.toLowerCase().includes(loc.name.toLowerCase())))
  ) || (isLastStep ? CAMPUS_LOCATIONS.find((l) => l.id === activeRoute.destinationId && l.panoramaId) : null);

  const formatDistance = (meters: number) => {
    if (distanceUnit === 'feet') {
      return `${Math.round(meters * 3.28084)} ft`;
    }
    return `${meters} m`;
  };

  const renderMovementIcon = (type: MovementType) => {
    switch (type) {
      case 'turn_left':
        return <CornerUpLeft className="w-9 h-9 text-indigo-400" />;
      case 'turn_right':
        return <CornerUpRight className="w-9 h-9 text-indigo-400" />;
      case 'ramp_up':
        return <TrendingUp className="w-9 h-9 text-blue-400" />;
      case 'ramp_down':
        return <TrendingDown className="w-9 h-9 text-blue-400" />;
      case 'elevator_up':
      case 'elevator_down':
        return <Accessibility className="w-9 h-9 text-purple-400" />;
      case 'arrive':
        return <CheckCircle className="w-9 h-9 text-emerald-400" />;
      default:
        return <ArrowUp className="w-9 h-9 text-indigo-400" />;
    }
  };

  const handleSpeakCurrent = () => {
    voiceGuidance.speak(currentStep.spokenCue);
  };

  return (
    <div className="fixed bottom-2 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-2 sm:px-4 animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-slate-900/95 text-white backdrop-blur-md rounded-2xl shadow-2xl border border-slate-700/80 p-3 sm:p-5 flex flex-col gap-2.5 sm:gap-4">
        {/* Top Progress & Exit Bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-indigo-400 bg-indigo-950/80 px-2 sm:px-2.5 py-0.5 rounded-full border border-indigo-800">
              {currentStepIndex + 1}/{totalSteps}
            </span>
            <span className="text-[11px] sm:text-xs text-slate-400 truncate max-w-[140px] sm:max-w-[220px]">
              To: <strong className="text-white">{activeRoute.destinationName}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5">
            {/* Toggle Between 360 Tour View and 2D Map View */}
            <button
              id="btn-nav-toggle-view"
              onClick={() => setActiveView(activeView === 'panorama' ? 'map' : 'panorama')}
              className="text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-700/80 text-indigo-300 flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer"
              title={activeView === 'panorama' ? 'Switch to 2D Map View' : 'Switch to 360° Virtual Tour View'}
            >
              {activeView === 'panorama' ? (
                <>
                  <Map className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-400" />
                  <span>2D Map</span>
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-indigo-400" />
                  <span>360° Tour</span>
                </>
              )}
            </button>

            {/* Auto-Pilot Toggle Button (Automated by Default) */}
            <button
              id="btn-toggle-autopilot-nav"
              onClick={() => setIsAutoPlayingNav(!isAutoPlayingNav)}
              className={`text-[10px] sm:text-[11px] font-bold px-2 sm:px-2.5 py-1 rounded-lg border transition-all flex items-center gap-1 sm:gap-1.5 ${
                isAutoPlayingNav
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80 shadow-xs'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
              }`}
              title={isAutoPlayingNav ? 'Pause Automated Turn-by-Turn' : 'Resume Automated Turn-by-Turn'}
            >
              {isAutoPlayingNav ? (
                <>
                  <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 animate-pulse" />
                  <span>{secondsRemaining > 0 ? `${secondsRemaining}s` : 'Next'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span>Paused</span>
                </>
              )}
            </button>

            <button
              onClick={handleSpeakCurrent}
              className="p-1 sm:p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Repeat Voice Prompt"
              aria-label="Repeat Voice Prompt"
            >
              <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              onClick={stopNavigation}
              className="p-1 sm:p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
              title="Stop Navigation"
              aria-label="Stop Navigation"
            >
              <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div className="w-full h-1 sm:h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-blue-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Core Maneuver & Direction */}
        <div className="flex items-start gap-2.5 sm:gap-4">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-slate-800 flex items-center justify-center flex-shrink-0 shadow-inner">
            {renderMovementIcon(currentStep.movementType)}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="text-xs sm:text-lg font-extrabold text-white leading-snug">
              {currentStep.instruction}
            </h3>
            {currentStep.subInstruction && (
              <p className="text-[11px] sm:text-xs text-indigo-300 mt-0.5 sm:mt-1 flex items-center gap-1 font-medium">
                {currentStep.subInstruction}
              </p>
            )}
            {currentStep.distanceMeters > 0 && (
              <p className="text-[10px] sm:text-xs font-mono text-slate-400 mt-0.5 sm:mt-1">
                Distance: {formatDistance(currentStep.distanceMeters)} (~
                {Math.round(currentStep.durationSeconds / 60) || 1} min)
              </p>
            )}

            {stepPano && (
              <button
                onClick={() => openMap360Tour(stepPano.panoramaId, 'pip')}
                className="mt-2 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg sm:rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] sm:text-xs font-bold transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
                title="Open 360° street view panorama for this checkpoint"
              >
                <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>360° Street View</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Action Buttons with Simulation Multiplier */}
        <div className="flex items-center justify-between pt-1.5 sm:pt-2 border-t border-slate-800 gap-2 sm:gap-3">
          <button
            onClick={prevStep}
            disabled={currentStepIndex === 0}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-semibold bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-slate-300 flex items-center gap-1 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">Previous</span>
          </button>

          {/* Simulation Speed Pill */}
          <div className="flex rounded-lg bg-slate-800/80 p-0.5 border border-slate-700 text-[10px] font-bold">
            <button
              onClick={() => setSimSpeedMultiplier(1)}
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md transition-colors ${
                simSpeedMultiplier === 1 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              1x
            </button>
            <button
              onClick={() => setSimSpeedMultiplier(2)}
              className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-md transition-colors ${
                simSpeedMultiplier === 2 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              2x
            </button>
          </div>

          <button
            onClick={nextStep}
            className={`flex-1 max-w-xs py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-extrabold shadow-lg flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              isLastStep
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30 text-white'
                : 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-600/30 text-white'
            }`}
          >
            <span>{isLastStep ? 'Finish' : 'Next Step'}</span>
            <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
