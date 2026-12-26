export const logger = {
  info: (msg: string, meta?: unknown) => {
    console.log(`[ARRAKIS-PULSE] [INFO] ${new Date().toISOString()} - ${msg}`, meta ?? '');
  },
  warn: (msg: string, meta?: unknown) => {
    console.warn(`[ARRAKIS-PULSE] [WARN] ${new Date().toISOString()} - ${msg}`, meta ?? '');
  },
  error: (msg: string, meta?: unknown) => {
    console.error(`[ARRAKIS-PULSE] [ERROR] ${new Date().toISOString()} - ${msg}`, meta ?? '');
  },
};
