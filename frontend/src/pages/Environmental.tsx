import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Gauge,
  Save,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useArrakis } from '../hooks/useArrakis';
import { predictThreat } from '../algorithms/threatPrediction';
import { SensorInput } from '../types';
import { PageHeader } from '../components/common/PageHeader';
import { GlassCard } from '../components/common/GlassCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { threatColor } from '../utils/format';

export const Environmental: React.FC = () => {
  const { data, updateSensors } = useArrakis();
  const [form, setForm] = useState<SensorInput>({
    groundVibration: 42,
    windSpeed: 44,
    temperature: 43,
    atmosphericPressure: 100.1,
    sandstormIntensity: 32,
    previousWormActivity: 38,
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (data?.sensors) {
      setForm(data.sensors);
    }
  }, [data?.sensors]);

  const preview = useMemo(() => predictThreat(form), [form]);
  if (!data) return null;

  const tone =
    preview.level === 'Critical'
      ? 'critical'
      : preview.level === 'High'
        ? 'high'
        : preview.level === 'Moderate'
          ? 'moderate'
          : 'low';

  const handleSave = async () => {
    setSaving(true);
    setNotice(null);
    try {
      await updateSensors(form);
      setNotice('Sensor matrix updated & persisted. Threat history & alerts recalculated.');
    } finally {
      setSaving(false);
    }
  };

  const handleIncreaseDanger = async () => {
    const escalated: SensorInput = {
      groundVibration: Math.min(100, Math.round(form.groundVibration + 22)),
      windSpeed: Math.min(160, Math.round(form.windSpeed + 28)),
      temperature: Math.min(75, Math.round(form.temperature + 6)),
      atmosphericPressure: Math.max(92, Number((form.atmosphericPressure - 2.1).toFixed(1))),
      sandstormIntensity: Math.min(100, Math.round(form.sandstormIntensity + 25)),
      previousWormActivity: Math.min(100, Math.round(form.previousWormActivity + 20)),
    };
    setForm(escalated);
    setSaving(true);
    try {
      await updateSensors(escalated);
      setNotice('Environmental hazard surge simulated! Threat prediction recalculated.');
    } finally {
      setSaving(false);
    }
  };

  const sliders: Array<{
    key: keyof SensorInput;
    label: string;
    min: number;
    max: number;
    step: number;
    unit: string;
    icon: React.ReactNode;
  }> = [
    { key: 'groundVibration', label: 'Ground Vibration', min: 0, max: 100, step: 1, unit: 'Hz idx', icon: <Activity className="h-4 w-4 text-[#DC2626]" /> },
    { key: 'previousWormActivity', label: 'Previous Worm Activity', min: 0, max: 100, step: 1, unit: '% idx', icon: <AlertTriangle className="h-4 w-4 text-[#D97706]" /> },
    { key: 'sandstormIntensity', label: 'Sandstorm Intensity', min: 0, max: 100, step: 1, unit: '%', icon: <Wind className="h-4 w-4 text-[#EAB308]" /> },
    { key: 'windSpeed', label: 'Wind Speed', min: 0, max: 160, step: 1, unit: 'km/h', icon: <Wind className="h-4 w-4 text-sky-400" /> },
    { key: 'temperature', label: 'Surface Temperature', min: 10, max: 75, step: 1, unit: '°C', icon: <Thermometer className="h-4 w-4 text-[#D97706]" /> },
    { key: 'atmosphericPressure', label: 'Atmospheric Pressure', min: 92, max: 104, step: 0.1, unit: 'kPa', icon: <Gauge className="h-4 w-4 text-[#16A34A]" /> },
  ];

  const historyChartData = data.sensorHistory.map((h) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    score: h.threatScore,
    vibration: h.groundVibration,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Module 02 · Threat Prediction Engine"
        title="Environmental Intelligence"
        description="Deterministic rule-based threat prediction using seismic, barometric, thermal, storm, and historical sandworm parameters."
        actions={
          <>
            <button onClick={handleIncreaseDanger} disabled={saving} className="btn-danger">
              <Zap className="h-4 w-4" />
              Increase Environmental Danger
            </button>
            <button onClick={handleSave} disabled={saving} className="btn-spice">
              <Save className="h-4 w-4" />
              Commit Sensors &amp; Recalculate
            </button>
          </>
        }
      />

      {notice && (
        <div className="rounded-lg border border-[#EAB308]/40 bg-[#D97706]/15 px-4 py-2.5 text-xs text-[#FDE68A]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        {/* Sensor Input Controls */}
        <GlassCard className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold">Live Sensor Inputs</h3>
            <StatusBadge label="Interactive" tone="spice" />
          </div>

          {sliders.map((s) => (
            <div key={s.key} className="space-y-1.5 rounded-lg border border-[#D97706]/15 bg-[#12110E]/70 p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-[#F5F0E6]">
                  {s.icon}
                  {s.label}
                </span>
                <span className="font-mono font-semibold text-[#EAB308]">
                  {form[s.key]} {s.unit}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={form[s.key]}
                onChange={(e) => setForm({ ...form, [s.key]: Number(e.target.value) })}
                className="tactical-slider"
              />
            </div>
          ))}
        </GlassCard>

        {/* Computed Threat Score Gauge & Explanations */}
        <GlassCard className="xl:col-span-3 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B5A992]">
                Calculated Risk Index (Simulated Model)
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span
                  className="font-display text-5xl font-extrabold"
                  style={{ color: threatColor(preview.level) }}
                >
                  {preview.score}
                </span>
                <span className="font-mono text-sm text-[#B5A992]">/ 100</span>
                <StatusBadge label={preview.level} tone={tone} dot />
              </div>
              <p className="mt-2 text-xs text-[#B5A992]">
                Scale: 0–30 Low · 31–60 Moderate · 61–80 High · 81–100 Critical
              </p>
            </div>

            {preview.interactionPenalty > 0 && (
              <div className="rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/15 px-3 py-2 text-xs text-[#FCA5A5] max-w-xs">
                <p className="font-semibold">Compound Synergy +{preview.interactionPenalty}</p>
                <p className="mt-0.5 text-[11px]">{preview.interactionNote}</p>
              </div>
            )}
          </div>

          {/* Factor Contribution Bar Chart */}
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={preview.factors} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
                <XAxis type="number" domain={[0, 30]} stroke="#B5A992" fontSize={11} />
                <YAxis type="category" dataKey="name" width={130} stroke="#F5F0E6" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1B1915',
                    border: '1px solid rgba(217,119,6,0.4)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="contribution" name="Risk Points" fill="#D97706" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Factor Explanations */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {preview.factors.map((f) => (
              <div
                key={f.name}
                className="rounded-lg border border-[#D97706]/15 bg-[#12110E]/75 p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#F5F0E6]">{f.name}</span>
                  <span className="font-mono text-[#EAB308]">+{f.contribution} pts</span>
                </div>
                <p className="mt-1 text-[11px] text-[#B5A992]">{f.explanation}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Bottom: Recommendations & Historical Trend */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassCard>
          <h3 className="mb-3 font-display text-sm font-semibold">
            Tactical Recommendations
          </h3>
          <ul className="space-y-2">
            {preview.recommendations.map((rec, i) => (
              <li
                key={i}
                className="rounded-lg border border-[#D97706]/20 bg-[#12110E]/70 px-3 py-2.5 text-xs text-[#F5F0E6]"
              >
                {rec}
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard>
          <h3 className="mb-3 font-display text-sm font-semibold">
            Historical Threat vs. Seismic Vibration
          </h3>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={historyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
                <XAxis dataKey="time" stroke="#B5A992" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#B5A992" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1B1915',
                    border: '1px solid rgba(217,119,6,0.4)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="score" name="Threat Score" stroke="#DC2626" strokeWidth={2.5} />
                <Line type="monotone" dataKey="vibration" name="Vibration" stroke="#EAB308" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
