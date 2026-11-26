import React, { useState } from 'react';
import { X, QrCode, Camera, CheckCircle2, Navigation, MapPin } from 'lucide-react';
import { CAMPUS_LOCATIONS } from '../../data/locations';
import { useNavigationStore } from '../../stores/navigation-store';

export function QrScanModal() {
  const { isQrScanModalOpen, setQrScanModalOpen, setOriginId, setActiveView, planRoute } =
    useNavigationStore();
  const [scannedLocation, setScannedLocation] = useState<string | null>(null);

  if (!isQrScanModalOpen) return null;

  const sampleCodes = [
    { label: 'Main Entrance Gate (Visitor Kiosk)', locationId: 'loc-main-gate' },
    { label: 'Room CS-204 AI Studio Door Sign', locationId: 'loc-cse-block' },
    { label: 'Central Library Atrium RFID Pillar', locationId: 'loc-central-library' },
    { label: 'Health Clinic Emergency Triage Door', locationId: 'loc-health-center' },
  ];

  const handleSimulateScan = (locationId: string) => {
    setScannedLocation(locationId);
    setOriginId(locationId);
    setTimeout(() => {
      setQrScanModalOpen(false);
      setScannedLocation(null);
      setActiveView('map');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-md overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Scan Campus QR Signage
              </h3>
              <p className="text-[11px] text-slate-500">
                Use a location link or try a sample sign
              </p>
            </div>
          </div>

          <button
            onClick={() => setQrScanModalOpen(false)}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewfinder Mockup */}
        <div className="p-6 flex flex-col items-center justify-center bg-slate-950 text-white relative min-h-[220px]">
          {scannedLocation ? (
            <div className="flex flex-col items-center gap-2 text-emerald-400 animate-in zoom-in-95">
              <CheckCircle2 className="w-12 h-12 animate-bounce" />
              <p className="text-sm font-bold text-white">Location Verified!</p>
              <p className="text-xs text-slate-300">Calibrating navigation map...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 text-center">
              {/* Target Reticle */}
              <div className="w-36 h-36 border-2 border-dashed border-indigo-400 rounded-2xl flex items-center justify-center relative">
                <div className="absolute inset-x-0 top-1/2 h-0.5 bg-indigo-500 shadow-sm shadow-indigo-400 animate-pulse" />
                <Camera className="w-8 h-8 text-indigo-300 opacity-60" />
              </div>
              <p className="text-xs text-slate-400 max-w-[240px]">
                Open a CampusNav sign with your phone’s camera, or try a sample location below.
              </p>
            </div>
          )}
        </div>

        {/* Quick Sample Door Plates to Test */}
        <div className="p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Simulate Door Plate Scan:
          </p>
          <div className="space-y-1.5">
            {sampleCodes.map((item) => (
              <button
                key={item.locationId}
                onClick={() => handleSimulateScan(item.locationId)}
                className="w-full text-left p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between transition-colors"
              >
                <span className="truncate">{item.label}</span>
                <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold">
                  Tap to Scan →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
