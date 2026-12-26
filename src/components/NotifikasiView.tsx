import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ActiveView, NotificationItem } from '../types/arisan';
import { formatDueCountdown, formatIndonesianDate, formatRupiah } from '../utils/formatters';

interface NotifikasiViewProps {
  onNavigate: (view: ActiveView) => void;
  onQuickPay: (arisanId: string) => void;
}

export const NotifikasiView: React.FC<NotifikasiViewProps> = ({ onNavigate, onQuickPay }) => {
  const {
    notifications,
    joinedArisans,
    markNotificationRead,
    markAllNotificationsRead,
    sendMonthlyBillingReminder,
  } = useArisan();
  const [filter, setFilter] = useState<'semua' | 'arisan' | 'pembayaran'>('semua');
  const [reminderToast, setReminderToast] = useState<string | null>(null);

  const pendingMonthlyBills = useMemo(() => {
    return joinedArisans
      .filter((g) => {
        const me = g.members.find((m) => m.isCurrentUser);
        return g.status === 'Sedang Berjalan' && me?.paymentStatus === 'pending';
      })
      .map((g) => ({
        arisanId: g.id,
        arisanName: g.name,
        round: g.currentRound,
        dueDate: g.dueDate,
        nominal: g.nominalPerMember,
      }));
  }, [joinedArisans]);

  const filtered = useMemo(() => {
    if (filter === 'semua') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const renderIcon = (kind: NotificationItem['kind']) => {
    switch (kind) {
      case 'success':
        return (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DCFCE7] text-[#0B8E4C]">
            <CheckCircle2 className="w-5 h-5" />
          </span>
        );
      case 'reminder':
        return (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
            <Bell className="w-5 h-5" />
          </span>
        );
      case 'winner':
        return (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EDE9FE] text-[#6D28D9]">
            <Trophy className="w-5 h-5" />
          </span>
        );
      case 'member':
        return (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[#2563EB]">
            <UserPlus className="w-5 h-5" />
          </span>
        );
      case 'message':
      default:
        return (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCE7F3] text-[#DB2777]">
            <MessageSquare className="w-5 h-5" />
          </span>
        );
    }
  };

  const handleBroadcastReminders = () => {
    let totalSent = 0;
    joinedArisans.forEach((g) => {
      totalSent += sendMonthlyBillingReminder(g.id);
    });
    setReminderToast(
      totalSent > 0
        ? `Pengingat tagihan bulanan otomatis dikirim ke ${totalSent} tagihan tertunda.`
        : 'Semua anggota di seluruh grup sudah membayar tepat waktu.'
    );
    window.setTimeout(() => setReminderToast(null), 3500);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">
            Notifikasi & Tagihan Bulanan
          </h2>
          <p className="text-xs sm:text-sm text-[#56685E]">
            Pengingat setoran bulanan otomatis, pemenang kocokan, dan aktivitas grup
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleBroadcastReminders}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#B45309] min-h-[40px] cursor-pointer"
          >
            <BellRing className="w-4 h-4" />
            <span>Kirim Pengingat Bulanan</span>
          </button>
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCE8E0] px-3.5 py-2 text-xs font-semibold text-[#16221C] hover:bg-[#F3F8F4] min-h-[40px] cursor-pointer"
          >
            <CheckCheck className="w-4 h-4 text-[#0B8E4C]" />
            <span>Tandai Dibaca</span>
          </button>
        </div>
      </div>

      {reminderToast && (
        <div className="rounded-xl bg-[#EAF5EE] border border-[#A7DFBE] px-4 py-3 text-sm font-medium text-[#08713C]">
          {reminderToast}
        </div>
      )}

      {/* Active Monthly Bills Panel */}
      {pendingMonthlyBills.length > 0 && (
        <section className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#78350F]">
              Tagihan Bulanan Aktif Anda ({pendingMonthlyBills.length})
            </h3>
            <span className="text-xs font-semibold text-[#B45309]">Jatuh tempo bulan ini</span>
          </div>
          <div className="space-y-2">
            {pendingMonthlyBills.map((bill) => (
              <div
                key={bill.arisanId}
                className="rounded-xl bg-white border border-[#FDE68A] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#16221C]">
                    {bill.arisanName} · Putaran ke-{bill.round}
                  </p>
                  <p className="text-xs text-[#92400E] tabular-nums">
                    Jatuh tempo {formatIndonesianDate(bill.dueDate)} ({formatDueCountdown(bill.dueDate)}) ·{' '}
                    <strong>{formatRupiah(bill.nominal)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickPay(bill.arisanId)}
                  className="rounded-xl bg-[#0B8E4C] px-4 py-2 text-xs font-bold text-white hover:bg-[#08753E] min-h-[40px] shrink-0 cursor-pointer"
                >
                  Bayar Sekarang
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Filter Tabs matching reference */}
      <div className="flex items-center gap-2">
        {(
          [
            { id: 'semua', label: 'Semua' },
            { id: 'arisan', label: 'Arisan' },
            { id: 'pembayaran', label: 'Pembayaran' },
          ] as const
        ).map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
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

      {/* Notification Feed matching reference */}
      <div className="rounded-2xl bg-white border border-[#E2ECE5] divide-y divide-[#EDF3EE]">
        {filtered.map((notif) => (
          <div
            key={notif.id}
            onClick={() => {
              markNotificationRead(notif.id);
              if (notif.actionType === 'chat') {
                onNavigate({ type: 'tab', tab: 'pesan' });
              } else if (notif.arisanId) {
                onNavigate({ type: 'detail', arisanId: notif.arisanId });
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                markNotificationRead(notif.id);
                if (notif.arisanId) onNavigate({ type: 'detail', arisanId: notif.arisanId });
              }
            }}
            className={`p-4 flex items-start justify-between gap-3 transition-colors cursor-pointer ${
              notif.isRead ? 'bg-white hover:bg-[#F7FAF8]' : 'bg-[#F2FBF5] hover:bg-[#EAF7EE]'
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              {renderIcon(notif.kind)}
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#16221C]">{notif.title}</p>
                <p className="text-xs sm:text-sm text-[#4A5D52] mt-0.5 leading-relaxed">
                  {notif.description}
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <p className="text-xs text-[#56685E] whitespace-nowrap">{notif.timestampLabel}</p>
              <p className="text-xs text-[#6B7F73] tabular-nums mt-0.5">{notif.timeLabel}</p>
              {!notif.isRead && (
                <span className="mt-1 inline-block text-[10px] font-bold text-[#0B8E4C]">
                  Baru
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
