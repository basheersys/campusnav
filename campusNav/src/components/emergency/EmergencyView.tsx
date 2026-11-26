import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Phone,
  ShieldCheck,
  MapPin,
  Clock,
  Radio,
  Navigation,
  CheckCircle2,
  Users,
  Accessibility,
  HeartPulse,
  Flame,
  Shield,
} from 'lucide-react';
import { EMERGENCY_CONTACTS, ASSEMBLY_POINTS, CURRENT_SAFETY_NOTICE } from '../../data/emergency';
import { useNavigationStore } from '../../stores/navigation-store';

export function EmergencyView() {
  const [sosCountdown, setSosCountdown] = useState<number | null>(null);
  const { planRoute, setActiveView } = useNavigationStore();

  useEffect(() => {
    if (sosCountdown === null || sosCountdown === 0) return;
    const timer = window.setTimeout(() => setSosCountdown(sosCountdown - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [sosCountdown]);

  const handleRouteToContact = (locationId?: string) => {
    if (locationId) {
      planRoute(undefined, locationId);
      setActiveView('map');
    }
  };

  const getContactIcon = (category: string) => {
    switch (category) {
      case 'medical':
        return <HeartPulse className="w-5 h-5 text-rose-600" />;
      case 'fire':
        return <Flame className="w-5 h-5 text-amber-600" />;
      case 'women_safety':
        return <ShieldCheck className="w-5 h-5 text-indigo-600" />;
      default:
        return <Shield className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Distress Signal Hero */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-rose-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-rose-600/20 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Campus safety demonstration
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Emergency assistance
            </h2>
            <p className="text-sm text-rose-100 mt-2 leading-relaxed">
              Explore example contacts and assembly points. The SOS drill runs only on this device.
            </p>
          </div>

          {/* SOS Panic Trigger Button */}
          <div className="flex flex-col items-center gap-2 w-full md:w-auto">
            {sosCountdown === 0 ? (
              <div className="bg-white text-rose-700 px-6 py-4 rounded-2xl shadow-lg font-bold text-center animate-in zoom-in-95">
                <div className="flex items-center justify-center gap-2 text-emerald-600 mb-1">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>SOS drill complete</span>
                </div>
                <p className="text-xs text-slate-600 font-normal">
                  This practice countdown ends here. No alert was sent.
                </p>
                <button
                  onClick={() => setSosCountdown(null)}
                  className="mt-3 text-xs text-slate-500 hover:text-slate-800 underline font-medium"
                >
                  Reset drill
                </button>
              </div>
            ) : sosCountdown !== null ? (
              <div className="bg-white text-slate-900 px-6 py-4 rounded-2xl shadow-lg text-center">
                <p className="text-xs uppercase font-bold text-rose-600 tracking-wider">
                  Drill ends in
                </p>
                <div className="text-4xl font-extrabold text-slate-900 my-1 font-mono">
                  {sosCountdown}
                </div>
                <button
                  onClick={() => setSosCountdown(null)}
                  className="px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setSosCountdown(5)}
                className="w-full md:w-auto px-8 py-5 rounded-2xl bg-white hover:bg-rose-50 text-rose-600 font-black text-sm uppercase tracking-wider shadow-2xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 group"
              >
                <AlertTriangle className="w-6 h-6 text-rose-600 animate-bounce" />
                <span>Start practice SOS</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Safety Status Bulletin Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {CURRENT_SAFETY_NOTICE.title}
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {CURRENT_SAFETY_NOTICE.message}
          </p>
        </div>
        <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
          Sample bulletin
        </span>
      </div>

      {/* Emergency Contacts Hotlines Grid */}
      <div>
        <h3 className="text-base font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Phone className="w-4 h-4 text-indigo-600" />
          Example emergency contacts
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {EMERGENCY_CONTACTS.map((contact) => (
            <div
              key={contact.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    {getContactIcon(contact.category)}
                  </div>
                  {contact.is24x7 && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      24×7 Active
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {contact.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {contact.subtitle}
                </p>

                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed line-clamp-2">
                  {contact.description}
                </p>

                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{contact.locationName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <a
                  href={`tel:${contact.phoneNumber}`}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call {contact.phoneNumber}
                </a>

                {contact.locationId && (
                  <button
                    onClick={() => handleRouteToContact(contact.locationId)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
                    title="Navigate to Station"
                  >
                    <Navigation className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Safe Assembly Points & Evacuation Map Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-emerald-600" />
            Example assembly points
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Campus drill
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ASSEMBLY_POINTS.map((ap) => (
            <div
              key={ap.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                    Zone {ap.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Capacity: <strong>{ap.capacity}</strong>
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                  {ap.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  {ap.description}
                </p>

                <div className="mt-3 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    <Accessibility className="w-3.5 h-3.5 text-blue-600" />
                    Accessibility Egress:
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {ap.accessibilityNotes}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 truncate">
                  Serving: {ap.nearestBuildings.join(', ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
