import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { TransactionStatus } from '../types';

export function getSecurityData(_req: Request, res: Response) {
  res.json({
    transactions: store.transactions,
    auditLogs: store.auditLogs,
    alerts: store.alerts.filter((a) => a.category === 'security'),
  });
}

export function createTransaction(req: Request, res: Response) {
  const { sender, receiver, resourceType, quantity, notes, departmentId } = req.body as {
    sender?: string;
    receiver?: string;
    resourceType?: 'water' | 'spice';
    quantity?: number;
    notes?: string;
    departmentId?: string;
  };

  if (!sender || !receiver || !resourceType || !quantity || quantity <= 0) {
    res.status(400).json({ error: 'Valid sender, receiver, resourceType, and positive quantity are required.' });
    return;
  }

  const transaction = store.recordTransaction({
    sender,
    receiver,
    resourceType,
    quantity: Number(quantity),
    notes,
    departmentId,
  });

  res.status(201).json({
    transaction,
    transactions: store.transactions,
    auditLogs: store.auditLogs.slice(0, 25),
  });
}

const SUSPICIOUS_TEMPLATES = [
  {
    sender: 'Deep Cistern Reservoir',
    receiver: 'Ghost Caravan 47',
    resourceType: 'water' as const,
    quantity: 24800,
    notes: 'Simulated clandestine cistern siphon',
  },
  {
    sender: 'Habbanya Erg Field',
    receiver: 'Offworld Broker #12',
    resourceType: 'spice' as const,
    quantity: 1650,
    notes: 'Simulated unauthorized melange diversion',
  },
  {
    sender: 'Sietch Tabr Citadel',
    receiver: 'Unknown Relay Alpha',
    resourceType: 'water' as const,
    quantity: 19200,
    notes: 'Simulated reserve vault breach test',
  },
];

let simIdx = 0;

export function simulateSuspiciousTransaction(_req: Request, res: Response) {
  const template = SUSPICIOUS_TEMPLATES[simIdx % SUSPICIOUS_TEMPLATES.length];
  simIdx++;
  const transaction = store.recordTransaction(
    { ...template, timestamp: new Date().toISOString() },
    'FRAUD_SIM'
  );
  res.status(201).json({
    transaction,
    transactions: store.transactions,
    auditLogs: store.auditLogs.slice(0, 25),
  });
}

export function updateTransactionStatus(req: Request, res: Response) {
  const { status } = req.body as { status?: TransactionStatus };
  const id = String(req.params.id);
  const tx = store.transactions.find((t) => t.id === id);
  if (!tx) {
    res.status(404).json({ error: 'Transaction not found.' });
    return;
  }
  if (!status || !['verified', 'flagged', 'under_review', 'blocked'].includes(status)) {
    res.status(400).json({ error: 'Invalid status value.' });
    return;
  }
  tx.status = status;
  store.addAudit('SECURITY_OFFICER', 'UPDATE_TX_STATUS', 'transactions', tx.id, `Status changed to ${status}.`);
  res.json({ transaction: tx, auditLogs: store.auditLogs.slice(0, 25) });
}
