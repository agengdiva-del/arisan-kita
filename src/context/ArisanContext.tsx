import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_ARISAN_GROUPS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from '../data/initialData';
import {
  ArisanCategory,
  ArisanGroup,
  ArisanMember,
  BankAccount,
  ChatMessage,
  DrawMethod,
  NotificationItem,
  RoundDrawRecord,
  TransactionRecord,
  UserProfile,
} from '../types/arisan';
import { formatIndonesianDate, formatRupiah, generateVerificationCode } from '../utils/formatters';

interface PersistedState {
  arisans: ArisanGroup[];
  transactions: TransactionRecord[];
  notifications: NotificationItem[];
  messages: ChatMessage[];
  profile: UserProfile;
}

const STORAGE_KEY = 'arisankita_app_state_v1';

const AVATAR_POOL: ArisanMember['avatarVariant'][] = [
  'budi',
  'dewi',
  'rina',
  'andi',
  'hendra',
  'maya',
  'fajar',
];

function getNowClock(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function addOneMonthIso(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return '2027-01-10';
  let [year, month, day] = parts;
  month += 1;
  if (month > 12) {
    month = 1;
    year += 1;
  }
  const safeDay = Math.min(day, 28);
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

function secureRandomIndex(max: number): number {
  if (max <= 1) return 0;
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

interface CreateArisanInput {
  name: string;
  category: ArisanCategory;
  nominalPerMember: number;
  totalMembers: number;
  drawMethod: DrawMethod;
  startDate: string;
  description: string;
  initialMembersRaw: string;
}

interface ArisanContextValue {
  arisans: ArisanGroup[];
  joinedArisans: ArisanGroup[];
  transactions: TransactionRecord[];
  notifications: NotificationItem[];
  messages: ChatMessage[];
  profile: UserProfile;
  unreadNotificationCount: number;
  realTimeSummary: {
    totalActiveGroups: number;
    pendingBillsCount: number;
    pendingBillsAmount: number;
    paidMembersTotal: number;
    expectedMembersTotal: number;
    collectedPoolTotal: number;
    userTotalPaid: number;
    userTotalWon: number;
  };
  payMemberContribution: (arisanId: string, memberId: string, method: string) => void;
  toggleMemberPaymentByAdmin: (arisanId: string, memberId: string) => void;
  runAutomatedDraw: (arisanId: string, winnerOverrideId?: string) => RoundDrawRecord | null;
  advanceToNextRound: (arisanId: string) => void;
  addMemberToArisan: (arisanId: string, name: string, phone: string) => void;
  removeMemberFromArisan: (arisanId: string, memberId: string) => boolean;
  deleteArisanGroup: (arisanId: string) => void;
  joinCatalogArisan: (arisanId: string) => void;
  createNewArisan: (input: CreateArisanInput) => ArisanGroup;
  sendMonthlyBillingReminder: (arisanId: string, targetMemberName?: string) => number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  sendMessage: (arisanId: string, text: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  addBankAccount: (bankName: string, accountNumber: string, accountHolder: string) => void;
  setPrimaryBankAccount: (bankId: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (rawJson: string) => { ok: boolean; message: string };
  resetDemoData: () => void;
}

const ArisanContext = createContext<ArisanContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.arisans) && parsed.profile) {
        return parsed;
      }
    }
  } catch {
    // Fallback to clean seed data
  }
  return {
    arisans: INITIAL_ARISAN_GROUPS,
    transactions: INITIAL_TRANSACTIONS,
    notifications: INITIAL_NOTIFICATIONS,
    messages: INITIAL_MESSAGES,
    profile: INITIAL_USER_PROFILE,
  };
}

