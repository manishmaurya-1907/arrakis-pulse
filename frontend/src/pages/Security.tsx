import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Eye,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { TransactionRecord, TransactionStatus } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatTile } from '../components/common/StatTile';
import { formatClock, formatRelativeTime } from '../utils/format';

export const Security: React.FC = () => {
  const { data, triggerSuspiciousTx, createTransaction, setTxStatus } = useArrakis();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [resourceFilter, setResourceFilter] = useState<'all' | 'water' | 'spice'>('all');
  const [selectedTx, setSelectedTx] = useState<TransactionRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTx, setNewTx] = useState({
    sender: 'Windtrap Array Alpha',
    receiver: 'Sietch Life Support',
    resourceType: 'water' as 'water' | 'spice',
    quantity: 5000,
    notes: '',
  });

  const transactions = useMemo(() => data?.transactions ?? [], [data?.transactions]);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (resourceFilter !== 'all' && tx.resourceType !== resourceFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${tx.id} ${tx.sender} ${tx.receiver} ${tx.notes ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, query, statusFilter, resourceFilter]);

  if (!data) return null;

  const flaggedCount = transactions.filter((t) => t.status === 'flagged').length;
  const reviewCount = transactions.filter((t) => t.status === 'under_review').length;
  const verifiedCount = transactions.filter((t) => t.status === 'verified').length;

  const handleSimulate = async () => {
    setBusy(true);
    try {
      await triggerSuspiciousTx();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await createTransaction(newTx);
      setShowNewForm(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 05 · 5-Rule Fraud Detection Engine"
        title="Security & Fraud Detection"
        description="Real-time auditing of water and Spice transfers. Flags unusually large transfers, rapid repeats, unknown accounts, reserve withdrawals, and limit breaches."
        actions={
          <>
            <button onClick={() => setShowNewForm((v) => !v)} className="btn-ghost">
              <Plus className="h-4 w-4" />
              Log Transfer
            </button>
            <button onClick={handleSimulate} disabled={busy} className="btn-danger">
              <AlertOctagon className="h-4 w-4" />
              Generate Suspicious Test Transaction
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total Transactions" value={`${transactions.length}`} icon={<ShieldCheck className="h-5 w-5" />} accent="gold" />
        <StatTile label="Flagged Sabotage" value={`${flaggedCount}`} sublabel="Risk score ≥ 70" icon={<ShieldAlert className="h-5 w-5" />} accent={flaggedCount > 0 ? 'danger' : 'success'} />
        <StatTile label="Under Review" value={`${reviewCount}`} sublabel="Risk score 25–69" icon={<Eye className="h-5 w-5" />} accent="spice" />
        <StatTile label="Verified Clean" value={`${verifiedCount}`} sublabel="Auto-approved" icon={<CheckCircle2 className="h-5 w-5" />} accent="success" />
      </div>

      {showNewForm && (
        <GlassCard>
          <form onSubmit={handleSubmitNew} className="grid grid-cols-1 gap-3 md:grid-cols-5 items-end text-xs">
            <label className="space-y-1">
              <span className="text-[#B5A992]">Sender</span>
              <input className="tactical-input" value={newTx.sender} onChange={(e) => setNewTx({ ...newTx, sender: e.target.value })} required />
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Receiver</span>
              <input className="tactical-input" value={newTx.receiver} onChange={(e) => setNewTx({ ...newTx, receiver: e.target.value })} required />
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Resource</span>
              <select className="tactical-input" value={newTx.resourceType} onChange={(e) => setNewTx({ ...newTx, resourceType: e.target.value as 'water' | 'spice' })}>
                <option value="water">Water (L)</option>
                <option value="spice">Spice (kg)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Quantity</span>
              <input type="number" min={1} className="tactical-input font-mono" value={newTx.quantity} onChange={(e) => setNewTx({ ...newTx, quantity: Number(e.target.value) })} required />
            </label>
            <button type="submit" disabled={busy} className="btn-spice">Analyze &amp; Submit</button>
          </form>
        </GlassCard>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Transactions Table */}
        <GlassCard className="xl:col-span-2 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#B5A992]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search ID, sender, receiver..."
                className="tactical-input pl-9"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | TransactionStatus)}
                className="tactical-input w-auto"
              >
                <option value="all">All Status</option>
                <option value="flagged">Flagged</option>
                <option value="under_review">Under Review</option>
                <option value="verified">Verified</option>
                <option value="blocked">Blocked</option>
              </select>
              <select
                value={resourceFilter}
                onChange={(e) => setResourceFilter(e.target.value as 'all' | 'water' | 'spice')}
                className="tactical-input w-auto"
              >
                <option value="all">All Resources</option>
                <option value="water">Water</option>
                <option value="spice">Spice</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#D97706]/20 text-[10px] uppercase tracking-wider text-[#B5A992]">
                  <th className="py-2 pr-3">ID</th>
                  <th className="py-2 pr-3">Sender → Receiver</th>
                  <th className="py-2 pr-3">Resource</th>
                  <th className="py-2 pr-3">Quantity</th>
                  <th className="py-2 pr-3">Risk</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D97706]/10">
                {filtered.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#221F19]/60">
                    <td className="py-2.5 pr-3 font-mono text-[#EAB308]">{tx.id}</td>
                    <td className="py-2.5 pr-3">
                      <p className="text-[#F5F0E6]">{tx.sender}</p>
                      <p className="text-[11px] text-[#B5A992]">→ {tx.receiver}</p>
                    </td>
                    <td className="py-2.5 pr-3 uppercase">{tx.resourceType}</td>
                    <td className="py-2.5 pr-3 font-mono">
                      {tx.quantity.toLocaleString()} {tx.resourceType === 'water' ? 'L' : 'kg'}
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-bold">
                      <span
                        className={
                          tx.riskScore >= 70
                            ? 'text-[#FCA5A5]'
                            : tx.riskScore >= 30
                              ? 'text-[#FDE047]'
                              : 'text-[#86EFAC]'
                        }
                      >
                        {tx.riskScore}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <StatusBadge
                        label={tx.status.replace('_', ' ')}
                        tone={
                          tx.status === 'flagged' || tx.status === 'blocked'
                            ? 'critical'
                            : tx.status === 'under_review'
                              ? 'moderate'
                              : 'low'
                        }
                      />
                    </td>
                    <td className="py-2.5">
                      <button
                        onClick={() => setSelectedTx(tx)}
                        className="rounded border border-[#D97706]/30 px-2 py-1 text-[11px] text-[#EAB308] hover:bg-[#D97706]/15"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        {/* Audit Logs */}
        <GlassCard>
          <h3 className="mb-3 font-display text-sm font-semibold">Security Audit Log</h3>
          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {data.auditLogs.slice(0, 18).map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-[#D97706]/15 bg-[#12110E]/75 p-2.5 text-xs"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-mono font-semibold text-[#EAB308]">{log.action}</span>
                  <span className="font-mono text-[#B5A992]">{formatClock(log.createdAt)}</span>
                </div>
                <p className="mt-1 text-[#F5F0E6]">{log.details}</p>
                <p className="mt-1 text-[10px] text-[#B5A992]">
                  Actor: {log.actor} · Entity: {log.entityType}/{log.entityId}
                </p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <GlassCard className="w-full max-w-lg border-[#D97706]/45 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#EAB308]">
                  Transaction Analysis Report
                </p>
                <h3 className="font-display text-xl font-bold">{selectedTx.id}</h3>
              </div>
              <button
                onClick={() => setSelectedTx(null)}
                className="rounded-lg p-1 text-[#B5A992] hover:bg-[#24211B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[#12110E] p-3">
                <p className="text-[#B5A992]">Sender</p>
                <p className="font-semibold text-[#F5F0E6]">{selectedTx.sender}</p>
              </div>
              <div className="rounded-lg bg-[#12110E] p-3">
                <p className="text-[#B5A992]">Receiver</p>
                <p className="font-semibold text-[#F5F0E6]">{selectedTx.receiver}</p>
              </div>
              <div className="rounded-lg bg-[#12110E] p-3">
                <p className="text-[#B5A992]">Quantity</p>
                <p className="font-mono font-bold text-[#EAB308]">
                  {selectedTx.quantity.toLocaleString()} {selectedTx.resourceType === 'water' ? 'L' : 'kg'}
                </p>
              </div>
              <div className="rounded-lg bg-[#12110E] p-3">
                <p className="text-[#B5A992]">Fraud Risk Score</p>
                <p className="font-mono font-bold text-[#FCA5A5]">
                  {selectedTx.riskScore}/100 ({selectedTx.riskLevel})
                </p>
              </div>
            </div>

            <div className="text-xs">
              <p className="mb-1.5 font-semibold text-[#F5F0E6]">Triggered Detection Rules</p>
              {selectedTx.flaggedReasons.length === 0 ? (
                <p className="rounded-lg border border-[#16A34A]/35 bg-[#16A34A]/10 p-3 text-[#86EFAC]">
                  No fraud rules triggered. Transfer conforms to baseline Guild ledger policy.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {selectedTx.flaggedReasons.map((r, i) => (
                    <li
                      key={i}
                      className="rounded-lg border border-[#DC2626]/35 bg-[#DC2626]/10 p-2.5 text-[#FCA5A5]"
                    >
                      • {r}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D97706]/20 pt-3">
              <span className="text-[11px] text-[#B5A992]">
                Logged {formatRelativeTime(selectedTx.timestamp)} · Action: <strong className="text-[#EAB308]">{selectedTx.recommendedAction}</strong>
              </span>
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    await setTxStatus(selectedTx.id, 'verified');
                    setSelectedTx(null);
                  }}
                  className="btn-ghost text-xs py-1.5"
                >
                  Approve
                </button>
                <button
                  onClick={async () => {
                    await setTxStatus(selectedTx.id, 'blocked');
                    setSelectedTx(null);
                  }}
                  className="btn-danger text-xs py-1.5"
                >
                  Block Transfer
                </button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};
