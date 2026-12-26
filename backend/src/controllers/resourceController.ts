import { Request, Response } from 'express';
import { store } from '../services/dataStore';
import { calculateSpiceEfficiency, optimizeWaterAllocation } from '../algorithms/resourceAllocation';
import { Department, SpiceEfficiencyInput } from '../types';

export function getResources(_req: Request, res: Response) {
  const allocation = optimizeWaterAllocation(
    store.inventory.totalWaterLiters,
    store.inventory.emergencyReserveLiters,
    store.departments
  );
  const efficiencies = store.sites
    .filter((s) => s.siteType === 'mining')
    .map((s) =>
      calculateSpiceEfficiency({
        siteId: s.id,
        siteName: s.name,
        productionKg: s.spiceOutputKg,
        waterConsumptionL: s.waterUsageL,
        operatingCost: s.operatingCost,
        environmentalRisk: s.environmentalRisk,
        spicePricePerKg: store.inventory.spicePricePerKg,
      })
    );

  res.json({
    inventory: store.inventory,
    departments: store.departments,
    allocation,
    efficiencies,
    sites: store.sites.filter((s) => s.siteType === 'mining'),
  });
}

export function runWaterAllocation(req: Request, res: Response) {
  const { totalAvailableWater, emergencyReserve, departments, persist } = req.body as {
    totalAvailableWater?: number;
    emergencyReserve?: number;
    departments?: Department[];
    persist?: boolean;
  };

  const total = totalAvailableWater ?? store.inventory.totalWaterLiters;
  const reserve = emergencyReserve ?? store.inventory.emergencyReserveLiters;
  const depts = departments && departments.length > 0 ? departments : store.departments;

  const allocation = optimizeWaterAllocation(total, reserve, depts);

  if (persist) {
    store.inventory.totalWaterLiters = Math.max(0, Math.round(total));
    store.inventory.emergencyReserveLiters = Math.max(0, Math.round(reserve));
    store.departments = depts.map((d) => {
      const updated = allocation.departments.find((r) => r.id === d.id);
      return updated ? { ...d, currentAllocation: updated.afterAllocation } : d;
    });
    store.addAudit(
      'RESOURCE_OPT',
      'APPLY_WATER_ALLOCATION',
      'departments',
      'global',
      `Allocated ${allocation.totalAllocated.toLocaleString()} L across ${depts.length} departments; reserve preserved: ${allocation.reservePreserved}.`
    );
  }

  res.json({ allocation });
}

export function computeSpiceEfficiency(req: Request, res: Response) {
  const body = req.body as SpiceEfficiencyInput;
  const result = calculateSpiceEfficiency(body);
  res.json({ efficiency: result });
}
