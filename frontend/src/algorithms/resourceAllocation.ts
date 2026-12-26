import {
  AllocationSummary,
  Department,
  DepartmentAllocationResult,
  SpiceEfficiencyInput,
  SpiceEfficiencyResult,
} from '../types';

export function optimizeWaterAllocation(
  totalAvailableWater: number,
  emergencyReserve: number,
  departments: Department[]
): AllocationSummary {
  const safeTotal = Math.max(0, Math.round(totalAvailableWater));
  const safeReserve = Math.max(0, Math.round(emergencyReserve));
  const usableWater = Math.max(0, safeTotal - safeReserve);
  const reservePreserved = safeTotal >= safeReserve;
  const reserveDeficit = reservePreserved ? 0 : safeReserve - safeTotal;

  const prioritized = [...departments].sort((a, b) => {
    if (a.essential !== b.essential) return a.essential ? -1 : 1;
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.demand - b.demand;
  });

  let remaining = usableWater;
  const allocMap = new Map<string, number>();
  for (const dept of prioritized) {
    const demand = Math.max(0, Math.round(dept.demand));
    const granted = Math.min(demand, remaining);
    allocMap.set(dept.id, granted);
    remaining -= granted;
  }

  const results: DepartmentAllocationResult[] = departments.map((dept) => {
    const demand = Math.max(0, Math.round(dept.demand));
    const before = Math.max(0, Math.round(dept.currentAllocation));
    const after = allocMap.get(dept.id) ?? 0;
    const unmet = Math.max(0, demand - after);
    return {
      id: dept.id,
      name: dept.name,
      code: dept.code,
      priority: dept.priority,
      essential: dept.essential,
      demand,
      beforeAllocation: before,
      afterAllocation: after,
      unmetDemand: unmet,
      fulfillmentPercent: demand === 0 ? 100 : Math.round((after / demand) * 100),
      delta: after - before,
      status: unmet === 0 ? 'fully_met' : after > 0 ? 'partially_met' : 'deferred',
    };
  });

  const totalDemand = results.reduce((s, d) => s + d.demand, 0);
  const totalAllocated = results.reduce((s, d) => s + d.afterAllocation, 0);
  const totalUnmetDemand = results.reduce((s, d) => s + d.unmetDemand, 0);
  const ess = results.filter((d) => d.essential);
  const essDemand = ess.reduce((s, d) => s + d.demand, 0);
  const essAlloc = ess.reduce((s, d) => s + d.afterAllocation, 0);

  return {
    totalAvailableWater: safeTotal,
    emergencyReserve: safeReserve,
    usableWater,
    totalDemand,
    totalAllocated,
    totalUnmetDemand,
    remainingWater: remaining,
    reservePreserved,
    reserveDeficit,
    essentialFulfillmentPercent: essDemand === 0 ? 100 : Math.round((essAlloc / essDemand) * 100),
    overallFulfillmentPercent: totalDemand === 0 ? 100 : Math.round((totalAllocated / totalDemand) * 100),
    departments: results,
    recommendations: [
      reservePreserved
        ? `Emergency reserve of ${safeReserve.toLocaleString()} L protected.`
        : `Reserve shortfall of ${reserveDeficit.toLocaleString()} L! Suspend non-essential operations.`,
    ],
  };
}

export function calculateSpiceEfficiency(input: SpiceEfficiencyInput): SpiceEfficiencyResult {
  const pricePerKg = input.spicePricePerKg ?? 620;
  const productionKg = Math.max(0, Number(input.productionKg) || 0);
  const waterConsumptionL = Math.max(1, Number(input.waterConsumptionL) || 1);
  const operatingCost = Math.max(1, Number(input.operatingCost) || 1);
  const environmentalRisk = Math.max(0, Math.min(100, Number(input.environmentalRisk) || 0));

  const revenue = Math.round(productionKg * pricePerKg);
  const netProfit = Math.round(revenue - operatingCost);
  const costPerKg = productionKg > 0 ? Number((operatingCost / productionKg).toFixed(2)) : 0;
  const spicePerThousandLiters = Number(((productionKg / waterConsumptionL) * 1000).toFixed(2));
  const roiPercent = Number(((netProfit / operatingCost) * 100).toFixed(1));

  const yieldScore = Math.min(100, (spicePerThousandLiters / 55) * 100);
  const marginScore = Math.max(0, Math.min(100, revenue ? ((revenue - operatingCost) / revenue) * 100 : 0));
  const efficiencyScore = Math.round(yieldScore * 0.4 + marginScore * 0.35 + (100 - environmentalRisk) * 0.25);

  let grade: SpiceEfficiencyResult['grade'] = 'Optimal';
  let recommendation = 'Maintain peak harvester rotation.';
  if (environmentalRisk >= 75 || efficiencyScore < 40) {
    grade = 'Hazardous';
    recommendation = 'Pause crawlers or relocate crews until threat drops.';
  } else if (efficiencyScore < 60) {
    grade = 'Marginal';
    recommendation = 'Optimize water usage or shift rigs to higher-yield veins.';
  } else if (efficiencyScore < 78) {
    grade = 'Strong';
    recommendation = 'Strong extraction margin; keep seismic spotters active.';
  }

  return {
    ...input,
    revenue,
    netProfit,
    costPerKg,
    spicePerThousandLiters,
    roiPercent,
    efficiencyScore,
    grade,
    recommendation,
  };
}
