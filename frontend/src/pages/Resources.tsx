import React, { useEffect, useMemo, useState } from 'react';
import { Droplets, Flame, Save, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useArrakis } from '../hooks/useArrakis';
import {
  calculateSpiceEfficiency,
  optimizeWaterAllocation,
} from '../algorithms/resourceAllocation';
import { Department } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { StatTile } from '../components/common/StatTile';
import { formatKg, formatLiters } from '../utils/format';

export const Resources: React.FC = () => {
  const { data, applyAllocation } = useArrakis();
  const [totalWater, setTotalWater] = useState(138000);
  const [reserve, setReserve] = useState(33000);
  const [depts, setDepts] = useState<Department[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Interactive Spice Efficiency Calculator inputs
  const [spiceInput, setSpiceInput] = useState({
    productionKg: 420,
    waterConsumptionL: 9800,
    operatingCost: 14500,
    environmentalRisk: 45,
  });

  useEffect(() => {
    if (data) {
      setTotalWater(data.inventory.totalWaterLiters);
      setReserve(data.inventory.emergencyReserveLiters);
      setDepts(data.departments);
    }
  }, [data]);

  const preview = useMemo(
    () => optimizeWaterAllocation(totalWater, reserve, depts),
    [totalWater, reserve, depts]
  );

  const customEfficiency = useMemo(
    () => calculateSpiceEfficiency(spiceInput),
    [spiceInput]
  );

  if (!data) return null;

  const handleApply = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await applyAllocation(totalWater, reserve, depts);
      setNotice('Greedy water allocation applied across all settlement departments.');
    } finally {
      setSaving(false);
    }
  };

  const chartData = preview.departments.map((d) => ({
    name: d.code,
    Before: d.beforeAllocation,
    After: d.afterAllocation,
    Demand: d.demand,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 03 · Greedy Allocation & Melange Yield"
        title="Resource Optimization"
        description="Reserve-preserving greedy water distribution across prioritized departments paired with risk-adjusted Spice extraction efficiency modeling."
        actions={
          <button onClick={handleApply} disabled={saving} className="btn-spice">
            <Save className="h-4 w-4" />
            Apply Optimized Allocation
          </button>
        }
      />

      {notice && (
        <div className="rounded-lg border border-[#16A34A]/45 bg-[#16A34A]/15 px-4 py-2.5 text-xs text-[#86EFAC]">
          {notice}
        </div>
      )}

      {/* Top KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile
          label="Total Water Supply"
          value={formatLiters(preview.totalAvailableWater)}
          sublabel={`Usable above reserve: ${formatLiters(preview.usableWater)}`}
          icon={<Droplets className="h-5 w-5" />}
          accent="gold"
        />
        <StatTile
          label="Emergency Reserve"
          value={formatLiters(preview.emergencyReserve)}
          sublabel={preview.reservePreserved ? 'Protected & Locked' : `Shortfall: ${formatLiters(preview.reserveDeficit)}`}
          icon={<ShieldCheck className="h-5 w-5" />}
          accent={preview.reservePreserved ? 'success' : 'danger'}
        />
        <StatTile
          label="Unmet Demand"
          value={formatLiters(preview.totalUnmetDemand)}
          sublabel={`Essential met: ${preview.essentialFulfillmentPercent}%`}
          icon={<Droplets className="h-5 w-5" />}
          accent={preview.totalUnmetDemand === 0 ? 'success' : 'spice'}
        />
        <StatTile
          label="Spice Inventory"
          value={formatKg(data.inventory.spiceInventoryKg)}
          sublabel={`${formatKg(data.inventory.dailySpiceProduction)} / day production`}
          icon={<Flame className="h-5 w-5" />}
          accent="spice"
        />
      </div>

      {/* Controls + Before/After Chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <GlassCard className="xl:col-span-2 space-y-4">
          <h3 className="font-display text-sm font-semibold">Water Supply Constraints</h3>

          <div className="space-y-1.5 rounded-lg border border-[#D97706]/15 bg-[#12110E]/70 p-3">
            <div className="flex justify-between text-xs">
              <span className="text-[#F5F0E6]">Total Available Water</span>
              <span className="font-mono text-[#EAB308]">{formatLiters(totalWater)}</span>
            </div>
            <input
              type="range"
              min={20000}
              max={180000}
              step={1000}
              value={totalWater}
              onChange={(e) => setTotalWater(Number(e.target.value))}
              className="tactical-slider"
            />
          </div>

          <div className="space-y-1.5 rounded-lg border border-[#16A34A]/25 bg-[#12110E]/70 p-3">
            <div className="flex justify-between text-xs">
              <span className="text-[#F5F0E6]">Protected Emergency Reserve</span>
              <span className="font-mono text-[#86EFAC]">{formatLiters(reserve)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={75000}
              step={1000}
              value={reserve}
              onChange={(e) => setReserve(Number(e.target.value))}
              className="tactical-slider"
            />
          </div>

          <div className="rounded-lg border border-[#D97706]/20 bg-[#12110E]/70 p-3 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#B5A992]">Total Department Demand</span>
              <span className="font-mono">{formatLiters(preview.totalDemand)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B5A992]">Total Allocated (≤ Usable)</span>
              <span className="font-mono text-[#86EFAC]">{formatLiters(preview.totalAllocated)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#B5A992]">Unallocated Surplus</span>
              <span className="font-mono text-sky-300">{formatLiters(preview.remainingWater)}</span>
            </div>
          </div>

          <div className="text-[11px] text-[#B5A992] space-y-1">
            {preview.recommendations.map((r, i) => (
              <p key={i}>• {r}</p>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="xl:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">
              Before vs. After Greedy Allocation
            </h3>
            <StatusBadge
              label={`${preview.overallFulfillmentPercent}% Overall Met`}
              tone={preview.overallFulfillmentPercent >= 90 ? 'low' : preview.overallFulfillmentPercent >= 65 ? 'moderate' : 'critical'}
            />
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
                <XAxis dataKey="name" stroke="#B5A992" fontSize={11} />
                <YAxis stroke="#B5A992" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1B1915',
                    border: '1px solid rgba(217,119,6,0.4)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend />
                <Bar dataKey="Before" fill="#64748B" radius={[3, 3, 0, 0]} />
                <Bar dataKey="After" fill="#D97706" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Demand" fill="#EAB308" radius={[3, 3, 0, 0]} opacity={0.45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Allocation Comparison Table */}
      <GlassCard>
        <h3 className="mb-3 font-display text-sm font-semibold">
          Department Allocation Ledger
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#D97706]/20 text-[10px] uppercase tracking-wider text-[#B5A992]">
                <th className="py-2 pr-3">Department</th>
                <th className="py-2 pr-3">Priority</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">Demand</th>
                <th className="py-2 pr-3">Before</th>
                <th className="py-2 pr-3">After</th>
                <th className="py-2 pr-3">Unmet</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D97706]/10">
              {preview.departments.map((d) => (
                <tr key={d.id} className="hover:bg-[#221F19]/60">
                  <td className="py-2.5 pr-3 font-semibold text-[#F5F0E6]">{d.name}</td>
                  <td className="py-2.5 pr-3 font-mono text-[#EAB308]">P{d.priority}</td>
                  <td className="py-2.5 pr-3">
                    <StatusBadge label={d.essential ? 'Essential' : 'Standard'} tone={d.essential ? 'spice' : 'neutral'} />
                  </td>
                  <td className="py-2.5 pr-3 font-mono">{formatLiters(d.demand)}</td>
                  <td className="py-2.5 pr-3 font-mono text-[#B5A992]">{formatLiters(d.beforeAllocation)}</td>
                  <td className="py-2.5 pr-3 font-mono text-[#86EFAC]">{formatLiters(d.afterAllocation)}</td>
                  <td className="py-2.5 pr-3 font-mono text-[#FCA5A5]">{formatLiters(d.unmetDemand)}</td>
                  <td className="py-2.5">
                    <StatusBadge
                      label={`${d.fulfillmentPercent}%`}
                      tone={d.status === 'fully_met' ? 'low' : d.status === 'partially_met' ? 'moderate' : 'critical'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Spice Extraction Efficiency Calculator */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">
              Spice Extraction Efficiency Simulator
            </h3>
            <StatusBadge
              label={`${customEfficiency.efficiencyScore}/100 · ${customEfficiency.grade}`}
              tone={
                customEfficiency.grade === 'Optimal'
                  ? 'low'
                  : customEfficiency.grade === 'Strong'
                    ? 'info'
                    : customEfficiency.grade === 'Marginal'
                      ? 'moderate'
                      : 'critical'
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-[#B5A992]">Production (kg/day)</span>
              <input
                type="number"
                className="tactical-input font-mono"
                value={spiceInput.productionKg}
                onChange={(e) => setSpiceInput({ ...spiceInput, productionKg: Number(e.target.value) })}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Water Used (L/day)</span>
              <input
                type="number"
                className="tactical-input font-mono"
                value={spiceInput.waterConsumptionL}
                onChange={(e) => setSpiceInput({ ...spiceInput, waterConsumptionL: Number(e.target.value) })}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Operating Cost (Solaris)</span>
              <input
                type="number"
                className="tactical-input font-mono"
                value={spiceInput.operatingCost}
                onChange={(e) => setSpiceInput({ ...spiceInput, operatingCost: Number(e.target.value) })}
              />
            </label>
            <label className="space-y-1">
              <span className="text-[#B5A992]">Environmental Risk (0–100)</span>
              <input
                type="number"
                min={0}
                max={100}
                className="tactical-input font-mono"
                value={spiceInput.environmentalRisk}
                onChange={(e) => setSpiceInput({ ...spiceInput, environmentalRisk: Number(e.target.value) })}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
            <div className="rounded-lg border border-[#D97706]/20 bg-[#12110E] p-2.5">
              <p className="text-[10px] uppercase text-[#B5A992]">Yield / 1k L</p>
              <p className="font-mono text-sm font-bold text-[#EAB308]">
                {customEfficiency.spicePerThousandLiters} kg
              </p>
            </div>
            <div className="rounded-lg border border-[#D97706]/20 bg-[#12110E] p-2.5">
              <p className="text-[10px] uppercase text-[#B5A992]">Cost / kg</p>
              <p className="font-mono text-sm font-bold text-[#F5F0E6]">
                {customEfficiency.costPerKg}
              </p>
            </div>
            <div className="rounded-lg border border-[#D97706]/20 bg-[#12110E] p-2.5">
              <p className="text-[10px] uppercase text-[#B5A992]">Net Profit</p>
              <p className="font-mono text-sm font-bold text-[#86EFAC]">
                {customEfficiency.netProfit.toLocaleString()}
              </p>
            </div>
            <div className="rounded-lg border border-[#D97706]/20 bg-[#12110E] p-2.5">
              <p className="text-[10px] uppercase text-[#B5A992]">ROI</p>
              <p className="font-mono text-sm font-bold text-sky-300">
                {customEfficiency.roiPercent}%
              </p>
            </div>
          </div>
          <p className="text-xs text-[#B5A992]">{customEfficiency.recommendation}</p>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-3 font-display text-sm font-semibold">
            Active Mining Sites Efficiency Comparison
          </h3>
          <div className="space-y-2.5">
            {data.efficiencies.map((eff) => (
              <div
                key={eff.siteId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D97706]/15 bg-[#12110E]/75 p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#F5F0E6]">{eff.siteName}</p>
                  <p className="text-[11px] text-[#B5A992]">
                    {eff.spicePerThousandLiters} kg / 1k L · Cost {eff.costPerKg}/kg · Risk {eff.environmentalRisk}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#EAB308]">
                    {eff.efficiencyScore}/100
                  </span>
                  <StatusBadge
                    label={eff.grade}
                    tone={
                      eff.grade === 'Optimal'
                        ? 'low'
                        : eff.grade === 'Strong'
                          ? 'info'
                          : eff.grade === 'Marginal'
                            ? 'moderate'
                            : 'critical'
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
