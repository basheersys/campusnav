import React from 'react';
import { X, AlertTriangle, Phone, ShieldCheck, HeartPulse, Flame, Navigation } from 'lucide-react';
import { EMERGENCY_CONTACTS } from '../../data/emergency';
import { useNavigationStore } from '../../stores/navigation-store';

export function EmergencyModal() {
  const { isEmergencyModalOpen, setEmergencyModalOpen, planRoute, setActiveView } = useNavigationStore();

  if (!isEmergencyModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-rose-200 dark:border-rose-950 w-full max-w-lg overflow-hidden flex flex-col"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-rose-600 to-red-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">
                Emergency contact directory
              </h3>
              <p className="text-xs text-rose-100">
                Demo contacts · Verify numbers with campus staff before calling
              </p>
            </div>
          </div>

          <button
            onClick={() => setEmergencyModalOpen(false)}
            className="p-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Hotlines List */}
        <div className="p-5 space-y-2.5 max-h-[60vh] overflow-y-auto">
          {EMERGENCY_CONTACTS.map((contact) => (
            <div
              key={contact.id}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  {contact.category.replace('_', ' ')}
                </span>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {contact.title}
                </h4>
                <p className="text-[11px] text-slate-500 truncate">
                  {contact.locationName}
                </p>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                <a
                  href={`tel:${contact.phoneNumber}`}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>
                {contact.locationId && (
                  <button
                    onClick={() => {
                      planRoute(undefined, contact.locationId!);
                      setEmergencyModalOpen(false);
                      setActiveView('map');
                    }}
                    className="p-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300"
                    title="Navigate"
                  >
                    <Navigation className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* View Full Safety Hub Button */}
        <div className="p-4 bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Need safe assembly points or drill info?
          </span>
          <button
            onClick={() => {
              setEmergencyModalOpen(false);
              setActiveView('emergency');
            }}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Open Full Safety Center →
          </button>
        </div>
      </div>
    </div>
  );
}
