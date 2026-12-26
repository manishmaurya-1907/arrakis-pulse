import { ThreatLevel, TransactionRecord, TransactionStatus } from '../types';
import { classifyThreat } from './threatPrediction';

export const AUTHORIZED_ACCOUNTS = new Set([
  'Sietch Tabr Citadel',
  'Arrakeen Command Hub',
  'Windtrap Array Alpha',
  'Deep Cistern Reservoir',
  'Tsimpo Safe Shelf',
  'Habbanya Erg Field',
  'Bight Seven Vein',
  'Carthag East Basin',
  'Red Chasm Harvester',
  'Sietch Umbu Refuge',
  'Sietch Life Support',
  'Cryo-Medical Bay',
  'Reclamation & Windtraps',
  'Shield Wall Defense',
  'Spice Extraction Ops',
  'Hydroponic Date Palms',
  'Ornithopter Hangar',
  'Guild Transport Desk',
]);

export const RESOURCE_BASELINES = {
  water: { normalMax: 12000, limit: 18000 },
  spice: { normalMax: 750, limit: 1200 },
};

const RESERVE_VAULTS = new Set(['Deep Cistern Reservoir', 'Sietch Tabr Citadel']);

export interface TransactionInput {
  sender: string;
  receiver: string;
  resourceType: 'water' | 'spice';
  quantity: number;
  timestamp?: string;
  departmentId?: string;
  notes?: string;
}

export interface FraudAnalysisResult {
  riskScore: number;
  riskLevel: ThreatLevel;
  status: TransactionStatus;
  flaggedReasons: string[];
  recommendedAction: TransactionRecord['recommendedAction'];
}

/**
 * 5-Rule Fraud & Sabotage Detection Engine.
 * Evaluates:
 *  1. Unusually large transaction
 *  2. Repeated rapid transfers from the same sender (<= 15 minutes)
 *  3. Unknown / unregistered account
 *  4. Unusual withdrawal from reserve vault
 *  5. Exceeding configured department/resource transfer limits
 */
export function analyzeTransaction(
  tx: TransactionInput,
  existingTransactions: TransactionRecord[]
): FraudAnalysisResult {
  let riskScore = 0;
  const flaggedReasons: string[] = [];

  const baseline = RESOURCE_BASELINES[tx.resourceType];
  const txTime = tx.timestamp ? new Date(tx.timestamp).getTime() : Date.now();

  // Rule 1: Unusually large transaction
  if (tx.quantity > baseline.normalMax) {
    const ratio = tx.quantity / baseline.normalMax;
    const pts = Math.min(28, Math.round(14 + (ratio - 1) * 14));
    riskScore += pts;
    flaggedReasons.push(
      `Unusually large ${tx.resourceType} transfer (${tx.quantity.toLocaleString()} exceeds baseline ${baseline.normalMax.toLocaleString()}).`
    );
  }

  // Rule 2: Repeated rapid transfers from same sender within 15 minutes
  const windowMs = 15 * 60 * 1000;
  const recentSameSender = existingTransactions.filter((prev) => {
    if (prev.sender !== tx.sender) return false;
    const prevTime = new Date(prev.timestamp).getTime();
    return Math.abs(txTime - prevTime) <= windowMs;
  });

  if (recentSameSender.length >= 2) {
    riskScore += 26;
    flaggedReasons.push(
      `Repeated rapid transfers: ${recentSameSender.length + 1} dispatches from "${tx.sender}" inside 15-minute window.`
    );
  } else if (recentSameSender.length === 1) {
    riskScore += 10;
    flaggedReasons.push(
      `Back-to-back transfer pattern detected from "${tx.sender}" within 15 minutes.`
    );
  }

  // Rule 3: Unknown / unregistered accounts
  const senderUnknown = !AUTHORIZED_ACCOUNTS.has(tx.sender);
  const receiverUnknown = !AUTHORIZED_ACCOUNTS.has(tx.receiver);
  if (senderUnknown || receiverUnknown) {
    riskScore += 30;
    const unknownList = [
      senderUnknown ? `sender "${tx.sender}"` : null,
      receiverUnknown ? `receiver "${tx.receiver}"` : null,
    ].filter(Boolean);
    flaggedReasons.push(`Unknown account not found in authorized Guild ledger: ${unknownList.join(' and ')}.`);
  }

  // Rule 4: Unusual withdrawal from emergency reserve vault
  const isReserveDraw =
    RESERVE_VAULTS.has(tx.sender) &&
    (receiverUnknown || tx.quantity >= baseline.normalMax * 0.75 || /vault|shadow|offworld|smuggl|unknown/i.test(tx.receiver));
  if (isReserveDraw) {
    riskScore += 24;
    flaggedReasons.push(
      `Unusual direct withdrawal from protected reserve source "${tx.sender}".`
    );
  }

  // Rule 5: Exceeding configured transfer limit
  if (tx.quantity > baseline.limit) {
    riskScore += 22;
    flaggedReasons.push(
      `Transaction exceeds configured ${tx.resourceType} safety ceiling (${baseline.limit.toLocaleString()}).`
    );
  }

  riskScore = Math.min(100, riskScore);
  const riskLevel = classifyThreat(riskScore);

  let status: TransactionStatus = 'verified';
  let recommendedAction: FraudAnalysisResult['recommendedAction'] = 'Auto-Approve';

  if (riskScore >= 70) {
    status = 'flagged';
    recommendedAction = 'Freeze & Escalate';
  } else if (riskScore >= 40) {
    status = 'under_review';
    recommendedAction = 'Manual Review';
  } else if (riskScore >= 25) {
    status = 'under_review';
    recommendedAction = 'Manual Review';
  }

  return {
    riskScore,
    riskLevel,
    status,
    flaggedReasons,
    recommendedAction,
  };
}
