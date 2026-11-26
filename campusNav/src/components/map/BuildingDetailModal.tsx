import React from 'react';
import {
  X,
  Navigation,
  Eye,
  Box,
  Bookmark,
  Clock,
  User,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  Accessibility,
  Building,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useNavigationStore } from '../../stores/navigation-store';

export function BuildingDetailModal() {
  const {
    inspectedLocation,
    setInspectedLocation,
    planRoute,
    navigateToLocationDirectly,
    setActiveView,
    setActivePanoramaId,
    openMap360Tour,
    favorites,
    toggleFavorite,
  } = useNavigationStore();

  if (!inspectedLocation) return null;

  const isBookmarked = favorites.includes(inspectedLocation.id);

  const handleStartRoute = () => {
    navigateToLocationDirectly(inspectedLocation.id, true);
  };

  const handleOpenPanorama = () => {
    if (inspectedLocation.panoramaId) {
      setActiveView('map');
      openMap360Tour(inspectedLocation.panoramaId, 'pip');
      setInspectedLocation(null);
    }
  };

  const handleOpen3D = () => {
    setActiveView('threed');
    setInspectedLocation(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl max-h-[92vh] overflow-y-auto flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-10">
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
              <span className="text-[10px] sm:text-xs uppercase font-bold tracking-wider px-2 sm:px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {inspectedLocation.category}
              </span>
              {inspectedLocation.roomNumber && (
                <span className="text-[10px] sm:text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  Room {inspectedLocation.roomNumber}
                </span>
              )}
              {inspectedLocation.accessibility.wheelchairAccessible && (
                <span className="text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center gap-1">
                  <Accessibility className="w-3.5 h-3.5" /> Barrier-Free
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
              {inspectedLocation.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {inspectedLocation.buildingName} • Level {inspectedLocation.floor} of {inspectedLocation.totalFloors}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => toggleFavorite(inspectedLocation.id)}
              className={`p-2 rounded-xl border transition-colors ${
                isBookmarked
                  ? 'bg-amber-50 dark:bg-amber-950 text-amber-600 border-amber-200 dark:border-amber-800'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
              title={isBookmarked ? 'Remove from Bookmarks' : 'Save to Bookmarks'}
            >
              <Bookmark className={`w-4 h-4 sm:w-5 sm:h-5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
            <button
              onClick={() => setInspectedLocation(null)}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close dialog"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Description */}
          <div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {inspectedLocation.description}
            </p>
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Clock className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
              <span>
                <strong className="text-slate-900 dark:text-white">Hours:</strong> {inspectedLocation.operatingHours}
              </span>
            </div>

            {inspectedLocation.headOfDepartment && (
              <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <span className="truncate">
                  <strong className="text-slate-900 dark:text-white">In-Charge:</strong> {inspectedLocation.headOfDepartment}
                </span>
              </div>
            )}

            {inspectedLocation.contactPhone && (
              <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <Phone className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <a
                  href={`tel:${inspectedLocation.contactPhone}`}
                  className="hover:underline text-indigo-600 dark:text-indigo-400 font-mono"
                >
                  {inspectedLocation.contactPhone}
                </a>
              </div>
            )}

            {inspectedLocation.contactEmail && (
              <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
                <Mail className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <a
                  href={`mailto:${inspectedLocation.contactEmail}`}
                  className="hover:underline text-indigo-600 dark:text-indigo-400 truncate"
                >
                  {inspectedLocation.contactEmail}
                </a>
              </div>
            )}
          </div>

          {/* Accessibility Verification Report */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Accessibility className="w-4 h-4 text-blue-600" />
                Accessibility & Barrier-Free Features
              </h3>
              <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Audit Verified
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.hasRamp ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.hasRamp ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Access Ramp {inspectedLocation.accessibility.maxSlopeGradePercent ? `(${inspectedLocation.accessibility.maxSlopeGradePercent}%)` : ''}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.hasElevator ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.hasElevator ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Elevator Access
                </span>
              </div>

              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.hasTactilePaving ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.hasTactilePaving ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Tactile Paving
                </span>
              </div>

              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.hasBrailleSignage ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.hasBrailleSignage ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Braille Signage
                </span>
              </div>

              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.accessibleRestroom ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.accessibleRestroom ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Accessible Restroom
                </span>
              </div>

              <div className="flex items-center gap-2">
                {inspectedLocation.accessibility.audioAssistanceReady ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-slate-400 flex-shrink-0" />
                )}
                <span className={inspectedLocation.accessibility.audioAssistanceReady ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                  Voice Beacon
                </span>
              </div>
            </div>
          </div>

          {/* Floor Directory Breakdown */}
          {inspectedLocation.floorsDetail && inspectedLocation.floorsDetail.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                Building Floor Directory
              </h3>
              <div className="space-y-2">
                {inspectedLocation.floorsDetail.map((fl) => (
                  <div
                    key={fl.floorNumber}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-800 flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {fl.floorName}
                      </span>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {fl.highlightPoints.join(' • ')}
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 font-mono text-[10px] text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
                      {fl.roomsCount} Rooms
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Amenities Pills */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
              Available Amenities
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {inspectedLocation.amenities.map((amenity, idx) => (
                <span
                  key={idx}
                  className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                >
                  {amenity}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="p-3.5 sm:p-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 sm:gap-3 mt-auto">
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-stretch sm:justify-start">
            {inspectedLocation.panoramaId && (
              <button
                onClick={handleOpenPanorama}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100 transition-colors"
              >
                <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>360° VR</span>
              </button>
            )}
            <button
              onClick={handleOpen3D}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 transition-colors"
            >
              <Box className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>3D View</span>
            </button>
          </div>

          <button
            onClick={handleStartRoute}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all"
          >
            <Navigation className="w-4 h-4" />
            <span>Route to Location</span>
          </button>
        </div>
      </div>
    </div>
  );
}
