export interface EmergencyContact {
  id: string;
  title: string;
  subtitle: string;
  phoneNumber: string;
  category: 'security' | 'medical' | 'fire' | 'police' | 'women_safety';
  is24x7: boolean;
  description: string;
  locationName: string;
  locationId?: string;
}

export interface AssemblyPoint {
  id: string;
  name: string;
  code: string;
  description: string;
  capacity: string;
  nearestBuildings: string[];
  coordinates: { x: number; y: number };
  accessibilityNotes: string;
}

export interface EmergencyNotice {
  id: string;
  severity: 'info' | 'warning' | 'drill' | 'critical';
  title: string;
  message: string;
  timestamp: string;
  isActive: boolean;
}
