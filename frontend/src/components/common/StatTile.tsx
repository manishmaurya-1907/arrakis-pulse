import React from 'react';
import { motion } from 'framer-motion';

interface StatTileProps {
  label: string;
  value: string;
  sublabel?: string;
  icon: React.ReactNode;
  accent?: 'spice' | 'gold' | 'danger' | 'success' | 'neutral';
  delay?: number;
}

const ACCENT_RING: Record<NonNullable<StatTileProps['accent']>, string> = {
  spice: 'text-[#D97706] bg-[#D97706]/15 border-[#D97706]/30',
  gold: 'text-[#EAB308] bg-[#EAB308]/15 border-[#EAB308]/30',
  danger: 'text-[#DC2626] bg-[#DC2626]/15 border-[#DC2626]/35',
  success: 'text-[#16A34A] bg-[#16A34A]/15 border-[#16A34A]/35',
  neutral: 'text-[#F5F0E6] bg-[#2B261E] border-[#D97706]/20',
};

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  sublabel,
  icon,
  accent = 'spice',
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, delay }}
      className="glass-panel glass-panel-hover p-4 flex items-start justify-between gap-3"
    >
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#B5A992]">
          {label}
        </p>
        <p className="mt-1.5 font-display text-xl lg:text-2xl font-bold tracking-tight text-[#F5F0E6] truncate">
          {value}
        </p>
        {sublabel && (
          <p className="mt-1 text-xs text-[#B5A992]/85 truncate">{sublabel}</p>
        )}
      </div>
      <div className={`shrink-0 rounded-lg border p-2.5 ${ACCENT_RING[accent]}`}>
        {icon}
      </div>
    </motion.div>
  );
};
