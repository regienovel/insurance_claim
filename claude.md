# AI-Powered Insurance Claims Automation Demo — Claude.md

## Project Overview

Build a visually stunning, interactive web demo that simulates **AI-powered insurance claims processing and fraud detection** — tailored to **Ghana's insurance landscape**. This is a live webinar demo for insurance professionals. It must look premium, feel real, and demonstrate how AI transforms claims from a 5-15 day manual nightmare into a sub-hour automated process.

The demo simulates three AI capabilities working together:
1. **Document Intelligence** — OCR + NLP extracting structured data from claim forms
2. **Computer Vision** — analysing vehicle damage photos to assess severity and estimate repair cost
3. **Fraud Detection** — spotting suspicious claim patterns before payout

**Stack:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts  
**Deployment:** Vercel  
**No backend required** — all AI processing is simulated client-side with realistic delays and progressive reveals

---

## Design System

### Visual Identity
- **Theme:** Dark premium insurance operations dashboard — deep blue-black base with emerald green and gold accents
- **Primary background:** `#080E1A` (near-black blue)
- **Secondary background:** `#111827` (card surfaces)
- **Card backgrounds:** `#1F2937` with subtle border `#374151`
- **Emerald accent:** `#059669` (approved states, successful processing, positive outcomes)
- **Gold accent:** `#D4A843` (highlights, premium feel, important metrics)
- **Red/rose accent:** `#E11D48` (fraud alerts, rejected claims, high risk)
- **Amber accent:** `#F59E0B` (under review, warnings, medium risk)
- **Sky blue accent:** `#0EA5E9` (processing states, AI activity, information)
- **Teal accent:** `#0EA5A0` (secondary positive, data points)
- **Text primary:** `#F9FAFB`
- **Text secondary:** `#9CA3AF`
- **Text tertiary:** `#6B7280`

### Typography
- Font stack: `"Inter", "SF Pro Display", system-ui, sans-serif`
- Import Inter from Google Fonts (weights: 400, 500, 600, 700)
- Large stat numbers: 48-72px, font-weight 700
- Section headers: 20-24px, font-weight 600
- Body: 14-16px, font-weight 400
- Captions/labels: 11-12px, font-weight 500, uppercase tracking-wider

### Animations
- Framer Motion throughout
- Document scanning effect: a glowing blue scan-line moving top to bottom over claim forms
- Data extraction: fields appearing one by one with a typewriter/reveal animation
- Damage assessment: bounding boxes drawing themselves over vehicle damage zones
- Risk score gauge: animated fill with easing
- Progress steps: sequential lighting up of process stages
- Claim decision: dramatic reveal with stamp-like animation (APPROVED / FLAGGED / DECLINED)
- Number counters with spring physics count-up

### Layout
- Full viewport dashboard
- Responsive: 1920px presenter screen → 768px tablet
- Top navigation with process stage indicator
- Main content with contextual panels
- Generous whitespace — presentation-grade spacing

---

## Application Structure

### Page 1: Claims Command Centre (Default View)

The overview dashboard showing the claims pipeline in real-time.

#### Top Stats Bar (5 cards)
Animated counters:
1. **Claims Today** — total submitted with trend vs yesterday (e.g., "147 ↑12%")
2. **AI Processed** — claims handled by AI without human intervention (e.g., "118 (80%)")
3. **Avg Processing Time** — with dramatic before/after: "42 min" with ghost text "was 8.3 days"
4. **Fraud Prevented** — GH₵ value of detected fraudulent claims (e.g., "GH₵ 287,450")
5. **Customer Satisfaction** — NPS-style score (e.g., "94.2%") with arrow up

#### Claims Pipeline Visual (Full Width)
A horizontal pipeline/funnel showing claims moving through stages. Each stage is a column with a count and animated dots flowing between them:

```
SUBMITTED → DOCUMENT SCAN → DAMAGE ASSESSMENT → FRAUD CHECK → DECISION → PAYOUT
  (147)        (142)            (138)              (135)        (132)      (127)
```

