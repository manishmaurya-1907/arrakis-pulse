import { TransactionRecord } from '../types';
import { classifyThreat } from './threatPrediction';

const AUTHORIZED = new Set([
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
]);

const BASELINES = {
  water: { normalMax: 12000, limit: 18000 },
  spice: { normalMax: 750, limit: 1200 },
};

export function evaluateTransactionLocally(
  tx: { sender: string; receiver: string; resourceType: 'water' | 'spice'; quantity: number; timestamp?: string },
  existing: TransactionRecord[]
) {
  let riskScore = 0;
  const flaggedReasons: string[] = [];
  const base = BASELINES[tx.resourceType];
  const ts = tx.timestamp ? new Date(tx.timestamp).getTime() : Date.now();

  if (tx.quantity > base.normalMax) {
    riskScore += Math.min(28, Math.round(14 + (tx.quantity / base.normalMax - 1) * 14));
    flaggedReasons.push(`Unusually large ${tx.resourceType} transfer exceeding ${base.normalMax.toLocaleString()}.`);
  }

  const rapid = existing.filter(
    (p) => p.sender === tx.sender && Math.abs(ts - new Date(p.timestamp).getTime()) <= 15 * 60 * 1000
  );
  if (rapid.length >= 2) {
    riskScore += 26;
    flaggedReasons.push(`Repeated rapid transfers from "${tx.sender}" within 15 minutes.`);
  }

  const unknownSender = !AUTHORIZED.has(tx.sender);
  const unknownReceiver = !AUTHORIZED.has(tx.receiver);
  if (unknownSender || unknownReceiver) {
    riskScore += 30;
    flaggedReasons.push('Unknown account not registered in authorized Guild ledger.');
  }

  if (
    ['Deep Cistern Reservoir', 'Sietch Tabr Citadel'].includes(tx.sender) &&
    (unknownReceiver || tx.quantity >= base.normalMax * 0.75)
  ) {
    riskScore += 24;
    flaggedReasons.push(`Unusual withdrawal from protected reserve "${tx.sender}".`);
  }

  if (tx.quantity > base.limit) {
    riskScore += 22;
    flaggedReasons.push(`Exceeds configured safety limit (${base.limit.toLocaleString()}).`);
  }

  riskScore = Math.min(100, riskScore);
  const riskLevel = classifyThreat(riskScore);
  const status: TransactionRecord['status'] =
    riskScore >= 70 ? 'flagged' : riskScore >= 25 ? 'under_review' : 'verified';
  const recommendedAction: TransactionRecord['recommendedAction'] =
    riskScore >= 70 ? 'Freeze & Escalate' : riskScore >= 25 ? 'Manual Review' : 'Auto-Approve';

  return { riskScore, riskLevel, status, flaggedReasons, recommendedAction };
}
