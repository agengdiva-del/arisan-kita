import React from 'react';
import {
  ArrowRight,
  Bell,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Heart,
  PlusSquare,
  ReceiptText,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ActiveView } from '../types/arisan';
import { formatDueCountdown, formatIndonesianDate, formatRupiah } from '../utils/formatters';
import { GroupIllustration, MemberAvatar } from './Illustrations';

interface BerandaViewProps {
  onNavigate: (view: ActiveView) => void;
  onQuickPay: (arisanId: string) => void;
}

export const BerandaView: React.FC<BerandaViewProps> = ({ onNavigate, onQuickPay }) => {
  const { joinedArisans, profile, realTimeSummary, unreadNotificationCount } = useArisan();

  const dueGroups = joinedArisans.filter((g) => {
    const me = g.members.find((m) => m.isCurrentUser);
    return g.status === 'Sedang Berjalan' && me?.paymentStatus === 'pending';
  });

  return (
    <div className="space-y-5">
      {/* Greeting & Quick Actions Card matching reference */}
      <section className="rounded-2xl bg-white border border-[#E2ECE5] p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <MemberAvatar variant="sinta" name={profile.name} size={52} />
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#16221C] truncate">
                Halo, {profile.shortName}!
              </h2>
              <p className="text-sm text-[#56685E]">Tetap kompak dalam arisan</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'buat' })}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-[#0B8E4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#08753E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <PlusSquare className="w-4 h-4" />
            Buat Arisan Baru
          </button>
        </div>

        {/* 4 Quick Action Buttons matching reference */}
        <div className="mt-5 grid grid-cols-4 gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'tab', tab: 'arisan' })}
            className="group flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[#F3F8F4] transition-colors min-h-[44px] cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0B8E4C] text-white shadow-xs group-hover:bg-[#08753E] transition-colors">
              <Briefcase className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#1F2D25] text-center leading-tight">
              Arisan Saya
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'buat' })}
            className="group flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[#F3F8F4] transition-colors min-h-[44px] cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E7F5EC] text-[#0B8E4C] border border-[#CBE7D5] group-hover:bg-[#D8EFE0] transition-colors">
              <PlusSquare className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#1F2D25] text-center leading-tight">
              Buat Arisan
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'tab', tab: 'transaksi' })}
            className="group flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[#F3F8F4] transition-colors min-h-[44px] cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F8F5] text-[#284235] border border-[#DCE8E0] group-hover:bg-[#E7F1EA] transition-colors">
              <ReceiptText className="w-5 h-5" />
            </span>
            <span className="text-xs font-medium text-[#1F2D25] text-center leading-tight">
              Riwayat
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ type: 'notifikasi' })}
            className="group relative flex flex-col items-center gap-1.5 rounded-xl p-2 hover:bg-[#F3F8F4] transition-colors min-h-[44px] cursor-pointer"
          >
            <span className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-[#F4F8F5] text-[#284235] border border-[#DCE8E0] group-hover:bg-[#E7F1EA] transition-colors">
              <Bell className="w-5 h-5" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D97706] px-1 text-[11px] font-bold text-white tabular-nums">
                  {unreadNotificationCount}
                </span>
              )}
            </span>
            <span className="text-xs font-medium text-[#1F2D25] text-center leading-tight">
              Notifikasi
            </span>
          </button>
        </div>
      </section>

      {/* Real-time Monthly Billing Alert Banner (only if user has pending dues) */}
      {dueGroups.length > 0 && (
        <section className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#B45309]">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#78350F]">
                Tagihan Bulanan Belum Dibayar ({dueGroups.length} grup)
              </p>
              <p className="text-xs sm:text-sm text-[#92400E] mt-0.5 tabular-nums">
                {dueGroups[0].name} jatuh tempo {formatIndonesianDate(dueGroups[0].dueDate)} (
                {formatDueCountdown(dueGroups[0].dueDate)}) · Total{' '}
                <span className="font-semibold">{formatRupiah(realTimeSummary.pendingBillsAmount)}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onQuickPay(dueGroups[0].id)}
            className="inline-flex items-center justify-center rounded-xl bg-[#D97706] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
          >
            Bayar {formatRupiah(dueGroups[0].nominalPerMember)}
          </button>
        </section>
      )}

      {/* Real-time Rekapitulasi Pembayaran Strip */}
      <section aria-label="Rekapitulasi Pembayaran Real-Time">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs text-[#56685E]">
              <span>Dana Terkumpul Aktif</span>
              <Wallet className="w-4 h-4 text-[#0B8E4C]" />
            </div>
            <p className="mt-1.5 text-base sm:text-lg font-bold text-[#16221C] tabular-nums">
              {formatRupiah(realTimeSummary.collectedPoolTotal)}
            </p>
            <p className="mt-1 text-xs text-[#0B8E4C] font-medium tabular-nums">
              {realTimeSummary.paidMembersTotal} dari {realTimeSummary.expectedMembersTotal} setoran lunas
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs text-[#56685E]">
              <span>Tagihan Bulan Ini</span>
              <CalendarClock className="w-4 h-4 text-[#D97706]" />
            </div>
            <p className="mt-1.5 text-base sm:text-lg font-bold text-[#16221C] tabular-nums">
              {formatRupiah(realTimeSummary.pendingBillsAmount)}
            </p>
            <p className="mt-1 text-xs text-[#56685E] tabular-nums">
              {realTimeSummary.pendingBillsCount > 0
                ? `${realTimeSummary.pendingBillsCount} arisan menunggu bayar`
                : 'Semua tagihan bulan ini lunas'}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs text-[#56685E]">
              <span>Total Setoran Saya</span>
              <CheckCircle2 className="w-4 h-4 text-[#0B8E4C]" />
            </div>
            <p className="mt-1.5 text-base sm:text-lg font-bold text-[#16221C] tabular-nums">
              {formatRupiah(realTimeSummary.userTotalPaid)}
            </p>
            <p className="mt-1 text-xs text-[#56685E]">Tercatat & terverifikasi</p>
          </div>

          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-3.5 sm:p-4">
            <div className="flex items-center justify-between text-xs text-[#56685E]">
              <span>Total Penerimaan</span>
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
            </div>
            <p className="mt-1.5 text-base sm:text-lg font-bold text-[#1D4ED8] tabular-nums">
              {formatRupiah(realTimeSummary.userTotalWon)}
            </p>
            <p className="mt-1 text-xs text-[#56685E] tabular-nums">
              {realTimeSummary.totalActiveGroups} arisan aktif berjalan
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-column Desktop Split: Arisan Aktif + Community Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Arisan Aktif list matching reference */}
        <section className="lg:col-span-8 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-bold text-[#16221C]">Arisan Aktif</h3>
            <button
              type="button"
              onClick={() => onNavigate({ type: 'tab', tab: 'arisan' })}
              className="text-sm font-semibold text-[#0B8E4C] hover:text-[#08753E] inline-flex items-center gap-1 cursor-pointer"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {joinedArisans.map((group) => {
              const paidCount = group.members.filter((m) => m.paymentStatus === 'paid').length;
              const progressPct = Math.round((group.currentRound / group.totalRounds) * 100);
              const myRecord = group.members.find((m) => m.isCurrentUser);
              const roundWinner = group.drawHistory.find((d) => d.round === group.currentRound);

              return (
                <div
                  key={group.id}
                  onClick={() => onNavigate({ type: 'detail', arisanId: group.id })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate({ type: 'detail', arisanId: group.id });
                    }
                  }}
                  className="group rounded-2xl bg-white border border-[#E2ECE5] p-4 hover:border-[#0B8E4C]/50 hover:shadow-sm transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <GroupIllustration variant={group.illustrationVariant} size={60} />
                      <div className="min-w-0">
                        <h4 className="text-base font-bold text-[#16221C] group-hover:text-[#0B8E4C] transition-colors truncate">
                          {group.name}
                        </h4>
                        <p className="text-sm font-semibold text-[#16221C] tabular-nums mt-0.5">
                          {formatRupiah(group.nominalPerMember)}{' '}
                          <span className="font-normal text-[#56685E]">/ orang</span>
                        </p>
                        <p className="text-xs text-[#56685E] tabular-nums mt-0.5">
                          {group.totalMembers} anggota · Metode {group.drawMethod}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <span
                        className={`text-xs font-semibold ${
                          myRecord?.paymentStatus === 'paid'
                            ? 'text-[#0B8E4C]'
                            : 'text-[#B45309]'
                        }`}
                      >
                        {myRecord?.paymentStatus === 'paid' ? 'Sudah bayar' : 'Menunggu bayar'}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE8E0] text-[#35493E] group-hover:bg-[#0B8E4C] group-hover:text-white group-hover:border-[#0B8E4C] transition-colors">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>

                  {/* Round Progress & Real-time Payment Recap */}
                  <div className="mt-3.5 pt-3 border-t border-[#EDF3EE] space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#1F2D25] tabular-nums">
                        Putaran ke-{group.currentRound} dari {group.totalRounds} ({progressPct}%)
                      </span>
                      <span className="text-[#56685E] tabular-nums">
                        Setoran masuk: <strong className="text-[#0B8E4C]">{paidCount}/{group.members.length}</strong>
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8F1EB]">
                      <div
                        className="h-full rounded-full bg-[#0B8E4C] transition-all duration-300"
                        style={{ width: `${Math.max(8, progressPct)}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#56685E]">
                      <span className="tabular-nums">
                        Jatuh tempo: {formatIndonesianDate(group.dueDate)}
                      </span>
                      <span>
                        {roundWinner
                          ? `Pemenang putaran #${group.currentRound}: ${roundWinner.winnerName}`
                          : 'Siap dikocok otomatis'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Community Banner + Monthly Schedule */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Green Motivational Card matching reference */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B8E4C] to-[#08713C] p-5 text-white shadow-xs">
            <div className="relative z-10 pr-8">
              <p className="text-base font-bold leading-snug">
                Arisan bukan hanya uang, tapi juga mempererat persaudaraan
              </p>
              <p className="mt-2 text-xs text-white/85 leading-relaxed">
                Setiap setoran tercatat transparan dan hasil kocokan dapat diaudit seluruh anggota secara real-time.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ type: 'tab', tab: 'pesan' })}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Buka Diskusi Grup <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <Heart className="absolute -bottom-3 -right-3 w-24 h-24 text-white/12 fill-white/10" />
          </div>

          {/* Transparent Draw & Payment Recap Card */}
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-4 space-y-3">
            <h4 className="text-sm font-bold text-[#16221C]">Jadwal Jatuh Tempo Terdekat</h4>
            <div className="divide-y divide-[#EDF3EE]">
              {joinedArisans.slice(0, 3).map((g) => {
                const me = g.members.find((m) => m.isCurrentUser);
                const isPaid = me?.paymentStatus === 'paid';
                return (
                  <div
                    key={g.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#16221C] truncate">{g.name}</p>
                      <p className="text-xs text-[#56685E] tabular-nums">
                        {formatIndonesianDate(g.dueDate)} · {formatRupiah(g.nominalPerMember)}
                      </p>
                    </div>
                    {isPaid ? (
                      <span className="text-xs font-semibold text-[#0B8E4C] shrink-0">Lunas</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onQuickPay(g.id)}
                        className="rounded-lg bg-[#0B8E4C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#08753E] transition-colors shrink-0 cursor-pointer"
                      >
                        Bayar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