- Dots flow left to right representing individual claims
- Claims that get flagged/rejected drop out at the relevant stage with a red animation downward
- The pipeline should feel alive — dots moving continuously
- Click any stage to filter the claims list below

#### Claims Feed (Below Pipeline)
A sortable, filterable table/card list of recent claims:

Each claim card shows:
- **Claim ID** — e.g., `CLM-GH-2026-04271`
- **Policyholder** — Ghanaian name
- **Policy type** — Motor Comprehensive, Motor Third Party, Home Insurance, Travel, Health, Life
- **Date submitted** — realistic timestamps
- **Claim amount** — GH₵
- **Vehicle** (for motor claims) — make, model, year, registration
- **Status badge** — Submitted (gray), Scanning (blue pulse), Assessing (sky), Fraud Check (amber), Approved (green), Flagged (red), Declined (rose), Paid (emerald)
- **AI Confidence** — percentage
- **Processing time** — "3 min 22 sec" or "AI: Instant"
- **Priority tag** — Low, Medium, High, Urgent

Users can click any claim to enter the full AI processing view.

---

### Page 2: AI Claims Processor (The Hero Demo View)

This is the **showstopper** — a step-by-step walkthrough of AI processing a single claim. The presenter clicks through stages or lets it auto-advance.

#### Progress Bar (Top)
A horizontal stepper showing 5 stages with the current stage highlighted and pulsing:
1. 📄 Document Received
2. 🔍 AI Document Scan
3. 📸 Damage Assessment
4. 🛡️ Fraud Analysis
5. ✅ Decision

Each stage lights up sequentially with a connecting line that fills as the process advances.

---

#### Stage 1: Document Received
Show the uploaded claim form document:
- Display a realistic-looking motor insurance claim form (rendered as a styled card/document)
- The form should contain:
  - Policyholder name, policy number, contact details
  - Vehicle details: make, model, year, colour, registration number
  - Incident details: date, time, location, description
  - Claim amount requested
  - Third party information (if applicable)
  - Signature field
- A "Process with AI" button that triggers the scan

---

#### Stage 2: AI Document Scan (OCR + NLP)
The most visually impressive stage. Show:

**Left panel — The Document:**
- The claim form with a **glowing blue scan-line** that sweeps from top to bottom (takes ~3 seconds)
- As the scan-line passes over each field, that field gets highlighted with a blue bounding box
- Extracted text appears to "lift off" the document and float to the right panel

**Right panel — Extracted Data:**
Fields appear one by one with a typewriter animation, each with a confidence badge:
- Policyholder: "Kwame Asante Mensah" — ✓ 99.2%
- Policy No: "NIC-MOT-2024-78234" — ✓ 98.7%
- Phone: "+233 24 456 7890" — ✓ 97.1%
- Vehicle: "Toyota Corolla 2021, Silver" — ✓ 99.5%
- Registration: "GR-2847-21" — ✓ 98.3%
- Incident Date: "22 March 2026" — ✓ 99.8%
- Incident Location: "N1 Highway near Tema Roundabout" — ✓ 96.4%
- Incident Description: "Rear-ended by commercial vehicle while stationary in traffic..." — ✓ 94.2%
- Claim Amount: "GH₵ 12,500.00" — ✓ 99.9%
- Third Party Vehicle: "Hyundai H100 Van, GW-1123-19" — ✓ 95.8%

**Bottom — Processing Metrics:**
- Documents processed: 1
- Fields extracted: 10/10
- Average confidence: 97.8%
- Processing time: 2.4 seconds
- "Manual equivalent: ~25 minutes"

---

#### Stage 3: Damage Assessment (Computer Vision)

**Left panel — Vehicle Damage Analysis:**
Show a vehicle damage photo (use a styled placeholder card simulating a photo with damage zones):
- Draw the vehicle as a simplified top-down or side-view SVG diagram
- AI-detected damage zones appear as colored overlay bounding boxes with labels:
  - Rear bumper: "Severe damage" (red zone)
  - Boot/trunk: "Moderate dent" (amber zone)
  - Rear left tail light: "Shattered" (red zone)
  - Rear quarter panel: "Minor scratch" (green zone)
