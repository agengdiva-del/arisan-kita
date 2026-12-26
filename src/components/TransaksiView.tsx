import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Printer,
  ReceiptText,
  Share2,
  X,
} from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { TransactionRecord } from '../types/arisan';
import {
  exportTransactionsToCsv,
  formatIndonesianDate,
  formatRupiah,
  shareOrCopyText,
} from '../utils/formatters';

export const TransaksiView: React.FC = () => {
  const { transactions, joinedArisans } = useArisan();
  const [filterType, setFilterType] = useState<'semua' | 'masuk' | 'keluar'>('semua');
  const [selectedArisanId, setSelectedArisanId] = useState<string>('semua');
  const [selectedMonth, setSelectedMonth] = useState<string>('semua');
  const [selectedReceipt, setSelectedReceipt] = useState<TransactionRecord | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach((t) => {
      if (t.date.length >= 7) months.add(t.date.slice(0, 7));
    });
    return Array.from(months).sort().reverse();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchType =
        filterType === 'semua' ||
        (filterType === 'masuk' && t.type === 'menang') ||
        (filterType === 'keluar' && t.type === 'setoran');
      const matchArisan = selectedArisanId === 'semua' || t.arisanId === selectedArisanId;
      const matchMonth = selectedMonth === 'semua' || t.date.startsWith(selectedMonth);
      return matchType && matchArisan && matchMonth;
    });
  }, [transactions, filterType, selectedArisanId, selectedMonth]);

  const summary = useMemo(() => {
    const totalMasuk = filteredTransactions
      .filter((t) => t.type === 'menang')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalKeluar = filteredTransactions
      .filter((t) => t.type === 'setoran')
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      totalMasuk,
      totalKeluar,
      netBalance: totalMasuk - totalKeluar,
      count: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  // Group chronologically by date matching reference screen
  const groupedByDate = useMemo(() => {
    const map = new Map<string, TransactionRecord[]>();
    filteredTransactions.forEach((t) => {
      const list = map.get(t.date) || [];
      list.push(t);
      map.set(t.date, list);
    });
    return Array.from(map.entries());
  }, [filteredTransactions]);

  const formatMonthLabel = (ym: string) => {
    const [y, m] = ym.split('-');
    const names = [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ];
    return `${names[Number(m) - 1] || m} ${y}`;
  };

  return (
    <div className="space-y-4">
      {/* Header + Export Report Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">
            Transaksi & Pelaporan
          </h2>
          <p className="text-xs sm:text-sm text-[#56685E]">
            Rekapitulasi riwayat setoran & penerimaan arisan akurat siap unduh
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={async () => {
              const text = [
                '*Laporan Ringkasan ArisanKita*',
                `Jumlah transaksi: ${summary.count}`,
                `Total setoran (keluar): ${formatRupiah(summary.totalKeluar)}`,
                `Total penerimaan (masuk): ${formatRupiah(summary.totalMasuk)}`,
                `Selisih kas: ${summary.netBalance >= 0 ? '+' : ''}${formatRupiah(summary.netBalance)}`,
              ].join('\n');
              const res = await shareOrCopyText('Laporan ArisanKita', text);
              if (res === 'copied') {
                setShareToast('Ringkasan laporan disalin ke clipboard.');
                window.setTimeout(() => setShareToast(null), 3000);
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCE8E0] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#16221C] hover:bg-[#F3F8F4] transition-colors min-h-[42px] cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#0B8E4C]" />
            <span>Bagikan</span>
          </button>
          <button
            type="button"
            onClick={() => exportTransactionsToCsv(filteredTransactions)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B8E4C] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#08753E] transition-colors min-h-[42px] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCE8E0] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#16221C] hover:bg-[#F3F8F4] transition-colors min-h-[42px] cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#35493E]" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {shareToast && (
        <div className="rounded-xl bg-[#EAF5EE] border border-[#A7DFBE] px-4 py-3 text-sm font-medium text-[#08713C] no-print">
          {shareToast}
        </div>
      )}

      {/* Real-time Reporting Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
          <p className="text-xs text-[#56685E]">Total Setoran (Keluar)</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#0B8E4C] tabular-nums">
            {formatRupiah(summary.totalKeluar)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
          <p className="text-xs text-[#56685E]">Total Penerimaan (Masuk)</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#1D4ED8] tabular-nums">
            {formatRupiah(summary.totalMasuk)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
          <p className="text-xs text-[#56685E]">Selisih Kas Partisipasi</p>
          <p
            className={`mt-1 text-base sm:text-lg font-bold tabular-nums ${
              summary.netBalance >= 0 ? 'text-[#0B8E4C]' : 'text-[#16221C]'
            }`}
          >
            {summary.netBalance >= 0 ? '+' : ''}
            {formatRupiah(summary.netBalance)}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
          <p className="text-xs text-[#56685E]">Transaksi Terverifikasi</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#16221C] tabular-nums">
            {summary.count} transaksi
          </p>
        </div>
      </div>

      {/* Filter Segmented Control + Dropdowns matching reference */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-2">
          {(
            [
              { id: 'semua', label: 'Semua' },
              { id: 'masuk', label: 'Masuk' },
              { id: 'keluar', label: 'Keluar' },
            ] as const
          ).map((tab) => {
            const active = filterType === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold min-h-[40px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B8E4C] text-white'
                    : 'bg-white text-[#4A5D52] border border-[#DCE8E0] hover:bg-[#EAF5EE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter grup arisan"
            value={selectedArisanId}
            onChange={(e) => setSelectedArisanId(e.target.value)}
            className="rounded-xl border border-[#DCE8E0] bg-white px-3 py-2 text-xs sm:text-sm text-[#16221C] focus:outline-none focus:border-[#0B8E4C]"
          >
            <option value="semua">Semua Grup Arisan</option>
            {joinedArisans.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter bulan transaksi"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border border-[#DCE8E0] bg-white px-3 py-2 text-xs sm:text-sm text-[#16221C] focus:outline-none focus:border-[#0B8E4C]"
          >
            <option value="semua">Semua Periode</option>
            {availableMonths.map((ym) => (
              <option key={ym} value={ym}>
                {formatMonthLabel(ym)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Date-Grouped Transaction Ledger matching reference */}
      <div className="rounded-2xl bg-white border border-[#E2ECE5] p-4 sm:p-5 space-y-5">
        {groupedByDate.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <FileSpreadsheet className="w-10 h-10 text-[#92A69A] mx-auto" />
            <p className="text-sm font-semibold text-[#16221C]">Belum ada transaksi pada filter ini</p>
            <p className="text-xs text-[#56685E]">
              Pilih filter periode lain atau lakukan setoran arisan terlebih dahulu.
            </p>
          </div>
        ) : (
          groupedByDate.map(([dateKey, items]) => (
            <div key={dateKey} className="space-y-2.5">
              <h3 className="text-xs font-semibold text-[#56685E] uppercase tracking-wider">
                {formatIndonesianDate(dateKey)}
              </h3>
              <div className="divide-y divide-[#EDF3EE] rounded-xl border border-[#EDF3EE] bg-[#FAFDFB]">
                {items.map((tx) => {
                  const isWin = tx.type === 'menang';
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => setSelectedReceipt(tx)}
                      className="w-full p-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F2F8F4] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                            isWin
                              ? 'bg-[#DBEAFE] text-[#1D4ED8]'
                              : 'bg-[#DCFCE7] text-[#0B8E4C]'
                          }`}
                        >
                          {isWin ? (
                            <ArrowDown className="w-5 h-5" />
                          ) : (
                            <ArrowUp className="w-5 h-5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#16221C] truncate">{tx.title}</p>
                          <p
                            className={`text-sm font-bold tabular-nums mt-0.5 ${
                              isWin ? 'text-[#1D4ED8]' : 'text-[#0B8E4C]'
                            }`}
                          >
                            {formatRupiah(tx.amount)}
                          </p>
                          <p className="text-xs text-[#56685E] mt-0.5 truncate">
                            Putaran #{tx.round} · {tx.method} · {tx.time}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="font-mono-num text-[11px] text-[#6B7F73] block">
                          {tx.referenceNo}
                        </span>
                        <span className="text-xs font-semibold text-[#0B8E4C] inline-flex items-center gap-1 mt-1">
                          <ReceiptText className="w-3.5 h-3.5" /> Bukti
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Digital Receipt Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4 no-print"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 sm:p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#EDF3EE]">
              <h3 className="text-base font-bold text-[#16221C]">Bukti Transaksi Digital</h3>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 text-center space-y-2">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF5EE] text-[#0B8E4C]">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <p className="text-sm font-semibold text-[#0B8E4C]">{selectedReceipt.status}</p>
              <p className="text-2xl font-extrabold text-[#16221C] tabular-nums">
                {formatRupiah(selectedReceipt.amount)}
              </p>
              <p className="text-xs text-[#56685E]">{selectedReceipt.title}</p>
            </div>

            <div className="rounded-xl bg-[#F6FAF7] border border-[#E2ECE5] p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#56685E]">No. Referensi</span>
                <span className="font-mono-num font-semibold text-[#16221C]">
                  {selectedReceipt.referenceNo}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#56685E]">Tanggal & Waktu</span>
                <span className="font-semibold text-[#16221C]">
                  {formatIndonesianDate(selectedReceipt.date)} · {selectedReceipt.time}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#56685E]">Grup Arisan</span>
                <span className="font-semibold text-[#16221C]">
                  {selectedReceipt.arisanName} (Putaran #{selectedReceipt.round})
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#56685E]">Metode</span>
                <span className="font-semibold text-[#16221C]">{selectedReceipt.method}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#56685E]">Nama Anggota</span>
                <span className="font-semibold text-[#16221C]">{selectedReceipt.memberName}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSelectedReceipt(null)}
              className="mt-4 w-full rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] cursor-pointer"
            >
              Tutup Bukti
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
