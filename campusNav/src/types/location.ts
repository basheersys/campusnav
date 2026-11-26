export type LocationCategory =
  | 'department'
  | 'laboratory'
  | 'auditorium'
  | 'library'
  | 'cafeteria'
  | 'facility'
  | 'sports'
  | 'health'
  | 'administrative'
  | 'emergency';

export interface AccessibilityFeatures {
  wheelchairAccessible: boolean;
  hasRamp: boolean;
  hasElevator: boolean;
  hasTactilePaving: boolean;
  hasBrailleSignage: boolean;
  accessibleRestroom: boolean;
  maxSlopeGradePercent?: number;
  audioAssistanceReady?: boolean;
}

export interface BuildingFloor {
  floorNumber: number; // 0 = Ground, 1 = 1st, 2 = 2nd, etc.
  floorName: string;
  roomsCount: number;
  highlightPoints: string[];
}

export interface CampusLocation {
  id: string;
  campusId: string;
  buildingId: string;
  buildingName: string;
  roomNumber?: string;
  name: string;
  category: LocationCategory;
  shortDescription: string;
  description: string;
  floor: number;
  totalFloors: number;
  floorsDetail: BuildingFloor[];
  coordinates: {
    x: number; // 0-100 percentage map coordinates
    y: number; // 0-100 percentage map coordinates
    lat: number;
    lng: number;
  };
  accessibility: AccessibilityFeatures;
  amenities: string[];
  headOfDepartment?: string;
  contactEmail?: string;
  contactPhone?: string;
  operatingHours: string;
  occupancyStatus: 'normal' | 'busy' | 'closed';
  panoramaId?: string;
  model3DId?: string;
  isPopular?: boolean;
  tags: string[];
}