- Each zone draws itself with an animation (box expands from centre, label fades in)
- Confidence percentage for each detection

**Right panel — Assessment Report:**
Auto-generated damage report:
- **Overall Severity:** Moderate-Severe (with color-coded indicator)
- **Damage breakdown table:**
  | Component | Damage Type | Severity | Repair/Replace | Est. Cost (GH₵) |
  |-----------|------------|----------|----------------|-----------------|
  | Rear bumper | Cracked, deformed | Severe | Replace | 3,200 |
  | Boot lid | Dent, paint damage | Moderate | Repair + respray | 1,800 |
  | Tail light (L) | Shattered | Severe | Replace | 950 |
  | Quarter panel (L) | Scratch | Minor | Respray | 650 |
  | Rear chassis | Alignment check | Minor | Realign | 1,200 |
- **AI Estimated Total:** GH₵ 7,800
- **Claimed Amount:** GH₵ 12,500
- **Variance:** GH₵ 4,700 (37.6% over-claim) — highlighted in amber as a flag
- **Market Price Validation:** "AI cross-referenced with 847 repair quotes in Greater Accra. Estimated range: GH₵ 6,900 - GH₵ 8,600"

**Bottom comparison:**
- "AI assessment time: 4.7 seconds"
- "Manual assessor time: 2-3 business days"

---

#### Stage 4: Fraud Analysis

Show an AI fraud check running multiple signals simultaneously. Each check appears as a card that "resolves" from pending (blue pulse) to pass (green check) or flag (red alert):

**Fraud Signal Checks (show as a checklist that resolves one by one):**

1. ✅ **Policy validity** — "Policy NIC-MOT-2024-78234 is active. Premium paid through April 2026." (Green)
2. ✅ **Claim timing** — "Policy purchased 14 months ago. No timing anomaly." (Green)
3. ⚠️ **Claim amount vs AI estimate** — "Claimed GH₵ 12,500 vs AI estimate GH₵ 7,800. Variance: 37.6%. Exceeds 25% threshold." (Amber flag)
4. ✅ **VIN/Registration check** — "Vehicle registration GR-2847-21 matches policy records. No duplicate claims on this vehicle." (Green)
5. ✅ **Photo metadata** — "Photo taken 22 March 2026, 3:47 PM. GPS: Tema, Greater Accra. Consistent with reported location." (Green)
6. ✅ **Claimant history** — "First claim in 14 months. No previous fraud indicators." (Green)
7. ✅ **Third party check** — "Hyundai H100 (GW-1123-19) — no linked fraud networks." (Green)
8. ⚠️ **Repair cost benchmarking** — "Rear bumper replacement quoted at GH₵ 3,200. Market average for Toyota Corolla 2021: GH₵ 2,400. Above 90th percentile." (Amber flag)

**Overall Fraud Risk Score:**
- Large animated gauge showing: **32/100 — LOW-MEDIUM RISK**
- Primary concern: "Over-claim on repair costs (37.6% above AI estimate)"
- AI recommendation: "APPROVE with adjusted amount" — approve at GH₵ 8,200 (AI estimate + 5% margin) instead of full GH₵ 12,500

**Fraud Pattern Library Match:**
- "Partial match to Pattern #12: Repair cost inflation" — 64% match confidence
- "No match to organised fraud patterns"

---

#### Stage 5: Decision

A dramatic final reveal. The screen shows a large animated decision:

**For this demo claim (the "happy path" with adjustment):**

A large animated stamp/badge lands in the center:

```
✅ APPROVED — ADJUSTED
```

Below it, the decision summary card:
- **Original claim:** GH₵ 12,500.00
- **AI-approved amount:** GH₵ 8,200.00
- **Adjustment reason:** "Repair cost estimate adjusted to market rate based on 847 comparable quotes in Greater Accra region"
- **Fraud risk:** Low-Medium (32/100)
- **Processing time:** 1 min 47 sec (total)
- **Manual equivalent:** 8.3 business days
- **Time saved:** 8 days, 22 hours, 13 minutes
- **Confidence:** 96.4%

