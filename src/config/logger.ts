// FILE: src/config/logger.ts
// [LOG-1] Minimal logger wrapper
export type Logger = {
  info: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
};

export function createLogger(): Logger {
  return console;
}
