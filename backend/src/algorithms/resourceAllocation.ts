import {
  AllocationSummary,
  Department,
  DepartmentAllocationResult,
  SpiceEfficiencyInput,
  SpiceEfficiencyResult,
} from '../types';

/**
 * Greedy Water Allocation Algorithm.
 *
 * Guarantees:
 * 1. Never allocates more water than `totalAvailableWater`.
 * 2. Preserves `emergencyReserve` before distributing usable water.
 * 3. Prioritizes essential departments first, then highest priority value (5 -> 1).
 * 4. Reports exact unmet demand and before/after delta for every department.
 */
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

  // Sort strictly: essential first -> priority desc -> smaller demand first (maximizes full count)
  const prioritized = [...departments].sort((a, b) => {
    if (a.essential !== b.essential) return a.essential ? -1 : 1;
    if (b.priority !== a.priority) return b.priority - a.priority;
    return a.demand - b.demand;
  });

  let remaining = usableWater;
  const allocationMap = new Map<string, number>();

  for (const dept of prioritized) {
    const demand = Math.max(0, Math.round(dept.demand));
    const granted = Math.min(demand, remaining);
    allocationMap.set(dept.id, granted);
    remaining -= granted;
  }

  const results: DepartmentAllocationResult[] = departments.map((dept) => {
    const demand = Math.max(0, Math.round(dept.demand));
    const before = Math.max(0, Math.round(dept.currentAllocation));
    const after = allocationMap.get(dept.id) ?? 0;
    const unmet = Math.max(0, demand - after);
    const fulfillmentPercent = demand === 0 ? 100 : Math.round((after / demand) * 100);
    const status =
      unmet === 0 ? 'fully_met' : after > 0 ? 'partially_met' : 'deferred';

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
      fulfillmentPercent,
      delta: after - before,
      status,
    };
  });

  const totalDemand = results.reduce((sum, d) => sum + d.demand, 0);
  const totalAllocated = results.reduce((sum, d) => sum + d.afterAllocation, 0);
  const totalUnmetDemand = results.reduce((sum, d) => sum + d.unmetDemand, 0);

  const essentialDepts = results.filter((d) => d.essential);
  const essentialDemand = essentialDepts.reduce((sum, d) => sum + d.demand, 0);
  const essentialAllocated = essentialDepts.reduce((sum, d) => sum + d.afterAllocation, 0);

  const essentialFulfillmentPercent =
    essentialDemand === 0 ? 100 : Math.round((essentialAllocated / essentialDemand) * 100);
  const overallFulfillmentPercent =
    totalDemand === 0 ? 100 : Math.round((totalAllocated / totalDemand) * 100);

  const recommendations: string[] = [];
  if (!reservePreserved) {
    recommendations.push(
      `CRITICAL SHORTFALL: Total supply is ${reserveDeficit.toLocaleString()} L below emergency reserve target. Halt all non-essential extraction immediately.`
    );
  } else {
    recommendations.push(
      `Emergency reserve of ${safeReserve.toLocaleString()} L fully locked and protected.`
    );
  }

  if (essentialFulfillmentPercent < 100) {
    recommendations.push(
      `Essential departments are at ${essentialFulfillmentPercent}% capacity. Activate atmospheric vapor reclamation & off-world emergency requisition.`
    );
  }

  const deferred = results.filter((d) => d.status === 'deferred');
  if (deferred.length > 0) {
    recommendations.push(
      `Deferred non-essential allocations: ${deferred.map((d) => d.name).join(', ')}.`
    );
  }

  if (remaining > 5000) {
    recommendations.push(
      `Surplus of ${remaining.toLocaleString()} L available; consider topping up Deep Cistern emergency reserve.`
    );
  }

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
    essentialFulfillmentPercent,
    overallFulfillmentPercent,
    departments: results,
    recommendations,
  };
}

/**
 * Spice Extraction Efficiency Calculator.
 * Evaluates production, water usage, operating cost, and environmental risk.
 */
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

  // Normalize sub-scores (0..100)
  const yieldEfficiency = Math.min(100, (spicePerThousandLiters / 55) * 100);
  const marginScore = Math.max(0, Math.min(100, ((revenue - operatingCost) / revenue || 0) * 100));
  const safetyScore = 100 - environmentalRisk;

  const efficiencyScore = Math.round(
    yieldEfficiency * 0.4 + marginScore * 0.35 + safetyScore * 0.25
  );

  let grade: SpiceEfficiencyResult['grade'] = 'Optimal';
  let recommendation = 'Maintain peak harvester rotation with routine maintenance.';
  if (environmentalRisk >= 75 || efficiencyScore < 40) {
    grade = 'Hazardous';
    recommendation = 'Pause active crawlers or pull crews to safe shelf until risk declines.';
  } else if (efficiencyScore < 60) {
    grade = 'Marginal';
    recommendation = 'Reduce water intensity or reallocate rigs to higher-yield veins.';
  } else if (efficiencyScore < 78) {
    grade = 'Strong';
    recommendation = 'Strong extraction margin; monitor seismic alerts for shift continuity.';
  }

  return {
    siteId: input.siteId,
    siteName: input.siteName,
    productionKg,
    waterConsumptionL,
    operatingCost,
    environmentalRisk,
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