A second section showing what happens next:
- "📱 SMS notification sent to policyholder"
- "🏦 Payment of GH₵ 8,200 initiated to Ecobank account ending ****4521"
- "📋 Case file auto-generated and archived"
- "🔔 Adjuster notified of amount adjustment for review"

---

### Page 3: Fraud Gallery

A showcase of different fraud patterns the AI catches. Each is a card the presenter can click to see the full story.

#### Fraud Case Cards (6-8 cases):

**Case 1: The Staged Accident**
- Two vehicles involved, both filed claims within hours
- Damage photos show identical lighting/angle — same photographer
- GPS metadata from both photos: same parking lot, not the reported accident location
- AI detected: photo similarity analysis + GPS mismatch
- Savings: GH₵ 34,000

**Case 2: The Serial Claimant**
- Same individual, 4 claims in 18 months across 3 different insurers
- Different policy numbers but same phone IMEI in app submissions
- Vehicle damage photos recycled — reverse image match found
- AI detected: cross-insurer pattern matching + image fingerprinting
- Savings: GH₵ 52,000

**Case 3: The Ghost Policy**
- Claim filed 48 hours after policy purchase
- Vehicle inspection at purchase showed pre-existing rear damage
- Claim filed for... rear damage
- AI detected: temporal anomaly + pre-existing damage match
- Savings: GH₵ 8,500

**Case 4: The Inflated Repair**
- Legitimate accident, but repair quote from "brother's garage" 3x market rate
- AI cross-referenced 1,200 repair quotes for same vehicle model in Kumasi
- Quote was at 99.7th percentile — extreme outlier
- AI detected: cost benchmarking anomaly
- Savings: GH₵ 15,200 (approved at fair market rate)

**Case 5: The Phantom Vehicle**
- Claim for a Toyota Land Cruiser V8
- VIN cross-check: vehicle was exported to Togo 6 months prior
- Registration number reissued to a different vehicle
- AI detected: VIN/registration database mismatch
- Savings: GH₵ 95,000

**Case 6: The Weather Window**
- 47 flood damage claims filed within a 72-hour window after heavy rains in Accra
- AI analysis: 38 were legitimate, 9 had damage inconsistent with water damage
- 3 showed damage predating the flood event (paint oxidation patterns)
- AI detected: batch anomaly detection + damage timeline analysis
- Savings: GH₵ 127,000

Each case card shows: a dramatic fraud type icon, the story summary, the AI detection method, the amount saved, and a "View Full Analysis" button.

---

### Page 4: Analytics & ROI Dashboard

Business case data for the webinar conversion moment.

#### Row 1: Before & After Metrics (Split Visual)

| Metric | BEFORE (Manual) | AFTER (AI-Assisted) | Improvement |
|--------|----------------|--------------------|----|
| Avg claim processing time | 8.3 days | 42 minutes | 285x faster |
| Claims processed per adjuster per day | 8 | 47 | 5.9x more |
| Fraud detection rate | 12% | 89% | 7.4x better |
| False positive rate (legitimate claims incorrectly flagged) | 23% | 4.2% | 5.5x fewer |
| Customer satisfaction (CSAT) | 62% | 94% | +32 points |
| Annual fraud losses | GH₵ 4.2M | GH₵ 680K | 84% reduction |

Animate the bars growing from "before" to "after" with dramatic visual contrast — red/dim for before, emerald/bright for after.

#### Row 2: Charts

**Left — Claims Processing Time Distribution (Histogram)**
- Before: bell curve centered around 8 days, long tail to 15+ days
- After: sharp spike at <1 hour, tiny tail to 4 hours
- Overlay both distributions for dramatic contrast

**Right — Monthly Fraud Savings (Bar Chart)**
- 12 months of simulated data showing growing fraud savings as AI learns
- Trendline showing model improvement over time
- Total annual savings prominently displayed: "GH₵ 3.52M saved"

#### Row 3: ROI Calculator (Interactive)
Let the presenter input:
- Number of claims per month (slider: 100-10,000)
- Average claim value (slider: GH₵ 1,000 - GH₵ 50,000)
- Current fraud rate (slider: 5-25%)
- Number of claims adjusters (slider: 5-100)

