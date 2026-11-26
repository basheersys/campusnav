import { create } from 'zustand';
import type { CampusConfig } from '../types/campus';
import { CAMPUS_CONFIGS } from '../data/campuses';

interface CampusState {
  activeCampus: CampusConfig;
  availableCampuses: CampusConfig[];
  setActiveCampus: (campusId: string) => void;
}

export const useCampusStore = create<CampusState>((set) => ({
  activeCampus: CAMPUS_CONFIGS[0],
  availableCampuses: CAMPUS_CONFIGS,
  setActiveCampus: (campusId) => {
    const found = CAMPUS_CONFIGS.find((c) => c.id === campusId);
    if (found) {
      set({ activeCampus: found });
    }
  },
}));
