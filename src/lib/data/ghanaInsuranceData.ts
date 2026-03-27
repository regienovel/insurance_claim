// Ghana insurance industry data — companies, vehicles, locations, policy types

export const insuranceCompanies: string[] = [
  'Enterprise Insurance',
  'Star Assurance',
  'SIC Insurance',
  'Hollard Insurance Ghana',
  'Vanguard Assurance',
  'Allianz Insurance Ghana',
  'Metropolitan Insurance (Sanlam)',
  'Phoenix Insurance',
  'Activa International Insurance',
  'Quality Insurance Company',
  'Provident Insurance',
  'Best Assurance',
  'Glico General Insurance',
  'Donewell Insurance',
  'Priority Insurance',
  'Regency Alliance Insurance (NEM)',
];

export interface VehicleModel {
  make: string;
  model: string;
  yearRange: [number, number];
  tier: 'economy' | 'mid-range' | 'premium';
}

export const vehicleModels: VehicleModel[] = [
  { make: 'Toyota', model: 'Corolla', yearRange: [2015, 2023], tier: 'mid-range' },
  { make: 'Toyota', model: 'Camry', yearRange: [2014, 2022], tier: 'mid-range' },
  { make: 'Toyota', model: 'RAV4', yearRange: [2016, 2023], tier: 'mid-range' },
  { make: 'Toyota', model: 'Hilux', yearRange: [2017, 2023], tier: 'mid-range' },
  { make: 'Hyundai', model: 'Elantra', yearRange: [2016, 2022], tier: 'economy' },
  { make: 'Hyundai', model: 'Tucson', yearRange: [2017, 2023], tier: 'mid-range' },
  { make: 'Kia', model: 'Sportage', yearRange: [2016, 2022], tier: 'economy' },
  { make: 'Kia', model: 'Rio', yearRange: [2015, 2021], tier: 'economy' },
  { make: 'Honda', model: 'Civic', yearRange: [2015, 2022], tier: 'mid-range' },
  { make: 'Honda', model: 'CR-V', yearRange: [2016, 2023], tier: 'mid-range' },
  { make: 'Nissan', model: 'Almera', yearRange: [2014, 2020], tier: 'economy' },
  { make: 'Nissan', model: 'X-Trail', yearRange: [2016, 2022], tier: 'mid-range' },
  { make: 'Ford', model: 'Ranger', yearRange: [2017, 2023], tier: 'mid-range' },
  { make: 'VW', model: 'Tiguan', yearRange: [2017, 2022], tier: 'mid-range' },
  { make: 'Mercedes', model: 'C-Class', yearRange: [2016, 2022], tier: 'premium' },
  { make: 'BMW', model: '3 Series', yearRange: [2015, 2021], tier: 'premium' },
  { make: 'Suzuki', model: 'Swift', yearRange: [2015, 2021], tier: 'economy' },
  { make: 'Hyundai', model: 'H100 Van', yearRange: [2014, 2022], tier: 'economy' },
];

export const regionPrefixes: Record<string, string> = {
  'Greater Accra': 'GR',
  'Ashanti': 'AS',
  'Western': 'WR',
  'Northern': 'NR',
  'Eastern': 'ER',
  'Central': 'CR',
  'Volta': 'VR',
  'Upper East': 'UE',
  'Upper West': 'UW',
  'Bono': 'BA',
};

const regionKeys = Object.keys(regionPrefixes);

/**
 * Generates a realistic Ghanaian vehicle registration number.
 * Format: XX-XXXX-YY where XX = region prefix, XXXX = 4 digits, YY = 2-digit year
 */
export function generateRegistration(): string {
  const region = regionKeys[Math.floor(Math.random() * regionKeys.length)];
  const prefix = regionPrefixes[region];
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  const year = String(Math.floor(14 + Math.random() * 13)).padStart(2, '0'); // 14-26
  return `${prefix}-${digits}-${year}`;
}

export interface Garage {
  name: string;
  location: string;
}

export const garages: Garage[] = [
  { name: 'AutoFix Garage', location: 'Spintex, Accra' },
  { name: 'Platinum Auto Services', location: 'East Legon, Accra' },
  { name: 'Silver Star Auto', location: 'Airport, Accra' },
  { name: 'Japanese Motors', location: 'Tema' },
  { name: 'PHC Motors', location: 'Ring Road, Accra' },
  { name: 'Rana Motors', location: 'Airport, Accra' },
  { name: 'Mechanical Lloyd', location: 'Industrial Area, Accra' },
  { name: 'Kumasi Auto Repairs', location: 'Suame Magazine, Kumasi' },
  { name: 'Suame Magazine', location: 'Kumasi' },
  { name: 'AutoParts Ghana', location: 'Abossey Okai, Accra' },
  { name: 'German Auto Clinic', location: 'Cantonments, Accra' },
  { name: 'Swift Auto Services', location: 'Achimota, Accra' },
  { name: 'Kantanka Automobile', location: 'Kumasi' },
  { name: 'CFAO Motors Ghana', location: 'Industrial Area, Accra' },
];

