import type { GeneratedResult } from '@/modules/crypto';

export type ExportFormat = 'txt' | 'csv' | 'json';

function escapeCsv(value: string): string {
  const needsQuote = /[",\n\r]/.test(value);
  const safe = value.replace(/"/g, '""');
  return needsQuote ? `"${safe}"` : safe;
}

export function formatBatchExport(items: GeneratedResult[], format: ExportFormat): string {
  if (format === 'json') {
    const payload = items.map((item, idx) => ({
      no: idx + 1,
      value: item.value,
      mode: item.metadata.mode,
      entropyBits: item.metadata.theoreticalBits,
      length: item.metadata.length,
      algorithm: item.metadata.algorithm,
      createdAt: new Date(item.createdAt).toISOString(),
    }));
    return JSON.stringify(payload, null, 2);
  }

  if (format === 'csv') {
    const header = 'no,value,mode,entropy_bits,length,algorithm';
    const rows = items.map((item, idx) =>
      [
        idx + 1,
        escapeCsv(item.value),
        item.metadata.mode,
        item.metadata.theoreticalBits,
        item.metadata.length,
        escapeCsv(item.metadata.algorithm),
      ].join(',')
    );
    return [header, ...rows].join('\n');
  }

  return items.map((item) => item.value).join('\n');
}

export function downloadTextFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
