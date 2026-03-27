// Claim generator engine — creates realistic Ghanaian insurance claims

import { getRandomName } from '../data/ghanaNames';
import {
  insuranceCompanies,
  getRandomVehicle,
  generateRegistration,
  getRandomAccidentLocation,
  policyTypes,
  motorClaimTypes,
  type PolicyType,
} from '../data/ghanaInsuranceData';

// ── Interfaces ──────────────────────────────────────────────────────────────

export interface Policyholder {
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  email: string;
}

export interface Policy {
  number: string;
  type: string;
  category: 'motor' | 'property' | 'health' | 'other';
  insurer: string;
  startDate: string;
  status: 'active';
}

export interface Vehicle {
  make: string;
  model: string;
  year: number;
  color: string;
  registration: string;
  tier: string;
}

export interface Incident {
  date: string;
  time: string;
  location: string;
  area: string;
  description: string;
  type: string;
}

export interface ThirdParty {
  vehicle: string;
  registration: string;
  insurer: string;
}

export type ClaimStatus =
  | 'submitted'
  | 'scanning'
  | 'assessing'
  | 'fraud-check'
  | 'approved'
  | 'flagged'
  | 'declined'
  | 'paid';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Claim {
  id: string;
  policyholder: Policyholder;
  policy: Policy;
  vehicle?: Vehicle;
  incident: Incident;
  claimAmount: number;
  status: ClaimStatus;
  aiConfidence: number;
  processingTime: string;
  priority: Priority;
  dateSubmitted: string;
  thirdParty?: ThirdParty;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randInt(min: number, max: number): number {
  return Math.round(randBetween(min, max));
}

function generateClaimId(): string {
  const seq = String(Math.floor(10000 + Math.random() * 90000));
  return `CLM-GH-2026-${seq}`;
}

function generatePolicyNumber(): string {
  const seq = String(Math.floor(10000 + Math.random() * 90000));
  return `NIC-MOT-2024-${seq}`;
}

function generatePhone(): string {
  const prefixes = ['24', '20', '26', '27', '54', '55', '50'];
  const prefix = pick(prefixes);
  const digits = String(Math.floor(1000000 + Math.random() * 9000000));
  return `+233 ${prefix} ${digits.slice(0, 3)} ${digits.slice(3)}`;
}

function generateEmail(firstName: string, lastName: string): string {
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com'];
  const sep = pick(['.', '_', '']);
  return `${firstName.toLowerCase()}${sep}${lastName.toLowerCase()}@${pick(domains)}`;
}

function selectPolicyType(): PolicyType {
  const r = Math.random();
  let cumulative = 0;
  for (const pt of policyTypes) {
    cumulative += pt.weight;
    if (r <= cumulative) return pt;
  }
  return policyTypes[0];
}

function generatePolicyStartDate(): string {
  // 1-24 months before now (March 2026)
  const monthsAgo = randInt(1, 24);
  const d = new Date(2026, 2, 27); // 27 March 2026
  d.setMonth(d.getMonth() - monthsAgo);
  d.setDate(randInt(1, 28));
  return d.toISOString().slice(0, 10);
}

function generateIncidentDate(): string {
  // Within the last 14 days from 27 March 2026
  const daysAgo = randInt(0, 14);
  const d = new Date(2026, 2, 27);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function formatDate(isoDate: string): string {
  const d = new Date(isoDate);
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function generateIncidentTime(): string {
  const h = randInt(6, 22);
  const m = randInt(0, 59);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function generateMotorDescription(
  incidentType: string,
  location: string,
  vehicle: { make: string; model: string; year: number; color: string; registration?: string },
  thirdParty?: ThirdParty,
): string {
  const descriptions: Record<string, string[]> = {
    'Rear-end collision': [
      `Vehicle was stationary in heavy traffic on ${location} when it was rear-ended by ${thirdParty ? `a ${thirdParty.vehicle}` : 'another vehicle'}. Impact caused significant damage to the rear bumper and boot area. Police report was filed at the scene.`,
      `While waiting at a traffic light on ${location}, the ${vehicle.make} ${vehicle.model} was struck from behind by ${thirdParty ? `a ${thirdParty.vehicle}` : 'a commercial vehicle'}. The collision caused the vehicle to lurch forward. No injuries reported.`,
    ],
    'Side-impact collision': [
      `${vehicle.make} ${vehicle.model} was proceeding through an intersection on ${location} when it was struck on the driver side by ${thirdParty ? `a ${thirdParty.vehicle}` : 'an oncoming vehicle'} that failed to yield. Multiple panels damaged.`,
      `Another vehicle failed to check before changing lanes on ${location}, impacting the passenger side of the ${vehicle.make} ${vehicle.model}. Door and quarter panel sustained damage.`,
    ],
    'Front-end collision': [
      `Driver was unable to stop in time on ${location} due to sudden braking by the vehicle ahead. Front bumper, bonnet, and headlights sustained damage. ${thirdParty ? `Third party vehicle: ${thirdParty.vehicle}.` : ''}`,
      `Head-on approach with ${thirdParty ? `a ${thirdParty.vehicle}` : 'another vehicle'} on a narrow section of ${location}. Both vehicles sustained front-end damage. Police assisted at the scene.`,
    ],
    'Hit and run (third party fled)': [
      `${vehicle.make} ${vehicle.model} was parked on ${location} when it was struck by an unknown vehicle which fled the scene. Witnesses were unable to identify the registration. Damage to the rear quarter panel and bumper.`,
    ],
    'Vehicle theft': [
      `Vehicle was stolen from a parking area near ${location} overnight. The owner discovered the theft the following morning and immediately reported to the police. Vehicle registration: ${vehicle.registration}.`,
    ],
    'Fire damage': [
      `An electrical fault in the engine bay caused a fire that spread to the dashboard and front seats while parked near ${location}. Fire service was called and extinguished the blaze. Extensive damage to front half of the vehicle.`,
    ],
    'Flood/water damage': [
      `Heavy rainfall in the ${location.split(',')[0] || location} area caused flooding. The ${vehicle.make} ${vehicle.model} was caught in floodwater while attempting to navigate the road. Water entered the engine and cabin, causing significant mechanical and upholstery damage.`,
    ],
    'Windscreen damage': [
      `While driving on ${location}, a stone was kicked up by a truck ahead and struck the windscreen of the ${vehicle.make} ${vehicle.model}, causing a large crack across the full width. Windscreen requires full replacement.`,
    ],
    'Vandalism': [
      `${vehicle.make} ${vehicle.model} was parked overnight near ${location}. Unknown persons vandalised the vehicle, scratching multiple panels and breaking the side mirror. A police report has been filed.`,
    ],
    'Pothole damage': [
      `While driving on ${location}, the ${vehicle.make} ${vehicle.model} hit a large pothole that was not visible due to standing water. The impact damaged the front suspension, wheel rim, and tyre. Towing was required.`,
    ],
  };

  const templates = descriptions[incidentType] || descriptions['Rear-end collision'];
  return pick(templates);
}

function generatePropertyDescription(location: string): string {
  const descriptions = [
    `Heavy rainstorm caused water ingress through the roof, damaging ceiling boards, electrical wiring, and household items in the living room and master bedroom. Estimated water damage affects approximately 40% of the property at ${location}.`,
    `Electrical surge during a thunderstorm destroyed several appliances including refrigerator, television, and air conditioning unit. Power stabiliser was insufficient to handle the voltage spike at the property on ${location}.`,
    `Fire broke out in the kitchen due to a gas cylinder leak, spreading to the dining area before being contained. Significant structural and content damage. Fire service report attached.`,
  ];
  return pick(descriptions);
}

function generateHealthDescription(): string {
  const descriptions = [
    'Policyholder was admitted for emergency appendectomy at Korle Bu Teaching Hospital. Surgery was successful with 3-day post-operative stay. All receipts and medical reports attached.',
    'Outpatient diagnostic tests and specialist consultation at 37 Military Hospital following persistent chest pain. ECG, blood work, and imaging performed. Follow-up treatment prescribed.',
    'Hospitalisation for malaria treatment with complications. 5-day admission at Ridge Hospital. IV treatment and medication administered.',
  ];
  return pick(descriptions);
}

function generateProcessingTime(): string {
  const minutes = randInt(1, 55);
  const seconds = randInt(10, 59);
  return `${minutes} min ${seconds} sec`;
}

function calculatePriority(amount: number, category: string): Priority {
  if (category === 'motor') {
    if (amount > 50000) return 'urgent';
    if (amount > 15000) return 'high';
    if (amount > 5000) return 'medium';
    return 'low';
  }
  if (amount > 30000) return 'high';
  if (amount > 10000) return 'medium';
  return 'low';
}

function generateClaimAmount(category: string): number {
  switch (category) {
    case 'motor': {
      // Weighted towards GH₵ 2,000-12,000 range
      const r = Math.random();
      if (r < 0.25) return randInt(500, 3000);
      if (r < 0.70) return randInt(3000, 15000);
      if (r < 0.90) return randInt(15000, 50000);
      return randInt(50000, 200000);
    }
    case 'property': {
      const r = Math.random();
      if (r < 0.4) return randInt(1000, 5000);
      if (r < 0.8) return randInt(5000, 30000);
      return randInt(30000, 200000);
    }
    case 'health': {
      return randInt(500, 25000);
    }
    default:
      return randInt(1000, 15000);
  }
}

function generateDateSubmitted(): string {
  // Within the last 3 days from today (March 27, 2026)
  const hoursAgo = randInt(0, 72);
  const d = new Date(2026, 2, 27, randInt(7, 20), randInt(0, 59));
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
}

// ── Main generators ─────────────────────────────────────────────────────────

export function generateClaim(): Claim {
  const name = getRandomName();
  const policyType = selectPolicyType();
  const isMotor = policyType.category === 'motor';
  const accidentLoc = getRandomAccidentLocation();
  const vehicle = isMotor ? getRandomVehicle() : undefined;
  const registration = isMotor ? generateRegistration() : undefined;
  const incidentType = isMotor ? pick(motorClaimTypes) : policyType.type;
  const claimAmount = generateClaimAmount(policyType.category);
  const incidentDate = generateIncidentDate();

  // Generate third party for collision-type motor claims (~60% chance)
  let thirdParty: ThirdParty | undefined;
  if (
    isMotor &&
    Math.random() < 0.6 &&
    ['Rear-end collision', 'Side-impact collision', 'Front-end collision'].includes(incidentType)
  ) {
    const tpVehicle = getRandomVehicle();
    thirdParty = {
      vehicle: `${tpVehicle.make} ${tpVehicle.model} ${tpVehicle.year}`,
      registration: generateRegistration(),
      insurer: pick(insuranceCompanies),
    };
  }

  const description = isMotor
    ? generateMotorDescription(incidentType, accidentLoc.name, vehicle!, thirdParty)
    : policyType.category === 'property'
      ? generatePropertyDescription(accidentLoc.name)
      : generateHealthDescription();

  const claim: Claim = {
    id: generateClaimId(),
    policyholder: {
      firstName: name.firstName,
      lastName: name.lastName,
      fullName: name.fullName,
      phone: generatePhone(),
      email: generateEmail(name.firstName, name.lastName),
    },
    policy: {
      number: generatePolicyNumber(),
      type: policyType.type,
      category: policyType.category as 'motor' | 'property' | 'health' | 'other',
      insurer: pick(insuranceCompanies),
      startDate: generatePolicyStartDate(),
      status: 'active',
    },
    vehicle: isMotor && vehicle
      ? {
          make: vehicle.make,
          model: vehicle.model,
          year: vehicle.year,
          color: vehicle.color,
          registration: registration!,
          tier: vehicle.tier,
        }
      : undefined,
    incident: {
      date: formatDate(incidentDate),
      time: generateIncidentTime(),
      location: accidentLoc.name,
      area: accidentLoc.area,
      description,
      type: incidentType,
    },
    claimAmount,
    status: 'submitted',
    aiConfidence: parseFloat(randBetween(85, 99).toFixed(1)),
    processingTime: generateProcessingTime(),
    priority: calculatePriority(claimAmount, policyType.category),
    dateSubmitted: generateDateSubmitted(),
    thirdParty,
  };

  return claim;
}

/**
 * Generate multiple claims with varied statuses for the Command Centre feed.
 */
export function generateClaims(count: number): Claim[] {
  const statuses: ClaimStatus[] = [
    'submitted', 'submitted', 'submitted',
    'scanning', 'scanning',
    'assessing', 'assessing',
    'fraud-check',
    'approved', 'approved', 'approved', 'approved',
    'flagged',
    'declined',
    'paid', 'paid', 'paid',
  ];

  return Array.from({ length: count }, () => {
    const claim = generateClaim();
    claim.status = pick(statuses);
    return claim;
  });
}