export interface AccidentLocation {
  name: string;
  area: string;
  riskLevel: 'high' | 'very high' | 'moderate';
}

export const accidentLocations: AccidentLocation[] = [
  { name: 'N1 Motorway (Accra-Tema stretch)', area: 'Greater Accra', riskLevel: 'very high' },
  { name: 'Kwame Nkrumah Circle', area: 'Accra', riskLevel: 'very high' },
  { name: 'Graphic Road', area: 'Accra', riskLevel: 'high' },
  { name: 'Spintex Road', area: 'Accra', riskLevel: 'high' },
  { name: 'George Walker Bush Highway (Tetteh Quarshie-Mallam)', area: 'Accra', riskLevel: 'very high' },
  { name: 'Ofankor Barrier', area: 'Accra', riskLevel: 'high' },
  { name: 'Kumasi-Sunyani Highway', area: 'Ashanti/Bono', riskLevel: 'high' },
  { name: 'Accra-Cape Coast Road (Kasoa stretch)', area: 'Central', riskLevel: 'very high' },
  { name: 'Kumasi-Techiman Road', area: 'Ashanti/Bono', riskLevel: 'high' },
  { name: 'Tamale-Bolgatanga Road', area: 'Northern/Upper East', riskLevel: 'moderate' },
  { name: 'Takoradi-Tarkwa Road', area: 'Western', riskLevel: 'moderate' },
  { name: 'Tema Motorway Roundabout', area: 'Greater Accra', riskLevel: 'high' },
  { name: 'Legon-Madina stretch', area: 'Greater Accra', riskLevel: 'high' },
  { name: 'Ashaiman-Tema Road', area: 'Greater Accra', riskLevel: 'high' },
  { name: 'Kaneshie-Mallam Road', area: 'Accra', riskLevel: 'high' },
];

export interface PolicyType {
  type: string;
  category: string;
  weight: number;
}

export const policyTypes: PolicyType[] = [
  // Motor — 70% total
  { type: 'Motor Comprehensive', category: 'motor', weight: 0.40 },
  { type: 'Motor Third Party Only', category: 'motor', weight: 0.20 },
  { type: 'Motor Third Party, Fire & Theft', category: 'motor', weight: 0.10 },
  // Property — 15% total
  { type: 'Home Insurance', category: 'property', weight: 0.08 },
  { type: 'Commercial Property Insurance', category: 'property', weight: 0.07 },
  // Health — 10% total
  { type: 'Health Insurance', category: 'health', weight: 0.06 },
  { type: 'Group Health Insurance', category: 'health', weight: 0.04 },
  // Other — 5% total
  { type: 'Travel Insurance', category: 'other', weight: 0.02 },
  { type: 'Life Insurance', category: 'other', weight: 0.02 },
  { type: 'Marine Insurance', category: 'other', weight: 0.01 },
];

export const motorClaimTypes: string[] = [
  'Rear-end collision',
  'Side-impact collision',
  'Front-end collision',
  'Hit and run (third party fled)',
  'Vehicle theft',
  'Fire damage',
  'Flood/water damage',
  'Windscreen damage',
  'Vandalism',
  'Pothole damage',
];

const vehicleColors: string[] = [
  'Silver', 'Black', 'White', 'Grey', 'Red', 'Blue', 'Dark Blue',
  'Wine', 'Champagne', 'Green', 'Pearl White', 'Charcoal',
];

/**
 * Returns a random vehicle with make, model, year, tier, and color.
 */
export function getRandomVehicle(): {
  make: string;
  model: string;
  year: number;
  tier: string;
  color: string;
} {
  const vehicle = vehicleModels[Math.floor(Math.random() * vehicleModels.length)];
  const [minYear, maxYear] = vehicle.yearRange;
  const year = minYear + Math.floor(Math.random() * (maxYear - minYear + 1));
  const color = vehicleColors[Math.floor(Math.random() * vehicleColors.length)];

  return {
    make: vehicle.make,
    model: vehicle.model,
    year,
    tier: vehicle.tier,
    color,
  };
}

/**
 * Returns a random accident location from the high-frequency zones.
 */
export function getRandomAccidentLocation(): {
  name: string;
  area: string;
} {
  const location = accidentLocations[Math.floor(Math.random() * accidentLocations.length)];
  return {
    name: location.name,
    area: location.area,
  };
}
