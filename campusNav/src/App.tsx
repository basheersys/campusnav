import React, { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { CampusPanel } from './components/layout/CampusPanel';
import { OfflineStatusBar } from './components/offline/OfflineStatusBar';
import { CampusMap } from './components/map/CampusMap';
import { ThreeDCampusViewer } from './components/threed/ThreeDCampusViewer';
import { PanoramaViewer } from './components/panorama/PanoramaViewer';
import { EmergencyView } from './components/emergency/EmergencyView';
import { ActiveNavigationModal } from './components/routing/ActiveNavigationModal';
import { BuildingDetailModal } from './components/map/BuildingDetailModal';
import { GlobalSearchModal } from './components/search/GlobalSearchModal';
import { EmergencyModal } from './components/emergency/EmergencyModal';
import { QrScanModal } from './components/scanner/QrScanModal';
import { SettingsModal } from './components/settings/SettingsModal';
import { AccessibilityPreferencesModal } from './components/settings/AccessibilityPreferencesModal';
import { AlgorithmBenchmarkModal } from './components/routing/AlgorithmBenchmarkModal';
import { KeyboardShortcutsModal } from './components/common/KeyboardShortcutsModal';
import { useNavigationStore } from './stores/navigation-store';
import { usePreferencesStore } from './stores/preferences-store';

export default function App() {
  const {
    activeView,
    setActiveView,
    isBenchmarkModalOpen,
    setBenchmarkModalOpen,
    isShortcutsModalOpen,
    setShortcutsModalOpen,
    setSearchModalOpen,
  } = useNavigationStore();
  const { hydrate } = usePreferencesStore();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Global Keyboard Navigation Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen(true);
        return;
      }

      switch (e.key.toLowerCase()) {
        case 'm':
          setActiveView('map');
          break;
        case '3':
          setActiveView('threed');
          break;
        case 't':
          setActiveView('panorama');
          break;
        case 'e':
          setActiveView('emergency');
          break;
        case '?':
          setShortcutsModalOpen(true);
          break;
        case 'escape':
          setSearchModalOpen(false);
          setShortcutsModalOpen(false);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveView, setSearchModalOpen, setShortcutsModalOpen]);

  return (
    <div className="atlas-app text-slate-900 dark:text-slate-100">
      {/* PWA Offline Synchronization Bar */}
      <OfflineStatusBar />

      {/* Top Application Header */}
      <Header />

      <main id="campusnav-main-viewport" className={activeView === 'map' ? 'atlas-workspace' : 'atlas-secondary'}>
        {activeView === 'map' && (
          <div id="view-map-container" className="atlas-map-layout">
            <CampusPanel />
            <section id="campus-map-section" aria-label="Interactive campus map"><CampusMap /></section>
          </div>
        )}

        {activeView === 'threed' && (
          <div id="view-threed-container" className="w-full">
            <ThreeDCampusViewer />
          </div>
        )}

        {activeView === 'panorama' && (
          <div id="view-panorama-container" className="w-full">
            <PanoramaViewer />
          </div>
        )}

        {activeView === 'emergency' && (
          <div id="view-emergency-container" className="w-full">
            <EmergencyView />
          </div>
        )}
      </main>

      {/* Global Modals & Overlays */}
      <ActiveNavigationModal />
      <BuildingDetailModal />
      <GlobalSearchModal />
      <EmergencyModal />
      <QrScanModal />
      <SettingsModal />
      <AccessibilityPreferencesModal />
      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
      />
      <AlgorithmBenchmarkModal
        isOpen={isBenchmarkModalOpen}
        onClose={() => setBenchmarkModalOpen(false)}
      />
    </div>
  );
}
