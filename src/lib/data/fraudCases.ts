// Pre-built fraud case studies for the Fraud Gallery
// All cases use authentic Ghanaian names, locations, vehicles, and details

export interface FraudSignal {
  signal: string;
  status: 'pass' | 'flag' | 'critical';
  detail: string;
}

export interface TimelineEvent {
  event: string;
  date: string;
  detail: string;
}

export interface FraudCase {
  id: string;
  title: string;
  icon: string;
  summary: string;
  fullStory: string;
  aiDetectionMethod: string;
  amountSaved: number;
  claimDetails: {
    claimIds: string[];
    policyholders: string[];
    insurer: string;
    policyType: string;
    vehicles: string[];
    location: string;
    claimedAmount: number;
    actualDamage: number | null;
  };
  timeline: TimelineEvent[];
  signals: FraudSignal[];
}

export const fraudCases: FraudCase[] = [
  // Case 1: The Staged Accident
  {
    id: 'FRAUD-001',
    title: 'The Staged Accident',
    icon: '🎭',
    summary:
      'Two vehicles filed claims within hours of each other for a supposed collision on the N1 Motorway. AI detected identical photo lighting, same photographer, and GPS coordinates placing both vehicles in a Tema parking lot — not the reported accident scene.',
    fullStory:
      'On 14 January 2026, Kwame Boateng (Toyota Camry 2019, GR-3291-19) and Kofi Darko (Hyundai Tucson 2020, GR-7842-20) both filed claims with Star Assurance within 3 hours of each other, each reporting a collision on the N1 Motorway near the Tema interchange. ' +
      'Kwame claimed GH₵ 18,500 for front-end damage, while Kofi claimed GH₵ 15,500 for rear-end damage — a classic rear-end collision narrative. ' +
      'However, the AI system flagged multiple inconsistencies. Photo analysis revealed that all 8 damage photos across both claims were taken in identical lighting conditions with matching shadow angles, suggesting a single photography session. ' +
      'Critically, EXIF metadata from the images showed GPS coordinates pointing to a commercial parking lot behind Tema Community 9 Market — over 4 kilometres from the reported accident location on the motorway. ' +
      'Cross-referencing mobile data, both claimants\' phones were in the same cell tower zone at the time photos were taken, but neither phone registered movement consistent with the N1 Motorway during the alleged incident time. ' +
      'Further investigation revealed that Kwame and Kofi share the same residential address in Ashaiman and are cousins. The vehicles showed damage consistent with deliberate low-speed impact, not the high-speed motorway collision described in both claims.',
    aiDetectionMethod:
      'Photo similarity analysis detected identical lighting/shadow patterns across both claims. GPS metadata extraction revealed location mismatch (Tema parking lot vs N1 Motorway). Cross-claim correlation identified linked claimants filing within a suspicious time window.',
    amountSaved: 34000,
    claimDetails: {
      claimIds: ['CLM-GH-2026-01142', 'CLM-GH-2026-01147'],
      policyholders: ['Kwame Boateng', 'Kofi Darko'],
      insurer: 'Star Assurance',
      policyType: 'Motor Comprehensive',
      vehicles: [
        'Toyota Camry 2019 Silver (GR-3291-19)',
        'Hyundai Tucson 2020 Black (GR-7842-20)',
      ],
      location: 'Reported: N1 Motorway near Tema Interchange. Actual: Tema Community 9 parking lot',
      claimedAmount: 34000,
      actualDamage: null,
    },
    timeline: [
      {
        event: 'Alleged accident',
        date: '14 Jan 2026, 2:15 PM',
        detail: 'Reported collision on N1 Motorway near Tema Interchange',
      },
      {
        event: 'Claim 1 filed',
        date: '14 Jan 2026, 4:30 PM',
        detail: 'Kwame Boateng files claim for GH₵ 18,500 front-end damage',
      },
      {
        event: 'Claim 2 filed',
        date: '14 Jan 2026, 7:10 PM',
        detail: 'Kofi Darko files claim for GH₵ 15,500 rear-end damage',
      },
      {
        event: 'AI cross-claim alert',
        date: '14 Jan 2026, 7:12 PM',
        detail: 'System detects linked claims within 3-hour window, triggers deep analysis',
      },
      {
        event: 'Photo analysis complete',
        date: '14 Jan 2026, 7:13 PM',
        detail: 'Identical lighting, GPS mismatch, same photographer flagged',
      },
      {
        event: 'Claims declined',
        date: '15 Jan 2026, 9:00 AM',
        detail: 'Both claims declined. Fraud investigation opened. NIC notified.',
      },
    ],
    signals: [
      { signal: 'Policy validity', status: 'pass', detail: 'Both policies active and premiums current.' },
      { signal: 'Photo GPS metadata', status: 'critical', detail: 'Photos geotagged to Tema Community 9 parking lot, 4.2 km from reported location on N1 Motorway.' },
      { signal: 'Photo lighting analysis', status: 'critical', detail: 'All 8 photos across both claims show identical shadow angles and ambient lighting — same session.' },
      { signal: 'Cross-claim correlation', status: 'critical', detail: 'Two claims filed within 3 hours referencing each other. Claimants share residential address.' },
      { signal: 'Cell tower data', status: 'flag', detail: 'Neither phone registered movement on N1 Motorway at alleged incident time.' },
      { signal: 'Damage pattern analysis', status: 'flag', detail: 'Damage consistent with low-speed deliberate impact, not high-speed motorway collision.' },
      { signal: 'Claimant history', status: 'pass', detail: 'No prior claims from either policyholder.' },
    ],
  },

  // Case 2: The Serial Claimant
  {
    id: 'FRAUD-002',
    title: 'The Serial Claimant',
    icon: '🔄',
    summary:
      'One individual filed 4 claims in 18 months across 3 different insurance companies using slight name variations. AI detected the same phone IMEI across all submissions and matched recycled vehicle damage photos using image fingerprinting.',
    fullStory:
      'Between June 2024 and December 2025, an individual operating under the names "Emmanuel Acheampong", "E.K. Acheampong", "Emmanuel Kwasi Acheampong", and "Kwasi Emmanuel" filed motor insurance claims with Hollard Insurance, Glico General, and SIC Insurance. ' +
      'Each claim was for a different vehicle: a Toyota Corolla (AS-4521-20), a Honda Civic (GR-1187-21), a Kia Sportage (GR-6632-19), and a Hyundai Elantra (ER-2290-22). The claims ranged from GH₵ 8,000 to GH₵ 18,000, totalling GH₵ 52,000. ' +
      'Traditional cross-insurer checks missed the connection because the name variations were subtle and the claims were spread across different companies. ' +
      'However, the AI system\'s device fingerprinting module detected that all four mobile app submissions originated from the same phone IMEI number. Furthermore, image fingerprinting analysis revealed that two of the damage photos had been recycled — the same rear-quarter panel damage photo appeared in claims filed 8 months apart, with only minor colour grading adjustments. ' +
      'A deeper dive revealed the claimant\'s phone number (+233 20 881 4523) appeared as an alternate contact on two of the policies, and the bank account receiving payouts (Fidelity Bank ****7891) was the same across all four claims. ' +
      'The individual was based in Kumasi and specifically targeted insurers without shared fraud databases.',
    aiDetectionMethod:
      'Device IMEI fingerprinting identified the same phone across 4 claims at 3 insurers. Perceptual image hashing detected recycled damage photos with minor edits. Bank account and phone number correlation confirmed single-actor pattern.',
    amountSaved: 52000,
    claimDetails: {
      claimIds: ['CLM-GH-2024-06089', 'CLM-GH-2024-11234', 'CLM-GH-2025-03417', 'CLM-GH-2025-12098'],
      policyholders: ['Emmanuel Acheampong', 'E.K. Acheampong', 'Emmanuel Kwasi Acheampong', 'Kwasi Emmanuel'],
      insurer: 'Hollard Insurance / Glico General / SIC Insurance',
      policyType: 'Motor Comprehensive',
      vehicles: [
        'Toyota Corolla 2020 Silver (AS-4521-20)',
        'Honda Civic 2021 Black (GR-1187-21)',
        'Kia Sportage 2019 Blue (GR-6632-19)',
        'Hyundai Elantra 2022 White (ER-2290-22)',
      ],
      location: 'Various — Kumasi, Accra, Koforidua',
      claimedAmount: 52000,
      actualDamage: null,
    },
    timeline: [
      {
        event: 'Claim 1 filed',
        date: '12 Jun 2024',
        detail: 'GH₵ 14,000 claim as "Emmanuel Acheampong" at Hollard Insurance for Toyota Corolla rear damage',
      },
      {
        event: 'Claim 1 paid',
        date: '28 Jun 2024',
        detail: 'GH₵ 14,000 paid to Fidelity Bank account ****7891',
      },
      {
        event: 'Claim 2 filed',
        date: '03 Nov 2024',
        detail: 'GH₵ 12,000 claim as "E.K. Acheampong" at Glico General for Honda Civic side damage',
      },
      {
        event: 'Claim 2 paid',
        date: '20 Nov 2024',
        detail: 'GH₵ 12,000 paid to same Fidelity Bank account',
      },
      {
        event: 'Claim 3 filed',
        date: '18 Mar 2025',
        detail: 'GH₵ 18,000 claim as "Emmanuel Kwasi Acheampong" at SIC Insurance for Kia Sportage',
      },
      {
        event: 'AI IMEI match detected',
        date: '18 Mar 2025',
        detail: 'System flags same device IMEI across claims at Glico and SIC — investigation triggered',
      },
      {
        event: 'Claim 3 frozen',
        date: '19 Mar 2025',
        detail: 'Claim frozen pending investigation. Recycled photo detected.',
      },
      {
        event: 'Claim 4 attempted',
        date: '08 Dec 2025',
        detail: 'GH₵ 8,000 claim as "Kwasi Emmanuel" at Hollard — instantly flagged and blocked',
      },
    ],
    signals: [
      { signal: 'Device IMEI fingerprint', status: 'critical', detail: 'Same phone IMEI (359872104456781) used for all 4 claim submissions across 3 insurers.' },
      { signal: 'Image fingerprinting', status: 'critical', detail: 'Perceptual hash match: rear quarter panel photo reused in Claim 1 and Claim 3 with colour grading adjustments.' },
      { signal: 'Name variation analysis', status: 'flag', detail: 'Four name variations share common elements: "Emmanuel", "Kwasi", "Acheampong" — 94% probability same individual.' },
      { signal: 'Bank account correlation', status: 'critical', detail: 'All payouts directed to Fidelity Bank account ending ****7891.' },
      { signal: 'Phone number linkage', status: 'flag', detail: 'Phone +233 20 881 4523 appears as alternate contact on 2 of 4 policies.' },
      { signal: 'Claim frequency', status: 'flag', detail: '4 claims in 18 months across different insurers — 99.2nd percentile for claim frequency.' },
      { signal: 'Geographic spread', status: 'pass', detail: 'Claims filed from Kumasi, Accra, and Koforidua — plausible travel pattern.' },
    ],
  },

  // Case 3: The Ghost Policy
  {
    id: 'FRAUD-003',
    title: 'The Ghost Policy',
    icon: '👻',
    summary:
      'A claim was filed just 48 hours after policy purchase. Vehicle inspection photos taken at the time of policy inception clearly showed pre-existing rear damage — the exact damage now being claimed.',
    fullStory:
      'On 5 February 2026, Abena Sarpong purchased a Motor Comprehensive policy from Donewell Insurance for her Nissan Almera 2018 (CR-5589-18) based in Cape Coast. Standard onboarding required the insurer\'s app to capture vehicle photos — four angles were taken and timestamped. ' +
      'Just 48 hours later, on 7 February 2026, Abena filed a claim for GH₵ 8,500, reporting a rear-end collision near Kasoa on the Accra-Cape Coast road. The claim described significant rear bumper and tail light damage. ' +
      'The AI system immediately flagged the claim for temporal anomaly — a claim filed within 72 hours of policy purchase triggers elevated scrutiny. ' +
      'More critically, the computer vision module compared the current damage photos against the onboarding photos taken just 2 days earlier. The analysis revealed that the rear bumper cracking, tail light housing fracture, and boot lid dent were all visible in the original inspection photos, though partially obscured by the camera angle chosen during onboarding. ' +
      'Image enhancement and comparison showed a 97.3% match between the "new" damage and pre-existing conditions. Paint oxidation analysis on the bumper crack edges indicated the damage was at least 3-4 weeks old at the time of the claim — predating the policy by weeks. ' +
      'The claimant had deliberately purchased insurance to cover pre-existing damage, a common fraud pattern the AI was specifically trained to detect.',
    aiDetectionMethod:
      'Temporal anomaly detection flagged the 48-hour gap between policy purchase and claim. Computer vision compared onboarding photos with claim photos, detecting 97.3% damage overlap. Paint oxidation analysis dated the damage to 3-4 weeks before the policy start date.',
    amountSaved: 8500,
    claimDetails: {
      claimIds: ['CLM-GH-2026-02071'],
      policyholders: ['Abena Sarpong'],
      insurer: 'Donewell Insurance',
      policyType: 'Motor Comprehensive',
      vehicles: ['Nissan Almera 2018 Grey (CR-5589-18)'],
      location: 'Reported: Kasoa, Accra-Cape Coast Road. Pre-existing damage.',
      claimedAmount: 8500,
      actualDamage: 0,
    },
    timeline: [
      {
        event: 'Policy purchased',
        date: '05 Feb 2026, 10:20 AM',
        detail: 'Motor Comprehensive policy taken out online. Vehicle onboarding photos captured via app.',
      },
      {
        event: 'Onboarding photos analysed',
        date: '05 Feb 2026, 10:21 AM',
        detail: 'AI baseline scan stores vehicle condition. Notes minor rear anomalies but within tolerance.',
      },
      {
        event: 'Claim filed',
        date: '07 Feb 2026, 3:45 PM',
        detail: 'Claim for GH₵ 8,500 rear-end collision damage near Kasoa',
      },
      {
        event: 'Temporal anomaly triggered',
        date: '07 Feb 2026, 3:45 PM',
        detail: 'AI flags: claim within 48 hours of policy inception — elevated scrutiny activated',
      },
      {
        event: 'Photo comparison complete',
        date: '07 Feb 2026, 3:46 PM',
        detail: '97.3% damage overlap between onboarding and claim photos. Pre-existing damage confirmed.',
      },
      {
        event: 'Claim declined',
        date: '07 Feb 2026, 4:00 PM',
        detail: 'Auto-declined. Pre-existing damage exclusion applied. Policy flagged for review.',
      },
    ],
    signals: [
      { signal: 'Policy timing', status: 'critical', detail: 'Claim filed 48 hours after policy purchase. Within 72-hour high-risk window.' },
      { signal: 'Onboarding photo comparison', status: 'critical', detail: '97.3% damage overlap between inception photos and claim photos. Damage pre-existed.' },
      { signal: 'Paint oxidation analysis', status: 'critical', detail: 'Crack edge oxidation indicates damage is 3-4 weeks old, predating policy by at least 2 weeks.' },
      { signal: 'VIN/Registration check', status: 'pass', detail: 'Vehicle registration CR-5589-18 matches policy records.' },
      { signal: 'Claimant history', status: 'pass', detail: 'No previous claims or fraud indicators for this policyholder.' },
      { signal: 'Repair cost benchmark', status: 'pass', detail: 'Claimed amount of GH₵ 8,500 is within market range for stated damage.' },
    ],
  },

  // Case 4: The Inflated Repair
  {
    id: 'FRAUD-004',
    title: 'The Inflated Repair',
    icon: '💰',
    summary:
      'A legitimate accident, but the repair quote from a family-connected garage was 3x the market rate. AI cross-referenced 1,200 repair quotes for the same vehicle model in Kumasi and flagged the quote at the 99.7th percentile.',
    fullStory:
      'On 28 November 2025, Yaw Amponsah was involved in a genuine side-impact collision at the Kumasi-Sunyani Highway junction. His Toyota RAV4 2019 (AS-6714-19), insured with Vanguard Assurance under a Motor Comprehensive policy, sustained damage to the front left door, fender, and side mirror. ' +
      'Yaw filed a claim for GH₵ 22,800, submitting a repair quote from "Nana\'s Premium Auto Workshop" in Suame Magazine, Kumasi. The quote itemised: front door replacement (GH₵ 9,500), fender repair and respray (GH₵ 6,200), side mirror replacement (GH₵ 3,100), and chassis alignment check (GH₵ 4,000). ' +
      'The AI damage assessment confirmed the accident was legitimate — damage patterns were consistent with a T-bone collision, and all metadata checks passed. However, the cost benchmarking module flagged severe anomalies. ' +
      'Cross-referencing 1,247 repair quotes for Toyota RAV4 models (2017-2023) in the Kumasi metropolitan area over the past 12 months, the AI determined: front door replacement market average was GH₵ 4,200 (Yaw\'s quote: 126% above average), fender repair averaged GH₵ 2,100 (195% above), side mirror replacement averaged GH₵ 1,400 (121% above), and chassis alignment averaged GH₵ 1,500 (167% above). ' +
      'The total quote of GH₵ 22,800 sat at the 99.7th percentile — only 0.3% of comparable repairs in Kumasi cost more. A business registry check revealed "Nana\'s Premium Auto Workshop" was owned by Nana Amponsah — Yaw\'s brother. ' +
      'The claim was approved at the AI-estimated fair market rate of GH₵ 9,300 plus a 5% margin, totalling GH₵ 9,765 instead of the requested GH₵ 22,800.',
    aiDetectionMethod:
      'Repair cost benchmarking against 1,247 comparable quotes in Kumasi flagged the quote at the 99.7th percentile. Individual line items were 121-195% above market average. Business registry cross-reference revealed family connection between claimant and garage owner.',
    amountSaved: 15200,
    claimDetails: {
      claimIds: ['CLM-GH-2025-11284'],
      policyholders: ['Yaw Amponsah'],
      insurer: 'Vanguard Assurance',
      policyType: 'Motor Comprehensive',
      vehicles: ['Toyota RAV4 2019 White (AS-6714-19)'],
      location: 'Kumasi-Sunyani Highway junction',
      claimedAmount: 22800,
      actualDamage: 9300,
    },
    timeline: [
      {
        event: 'Accident occurs',
        date: '28 Nov 2025, 11:40 AM',
        detail: 'Side-impact collision at Kumasi-Sunyani Highway junction. Legitimate accident confirmed.',
      },
      {
        event: 'Police report filed',
        date: '28 Nov 2025, 1:15 PM',
        detail: 'MTTD report #KSI-2025-8847 filed. Consistent with claimant account.',
      },
      {
        event: 'Claim submitted',
        date: '29 Nov 2025, 9:30 AM',
        detail: 'Claim for GH₵ 22,800 with repair quote from "Nana\'s Premium Auto Workshop"',
      },
      {
        event: 'AI damage assessment',
        date: '29 Nov 2025, 9:31 AM',
        detail: 'Damage confirmed legitimate. AI estimates fair repair cost at GH₵ 9,300.',
      },
      {
        event: 'Cost benchmarking alert',
        date: '29 Nov 2025, 9:31 AM',
        detail: 'Quote flagged at 99.7th percentile. 145% above AI estimate. Line-item analysis triggered.',
      },
      {
        event: 'Garage ownership check',
        date: '29 Nov 2025, 9:32 AM',
        detail: 'Business registry: "Nana Amponsah" owns garage. Same surname as claimant — flagged.',
      },
      {
        event: 'Adjusted approval',
        date: '29 Nov 2025, 10:00 AM',
        detail: 'Approved at GH₵ 9,765 (market rate + 5% margin). Claimant notified of adjustment rationale.',
      },
    ],
    signals: [
      { signal: 'Accident legitimacy', status: 'pass', detail: 'Damage patterns consistent with reported side-impact collision. Police report corroborates.' },
      { signal: 'Photo metadata', status: 'pass', detail: 'Photos taken at Kumasi-Sunyani junction, consistent with report. Timestamps valid.' },
      { signal: 'Repair cost — Front door', status: 'critical', detail: 'Quoted GH₵ 9,500 vs market average GH₵ 4,200 for Toyota RAV4. 126% above average.' },
      { signal: 'Repair cost — Fender', status: 'critical', detail: 'Quoted GH₵ 6,200 vs market average GH₵ 2,100. 195% above average.' },
      { signal: 'Repair cost — Side mirror', status: 'flag', detail: 'Quoted GH₵ 3,100 vs market average GH₵ 1,400. 121% above average.' },
      { signal: 'Repair cost — Chassis alignment', status: 'critical', detail: 'Quoted GH₵ 4,000 vs market average GH₵ 1,500. 167% above average.' },
      { signal: 'Total quote percentile', status: 'critical', detail: 'Total GH₵ 22,800 is at 99.7th percentile of 1,247 comparable repairs in Kumasi.' },
      { signal: 'Garage-claimant relationship', status: 'flag', detail: 'Garage owner "Nana Amponsah" shares surname with claimant "Yaw Amponsah" — family link suspected.' },
    ],
  },

  // Case 5: The Phantom Vehicle
  {
    id: 'FRAUD-005',
    title: 'The Phantom Vehicle',
    icon: '🚗',
    summary:
      'A claim was filed for a Toyota Land Cruiser V8 allegedly damaged in Accra. VIN cross-check revealed the vehicle had been exported to Togo 6 months prior, and the registration number had been reissued to a completely different vehicle.',
    fullStory:
      'On 10 March 2026, Nii Lartey Vanderpuije filed a claim with Allianz Insurance Ghana for GH₵ 95,000, reporting that his Toyota Land Cruiser V8 2020 (GR-0088-20) was severely damaged in a collision on the George Walker Bush Highway near the Tetteh Quarshie interchange. ' +
      'The claim included photos of a heavily damaged white Land Cruiser and a police report from the MTTD. The policy was legitimate, having been active for 2 years with consistent premium payments. ' +
      'The AI system\'s VIN verification module queried the DVLA database and discovered a critical discrepancy. VIN JTEBX7FJ3LK042891, associated with the policy, showed a status of "Exported — Destination: Lomé, Togo" as of September 2025. The vehicle had cleared customs at Aflao border 6 months before the alleged accident. ' +
      'Furthermore, registration number GR-0088-20 had been officially reissued by DVLA to a Hyundai Tucson 2021 owned by a different individual in November 2025. ' +
      'The damage photos submitted with the claim were traced through reverse image search to a vehicle accident in Lomé, Togo, posted on a Togolese auto forum in January 2026. The claimant had used photos of his own vehicle — which was indeed damaged, but in Togo, not Ghana, and after the vehicle had left the country. ' +
      'This was a sophisticated attempt that would have been extremely difficult to catch through manual verification alone, as the policy itself was genuine and the vehicle had once been legitimately registered in Ghana.',
    aiDetectionMethod:
      'VIN database cross-check detected "Exported" status 6 months prior to claim. Registration reissue check found GR-0088-20 assigned to a different vehicle. Reverse image search traced damage photos to a Togolese auto forum posting.',
    amountSaved: 95000,
    claimDetails: {
      claimIds: ['CLM-GH-2026-03101'],
      policyholders: ['Nii Lartey Vanderpuije'],
      insurer: 'Allianz Insurance Ghana',
      policyType: 'Motor Comprehensive',
      vehicles: ['Toyota Land Cruiser V8 2020 White (GR-0088-20)'],
      location: 'Reported: George Walker Bush Highway, Tetteh Quarshie. Actual: Vehicle in Lomé, Togo.',
      claimedAmount: 95000,
      actualDamage: null,
    },
    timeline: [
      {
        event: 'Vehicle exported',
        date: 'Sep 2025',
        detail: 'Toyota Land Cruiser V8 cleared Aflao border customs, exported to Lomé, Togo.',
      },
      {
        event: 'Registration reissued',
        date: 'Nov 2025',
        detail: 'DVLA reissues GR-0088-20 to a Hyundai Tucson 2021 owned by another individual.',
      },
      {
        event: 'Vehicle damaged in Togo',
        date: 'Jan 2026',
        detail: 'Land Cruiser involved in accident in Lomé. Photos posted on Togolese auto forum.',
      },
      {
        event: 'Fraudulent claim filed',
        date: '10 Mar 2026, 2:00 PM',
        detail: 'Claim for GH₵ 95,000 filed reporting accident on George Walker Bush Highway.',
      },
      {
        event: 'VIN check fails',
        date: '10 Mar 2026, 2:01 PM',
        detail: 'AI queries DVLA: VIN status "Exported — Lomé, Togo" since Sep 2025.',
      },
      {
        event: 'Registration mismatch',
        date: '10 Mar 2026, 2:01 PM',
        detail: 'GR-0088-20 now assigned to Hyundai Tucson, not Land Cruiser.',
      },
      {
        event: 'Claim declined & fraud reported',
        date: '10 Mar 2026, 2:30 PM',
        detail: 'Claim auto-declined. Case referred to NIC fraud unit and Ghana Police CID.',
      },
    ],
    signals: [
      { signal: 'VIN database status', status: 'critical', detail: 'VIN JTEBX7FJ3LK042891 shows "Exported — Destination: Lomé, Togo" since September 2025.' },
      { signal: 'Registration reissue', status: 'critical', detail: 'Registration GR-0088-20 reissued to Hyundai Tucson 2021 in November 2025. Does not match claimed vehicle.' },
      { signal: 'Reverse image search', status: 'critical', detail: 'Damage photos match images posted on Togolese auto forum (togocars.com) in January 2026.' },
      { signal: 'Policy validity', status: 'pass', detail: 'Policy is active with 2 years of premium payments. Policy itself is genuine.' },
      { signal: 'Police report', status: 'flag', detail: 'MTTD report filed but cannot be independently verified against DVLA vehicle records.' },
      { signal: 'Claimant history', status: 'pass', detail: 'No prior claims. Long-standing customer with clean record until this attempt.' },
    ],
  },

  // Case 6: The Weather Window
  {
    id: 'FRAUD-006',
    title: 'The Weather Window',
    icon: '🌊',
    summary:
      '47 flood damage claims were filed within 72 hours of heavy rains in Accra. AI batch analysis identified 9 fraudulent claims where damage was inconsistent with water damage, and 3 where paint oxidation patterns proved damage predated the flood.',
    fullStory:
      'Between 18-20 June 2025, Accra experienced severe flooding following 3 days of heavy rainfall. Within 72 hours, 47 motor insurance claims totalling GH₵ 892,000 were filed across multiple insurers citing flood damage — a 1,400% spike in claims for the Greater Accra region. ' +
      'The AI system automatically activated its batch anomaly detection protocol when the claim volume exceeded 300% of the rolling daily average. Rather than processing each claim independently, the system analysed all 47 claims as a cohort, cross-referencing damage photos, flood maps, and historical weather data. ' +
      'Of the 47 claims, 38 were assessed as legitimate — the damage was consistent with water ingress, the vehicles were located in known flood zones (Kaneshie, Circle, Odawna, Adabraka), and satellite flood mapping confirmed water levels at the reported locations. ' +
      'However, 9 claims showed damage inconsistent with flood patterns. Five vehicles showed mechanical damage (collision dents, scrapes) that could not have been caused by standing water. One vehicle claimed engine hydrolock but the damage photos showed a cracked windscreen and roof dents — hail or impact damage, not flooding. ' +
      'Most damning were 3 claims from vehicles in Tema and East Legon — areas that satellite data confirmed did NOT flood during the event. Paint oxidation analysis on these vehicles showed rust patterns on claimed damage areas that were 4-8 weeks old, conclusively proving the damage predated the June rains. ' +
      'The fraudulent claimants had opportunistically used the flood event as cover to file claims for pre-existing damage, knowing that insurers would be overwhelmed with the volume. The AI\'s ability to process all 47 claims simultaneously and cross-reference environmental data was the key differentiator.',
    aiDetectionMethod:
      'Batch anomaly detection processed 47 claims as a cohort during flood event. Satellite flood mapping verified which locations actually flooded. Damage pattern classification distinguished water damage from mechanical/impact damage. Paint oxidation dating proved 3 vehicles had damage predating the flood by 4-8 weeks.',
    amountSaved: 127000,
    claimDetails: {
      claimIds: [
        'CLM-GH-2025-06181 through CLM-GH-2025-06227',
        '9 fraudulent: CLM-GH-2025-06184, -06191, -06198, -06203, -06207, -06211, -06215, -06219, -06224',
      ],
      policyholders: [
        'Kwesi Tetteh', 'Ama Quaye', 'Nana Addo Mensah', 'Comfort Lamptey', 'Osei Bonsu',
        'Priscilla Dodoo', 'Kojo Ankrah', 'Fatima Alhassan', 'Richmond Sackey',
      ],
      insurer: 'Multiple — SIC Insurance, Star Assurance, Enterprise Insurance, Hollard Insurance',
      policyType: 'Motor Comprehensive / Motor Third Party Fire & Theft',
      vehicles: [
        '9 vehicles including Toyota Corolla, Hyundai Elantra, Kia Rio, Nissan Almera, and others',
      ],
      location: 'Reported: Various flood zones in Accra. 3 vehicles in non-flooded areas (Tema, East Legon).',
      claimedAmount: 127000,
      actualDamage: 0,
    },
    timeline: [
      {
        event: 'Heavy rains begin',
        date: '18 Jun 2025',
        detail: 'Severe rainfall hits Greater Accra. Ghana Meteorological Agency issues flood warning.',
      },
      {
        event: 'Flooding peaks',
        date: '19 Jun 2025',
        detail: 'Major flooding in Kaneshie, Circle, Odawna, Adabraka. Water levels reach 1.2m in low-lying areas.',
      },
      {
        event: 'Claims surge begins',
        date: '19 Jun 2025, 6:00 AM',
        detail: 'Flood damage claims begin arriving. 12 claims in first 6 hours.',
      },
      {
        event: 'Batch anomaly protocol activated',
        date: '19 Jun 2025, 12:00 PM',
        detail: 'AI triggers batch analysis: 28 claims received, 1,400% above daily average for region.',
      },
      {
        event: '47 claims received',
        date: '20 Jun 2025, 11:59 PM',
        detail: 'Total of 47 flood-related claims received within 72-hour window. GH₵ 892,000 total.',
      },
      {
        event: 'Cohort analysis complete',
        date: '21 Jun 2025, 8:00 AM',
        detail: '38 claims validated as legitimate. 9 flagged: 5 wrong damage type, 1 hail damage, 3 pre-existing.',
      },
      {
        event: 'Legitimate claims fast-tracked',
        date: '21 Jun 2025, 10:00 AM',
        detail: '38 legitimate claims approved and payments initiated within 48 hours of flood event.',
      },
      {
        event: 'Fraudulent claims declined',
        date: '22 Jun 2025',
        detail: '9 claims declined with evidence packages. GH₵ 127,000 in fraud prevented.',
      },
    ],
    signals: [
      { signal: 'Batch volume anomaly', status: 'flag', detail: '47 claims in 72 hours — 1,400% above rolling average for Greater Accra. Batch protocol activated.' },
      { signal: 'Satellite flood verification', status: 'critical', detail: '3 vehicles claimed flood damage in Tema and East Legon — areas confirmed DRY by satellite flood mapping.' },
      { signal: 'Damage type classification', status: 'critical', detail: '5 vehicles show collision/mechanical damage inconsistent with water ingress. 1 vehicle shows hail/impact, not flood.' },
      { signal: 'Paint oxidation dating', status: 'critical', detail: '3 vehicles have rust/oxidation patterns indicating damage is 4-8 weeks old — predates June flood event.' },
      { signal: 'Legitimate claim validation', status: 'pass', detail: '38 of 47 claims verified: damage consistent with water, vehicles in confirmed flood zones, timeline valid.' },
      { signal: 'Weather data correlation', status: 'pass', detail: 'Ghana Meteorological Agency data confirms 127mm rainfall over 72 hours in affected areas.' },
      { signal: 'Historical claim pattern', status: 'flag', detail: '2 of the 9 flagged claimants had previous weather-related claims in 2024 rainy season — repeat opportunists.' },
    ],
  },
];
