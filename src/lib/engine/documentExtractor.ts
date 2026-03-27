// Document extraction engine — simulates OCR + NLP field extraction from claim forms

import { type Claim } from './claimGenerator';

// ── Interfaces ──────────────────────────────────────────────────────────────

export interface ExtractedField {
  fieldName: string;
  value: string;
  confidence: number;
  category: 'personal' | 'policy' | 'vehicle' | 'incident' | 'financial' | 'third-party';
}

// ── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Generates a confidence score within a range, rounded to one decimal.
 * Typed / printed fields get high confidence (96-99.9).
 * Handwritten-style fields get lower confidence (90-95.5).
 */
function highConfidence(): number {
  return parseFloat((96 + Math.random() * 3.9).toFixed(1));
}

function handwrittenConfidence(): number {
  return parseFloat((90 + Math.random() * 5.5).toFixed(1));
}

function formatCurrency(amount: number): string {
  return `GH₵ ${amount.toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// ── Main extractor ──────────────────────────────────────────────────────────

/**
 * Simulates AI document scanning and returns 10-12 extracted fields
 * with realistic confidence scores.
 */
export function extractDocument(claim: Claim): ExtractedField[] {
  const fields: ExtractedField[] = [
    {
      fieldName: 'Policyholder',
      value: claim.policyholder.fullName,
      confidence: highConfidence(),
      category: 'personal',
    },
    {
      fieldName: 'Policy No',
      value: claim.policy.number,
      confidence: highConfidence(),
      category: 'policy',
    },
    {
      fieldName: 'Phone',
      value: claim.policyholder.phone,
      confidence: highConfidence(),
      category: 'personal',
    },
    {
      fieldName: 'Insurer',
      value: claim.policy.insurer,
      confidence: highConfidence(),
      category: 'policy',
    },
  ];

  // Vehicle fields (motor claims)
  if (claim.vehicle) {
    fields.push({
      fieldName: 'Vehicle',
      value: `${claim.vehicle.make} ${claim.vehicle.model} ${claim.vehicle.year}, ${claim.vehicle.color}`,
      confidence: highConfidence(),
      category: 'vehicle',
    });
    fields.push({
      fieldName: 'Registration',
      value: claim.vehicle.registration,
      confidence: highConfidence(),
      category: 'vehicle',
    });
  }

  // Incident fields
  fields.push({
    fieldName: 'Incident Date',
    value: claim.incident.date,
    confidence: highConfidence(),
    category: 'incident',
  });

  fields.push({
    fieldName: 'Incident Location',
    value: claim.incident.location,
    confidence: handwrittenConfidence(), // location often handwritten
    category: 'incident',
  });

  fields.push({
    fieldName: 'Incident Description',
    value: claim.incident.description,
    confidence: handwrittenConfidence(), // handwritten narrative
    category: 'incident',
  });

  // Financial
  fields.push({
    fieldName: 'Claim Amount',
    value: formatCurrency(claim.claimAmount),
    confidence: highConfidence(),
    category: 'financial',
  });

  // Third party (if applicable)
  if (claim.thirdParty) {
    fields.push({
      fieldName: 'Third Party Vehicle',
      value: `${claim.thirdParty.vehicle}, ${claim.thirdParty.registration}`,
      confidence: handwrittenConfidence(),
      category: 'third-party',
    });
    fields.push({
      fieldName: 'Third Party Insurer',
      value: claim.thirdParty.insurer,
      confidence: handwrittenConfidence(),
      category: 'third-party',
    });
  }

  // Add signature detection for extra realism
  fields.push({
    fieldName: 'Signature',
    value: 'Detected — matches policyholder records',
    confidence: handwrittenConfidence(),
    category: 'personal',
  });

  return fields;
}

/**
 * Returns aggregate extraction metrics for display.
 */
export function getExtractionMetrics(fields: ExtractedField[]) {
  const totalFields = fields.length;
  const avgConfidence = parseFloat(
    (fields.reduce((sum, f) => sum + f.confidence, 0) / totalFields).toFixed(1)
  );
  const processingTime = parseFloat((1.8 + Math.random() * 1.7).toFixed(1)); // 1.8-3.5s

  return {
    documentsProcessed: 1,
    fieldsExtracted: `${totalFields}/${totalFields}`,
    averageConfidence: avgConfidence,
    processingTime: `${processingTime} seconds`,
    manualEquivalent: '~25 minutes',
  };
}
