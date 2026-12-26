import React from 'react';

type Tone = 'low' | 'moderate' | 'high' | 'critical' | 'neutral' | 'info' | 'spice';

const STYLES: Record<Tone, string> = {
  low: 'border-[#16A34A]/40 bg-[#16A34A]/15 text-[#86EFAC]',
  moderate: 'border-[#EAB308]/40 bg-[#EAB308]/15 text-[#FDE047]',
  high: 'border-[#D97706]/50 bg-[#D97706]/15 text-[#FDBA74]',
  critical: 'border-[#DC2626]/50 bg-[#DC2626]/20 text-[#FCA5A5]',
  info: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  spice: 'border-[#EAB308]/50 bg-[#D97706]/20 text-[#FDE68A]',
  neutral: 'border-[#B5A992]/30 bg-[#2A261F]/60 text-[#B5A992]',
};

interface StatusBadgeProps {
  label: string;
  tone?: Tone;
  dot?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  dot = false,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${STYLES[tone]}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            tone === 'critical'
              ? 'bg-[#DC2626] animate-pulse'
              : tone === 'high'
                ? 'bg-[#D97706] animate-pulse'
                : tone === 'moderate'
                  ? 'bg-[#EAB308]'
                  : tone === 'low'
                    ? 'bg-[#16A34A]'
                    : 'bg-current'
          }`}
        />
      )}
      {label}
    </span>
  );
};
