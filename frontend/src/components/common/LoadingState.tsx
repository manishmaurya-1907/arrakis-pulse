import React from 'react';
import { AlertTriangle, Loader2, RefreshCw } from 'lucide-react';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Synchronizing Arrakis telemetry...',
}) => (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 text-[#B5A992]">
    <Loader2 className="h-8 w-8 animate-spin text-[#D97706]" />
    <p className="font-mono text-xs uppercase tracking-[0.18em]">{label}</p>
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="glass-panel border-[#DC2626]/40 p-6 flex flex-col items-center text-center gap-3">
    <div className="rounded-full bg-[#DC2626]/15 p-3 text-[#DC2626]">
      <AlertTriangle className="h-6 w-6" />
    </div>
    <h3 className="font-display text-base font-semibold text-[#F5F0E6]">
      Telemetry Link Interrupted
    </h3>
    <p className="max-w-md text-sm text-[#B5A992]">{message}</p>
    {onRetry && (
      <button onClick={onRetry} className="btn-ghost mt-1">
        <RefreshCw className="h-4 w-4" />
        Retry Connection
      </button>
    )}
  </div>
);
