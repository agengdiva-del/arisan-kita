import { TransactionRecord } from '../types/arisan';

const BULAN_PENDEK = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatRupiah(amount: number): string {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Math.round(amount))}`;
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (Number.isNaN(year) || monthIdx < 0 || monthIdx > 11 || Number.isNaN(day)) {
    return isoDate;
  }
  return `${day} ${BULAN_PENDEK[monthIdx]} ${year}`;
}

export function getDaysUntilDue(dueDateIso: string, todayIso = '2026-12-02'): number {
  const due = new Date(`${dueDateIso}T00:00:00`);
  const today = new Date(`${todayIso}T00:00:00`);
  const diffMs = due.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDueCountdown(dueDateIso: string): string {
  const days = getDaysUntilDue(dueDateIso);
  if (days < 0) return `Terlambat ${Math.abs(days)} hari`;
  if (days === 0) return 'Jatuh tempo hari ini';
  if (days === 1) return 'Jatuh tempo besok';
  return `${days} hari lagi`;
}

export function generateVerificationCode(arisanId: string, round: number): string {
  const prefix = arisanId.slice(0, 2).toUpperCase();
  const rnd = Math.random().toString(16).substring(2, 6).toUpperCase();
  return `KOCOK-${prefix}-R${String(round).padStart(2, '0')}-${rnd}`;
}

export function exportTransactionsToCsv(
  transactions: TransactionRecord[],
  filename = 'laporan-transaksi-arisankita.csv'
): void {
  const headers = [
    'No Referensi',
    'Tanggal',
    'Waktu',
    'Nama Arisan',
    'Putaran',
    'Jenis Transaksi',
    'Keterangan',
    'Nominal (IDR)',
    'Metode Pembayaran',
    'Status',
  ];

  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = transactions.map((tx) => [
    escapeCell(tx.referenceNo),
    escapeCell(formatIndonesianDate(tx.date)),
    escapeCell(tx.time),
    escapeCell(tx.arisanName),
    escapeCell(`Putaran ${tx.round}`),
    escapeCell(tx.type === 'menang' ? 'Dana Masuk (Pemenang)' : 'Setoran Keluar'),
    escapeCell(tx.title),
    escapeCell(tx.amount),
    escapeCell(tx.method),
    escapeCell(tx.status),
  ]);

  const csvContent =
    '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function shareOrCopyText(
  title: string,
  text: string
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