Auto-calculate and display:
- Annual savings from fraud detection
- Staff time saved (hours per year)
- Customer satisfaction improvement projection
- ROI percentage and payback period
- **"Your estimated annual savings: GH₵ X,XXX,XXX"** — large, gold, animated

---

## Data Generation — Ghana Insurance Landscape

### Policyholder Names
Use the same comprehensive Ghanaian name lists as the banking demo (see banking-fraud-demo claude.md for full lists of first names, last names).

### Insurance Companies (Ghana)
- Enterprise Insurance (now Enterprise Life/General)
- Star Assurance
- SIC Insurance (State Insurance Company)
- Hollard Insurance Ghana
- Vanguard Assurance
- Allianz Insurance Ghana
- Metropolitan Insurance (now Sanlam)
- Phoenix Insurance
- Activa International Insurance
- Quality Insurance Company
- Provident Insurance
- Best Assurance
- Glico General Insurance
- Donewell Insurance
- Priority Insurance
- Regency Alliance Insurance (NEM Insurance)

### Policy Types & Claim Categories

**Motor Insurance (70% of claims — largest segment in Ghana):**
- Motor Comprehensive — covers own damage + third party
- Motor Third Party Only — legally required minimum
- Motor Third Party, Fire & Theft

Common motor claims:
- Rear-end collision
- Side-impact collision
- Front-end collision
- Hit and run (third party fled)
- Vehicle theft
- Fire damage
- Flood/water damage
- Windscreen damage
- Vandalism
- Pothole damage (very common in Ghana)

**Vehicle Types (realistic for Ghana):**
- Toyota Corolla (2015-2023) — most common
- Toyota Camry (2014-2022)
- Toyota RAV4 (2016-2023)
- Toyota Hilux (2017-2023)
- Hyundai Elantra (2016-2022)
- Hyundai Tucson (2017-2023)
- Kia Sportage (2016-2022)
- Kia Rio (2015-2021)
- Honda Civic (2015-2022)
- Honda CR-V (2016-2023)
- Nissan Almera (2014-2020)
- Nissan X-Trail (2016-2022)
- Ford Ranger (2017-2023)
- VW Tiguan (2017-2022)
- Mercedes C-Class (2016-2022)
- BMW 3 Series (2015-2021)
- Suzuki Swift (2015-2021)
- Hyundai H100 Van (2014-2022) — very common commercial vehicle

**Registration Number Format:**
- Greater Accra: `GR-XXXX-YY` or `GA-XXXX-YY`
- Ashanti: `AS-XXXX-YY`
- Western: `WR-XXXX-YY`
- Northern: `NR-XXXX-YY`
- Eastern: `ER-XXXX-YY`
- Central: `CR-XXXX-YY`
- Volta: `VR-XXXX-YY`
- Upper East: `UE-XXXX-YY`
- Upper West: `UW-XXXX-YY`
- Bono: `BA-XXXX-YY`
Where XXXX = 4 digits, YY = 2-digit year

**Home/Property Insurance (15% of claims):**
- Fire damage
- Flood damage
- Burglary/theft
- Storm/wind damage
- Electrical surge damage

**Health Insurance (10% of claims):**
- Hospitalisation
- Surgery
- Outpatient treatment
- Diagnostic tests
- Prescription drugs

**Other (5%):**
- Travel insurance claims
- Life insurance
- Marine insurance

### Repair Costs (GH₵ — realistic 2026 Ghana market)

**Motor Repair Cost Ranges:**

