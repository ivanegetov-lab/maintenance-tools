export type CriticalityLevel = 'critical' | 'high' | 'medium' | 'low';

export interface AssetInput {
  id: string;
  name: string;
  criticality: CriticalityLevel;
  ageYears: number;
  failuresLast12Months: number;
  daysSinceLastMaintenance: number;
  hasSafetyRequirement: boolean;
  hasOpenWorkOrder: boolean;
  estimatedHourlyDowntimeCost: number;
}

export interface ScoredAsset extends AssetInput {
  score: number;
  riskBand: 'critical' | 'high' | 'medium' | 'low';
  dominantFactor: string;
  factors: {
    consequence: number;
    likelihood: number;
    detectability: number;
    operational: number;
  };
  recommendation: string;
}

const CRITICALITY_SCORES: Record<CriticalityLevel, number> = {
  critical: 10,
  high: 7,
  medium: 4,
  low: 1,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Simplified asset risk scoring inspired by FMEA / ISO 55001 methodology.
 * 4 factors, each 0–25, combined for 0–100 score.
 */
export function scoreAsset(asset: AssetInput): ScoredAsset {
  // Factor 1: Consequence (0–25)
  // What's the impact if this asset fails?
  const criticalityContribution = Math.min(12, CRITICALITY_SCORES[asset.criticality] * 1.2);
  const costContribution = Math.min(8, Math.floor(asset.estimatedHourlyDowntimeCost / 125));
  const safetyContribution = asset.hasSafetyRequirement ? 5 : 0;
  const consequence = clamp(
    Math.round(criticalityContribution + costContribution + safetyContribution),
    0,
    25
  );

  // Factor 2: Likelihood (0–25)
  // How likely is failure based on history and age?
  const failureRate = Math.min(15, asset.failuresLast12Months * 3);
  let ageDegradation = 0;
  if (asset.ageYears <= 2) ageDegradation = asset.ageYears * 0.5;
  else if (asset.ageYears <= 8) ageDegradation = 1 + (asset.ageYears - 2) * 0.3;
  else if (asset.ageYears <= 12) ageDegradation = 2.8 + (asset.ageYears - 8) * 1.2;
  else ageDegradation = 7.6 + (asset.ageYears - 12) * 0.8;
  ageDegradation = Math.min(10, ageDegradation);
  const likelihood = clamp(Math.round(failureRate + ageDegradation), 0, 25);

  // Factor 3: Detectability (0–25, inverted — harder to detect = higher risk)
  // Based on maintenance recency as proxy for monitoring
  const maintenanceRecency = Math.min(15, Math.floor(asset.daysSinceLastMaintenance / 10));
  const noActiveWO = asset.hasOpenWorkOrder ? 0 : 5;
  const baseDetect = 5;
  const detectability = clamp(Math.round(baseDetect + maintenanceRecency + noActiveWO), 0, 25);

  // Factor 4: Operational (0–25)
  // Current operational burden
  const failureBurden = Math.min(10, asset.failuresLast12Months * 2.5);
  const maintenanceGap = Math.min(10, Math.floor(asset.daysSinceLastMaintenance / 15));
  const openWOPressure = asset.hasOpenWorkOrder ? 5 : 0;
  const operational = clamp(Math.round(failureBurden + maintenanceGap + openWOPressure), 0, 25);

  const score = clamp(consequence + likelihood + detectability + operational, 0, 100);

  // Determine dominant factor
  const factorMap = {
    'Impact & Consequence': consequence,
    'Failure Likelihood': likelihood,
    'Detection Gap': detectability,
    'Operational Load': operational,
  };
  const dominantFactor = Object.entries(factorMap).reduce((a, b) =>
    a[1] >= b[1] ? a : b
  )[0];

  // Risk band
  let riskBand: ScoredAsset['riskBand'];
  if (score >= 75) riskBand = 'critical';
  else if (score >= 50) riskBand = 'high';
  else if (score >= 25) riskBand = 'medium';
  else riskBand = 'low';

  // Recommendation
  let recommendation: string;
  if (riskBand === 'critical') {
    recommendation = 'Immediate attention required. Schedule emergency maintenance or inspection within 24 hours.';
  } else if (riskBand === 'high') {
    recommendation = 'Prioritize this asset. Plan corrective action within the next 7 days.';
  } else if (riskBand === 'medium') {
    recommendation = 'Monitor closely. Include in next scheduled maintenance window.';
  } else {
    recommendation = 'Routine maintenance schedule is adequate. Continue monitoring.';
  }

  return {
    ...asset,
    score,
    riskBand,
    dominantFactor,
    factors: {
      consequence,
      likelihood,
      detectability,
      operational,
    },
    recommendation,
  };
}

/**
 * Parse tab-separated or comma-separated paste data into AssetInput[].
 * Expected columns: Name, Criticality, Age (years), Failures (12mo),
 *   Days Since Last Maintenance, Safety Requirement (y/n), Open WO (y/n), Hourly Downtime Cost ($)
 */
export function parsePasteData(text: string): AssetInput[] {
  const lines = text.trim().split('\n');
  if (lines.length === 0) return [];

  // Detect if first line is a header
  const firstLine = lines[0].toLowerCase();
  const startIdx =
    firstLine.includes('name') || firstLine.includes('asset') || firstLine.includes('criticality')
      ? 1
      : 0;

  const assets: AssetInput[] = [];

  for (let i = startIdx; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Support tab, comma, or pipe delimiters
    const parts = line.includes('\t')
      ? line.split('\t')
      : line.includes('|')
        ? line.split('|').map((p) => p.trim())
        : line.split(',');

    if (parts.length < 4) continue;

    const name = parts[0]?.trim();
    if (!name) continue;

    const rawCriticality = (parts[1]?.trim() || 'medium').toLowerCase();
    const criticality: CriticalityLevel =
      rawCriticality === 'critical' || rawCriticality === 'high' || rawCriticality === 'medium' || rawCriticality === 'low'
        ? rawCriticality
        : 'medium';

    const ageYears = Math.max(0, parseFloat(parts[2]?.trim() || '0') || 0);
    const failuresLast12Months = Math.max(0, parseInt(parts[3]?.trim() || '0') || 0);
    const daysSinceLastMaintenance = Math.max(0, parseInt(parts[4]?.trim() || '30') || 30);
    const hasSafetyRequirement = ['y', 'yes', 'true', '1'].includes(
      (parts[5]?.trim() || 'n').toLowerCase()
    );
    const hasOpenWorkOrder = ['y', 'yes', 'true', '1'].includes(
      (parts[6]?.trim() || 'n').toLowerCase()
    );
    const estimatedHourlyDowntimeCost = Math.max(
      0,
      parseFloat((parts[7]?.trim() || '0').replace(/[$,]/g, '')) || 0
    );

    assets.push({
      id: `asset-${i}`,
      name,
      criticality,
      ageYears,
      failuresLast12Months,
      daysSinceLastMaintenance,
      hasSafetyRequirement,
      hasOpenWorkOrder,
      estimatedHourlyDowntimeCost,
    });
  }

  return assets;
}
