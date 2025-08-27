// FILE: src/plugins/bus/exports/csv.ts
// [BUS-CSV-1] CSV streaming utility
import type { Response } from 'express';

type BusCsvRow = {
  regNumber: string;
  status: string;
  tenantCode: string;
  baseLocationCode: string;
  baseLocationType: string | unknown;
  createdAt: Date;
};

/**
 * Streams a CSV of the given rows to the response.
 * Columns: regNumber, make, model, year, status, createdAt
 * For Phase-1 we do not have make/model/year fields; we stream available fields. [BUS-CSV-2]
 */
export function streamCsv(rows: BusCsvRow[], res: Response) {
  const headers = [
    'regNumber',
    'make',
    'model',
    'year',
    'status',
    'tenantCode',
    'baseLocationCode',
    'baseLocationType',
    'createdAt'
  ];

  res.write(headers.join(',') + '\n');

  for (const r of rows) {
    // Phase-1 has no make/model/year; emit empty fields for forward compatibility. [BUS-CSV-3]
    const line = [
      safe(r.regNumber),
      '',
      '',
      '',
      safe(r.status),
      safe(r.tenantCode),
      safe(r.baseLocationCode),
      safe(String(r.baseLocationType ?? '')),
      r.createdAt.toISOString()
    ].join(',');
    res.write(line + '\n');
  }

  res.end();
}

function safe(v: string) {
  // Basic CSV escaping [BUS-CSV-4]
  const s = String(v ?? '');
  if (/[",\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