| Component | Minor Repair | Major Repair | Full Replace |
|-----------|-------------|-------------|-------------|
| Front bumper | 800-1,500 | 1,500-2,500 | 2,200-4,500 |
| Rear bumper | 600-1,200 | 1,200-2,200 | 2,000-4,000 |
| Bonnet/hood | 1,000-2,000 | 2,000-3,500 | 3,000-6,000 |
| Boot/trunk lid | 800-1,500 | 1,500-2,800 | 2,500-5,000 |
| Front door | 1,200-2,000 | 2,000-3,500 | 3,500-7,000 |
| Rear door | 1,000-1,800 | 1,800-3,000 | 3,000-6,000 |
| Windscreen | — | — | 1,500-4,000 |
| Headlight (each) | 300-600 | — | 800-3,500 |
| Tail light (each) | 200-400 | — | 500-2,000 |
| Side mirror (each) | 200-400 | — | 600-2,500 |
| Quarter panel | 800-1,500 | 1,500-3,000 | 3,000-5,500 |
| Fender | 600-1,200 | 1,200-2,500 | 2,000-4,500 |
| Chassis/frame alignment | — | 800-2,000 | 2,000-5,000 |
| Full respray (one panel) | 500-1,200 | — | — |
| Full respray (complete) | — | — | 4,000-12,000 |

Costs vary by vehicle tier:
- Economy (Kia Rio, Suzuki Swift): base price
- Mid-range (Toyota Corolla, Hyundai Tucson): base × 1.3
- Premium (Mercedes C-Class, BMW 3 Series): base × 2.5

### Accident Locations

**High-frequency accident zones in Ghana:**
- N1 Motorway (Accra-Tema stretch) — very high
- Kwame Nkrumah Circle, Accra — roundabout accidents
- Graphic Road, Accra — congestion-related
- Spintex Road, Accra — speeding
- George Walker Bush Highway (Tetteh Quarshie-Mallam) — high speed
- Ofankor Barrier, Accra — heavy traffic
- Kumasi-Sunyani Highway — long-distance
- Accra-Cape Coast Road (Kasoa stretch) — notorious
- Kumasi-Techiman Road — commercial vehicle heavy
- Tamale-Bolgatanga Road — rural, high speed
- Takoradi-Tarkwa Road — mining area, heavy vehicles
- Tema Motorway Roundabout
- Legon-Madina stretch
- Ashaiman-Tema road
- Kaneshie-Mallam road

### Garages & Repair Shops (Ghana)

- AutoFix Garage, Spintex (Accra)
- Platinum Auto Services, East Legon (Accra)
- Silver Star Auto, Airport (Accra) — official Toyota dealer
- Japanese Motors, Tema
- PHC Motors, Ring Road (Accra)
- Rana Motors, Airport (Accra)
- Mechanical Lloyd, Industrial Area (Accra) — official dealer
- Kumasi Auto Repairs, Suame Magazine (Kumasi)
- Suame Magazine (artisan hub — Kumasi)
- AutoParts Ghana, Abossey Okai (Accra) — largest auto parts market
- German Auto Clinic, Cantonments (Accra)
- Swift Auto Services, Achimota (Accra)
- Kantanka Automobile, Kumasi — local manufacturer
- CFAO Motors Ghana, Industrial Area (Accra)

### Insurance Claim Amounts (GH₵)

**Motor Claims Distribution:**
- Minor (bumper scratch, mirror, light): GH₵ 500 - GH₵ 3,000
- Moderate (panel damage, multiple parts): GH₵ 3,000 - GH₵ 15,000
- Severe (structural, multiple panels, chassis): GH₵ 15,000 - GH₵ 50,000
- Total loss / write-off: GH₵ 30,000 - GH₵ 200,000+
- Most common range: GH₵ 2,000 - GH₵ 12,000

**Home/Property Claims:**
- Minor (appliance, small repair): GH₵ 1,000 - GH₵ 5,000
- Moderate (room damage, flooding): GH₵ 5,000 - GH₵ 30,000
- Severe (structural, fire): GH₵ 30,000 - GH₵ 200,000+

---

## AI Simulation Logic

### Document Extraction Simulation
For each claim, generate:
- 10-12 fields to extract
- Confidence scores per field: 93-99.9% (realistic OCR accuracy)
- Processing time: 1.8-3.5 seconds (simulated with delay)
- Occasional lower confidence on handwritten fields (90-95%)

