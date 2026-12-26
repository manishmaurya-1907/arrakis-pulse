import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Droplets,
  Flame,
  Play,
  RotateCcw,
  ShieldAlert,
  Wind,
} from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';
import { SimulationParams } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { formatClock } from '../utils/format';

export const Simulation: React.FC = () => {
  const { data, lastSimulation, runSimulation, triggerDisaster, resetSimulation } = useArrakis();
  const [params, setParams] = useState<SimulationParams>({
    waterAvailability: 138000,
    groundVibration: 42,
    windSpeed: 44,
    temperature: 43,
    sandwormActivity: 38,
    sandstormIntensity: 32,
    spiceExtractionDemand: 1340,
  });
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (data) {
      setParams({
        waterAvailability: data.inventory.totalWaterLiters,
        groundVibration: data.sensors.groundVibration,
        windSpeed: data.sensors.windSpeed,
        temperature: data.sensors.temperature,
        sandwormActivity: data.sensors.previousWormActivity,
        sandstormIntensity: data.sensors.sandstormIntensity,
        spiceExtractionDemand: data.inventory.dailySpiceProduction,
      });
    }
  }, [data?.inventory.totalWaterLiters, data?.sensors.groundVibration]);

  const handleRun = async () => {
    setRunning(true);
    try {
      await runSimulation('Custom Multi-Factor Stress Test', params);
    } finally {
      setRunning(false);
    }
  };

  const handleTrigger = async (
    type: 'sandworm_attack' | 'sandstorm' | 'water_crisis' | 'resource_sabotage'
  ) => {
    setRunning(true);
    try {
      await triggerDisaster(type);
    } finally {
      setRunning(false);
    }
  };

  const handleReset = async () => {
    setRunning(true);
    try {
      await resetSimulation();
    } finally {
      setRunning(false);
    }
  };

  const sliderDefs: Array<{
    key: keyof SimulationParams;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
  }> = [
    { key: 'waterAvailability', label: 'Water Availability', min: 25000, max: 180000, step: 1000, unit: 'L' },
    { key: 'groundVibration', label: 'Ground Vibration', min: 0, max: 100, step: 1, unit: 'Hz idx' },
    { key: 'windSpeed', label: 'Wind Speed', min: 0, max: 160, step: 1, unit: 'km/h' },
    { key: 'temperature', label: 'Temperature', min: 15, max: 75, step: 1, unit: '°C' },
    { key: 'sandwormActivity', label: 'Sandworm Activity', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'sandstormIntensity', label: 'Sandstorm Intensity', min: 0, max: 100, step: 1, unit: '%' },
    { key: 'spiceExtractionDemand', label: 'Spice Extraction Demand', min: 400, max: 2500, step: 20, unit: 'kg/d' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 06 · Cross-System Crisis Engine"
        title="Interactive Simulation Lab"
        description="Stress-test Arrakis survival protocols. Every simulation updates shared state across threat scoring, resource allocation, navigation routes, security alerts, and event timelines."
        actions={
          <>
            <button onClick={handleReset} disabled={running} className="btn-ghost">
              <RotateCcw className="h-4 w-4" />
              Reset Simulation
            </button>
            <button onClick={handleRun} disabled={running} className="btn-spice">
              <Play className="h-4 w-4" />
              Run Simulation
            </button>
          </>
        }
      />

      {/* One-Click Disaster Triggers */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <button
          onClick={() => handleTrigger('sandworm_attack')}
          disabled={running}
          className="glass-panel glass-panel-hover flex items-center gap-3 p-4 text-left border-[#DC2626]/35"
        >
          <div className="rounded-lg bg-[#DC2626]/20 p-2.5 text-[#FCA5A5]">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase text-[#FCA5A5]">
              Trigger Sandworm Attack
            </p>
            <p className="text-[11px] text-[#B5A992]">Spikes tremor, danger zone &amp; evac</p>
          </div>
        </button>

        <button
          onClick={() => handleTrigger('sandstorm')}
          disabled={running}
          className="glass-panel glass-panel-hover flex items-center gap-3 p-4 text-left border-[#D97706]/35"
        >
          <div className="rounded-lg bg-[#D97706]/20 p-2.5 text-[#FDBA74]">
            <Wind className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase text-[#FDBA74]">
              Trigger Sandstorm
            </p>
            <p className="text-[11px] text-[#B5A992]">Coriolis front &amp; route diversion</p>
          </div>
        </button>

        <button
          onClick={() => handleTrigger('water_crisis')}
          disabled={running}
          className="glass-panel glass-panel-hover flex items-center gap-3 p-4 text-left border-sky-500/35"
        >
          <div className="rounded-lg bg-sky-500/20 p-2.5 text-sky-300">
            <Droplets className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase text-sky-300">
              Trigger Water Crisis
            </p>
            <p className="text-[11px] text-[#B5A992]">Drops supply &amp; rations depts</p>
          </div>
        </button>

        <button
          onClick={() => handleTrigger('resource_sabotage')}
          disabled={running}
          className="glass-panel glass-panel-hover flex items-center gap-3 p-4 text-left border-[#EAB308]/35"
        >
          <div className="rounded-lg bg-[#EAB308]/20 p-2.5 text-[#FDE047]">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xs font-bold uppercase text-[#FDE047]">
              Trigger Resource Sabotage
            </p>
            <p className="text-[11px] text-[#B5A992]">Injects fraud tx &amp; flags alert</p>
          </div>
        </button>
      </div>

      {/* Sliders + Timeline/Assessment */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <GlassCard className="xl:col-span-2 space-y-3.5">
          <h3 className="font-display text-sm font-semibold">Simulation Parameters</h3>
          {sliderDefs.map((s) => (
            <div key={s.key} className="space-y-1.5 rounded-lg border border-[#D97706]/15 bg-[#12110E]/75 p-3">
              <div className="flex justify-between text-xs">
                <span className="text-[#F5F0E6]">{s.label}</span>
                <span className="font-mono text-[#EAB308]">
                  {params[s.key].toLocaleString()} {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={params[s.key]}
                onChange={(e) => setParams({ ...params, [s.key]: Number(e.target.value) })}
                className="tactical-slider"
              />
            </div>
          ))}
        </GlassCard>

        <div className="xl:col-span-3 space-y-5">
          {lastSimulation ? (
            <>
              {/* Final Assessment Summary */}
              <GlassCard className="border-[#EAB308]/35 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#EAB308]">
                      Final Survival Assessment · {lastSimulation.id}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#F5F0E6]">
                      {lastSimulation.scenarioName}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] uppercase text-[#B5A992]">Survival Index</p>
                    <p className={`font-display text-3xl font-extrabold ${
                      lastSimulation.survivalIndex >= 75
                        ? 'text-[#86EFAC]'
                        : lastSimulation.survivalIndex >= 50
                          ? 'text-[#FDE047]'
                          : 'text-[#FCA5A5]'
                    }`}>
                      {lastSimulation.survivalIndex}/100
                    </p>
                  </div>
                </div>

                <p className="rounded-lg border border-[#D97706]/25 bg-[#12110E] p-3 text-xs text-[#F5F0E6]">
                  {lastSimulation.finalSummary}
                </p>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-lg bg-[#12110E] p-2.5">
                    <p className="text-[10px] text-[#B5A992]">Threat Shift</p>
                    <p className="font-mono font-bold text-[#D97706]">
                      {lastSimulation.initialThreatScore} → {lastSimulation.finalThreatScore}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#12110E] p-2.5">
                    <p className="text-[10px] text-[#B5A992]">Water Shortfall</p>
                    <p className="font-mono font-bold text-sky-300">
                      {lastSimulation.waterShortageLiters.toLocaleString()} L
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#12110E] p-2.5">
                    <p className="text-[10px] text-[#B5A992]">Fraud Flagged</p>
                    <p className="font-mono font-bold text-[#FCA5A5]">
                      {lastSimulation.suspiciousTransactionsCount} tx
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#12110E] p-2.5">
                    <p className="text-[10px] text-[#B5A992]">Evacuation</p>
                    <p className="font-mono font-bold">
                      {lastSimulation.evacuationRecommended ? (
                        <span className="text-[#FCA5A5]">REQUIRED</span>
                      ) : (
                        <span className="text-[#86EFAC]">STANDBY</span>
                      )}
                    </p>
                  </div>
                </div>
              </GlassCard>

              {/* Event Timeline */}
              <GlassCard>
                <h3 className="mb-3 font-display text-sm font-semibold">
                  Execution Event Timeline
                </h3>
                <div className="relative space-y-3 border-l border-[#D97706]/30 pl-4">
                  {lastSimulation.events.map((ev) => (
                    <div key={ev.id} className="relative">
                      <span
                        className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border border-[#10100E] ${
                          ev.severity === 'critical'
                            ? 'bg-[#DC2626]'
                            : ev.severity === 'high'
                              ? 'bg-[#D97706]'
                              : ev.severity === 'warning'
                                ? 'bg-[#EAB308]'
                                : 'bg-sky-400'
                        }`}
                      />
                      <div className="rounded-lg border border-[#D97706]/15 bg-[#12110E]/75 p-3 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <StatusBadge
                            label={ev.phase}
                            tone={
                              ev.severity === 'critical'
                                ? 'critical'
                                : ev.severity === 'high'
                                  ? 'high'
                                  : ev.severity === 'warning'
                                    ? 'moderate'
                                    : 'info'
                            }
                          />
                          <span className="font-mono text-[10px] text-[#B5A992]">
                            {formatClock(ev.timestamp)}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[#F5F0E6]">{ev.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </>
          ) : (
            <GlassCard className="flex min-h-[340px] flex-col items-center justify-center text-center gap-3">
              <Flame className="h-10 w-10 text-[#D97706]" />
              <h3 className="font-display text-lg font-semibold text-[#F5F0E6]">
                Awaiting Simulation Dispatch
              </h3>
              <p className="max-w-md text-xs text-[#B5A992]">
                Adjust the desert parameter sliders or trigger any disaster scenario above to generate a live cross-module event timeline and final survival assessment report.
              </p>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
};
