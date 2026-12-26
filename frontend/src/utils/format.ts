import { ThreatLevel } from '../types';

export const formatNumber = (n: number): string =>
  new Intl.NumberFormat('en-US').format(Math.round(n));

export const formatLiters = (n: number): string => `${formatNumber(n)} L`;
export const formatKg = (n: number): string => `${formatNumber(n)} kg`;

export const formatRelativeTime = (iso: string): string => {
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.round(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
};

export const formatClock = (iso: string): string => {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

export const threatColor = (level: ThreatLevel): string => {
  switch (level) {
    case 'Low':
      return '#16A34A';
    case 'Moderate':
      return '#EAB308';
    case 'High':
      return '#D97706';
    case 'Critical':
      return '#DC2626';
  }
};

export const downloadFile = (filename: string, content: string, mime = 'application/json') => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