### Damage Assessment Simulation
For motor claims, generate:
- 3-6 damage zones on the vehicle
- Each zone: component, damage type, severity (minor/moderate/severe), repair action (repair/replace), estimated cost
- Total AI estimate based on component costs + vehicle tier multiplier
- Compare against claimed amount to calculate variance
- Flag if variance > 25%

### Fraud Scoring Model

Calculate fraud risk using weighted signals:

```
fraudScore = (
  policyTimingScore * 0.15 +      // How soon after purchase is claim filed
  claimAmountScore * 0.20 +       // Variance from AI damage estimate
  claimHistoryScore * 0.15 +      // Previous claims frequency
  documentConsistency * 0.15 +    // Do all fields match across documents
  photoAnalysisScore * 0.15 +     // Metadata, image reuse, consistency
  repairCostBenchmark * 0.10 +    // Repair quote vs market rates
  networkAnalysis * 0.10          // Links to known fraud patterns/networks
)
```

Decision thresholds:
- 0-20: AUTO-APPROVE — pay immediately
- 21-40: APPROVE — standard processing
- 41-60: APPROVE WITH ADJUSTMENT — reduce to AI estimate + margin
- 61-80: REVIEW — route to human adjuster with AI recommendation
- 81-100: DECLINE — auto-decline with fraud alert to NIC

### Claim Processing Time Simulation
Simulate realistic AI processing times:
- Document scan: 1.8-3.5 seconds
- Damage assessment: 3-6 seconds
- Fraud analysis: 2-4 seconds
- Decision generation: 0.5-1 second
- Total: 8-15 seconds (vs 5-15 business days manually)

---

## Interactive Demo Features

### Facilitator Controls (Ctrl+Shift+D)

Floating panel with:
1. **Scenario selector:**
   - "Clean claim" — straightforward approval, no fraud flags
   - "Inflated claim" — legitimate accident, inflated repair costs (the demo default)
   - "Staged accident" — full fraud case with photo manipulation
   - "Serial claimant" — repeat offender across insurers
   - "Total loss" — write-off scenario with salvage value calculation
2. **Processing speed:** Slow (presentation pace), Normal, Fast (skip animations)
3. **Reset** — restart the claim processor from Stage 1
4. **Auto-advance** — toggle automatic progression through stages vs manual click-through
5. **Inject claim** — add a new random claim to the Command Centre feed

### "Process Your Claim" Interactive Mode

A mode where the audience can follow along:
- Show a pre-filled claim form
- Let the presenter click through each stage
- At each stage, ask the audience: "What would YOU check?" before revealing the AI's analysis
- At the Fraud Analysis stage, ask: "Would you approve this claim?" before showing the AI decision

### Before/After Split View

Toggle-able split screen:
- **Left: Manual Process** — shows the same claim going through manual steps with realistic time delays ticking up (Day 1: Received... Day 3: Assigned to adjuster... Day 5: Field inspection scheduled... Day 8: Inspection complete... Day 10: Manager review... Day 12: Approved... Day 14: Payment processed)
- **Right: AI Process** — shows the stages completing in seconds
- Both sides process the same claim data. The time difference is the punchline.

---

## Key Demo Moments for the Webinar

1. **"This is what your team does 200 times a day"** — Show the paper claim form. Let it sink in.

2. **"Watch the AI read it"** — The scanning animation with data extraction. Fields lighting up one by one. The audience should audibly react.

3. **"3.7 seconds. Not 3.7 days."** — Processing time counter after document scan completes.

4. **"The AI sees what adjusters miss"** — Damage assessment with bounding boxes. The variance flag showing overclaim.

5. **"Would you have caught this?"** — Fraud analysis checklist. The amber flags that a human might miss under volume pressure.

6. **"42 minutes. Not 8 days."** — The total processing time at the decision stage. Ghost text showing manual equivalent.

7. **"GH₵ 3.52 million saved per year"** — The ROI dashboard. The number that gets boards to approve budgets.

---

## File Structure

