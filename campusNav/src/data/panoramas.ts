export interface PanoramaHotspot {
  id: string;
  label: string;
  yaw: number; // degrees 0-360
  pitch: number; // degrees -90 to +90
  targetPanoramaId?: string;
  targetLocationId?: string;
  description: string;
}

export interface PanoramaData {
  id: string;
  title: string;
  subtitle: string;
  buildingName: string;
  floorName: string;
  category: string;
  imageUrl: string;
  compassHeading: number;
  initialYaw: number;
  initialPitch: number;
  hotspots: PanoramaHotspot[];
}

export const PANORAMA_DATA: Record<string, PanoramaData> = {
  'pano-library-atrium': {
    id: 'pano-library-atrium',
    title: 'Central Library Sunlit Atrium & Digital Commons',
    subtitle: 'Dr. A.P.J. Abdul Kalam Knowledge Centre — Ground Floor',
    buildingName: 'Central Library',
    floorName: 'Ground Floor',
    category: 'library',
    imageUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 180,
    initialYaw: 45,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-dig-commons',
        label: 'Digital Commons 80-PC Lab',
        yaw: 60,
        pitch: -5,
        targetLocationId: 'loc-central-library',
        description: 'High-speed dual-monitor research terminals with IEEE & ScienceDirect access.',
      },
      {
        id: 'hs-lib-elevator',
        label: 'Accessible West Elevator',
        yaw: 140,
        pitch: 2,
        description: 'Braille keypad elevator connecting to 1st Floor Journals and 2nd Floor Quiet Study.',
      },
      {
        id: 'hs-lib-staircase',
        label: 'Spiral Architectural Stairway',
        yaw: 220,
        pitch: 15,
        description: 'Connecting to upper-tier research quiet study galleries.',
      },
      {
        id: 'hs-lib-exit',
        label: 'Main Exit toward Central Quad',
        yaw: 310,
        pitch: -2,
        targetPanoramaId: 'pano-admin-atrium',
        description: 'Path leading to the Central Lawn and CSE Block.',
      },
    ],
  },
  'pano-cse-lab': {
    id: 'pano-cse-lab',
    title: 'NVIDIA AI & Deep Learning Studio',
    subtitle: 'Computer Science Wing — 1st Floor Room CS-204',
    buildingName: 'CSE Block',
    floorName: '1st Floor',
    category: 'department',
    imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 90,
    initialYaw: 120,
    initialPitch: -5,
    hotspots: [
      {
        id: 'hs-gpu-cluster',
        label: 'NVIDIA DGX Supercomputing Rack',
        yaw: 90,
        pitch: 5,
        description: '8x H100 GPU cluster dedicated to transformer model training and vision algorithms.',
      },
      {
        id: 'hs-robotics-bench',
        label: 'Autonomous Drones Assembly Bay',
        yaw: 180,
        pitch: -8,
        description: 'Workstations with digital oscilloscopes and optical tracking cameras.',
      },
      {
        id: 'hs-cse-hallway',
        label: 'Hallway to Elevators & Seminar Hall',
        yaw: 280,
        pitch: 0,
        description: 'Level corridor leading to accessible restrooms and Faculty cabins.',
      },
    ],
  },
  'pano-admin-atrium': {
    id: 'pano-admin-atrium',
    title: 'Main Administrative Quadrangle & Reception',
    subtitle: 'Central University Plaza — Ground Level',
    buildingName: 'Admin Secretariat',
    floorName: 'Ground Floor',
    category: 'administrative',
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 0,
    initialYaw: 0,
    initialPitch: 5,
    hotspots: [
      {
        id: 'hs-admissions-desk',
        label: 'Student Affairs & Admissions Desk',
        yaw: 20,
        pitch: -2,
        description: 'Token queue system for enrollment, fee payment, and document verification.',
      },
      {
        id: 'hs-admin-ramp',
        label: 'Gentle Wheelchair Access Ramp (3.8% slope)',
        yaw: 270,
        pitch: -12,
        description: 'Direct low-incline tactile ramp connecting to North Gate promenade.',
      },
    ],
  },
  'pano-auditorium-hall': {
    id: 'pano-auditorium-hall',
    title: 'Sir C.V. Raman Grand Convocation Hall',
    subtitle: 'Grand Auditorium — Stage & Orchestra Deck',
    buildingName: 'Grand Auditorium',
    floorName: 'Ground Level',
    category: 'auditorium',
    imageUrl: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 270,
    initialYaw: 180,
    initialPitch: 10,
    hotspots: [
      {
        id: 'hs-aud-stage',
        label: 'Main Presentation Stage & 4K LED Screen',
        yaw: 180,
        pitch: 12,
        description: 'Equipped with motorized wheelchair lift and broadcast streaming cameras.',
      },
      {
        id: 'hs-telecoil-area',
        label: 'Assistive Telecoil Hearing Zone',
        yaw: 40,
        pitch: -15,
        description: 'Seating rows with induction loops for hearing aid users.',
      },
    ],
  },
  'pano-cafeteria-patio': {
    id: 'pano-cafeteria-patio',
    title: 'The Green Canopy Courtyard & Café',
    subtitle: 'Student Hub & Open-Air Dining Promenade',
    buildingName: 'Food Court',
    floorName: 'Ground Floor',
    category: 'cafeteria',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 45,
    initialYaw: 90,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-dining-counters',
        label: 'Multi-Cuisine Meal Service Counters',
        yaw: 110,
        pitch: -5,
        description: 'Fresh vegetarian and non-vegetarian daily buffets and quick bites.',
      },
      {
        id: 'hs-terrace-stairs',
        label: 'Terrace Café Elevator & Ramp',
        yaw: 210,
        pitch: 5,
        description: 'Barrier-free transit to the open rooftop breeze lounge.',
      },
    ],
  },
  'pano-ece-atrium': {
    id: 'pano-ece-atrium',
    title: 'ECE Silicon & Microelectronics Atrium',
    subtitle: 'Electronics Wing — Ground Floor Innovation Bay',
    buildingName: 'ECE Block',
    floorName: 'Ground Floor',
    category: 'department',
    imageUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 90,
    initialYaw: 60,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-vlsi-cleanroom',
        label: 'Cadence VLSI Microfabrication Cleanroom',
        yaw: 75,
        pitch: 2,
        targetLocationId: 'loc-ece-block',
        description: 'Class 1000 cleanroom with wafer probe stations and semiconductor layout terminals.',
      },
      {
        id: 'hs-ece-ramp',
        label: 'Accessible Quad Entrance Ramp',
        yaw: 250,
        pitch: -10,
        description: 'Gentle grade ramp connecting toward Central Quadrangle Lawn.',
      },
    ],
  },
  'pano-health-triage': {
    id: 'pano-health-triage',
    title: 'Wellness Clinic Reception & Triage Bay',
    subtitle: 'Campus Medical Centre — Ground Floor Reception',
    buildingName: 'Health Clinic',
    floorName: 'Ground Floor',
    category: 'health',
    imageUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 180,
    initialYaw: 30,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-nurse-station',
        label: '24/7 Triage & Nurse Assessment Desk',
        yaw: 35,
        pitch: -4,
        targetLocationId: 'loc-health-center',
        description: 'Vitals check, rapid first aid triage, and immediate doctor consultation dispatch.',
      },
      {
        id: 'hs-pharmacy-dispensary',
        label: 'Generic Medicine Dispensary & Pharmacy',
        yaw: 160,
        pitch: 0,
        description: 'Complimentary prescribed student medication and emergency medical supplies.',
      },
      {
        id: 'hs-ambulance-bay',
        label: 'Dedicated Ambulance & Stretcher Transit Bay',
        yaw: 280,
        pitch: -5,
        description: 'Level step-free transit directly to emergency ambulance port.',
      },
    ],
  },
  'pano-main-gate': {
    id: 'pano-main-gate',
    title: 'SR University Grand Entry Plaza & Security Port',
    subtitle: 'Main Campus Boulevard & Shuttle Arrival Bay',
    buildingName: 'Main Gate',
    floorName: 'Ground Level',
    category: 'gate',
    imageUrl: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 0,
    initialYaw: 180,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-gate-boulevard',
        label: 'Palm Avenue toward Admin Block',
        yaw: 180,
        pitch: -2,
        targetPanoramaId: 'pano-admin-atrium',
        description: 'Central landscaped pedestrian thoroughfare leading into the heart of the campus.',
      },
      {
        id: 'hs-gate-shuttle',
        label: 'Electric Shuttle Pick-up Point',
        yaw: 120,
        pitch: -4,
        description: 'Complimentary campus EV buggies departing every 10 minutes.',
      },
      {
        id: 'hs-gate-security',
        label: 'Visitor Pass & Security Center',
        yaw: 260,
        pitch: 0,
        targetLocationId: 'loc-main-gate',
        description: 'Guest RFID verification and campus check-in desk.',
      },
    ],
  },
  'pano-sports-arena': {
    id: 'pano-sports-arena',
    title: 'Indoor Sports Arena & Athletic Complex',
    subtitle: 'Olympic Gymnasium & Multi-Sport Courts',
    buildingName: 'Sports Arena',
    floorName: 'Ground Floor',
    category: 'sports',
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 270,
    initialYaw: 45,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-badminton-courts',
        label: 'Hardwood Badminton Courts',
        yaw: 55,
        pitch: -5,
        description: 'Four championship BWF-standard synthetic wooden courts.',
      },
      {
        id: 'hs-fitness-gym',
        label: 'Cardio & Strength Fitness Suite',
        yaw: 150,
        pitch: 2,
        description: 'Free weights, treadmills, and certified physical trainers.',
      },
    ],
  },
  'pano-robotics-lab': {
    id: 'pano-robotics-lab',
    title: 'Advanced Robotics & Fabrication Bay',
    subtitle: 'Mechanical & Automation Engineering Wing',
    buildingName: 'Mechanical Block',
    floorName: 'Ground Floor',
    category: 'department',
    imageUrl: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=2000&q=80',
    compassHeading: 90,
    initialYaw: 90,
    initialPitch: 0,
    hotspots: [
      {
        id: 'hs-cnc-machining',
        label: '5-Axis CNC Precision Machining Bay',
        yaw: 95,
        pitch: -3,
        description: 'High-precision aerospace and automotive manufacturing equipment.',
      },
      {
        id: 'hs-robotics-arm',
        label: 'Industrial Robotic Arms & Automation Cell',
        yaw: 175,
        pitch: 0,
        description: 'Fanuc 6-axis articulated robot arms for automated assembly and inspection.',
      },
    ],
  },
};
