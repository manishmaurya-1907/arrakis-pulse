import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, KeyRound, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useArrakis } from '../hooks/useArrakis';

const DEMO_ACCOUNTS = [
  { label: 'Commander', email: 'paul@arrakis.pulse', pass: 'muaddib2026', callsign: 'MUAD-DIB' },
  { label: 'Security', email: 'gurney@arrakis.pulse', pass: 'caladan2026', callsign: 'WARMASTER' },
  { label: 'Analyst', email: 'chani@arrakis.pulse', pass: 'sietch2026', callsign: 'SAYYADINA' },
];

export const Login: React.FC = () => {
  const { login } = useArrakis();
  const [email, setEmail] = useState('paul@arrakis.pulse');
  const [password, setPassword] = useState('muaddib2026');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden arrakis-bg px-4 py-10">
      {/* Subtle orbital ring backdrop */}
      <div className="pointer-events-none absolute h-[580px] w-[580px] rounded-full border border-[#D97706]/10" />
      <div className="pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-[#EAB308]/10" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative z-10 w-full max-w-md glass-panel p-7 sm:p-8 border-[#D97706]/35"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EAB308]/50 bg-gradient-to-br from-[#D97706]/30 to-[#10100E] shadow-spice">
            <div className="h-6 w-6 rotate-45 rounded-[3px] bg-gradient-to-br from-[#EAB308] to-[#D97706] shadow-gold" />
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#EAB308]">
            Desert Survival &amp; Resource Intelligence
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-bold tracking-[0.12em] text-[#F5F0E6]">
            ARRAKIS PULSE
          </h1>
          <p className="mt-1 text-xs text-[#B5A992]">
            The Spice &amp; Sand Protocol · Command Access
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B5A992]">
              Guild Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#D97706]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="tactical-input pl-9"
                placeholder="paul@arrakis.pulse"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#B5A992]">
              Security Cipher
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#D97706]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="tactical-input pl-9"
                placeholder="••••••••"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-[#DC2626]/45 bg-[#DC2626]/15 px-3 py-2 text-xs text-[#FCA5A5]">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-spice w-full py-2.5">
            {submitting ? 'Verifying Clearance...' : 'Enter Command Center'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#D97706]/20 pt-5">
          <div className="mb-2.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#B5A992]">
            <KeyRound className="h-3.5 w-3.5 text-[#EAB308]" />
            Quick Fill Demo Clearance
          </div>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="rounded-lg border border-[#D97706]/25 bg-[#12110E] px-2 py-2 text-center transition hover:border-[#EAB308]/55 hover:bg-[#1E1A14]"
              >
                <p className="text-[11px] font-semibold text-[#F5F0E6]">{acc.label}</p>
                <p className="font-mono text-[9px] text-[#EAB308]">{acc.callsign}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#D97706]/15 bg-[#12110E]/70 p-3 text-[11px] text-[#B5A992]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
          <p>
            All sensor readings, sandworm predictions, and fraud telemetry are{' '}
            <strong className="text-[#F5F0E6]">simulated</strong> for demonstration. Supabase Auth &amp; PostgreSQL activate automatically when configured.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