```
/app
  /page.tsx                         — Claims Command Centre
  /processor/page.tsx               — AI Claims Processor (hero demo)
  /processor/[claimId]/page.tsx     — Process specific claim
  /fraud-gallery/page.tsx           — Fraud case showcase
  /analytics/page.tsx               — ROI & Analytics dashboard
  /layout.tsx                       — Root layout with nav
/components
  /command-centre
    ClaimsPipeline.tsx              — Animated horizontal pipeline
    ClaimsFeed.tsx                  — Claims list/table
    ClaimCard.tsx                   — Individual claim card
    StatsBar.tsx                    — Top metrics row
  /processor
    ProcessStepper.tsx             — Stage progress indicator
    DocumentReceived.tsx           — Stage 1: form display
    DocumentScan.tsx               — Stage 2: OCR scanning animation
    DamageAssessment.tsx           — Stage 3: vehicle damage analysis
    FraudAnalysis.tsx              — Stage 4: fraud signal checks
    ClaimDecision.tsx              — Stage 5: dramatic decision reveal
    ScanLineEffect.tsx             — Glowing scan-line component
    ExtractedField.tsx             — Single extracted field with confidence
    DamageZone.tsx                 — Vehicle damage bounding box
    FraudSignalCheck.tsx           — Individual fraud check item
  /fraud-gallery
    FraudCaseCard.tsx              — Fraud story card
    FraudCaseDetail.tsx            — Full fraud case view
  /analytics
    BeforeAfterComparison.tsx      — Split metrics visual
    ProcessingTimeChart.tsx        — Distribution histogram
    FraudSavingsChart.tsx          — Monthly savings bar chart
    ROICalculator.tsx              — Interactive calculator
  /controls
    DemoControls.tsx               — Facilitator panel
    ScenarioSelector.tsx
    ProcessingSpeedToggle.tsx
  /comparison
    SplitScreenTimeline.tsx        — Manual vs AI side-by-side
  /shared
    AnimatedCounter.tsx
    StatusBadge.tsx
    ConfidenceGauge.tsx
    VehicleDiagram.tsx             — SVG vehicle with damage zones
/lib
  /data
    ghanaInsuranceData.ts          — Companies, vehicles, locations, garages
    ghanaNames.ts                  — Policyholder names
    repairCosts.ts                 — Component repair cost matrix
    fraudCases.ts                  — Pre-built fraud case stories
    accidentLocations.ts           — High-frequency accident zones
  /engine
    claimGenerator.ts              — Generate realistic claims
    documentExtractor.ts           — Simulate OCR/NLP extraction
    damageAssessor.ts              — Simulate damage analysis
    fraudScorer.ts                 — Fraud risk scoring model
    decisionEngine.ts              — Final claim decision logic
    explanationGenerator.ts        — Natural language explanations
    repairEstimator.ts             — Market-rate repair estimation
  /utils
    formatters.ts                  — GH₵, dates, percentages
    animations.ts                  — Framer Motion variants
    vehicleSvg.ts                  — Vehicle diagram generation
```

---

## Critical Requirements

- [ ] All data is authentically Ghanaian — names, insurers, vehicles, locations, garages, registration plates
- [ ] All monetary values in GH₵ with proper formatting
- [ ] Vehicle types reflect what's actually on Ghanaian roads
- [ ] Registration numbers follow Ghana's regional format (GR-, AS-, WR-, etc.)
- [ ] Accident locations reference real Ghanaian roads and junctions
- [ ] Repair costs are realistic for Ghana's 2026 market
- [ ] The document scan animation must be visually impressive — this is the "wow" moment
- [ ] Damage bounding boxes must animate smoothly onto the vehicle diagram
- [ ] The fraud checks must resolve one by one with suspenseful pacing
- [ ] The decision "stamp" animation must feel final and authoritative
- [ ] Processing time comparisons must prominently show manual vs AI difference
- [ ] The Before/After split view must make the time difference viscerally obvious
- [ ] ROI calculator must produce credible, defensible numbers
- [ ] All animations smooth at 60fps
- [ ] Works entirely client-side after load
- [ ] Vercel deployment ready
- [ ] Responsive: 1920x1080 primary, 768px secondary
- [ ] Keyboard shortcuts: Space = pause, N = next stage, R = reset, S = toggle speed, 1-4 = jump to page