export const ArisanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const joinedArisans = useMemo(
    () => state.arisans.filter((g) => g.isJoined),
    [state.arisans]
  );

  const unreadNotificationCount = useMemo(
    () => state.notifications.filter((n) => !n.isRead).length,
    [state.notifications]
  );

  const realTimeSummary = useMemo(() => {
    let pendingBillsCount = 0;
    let pendingBillsAmount = 0;
    let paidMembersTotal = 0;
    let expectedMembersTotal = 0;
    let collectedPoolTotal = 0;

    joinedArisans.forEach((group) => {
      const paidCount = group.members.filter((m) => m.paymentStatus === 'paid').length;
      paidMembersTotal += paidCount;
      expectedMembersTotal += group.members.length;
      collectedPoolTotal += paidCount * group.nominalPerMember;

      const me = group.members.find((m) => m.isCurrentUser);
      if (me && me.paymentStatus === 'pending' && group.status === 'Sedang Berjalan') {
        pendingBillsCount += 1;
        pendingBillsAmount += group.nominalPerMember;
      }
    });

    const userTotalPaid = state.transactions
      .filter((t) => t.type === 'setoran')
      .reduce((acc, t) => acc + t.amount, 0);

    const userTotalWon = state.transactions
      .filter((t) => t.type === 'menang')
      .reduce((acc, t) => acc + t.amount, 0);

    return {
      totalActiveGroups: joinedArisans.filter((g) => g.status === 'Sedang Berjalan').length,
      pendingBillsCount,
      pendingBillsAmount,
      paidMembersTotal,
      expectedMembersTotal,
      collectedPoolTotal,
      userTotalPaid,
      userTotalWon,
    };
  }, [joinedArisans, state.transactions]);

  const payMemberContribution = (arisanId: string, memberId: string, method: string) => {
    const nowTime = getNowClock();
    const todayIso = '2026-12-02';

    setState((prev) => {
      const targetGroup = prev.arisans.find((g) => g.id === arisanId);
      const targetMember = targetGroup?.members.find((m) => m.id === memberId);
      if (!targetGroup || !targetMember || targetMember.paymentStatus === 'paid') return prev;

      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        return {
          ...g,
          members: g.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  paymentStatus: 'paid' as const,
                  paidAt: `${todayIso} ${nowTime}`,
                  paymentMethod: method,
                }
              : m
          ),
        };
      });

      const newTransactions = [...prev.transactions];
      const newNotifications = [...prev.notifications];

      if (targetMember.isCurrentUser) {
        const refNo = `TRX-${todayIso.replace(/-/g, '')}-${String(prev.transactions.length + 1).padStart(3, '0')}`;
        newTransactions.unshift({
          id: `tx-${Date.now()}`,
          referenceNo: refNo,
          arisanId: targetGroup.id,
          arisanName: targetGroup.name,
          round: targetGroup.currentRound,
          type: 'setoran',
          title: `Setoran ${targetGroup.name}`,
          amount: targetGroup.nominalPerMember,
          date: todayIso,
          time: nowTime,
          method,
          status: 'Berhasil',
          memberName: prev.profile.name,
        });

        newNotifications.unshift({
          id: `notif-${Date.now()}`,
          category: 'pembayaran',
          kind: 'success',
          title: 'Pembayaran berhasil',
          description: `Setoran ${targetGroup.name} putaran ke-${targetGroup.currentRound} sebesar ${formatRupiah(
            targetGroup.nominalPerMember
          )} via ${method} telah terverifikasi.`,
          timestampLabel: 'Hari ini',
          timeLabel: nowTime,
          isRead: false,
          arisanId: targetGroup.id,
          actionType: 'detail',
        });
      }

      return {
        ...prev,
        arisans: updatedArisans,
        transactions: newTransactions,
        notifications: newNotifications,
      };
    });
  };

  const toggleMemberPaymentByAdmin = (arisanId: string, memberId: string) => {
    const nowTime = getNowClock();
    const todayIso = '2026-12-02';

    setState((prev) => {
      const targetGroup = prev.arisans.find((g) => g.id === arisanId);
      const targetMember = targetGroup?.members.find((m) => m.id === memberId);
      if (!targetGroup || !targetMember) return prev;

      const becomingPaid = targetMember.paymentStatus === 'pending';

      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        return {
          ...g,
          members: g.members.map((m) =>
            m.id === memberId
              ? {
                  ...m,
                  paymentStatus: becomingPaid ? ('paid' as const) : ('pending' as const),
                  paidAt: becomingPaid ? `${todayIso} ${nowTime}` : undefined,
                  paymentMethod: becomingPaid ? 'Verifikasi Bendahara' : undefined,
                }
              : m
          ),
        };
      });

      const newTransactions = [...prev.transactions];
      if (becomingPaid && targetMember.isCurrentUser) {
        newTransactions.unshift({
          id: `tx-${Date.now()}`,
          referenceNo: `TRX-${todayIso.replace(/-/g, '')}-${String(prev.transactions.length + 1).padStart(3, '0')}`,
          arisanId: targetGroup.id,
          arisanName: targetGroup.name,
          round: targetGroup.currentRound,
          type: 'setoran',
          title: `Setoran ${targetGroup.name}`,
          amount: targetGroup.nominalPerMember,
          date: todayIso,
          time: nowTime,
          method: 'Verifikasi Bendahara',
          status: 'Berhasil',
          memberName: prev.profile.name,
        });
      }

      return {
        ...prev,
        arisans: updatedArisans,
        transactions: newTransactions,
      };
    });
  };

  const runAutomatedDraw = (arisanId: string, winnerOverrideId?: string): RoundDrawRecord | null => {
    const group = state.arisans.find((g) => g.id === arisanId);
    if (!group) return null;

    const alreadyDrawnThisRound = group.drawHistory.some((d) => d.round === group.currentRound);
    if (alreadyDrawnThisRound) return null;

    const notYetWon = group.members.filter((m) => !m.hasWon);
    if (notYetWon.length === 0) return null;

    const paidEligible = notYetWon.filter((m) => m.paymentStatus === 'paid');
    const pool = paidEligible.length > 0 ? paidEligible : notYetWon;

    let winner: ArisanMember | undefined;
    if (winnerOverrideId) {
      winner = pool.find((m) => m.id === winnerOverrideId) || pool[0];
    } else if (group.drawMethod === 'Urut') {
      winner = [...pool].sort((a, b) => a.orderNumber - b.orderNumber)[0];
    } else {
      winner = pool[secureRandomIndex(pool.length)];
    }

    if (!winner) return null;

    const nowTime = getNowClock();
    const todayIso = '2026-12-02';
    const payoutAmount = group.nominalPerMember * group.members.length;
    const drawRecord: RoundDrawRecord = {
      round: group.currentRound,
      winnerId: winner.id,
      winnerName: winner.name,
      winnerAvatar: winner.avatarVariant,
      drawnAt: `${formatIndonesianDate(todayIso)} · ${nowTime}`,
      payoutAmount,
      method: group.drawMethod,
      eligibleCount: pool.length,
      verificationCode: generateVerificationCode(group.id, group.currentRound),
    };

    setState((prev) => {
      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        const isFinalRound = g.currentRound >= g.totalRounds;
        return {
          ...g,
          status: isFinalRound ? ('Selesai' as const) : g.status,
          members: g.members.map((m) =>
            m.id === winner!.id ? { ...m, hasWon: true, wonRound: g.currentRound } : m
          ),
          drawHistory: [...g.drawHistory, drawRecord],
        };
      });

      const newTransactions = [...prev.transactions];
      if (winner!.isCurrentUser) {
        newTransactions.unshift({
          id: `tx-win-${Date.now()}`,
          referenceNo: `WIN-${todayIso.replace(/-/g, '')}-${String(prev.transactions.length + 1).padStart(3, '0')}`,
          arisanId: group.id,
          arisanName: group.name,
          round: group.currentRound,
          type: 'menang',
          title: 'Terima Arisan (Pemenang)',
          amount: payoutAmount,
          date: todayIso,
          time: nowTime,
          method: `${prev.profile.bankAccounts.find((b) => b.isPrimary)?.bankName || 'Transfer Bank'} (Otomatis)`,
          status: 'Terverifikasi',
          memberName: prev.profile.name,
        });
      }

      const newNotifications: NotificationItem[] = [
        {
          id: `notif-draw-${Date.now()}`,
          category: 'arisan',
          kind: 'winner',
          title: 'Pengumuman pemenang',
          description: `${winner!.name} keluar sebagai pemenang putaran ke-${group.currentRound} ${group.name} (${formatRupiah(
            payoutAmount
          )}). Kode verifikasi: ${drawRecord.verificationCode}.`,
          timestampLabel: 'Hari ini',
          timeLabel: nowTime,
          isRead: false,
          arisanId: group.id,
          actionType: 'detail',
        },
        ...prev.notifications,
      ];

      const newMessages: ChatMessage[] = [
        ...prev.messages,
        {
          id: `msg-draw-${Date.now()}`,
          arisanId: group.id,
          senderName: 'Sistem Kocokan ArisanKita',
          avatarVariant: winner!.avatarVariant,
          text: `Selamat kepada ${winner!.name} sebagai pemenang Putaran ke-${group.currentRound} (${formatRupiah(
            payoutAmount
          )}). Kode verifikasi transparan: ${drawRecord.verificationCode}.`,
          time: nowTime,
          dateLabel: 'Hari ini',
          isSystemAnnouncement: true,
        },
      ];

      return {
        ...prev,
        arisans: updatedArisans,
        transactions: newTransactions,
        notifications: newNotifications,
        messages: newMessages,
      };
    });

    return drawRecord;
  };

  const advanceToNextRound = (arisanId: string) => {
    const nowTime = getNowClock();
    setState((prev) => {
      const target = prev.arisans.find((g) => g.id === arisanId);
      if (!target || target.currentRound >= target.totalRounds) return prev;

      const nextRound = target.currentRound + 1;
      const nextDueDate = addOneMonthIso(target.dueDate);

      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        return {
          ...g,
          currentRound: nextRound,
          dueDate: nextDueDate,
          members: g.members.map((m) => ({
            ...m,
            paymentStatus: 'pending' as const,
            paidAt: undefined,
            paymentMethod: undefined,
          })),
        };
      });

      const newNotif: NotificationItem = {
        id: `notif-bill-${Date.now()}`,
        category: 'pembayaran',
        kind: 'reminder',
        title: `Tagihan bulanan putaran ke-${nextRound}`,
        description: `${target.name} membuka putaran ke-${nextRound}. Jatuh tempo ${formatIndonesianDate(
          nextDueDate
        )} sebesar ${formatRupiah(target.nominalPerMember)}.`,
        timestampLabel: 'Hari ini',
        timeLabel: nowTime,
        isRead: false,
        arisanId: target.id,
        actionType: 'pay',
      };

      return {
        ...prev,
        arisans: updatedArisans,
        notifications: [newNotif, ...prev.notifications],
      };
    });
  };

  const addMemberToArisan = (arisanId: string, name: string, phone: string) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const nowTime = getNowClock();

    setState((prev) => {
      const target = prev.arisans.find((g) => g.id === arisanId);
      if (!target) return prev;

      const nextOrder = target.members.length + 1;
      const avatarVariant = AVATAR_POOL[nextOrder % AVATAR_POOL.length];
      const newMember: ArisanMember = {
        id: `m-${Date.now()}`,
        name: cleanName,
        avatarVariant,
        phone: phone.trim() || '0812-0000-0000',
        paymentStatus: 'pending',
        hasWon: false,
        orderNumber: nextOrder,
      };

      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        const newCount = g.members.length + 1;
        return {
          ...g,
          totalMembers: Math.max(g.totalMembers, newCount),
          totalRounds: Math.max(g.totalRounds, newCount),
          members: [...g.members, newMember],
        };
      });

      const notif: NotificationItem = {
        id: `notif-add-${Date.now()}`,
        category: 'arisan',
        kind: 'member',
        title: 'Anggota baru bergabung',
        description: `${cleanName} telah ditambahkan ke ${target.name} (Urutan #${nextOrder}).`,
        timestampLabel: 'Hari ini',
        timeLabel: nowTime,
        isRead: false,
        arisanId: target.id,
        actionType: 'detail',
      };

      return {
        ...prev,
        arisans: updatedArisans,
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const joinCatalogArisan = (arisanId: string) => {
    const nowTime = getNowClock();
    setState((prev) => {
      const target = prev.arisans.find((g) => g.id === arisanId);
      if (!target || target.isJoined) return prev;

      const hasCurrentUser = target.members.some((m) => m.isCurrentUser);
      const nextOrder = target.members.length + 1;

      const updatedArisans = prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        const updatedMembers = hasCurrentUser
          ? g.members
          : [
              ...g.members,
              {
                id: `m-me-${Date.now()}`,
                name: `${prev.profile.shortName} (Saya)`,
                isCurrentUser: true,
                avatarVariant: 'sinta' as const,
                phone: prev.profile.phone,
                paymentStatus: 'pending' as const,
                hasWon: false,
                orderNumber: nextOrder,
              },
            ];
        return {
          ...g,
          isJoined: true,
          members: updatedMembers,
        };
      });

      const notif: NotificationItem = {
        id: `notif-join-${Date.now()}`,
        category: 'arisan',
        kind: 'member',
        title: 'Berhasil bergabung arisan',
        description: `Anda telah bergabung di ${target.name} (${formatRupiah(
          target.nominalPerMember
        )} / orang). Jatuh tempo: ${formatIndonesianDate(target.dueDate)}.`,
        timestampLabel: 'Hari ini',
        timeLabel: nowTime,
        isRead: false,
        arisanId: target.id,
        actionType: 'detail',
      };

      return {
        ...prev,
        arisans: updatedArisans,
        notifications: [notif, ...prev.notifications],
      };
    });
  };

  const createNewArisan = (input: CreateArisanInput): ArisanGroup => {
    const nowTime = getNowClock();
    const id = `arisan-${Date.now()}`;
    const extraNames = input.initialMembersRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const members: ArisanMember[] = [
      {
        id: `${id}-m1`,
        name: `${state.profile.shortName} (Saya)`,
        isCurrentUser: true,
        avatarVariant: 'sinta',
        phone: state.profile.phone,
        paymentStatus: 'pending',
        hasWon: false,
        orderNumber: 1,
      },
    ];

    const defaultPool = [
      'Budi Santoso',
      'Dewi Lestari',
      'Rina Aprilia',
      'Andi Pratama',
      'Hendra Wijaya',
      'Maya Sari',
      'Fajar Nugroho',
      'Ratna Kusuma',
      'Taufik Hidayat',
      'Nadia Putri',
      'Bagus Saputra',
    ];

    const targetCount = Math.max(2, input.totalMembers);
    for (let i = 1; i < targetCount; i++) {
      const customName = extraNames[i - 1];
      const fallbackName = defaultPool[(i - 1) % defaultPool.length];
      members.push({
        id: `${id}-m${i + 1}`,
        name: customName || `${fallbackName}${i > defaultPool.length ? ` ${i}` : ''}`,
        avatarVariant: AVATAR_POOL[i % AVATAR_POOL.length],
        phone: `081${(i % 9) + 1}-${1000 + i * 111}-${2000 + i * 73}`,
        paymentStatus: 'pending',
        hasWon: false,
        orderNumber: i + 1,
      });
    }

    const illustrationMap: Record<ArisanCategory, ArisanGroup['illustrationVariant']> = {
      Keluarga: 'keluarga',
      Sahabat: 'sahabat',
      Kantor: 'karyawan',
      Komunitas: 'komunitas',
    };

    const newGroup: ArisanGroup = {
      id,
      name: input.name.trim(),
      category: input.category,
      illustrationVariant: illustrationMap[input.category],
      nominalPerMember: input.nominalPerMember,
      totalMembers: targetCount,
      currentRound: 1,
      totalRounds: targetCount,
      dueDate: input.startDate || '2026-12-15',
      startDate: input.startDate || '2026-12-02',
      drawMethod: input.drawMethod,
      status: 'Sedang Berjalan',
      description:
        input.description.trim() ||
        `Arisan ${input.category.toLowerCase()} dengan metode pengundian ${input.drawMethod.toLowerCase()} yang transparan.`,
      isJoined: true,
      adminName: state.profile.name,
      members,
      drawHistory: [],
    };

    setState((prev) => ({
      ...prev,
      arisans: [newGroup, ...prev.arisans],
      notifications: [
        {
          id: `notif-create-${Date.now()}`,
          category: 'arisan',
          kind: 'winner',
          title: 'Arisan baru dibuat',
          description: `${newGroup.name} (${newGroup.totalMembers} anggota · ${formatRupiah(
            newGroup.nominalPerMember
          )}/orang) siap dimulai.`,
          timestampLabel: 'Hari ini',
          timeLabel: nowTime,
          isRead: false,
          arisanId: newGroup.id,
          actionType: 'detail',
        },
        ...prev.notifications,
      ],
      messages: [
        ...prev.messages,
        {
          id: `msg-create-${Date.now()}`,
          arisanId: newGroup.id,
          senderName: 'Sistem Kocokan ArisanKita',
          avatarVariant: 'sinta',
          text: `Grup ${newGroup.name} telah dibuat oleh ${prev.profile.name}. Putaran ke-1 jatuh tempo ${formatIndonesianDate(
            newGroup.dueDate
          )}.`,
          time: nowTime,
          dateLabel: 'Hari ini',
          isSystemAnnouncement: true,
        },
      ],
    }));

    return newGroup;
  };

  const sendMonthlyBillingReminder = (arisanId: string, targetMemberName?: string): number => {
    const group = state.arisans.find((g) => g.id === arisanId);
    if (!group) return 0;

    const pendingMembers = group.members.filter((m) => m.paymentStatus === 'pending');
    const count = targetMemberName ? 1 : pendingMembers.length;
    if (count === 0) return 0;

    const nowTime = getNowClock();
    const desc = targetMemberName
      ? `Pengingat tagihan bulanan dikirim ke ${targetMemberName} untuk ${group.name} putaran ke-${group.currentRound} (${formatRupiah(
          group.nominalPerMember
        )}).`
      : `Pengingat tagihan bulanan dikirim ke ${pendingMembers.length} anggota yang belum bayar di ${group.name} (jatuh tempo ${formatIndonesianDate(
          group.dueDate
        )}).`;

    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `notif-rem-${Date.now()}`,
          category: 'pembayaran',
          kind: 'reminder',
          title: 'Pengingat tagihan bulanan terkirim',
          description: desc,
          timestampLabel: 'Hari ini',
          timeLabel: nowTime,
          isRead: false,
          arisanId: group.id,
          actionType: 'detail',
        },
        ...prev.notifications,
      ],
      messages: [
        ...prev.messages,
        {
          id: `msg-rem-${Date.now()}`,
          arisanId: group.id,
          senderName: 'Pengingat Tagihan Otomatis',
          avatarVariant: 'sinta',
          text: desc,
          time: nowTime,
          dateLabel: 'Hari ini',
          isSystemAnnouncement: true,
        },
      ],
    }));

    return count;
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
  };

  const sendMessage = (arisanId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowTime = getNowClock();

    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          arisanId,
          senderName: `${prev.profile.shortName} (Saya)`,
          avatarVariant: 'sinta',
          isCurrentUser: true,
          text: clean,
          time: nowTime,
          dateLabel: 'Hari ini',
        },
      ],
    }));
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const addBankAccount = (bankName: string, accountNumber: string, accountHolder: string) => {
    const newAccount: BankAccount = {
      id: `bank-${Date.now()}`,
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim(),
      isPrimary: false,
    };
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        bankAccounts: [...prev.profile.bankAccounts, newAccount],
      },
    }));
  };

  const setPrimaryBankAccount = (bankId: string) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        bankAccounts: prev.profile.bankAccounts.map((b) => ({
          ...b,
          isPrimary: b.id === bankId,
        })),
      },
    }));
  };

  const removeMemberFromArisan = (arisanId: string, memberId: string): boolean => {
    const group = state.arisans.find((g) => g.id === arisanId);
    const member = group?.members.find((m) => m.id === memberId);
    if (!group || !member || member.isCurrentUser || member.hasWon) return false;

    setState((prev) => ({
      ...prev,
      arisans: prev.arisans.map((g) => {
        if (g.id !== arisanId) return g;
        const remaining = g.members
          .filter((m) => m.id !== memberId)
          .map((m, idx) => ({ ...m, orderNumber: idx + 1 }));
        return {
          ...g,
          members: remaining,
          totalMembers: Math.max(remaining.length, 1),
          totalRounds: Math.max(remaining.length, g.drawHistory.length, 1),
        };
      }),
    }));
    return true;
  };

  const deleteArisanGroup = (arisanId: string) => {
    setState((prev) => ({
      ...prev,
      arisans: prev.arisans.filter((g) => g.id !== arisanId),
      notifications: prev.notifications.filter((n) => n.arisanId !== arisanId),
      messages: prev.messages.filter((m) => m.arisanId !== arisanId),
    }));
  };

  const exportBackupJson = (): string => {
    return JSON.stringify(
      {
        app: 'ArisanKita',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: state,
      },
      null,
      2
    );
  };

  const importBackupJson = (rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as { data?: PersistedState } & Partial<PersistedState>;
      const payload = parsed.data ?? (parsed as PersistedState);
      if (
        !payload ||
        !Array.isArray(payload.arisans) ||
        !Array.isArray(payload.transactions) ||
        !payload.profile
      ) {
        return { ok: false, message: 'Format file cadangan ArisanKita tidak valid.' };
      }
      setState({
        arisans: payload.arisans,
        transactions: payload.transactions,
        notifications: Array.isArray(payload.notifications) ? payload.notifications : [],
        messages: Array.isArray(payload.messages) ? payload.messages : [],
        profile: payload.profile,
      });
      return { ok: true, message: `Berhasil memulihkan ${payload.arisans.length} grup arisan.` };
    } catch {
      return { ok: false, message: 'File JSON rusak atau tidak dapat dibaca.' };
    }
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      arisans: INITIAL_ARISAN_GROUPS,
      transactions: INITIAL_TRANSACTIONS,
      notifications: INITIAL_NOTIFICATIONS,
      messages: INITIAL_MESSAGES,
      profile: INITIAL_USER_PROFILE,
    });
  };

  return (
    <ArisanContext.Provider
      value={{
        arisans: state.arisans,
        joinedArisans,
        transactions: state.transactions,
        notifications: state.notifications,
        messages: state.messages,
        profile: state.profile,
        unreadNotificationCount,
        realTimeSummary,
        payMemberContribution,
        toggleMemberPaymentByAdmin,
        runAutomatedDraw,
        advanceToNextRound,
        addMemberToArisan,
        removeMemberFromArisan,
        deleteArisanGroup,
        joinCatalogArisan,
        createNewArisan,
        sendMonthlyBillingReminder,
        markNotificationRead,
        markAllNotificationsRead,
        sendMessage,
        updateProfile,
        addBankAccount,
        setPrimaryBankAccount,
        exportBackupJson,
        importBackupJson,
        resetDemoData,
      }}
    >
      {children}
    </ArisanContext.Provider>
  );
};

export function useArisan(): ArisanContextValue {
  const ctx = useContext(ArisanContext);
  if (!ctx) {
    throw new Error('useArisan must be used inside ArisanProvider');
  }
  return ctx;
}
