import React from 'react';
import {
  Area,
  AreaChart,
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
import { TimeSeriesPoint } from '../../types';

const tooltipStyle = {
  backgroundColor: '#1B1915',
  border: '1px solid rgba(217, 119, 6, 0.45)',
  borderRadius: '8px',
  color: '#F5F0E6',
  fontSize: '12px',
};

export const WaterConsumptionChart: React.FC<{ data: TimeSeriesPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={220}>
    <AreaChart data={data}>
      <defs>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.35} />
          <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
      <XAxis dataKey="time" stroke="#B5A992" fontSize={11} />
      <YAxis stroke="#B5A992" fontSize={11} />
      <Tooltip contentStyle={tooltipStyle} />
      <Area
        type="monotone"
        dataKey="waterConsumption"
        name="Consumption (L)"
        stroke="#38BDF8"
        strokeWidth={2}
        fill="url(#waterGrad)"
      />
    </AreaChart>
  </ResponsiveContainer>
);

export const SpiceProductionChart: React.FC<{ data: TimeSeriesPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={220}>
    <BarChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
      <XAxis dataKey="time" stroke="#B5A992" fontSize={11} />
      <YAxis stroke="#B5A992" fontSize={11} />
      <Tooltip contentStyle={tooltipStyle} />
      <Bar
        dataKey="spiceProduction"
        name="Spice (kg)"
        fill="#D97706"
        radius={[4, 4, 0, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
);

export const ThreatHistoryChart: React.FC<{ data: TimeSeriesPoint[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={220}>
    <LineChart data={data}>
      <CartesianGrid strokeDasharray="3 3" stroke="rgba(217,119,6,0.1)" />
      <XAxis dataKey="time" stroke="#B5A992" fontSize={11} />
      <YAxis domain={[0, 100]} stroke="#B5A992" fontSize={11} />
      <Tooltip contentStyle={tooltipStyle} />
      <Line
        type="monotone"
        dataKey="threatScore"
        name="Threat Score"
        stroke="#DC2626"
        strokeWidth={2.5}
        dot={{ fill: '#EAB308', r: 3 }}
        activeDot={{ r: 5, fill: '#DC2626' }}
      />
    </LineChart>
  </ResponsiveContainer>
);
