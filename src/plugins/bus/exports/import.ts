// FILE: src/plugins/bus/exports/import.ts
// [BUS-IMP-1] CSV/XLSX import
import { parse } from "csv-parse";
import * as XLSX from "xlsx";

export async function parseImport(
  buffer: Buffer,
  filename: string
): Promise<any[]> {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".csv")) {
    return new Promise((resolve, reject) => {
      const rows: any[] = [];
      const parser = parse({ columns: true, skip_empty_lines: true });
      parser.on("readable", () => {
        let r;
        while ((r = parser.read())) rows.push(r);
      });
      parser.on("error", reject);
      parser.on("end", () => resolve(rows));
      parser.write(buffer);
      parser.end();
    });
  } else if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
    const wb = XLSX.read(buffer, { type: "buffer" });
    const sheet = wb.Sheets[wb.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sheet);
  } else {
    throw new Error("Unsupported file format");
  }
}
