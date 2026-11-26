export interface CampusCoordinates {
  lat: number;
  lng: number;
}

export interface CampusConfig {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  address: string;
  city: string;
  category: 'university' | 'institute' | 'tech_park' | 'hospital' | 'tourism' | 'corporate' | 'museum';
  mapCenter: CampusCoordinates;
  emergencyNumber: string;
  medicalHelpline: string;
  securityHelpline: string;
}
