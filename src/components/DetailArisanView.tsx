import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Calendar,
  CheckCircle2,
  Clock,
  Dices,
  History,
  Share2,
  ShieldCheck,
  Trash2,
  Trophy,
  UserPlus,
  X,
} from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ActiveView } from '../types/arisan';
import { formatIndonesianDate, formatRupiah, shareOrCopyText } from '../utils/formatters';
import { GroupIllustration, MemberAvatar } from './Illustrations';
import { KocokanModal } from './KocokanModal';
import { PaymentModal } from './PaymentModal';

interface DetailArisanViewProps {
  arisanId: string;
  onNavigate: (view: ActiveView) => void;
}

export const DetailArisanView: React.FC<DetailArisanViewProps> = ({ arisanId, onNavigate }) => {
  const {
    arisans,
    toggleMemberPaymentByAdmin,
    advanceToNextRound,
    addMemberToArisan,
    removeMemberFromArisan,
    deleteArisanGroup,
    sendMonthlyBillingReminder,
    joinCatalogArisan,
  } = useArisan();

  const arisan = arisans.find((g) => g.id === arisanId);
  const [memberFilter, setMemberFilter] = useState<'semua' | 'paid' | 'pending'>('semua');
  const [showPayModal, setShowPayModal] = useState(false);
  const [showKocokModal, setShowKocokModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<{ id: string; name: string } | null>(null);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const filteredMembers = useMemo(() => {
    if (!arisan) return [];
    if (memberFilter === 'semua') return arisan.members;
    return arisan.members.filter((m) => m.paymentStatus === memberFilter);
  }, [arisan, memberFilter]);

  if (!arisan) {
    return (
      <div className="rounded-2xl bg-white border border-[#E2ECE5] p-8 text-center space-y-3">
        <p className="text-base font-bold text-[#16221C]">Arisan tidak ditemukan</p>
        <button
          type="button"
          onClick={() => onNavigate({ type: 'tab', tab: 'beranda' })}
          className="rounded-xl bg-[#0B8E4C] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const paidMembers = arisan.members.filter((m) => m.paymentStatus === 'paid');
  const pendingMembers = arisan.members.filter((m) => m.paymentStatus === 'pending');
  const collectedAmount = paidMembers.length * arisan.nominalPerMember;
  const targetPoolAmount = arisan.members.length * arisan.nominalPerMember;
  const progressPct = Math.round((arisan.currentRound / arisan.totalRounds) * 100);
  const roundWinner = arisan.drawHistory.find((d) => d.round === arisan.currentRound);
  const myMember = arisan.members.find((m) => m.isCurrentUser);
  const canAdvanceRound = Boolean(roundWinner) && arisan.currentRound < arisan.totalRounds;

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 3500);
  };

  const handleBulkReminder = () => {
    const sent = sendMonthlyBillingReminder(arisan.id);
    if (sent > 0) {
      showToast(`Pengingat tagihan bulanan berhasil dikirim ke ${sent} anggota yang belum membayar.`);
    } else {
      showToast('Seluruh anggota sudah melunasi setoran putaran ini.');
    }
  };

  const handleSingleReminder = (memberName: string) => {
    sendMonthlyBillingReminder(arisan.id, memberName);
    showToast(`Pengingat tagihan dikirim ke ${memberName}.`);
  };

  const handleAddMemberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    addMemberToArisan(arisan.id, newMemberName, newMemberPhone);
    showToast(`${newMemberName.trim()} berhasil ditambahkan ke daftar anggota.`);
    setNewMemberName('');
    setNewMemberPhone('');
    setShowAddMember(false);
  };

  return (
    <div className="space-y-5 pb-20 sm:pb-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate({ type: 'tab', tab: 'beranda' })}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#DCE8E0] text-[#16221C] hover:bg-[#EAF5EE] transition-colors cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">Detail Arisan</h2>
            <p className="text-xs text-[#56685E]">
              Pengelolaan anggota transparan & kocokan otomatis
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={async () => {
              const summaryLines = [
                `*Rekap ${arisan.name} — Putaran #${arisan.currentRound}/${arisan.totalRounds}*`,
                `Setoran: ${formatRupiah(arisan.nominalPerMember)} / orang`,
                `Jatuh tempo: ${formatIndonesianDate(arisan.dueDate)}`,
                `Status bayar: ${paidMembers.length}/${arisan.members.length} lunas (${formatRupiah(collectedAmount)} terkumpul)`,
                roundWinner
                  ? `Pemenang putaran #${arisan.currentRound}: ${roundWinner.winnerName} (Kode: ${roundWinner.verificationCode})`
                  : 'Status undian: Menunggu kocokan otomatis',
                '',
                `Belum bayar: ${pendingMembers.map((m) => m.name).join(', ') || 'Tidak ada (Semua lunas!)'}`,
              ].join('\n');
              const res = await shareOrCopyText(`Rekap ${arisan.name}`, summaryLines);
              if (res === 'copied') {
                showToast('Rekap arisan disalin ke clipboard, siap ditempel ke WhatsApp.');
              } else if (res === 'failed') {
                showToast('Gagal membagikan rekap. Silakan coba lagi.');
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCE8E0] px-3 py-2 text-xs font-semibold text-[#1F2D25] hover:bg-[#F3F8F4] transition-colors min-h-[40px] cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-[#0B8E4C]" />
            <span>Bagikan Rekap</span>
          </button>
          <button
            type="button"
            onClick={handleBulkReminder}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#DCE8E0] px-3 py-2 text-xs font-semibold text-[#1F2D25] hover:bg-[#F3F8F4] transition-colors min-h-[40px] cursor-pointer"
          >
            <BellRing className="w-4 h-4 text-[#D97706]" />
            <span>Ingatkan ({pendingMembers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setShowAddMember((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#EAF5EE] border border-[#CBE7D5] px-3 py-2 text-xs font-semibold text-[#08713C] hover:bg-[#D9EFE1] transition-colors min-h-[40px] cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
          <button
            type="button"
            onClick={() => setConfirmDeleteGroup(true)}
            className="inline-flex items-center justify-center rounded-xl bg-white border border-[#FECACA] px-2.5 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors min-h-[40px] min-w-[40px] cursor-pointer"
            aria-label="Hapus grup arisan"
            title="Hapus grup arisan"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="rounded-xl bg-[#EAF5EE] border border-[#A7DFBE] px-4 py-3 text-sm font-medium text-[#08713C] flex items-center justify-between gap-2">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner(null)}
            className="text-xs font-bold cursor-pointer"
            aria-label="Tutup pesan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Optional Add Member Inline Form */}
      {showAddMember && (
        <form
          onSubmit={handleAddMemberSubmit}
          className="rounded-2xl bg-white border border-[#CBE7D5] p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
        >
          <div>
            <label htmlFor="add-member-name" className="block text-xs font-semibold text-[#16221C] mb-1">
              Nama Lengkap Anggota
            </label>
            <input
              id="add-member-name"
              type="text"
              required
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="Contoh: Siti Aminah"
              className="w-full rounded-xl border border-[#DCE8E0] px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B8E4C]"
            />
          </div>
          <div>
            <label htmlFor="add-member-phone" className="block text-xs font-semibold text-[#16221C] mb-1">
              Nomor WhatsApp / HP
            </label>
            <input
              id="add-member-phone"
              type="text"
              value={newMemberPhone}
              onChange={(e) => setNewMemberPhone(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className="w-full rounded-xl border border-[#DCE8E0] px-3 py-2.5 text-sm focus:outline-none focus:border-[#0B8E4C]"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-[#0B8E4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#08753E] min-h-[42px] cursor-pointer"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setShowAddMember(false)}
              className="rounded-xl border border-[#DCE8E0] px-3 py-2.5 text-sm font-medium text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
            >
              Batal
            </button>
          </div>
        </form>
      )}

      {/* Main 2-column Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left column: Group Header, Progress, Winner / Kocokan */}
        <div className="lg:col-span-5 space-y-4">
          {/* Identity Card matching reference */}
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-5 text-center space-y-3">
            <div className="flex justify-center">
              <GroupIllustration variant={arisan.illustrationVariant} size={76} />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-[#16221C]">{arisan.name}</h3>
              <p className="text-sm text-[#56685E] tabular-nums mt-0.5">
                {arisan.members.length} anggota · {formatRupiah(arisan.nominalPerMember)} / orang
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B8E4C]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {arisan.status} · Metode {arisan.drawMethod}
              </p>
            </div>
            <p className="text-xs text-[#56685E] leading-relaxed">{arisan.description}</p>
          </div>

          {/* Round Progress & Real-Time Recap Card */}
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#16221C] tabular-nums">
                Putaran ke-{arisan.currentRound} dari {arisan.totalRounds}
              </span>
              <span className="font-bold text-[#0B8E4C] tabular-nums">{progressPct}%</span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8F1EB]">
              <div
                className="h-full rounded-full bg-[#0B8E4C] transition-all duration-300"
                style={{ width: `${Math.max(8, progressPct)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-[#56685E] pt-0.5">
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-[#0B8E4C]" />
                Jatuh tempo: {formatIndonesianDate(arisan.dueDate)}
              </span>
              <span className="tabular-nums font-semibold text-[#16221C]">
                {paidMembers.length}/{arisan.members.length} lunas
              </span>
            </div>

            <div className="rounded-xl bg-[#F3F8F4] border border-[#DCE8E0] p-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#56685E]">Rekapitulasi Dana Putaran Ini</p>
                <p className="text-base font-bold text-[#0B8E4C] tabular-nums">
                  {formatRupiah(collectedAmount)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#56685E]">Target Pot</p>
                <p className="text-sm font-bold text-[#16221C] tabular-nums">
                  {formatRupiah(targetPoolAmount)}
                </p>
              </div>
            </div>
          </div>

          {/* Pemenang Putaran Ini / Kocokan Otomatis Card matching reference */}
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[#16221C]">
                {roundWinner ? 'Pemenang Putaran Ini' : `Kocokan Putaran ke-${arisan.currentRound}`}
              </h4>
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B8E4C] hover:underline cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                Riwayat ({arisan.drawHistory.length})
              </button>
            </div>

            {roundWinner ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-[#EAF5EE]/70 border border-[#CBE7D5] p-3">
                  <MemberAvatar
                    variant={roundWinner.winnerAvatar}
                    name={roundWinner.winnerName}
                    size={48}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold text-[#16221C] truncate">
                      {roundWinner.winnerName}
                    </p>
                    <p className="text-xs text-[#08713C] font-medium">
                      Selamat ya! · {formatRupiah(roundWinner.payoutAmount)}
                    </p>
                    <p className="text-[11px] font-mono-num text-[#56685E] mt-0.5">
                      Kode Audit: {roundWinner.verificationCode}
                    </p>
                  </div>
                  <Trophy className="w-6 h-6 text-[#D97706] shrink-0" />
                </div>

                {canAdvanceRound && (
                  <button
                    type="button"
                    onClick={() => {
                      advanceToNextRound(arisan.id);
                      showToast(
                        `Putaran ke-${arisan.currentRound + 1} dibuka & notifikasi tagihan bulanan telah dikirim!`
                      );
                    }}
                    className="w-full rounded-xl border border-[#0B8E4C] bg-white py-2.5 text-sm font-bold text-[#0B8E4C] hover:bg-[#EAF5EE] transition-colors min-h-[44px] cursor-pointer"
                  >
                    Buka Putaran ke-{arisan.currentRound + 1} & Tagihan Bulanan
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-[#56685E] leading-relaxed">
                  Pengundian dilakukan secara transparan dengan sistem {arisan.drawMethod.toLowerCase()}. Hanya anggota yang belum pernah menang yang masuk daftar undian.
                </p>
                <button
                  type="button"
                  onClick={() => setShowKocokModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
                >
                  <Dices className="w-4 h-4" />
                  Putar Kocokan Otomatis
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Daftar Anggota Transparan matching reference */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl bg-white border border-[#E2ECE5] p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-[#16221C]">Daftar Anggota</h4>
                <p className="text-xs text-[#56685E]">
                  Status setoran & riwayat menang transparan untuk seluruh anggota
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-[#F3F8F4] p-1 rounded-xl">
                {(
                  [
                    { id: 'semua', label: `Semua (${arisan.members.length})` },
                    { id: 'paid', label: `Lunas (${paidMembers.length})` },
                    { id: 'pending', label: `Menunggu (${pendingMembers.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setMemberFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      memberFilter === tab.id
                        ? 'bg-white text-[#16221C] shadow-xs'
                        : 'text-[#56685E] hover:text-[#16221C]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#EDF3EE]">
              {filteredMembers.map((member) => {
                const isPaid = member.paymentStatus === 'paid';
                return (
                  <div
                    key={member.id}
                    className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-xs font-semibold text-[#56685E] tabular-nums shrink-0">
                        {member.orderNumber}
                      </span>
                      <MemberAvatar variant={member.avatarVariant} name={member.name} size={40} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#16221C] truncate">{member.name}</p>
                        <p className="text-xs text-[#56685E] truncate">
                          {member.hasWon
                            ? `Sudah menang Putaran #${member.wonRound}`
                            : 'Belum menang'}
                          {isPaid && member.paymentMethod ? ` · ${member.paymentMethod}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          isPaid ? 'text-[#0B8E4C]' : 'text-[#B45309]'
                        }`}
                      >
                        {isPaid ? (
                          <CheckCircle2 className="w-4 h-4 text-[#0B8E4C]" />
                        ) : (
                          <Clock className="w-4 h-4 text-[#D97706]" />
                        )}
                        {isPaid ? 'Sudah bayar' : 'Menunggu'}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleMemberPaymentByAdmin(arisan.id, member.id)}
                        className="rounded-lg border border-[#DCE8E0] bg-[#FAFDFB] px-2.5 py-1.5 text-[11px] font-semibold text-[#35493E] hover:bg-[#EAF5EE] transition-colors cursor-pointer"
                        title="Ubah status pembayaran secara transparan"
                      >
                        {isPaid ? 'Batalkan' : 'Tandai Lunas'}
                      </button>

                      {!isPaid && (
                        <button
                          type="button"
                          onClick={() => handleSingleReminder(member.name)}
                          className="rounded-lg bg-[#FEF3C7] px-2.5 py-1.5 text-[11px] font-semibold text-[#92400E] hover:bg-[#FDE68A] transition-colors cursor-pointer"
                        >
                          Ingatkan
                        </button>
                      )}

                      {!member.isCurrentUser && !member.hasWon && (
                        <button
                          type="button"
                          onClick={() => setMemberToRemove({ id: member.id, name: member.name })}
                          className="rounded-lg border border-[#FECACA] bg-white p-1.5 text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                          aria-label={`Hapus ${member.name}`}
                          title={`Hapus ${member.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Primary CTA inside card matching reference */}
            <div className="pt-2">
              {!arisan.isJoined ? (
                <button
                  type="button"
                  onClick={() => {
                    joinCatalogArisan(arisan.id);
                    showToast(`Anda berhasil bergabung ke ${arisan.name}.`);
                  }}
                  className="w-full rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
                >
                  Gabung Grup Arisan Ini
                </button>
              ) : myMember?.paymentStatus === 'pending' ? (
                <button
                  type="button"
                  onClick={() => setShowPayModal(true)}
                  className="w-full rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
                >
                  Bayar Sekarang ({formatRupiah(arisan.nominalPerMember)})
                </button>
              ) : !roundWinner ? (
                <button
                  type="button"
                  onClick={() => setShowKocokModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
                >
                  <Dices className="w-4 h-4" />
                  Kocok Putaran ke-{arisan.currentRound} Sekarang
                </button>
              ) : (
                <div className="rounded-xl bg-[#EAF5EE] border border-[#CBE7D5] p-3 text-center text-xs font-semibold text-[#08713C]">
                  Setoran Anda untuk putaran ke-{arisan.currentRound} sudah lunas & pemenang sudah diundi.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Draw History Audit Modal */}
      {showHistoryModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 sm:p-6 shadow-xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EDF3EE]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0B8E4C]" />
                <h3 className="text-base font-bold text-[#16221C]">
                  Audit Riwayat Pemenang · {arisan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {arisan.drawHistory.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#56685E]">
                Belum ada pengundian pemenang pada arisan ini.
              </p>
            ) : (
              <div className="mt-3 divide-y divide-[#EDF3EE]">
                {[...arisan.drawHistory].reverse().map((rec) => (
                  <div key={rec.round} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar variant={rec.winnerAvatar} name={rec.winnerName} size={40} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#16221C] truncate">
                          Putaran #{rec.round} · {rec.winnerName}
                        </p>
                        <p className="text-xs text-[#56685E]">{rec.drawnAt}</p>
                        <p className="text-[11px] font-mono-num text-[#6B7F73]">
                          {rec.verificationCode} · {rec.eligibleCount} peserta
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-[#0B8E4C] tabular-nums shrink-0">
                      {formatRupiah(rec.payoutAmount)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {showPayModal && (
        <PaymentModal
          arisan={arisan}
          onClose={() => setShowPayModal(false)}
          onSuccess={() => showToast('Pembayaran setoran Anda berhasil dicatat.')}
        />
      )}

      {showKocokModal && (
        <KocokanModal arisan={arisan} onClose={() => setShowKocokModal(false)} />
      )}

      {/* Confirm Delete Member Modal */}
      {memberToRemove && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#16221C]">Hapus Anggota?</h3>
            <p className="text-sm text-[#4A5D52]">
              Anggota <strong>{memberToRemove.name}</strong> akan dikeluarkan dari daftar peserta{' '}
              {arisan.name}.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setMemberToRemove(null)}
                className="flex-1 rounded-xl border border-[#DCE8E0] py-2.5 text-sm font-semibold text-[#35493E] hover:bg-[#F3F8F4] min-h-[44px] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  const ok = removeMemberFromArisan(arisan.id, memberToRemove.id);
                  showToast(
                    ok
                      ? `${memberToRemove.name} telah dihapus dari grup.`
                      : 'Anggota tidak dapat dihapus.'
                  );
                  setMemberToRemove(null);
                }}
                className="flex-1 rounded-xl bg-[#DC2626] py-2.5 text-sm font-bold text-white hover:bg-[#B91C1C] min-h-[44px] cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Group Modal */}
      {confirmDeleteGroup && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#16221C]">Hapus Grup Arisan?</h3>
            <p className="text-sm text-[#4A5D52]">
              Grup <strong>{arisan.name}</strong> beserta diskusi dan notifikasinya akan dihapus
              permanen dari perangkat ini.
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDeleteGroup(false)}
                className="flex-1 rounded-xl border border-[#DCE8E0] py-2.5 text-sm font-semibold text-[#35493E] hover:bg-[#F3F8F4] min-h-[44px] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteArisanGroup(arisan.id);
                  setConfirmDeleteGroup(false);
                  onNavigate({ type: 'tab', tab: 'beranda' });
                }}
                className="flex-1 rounded-xl bg-[#DC2626] py-2.5 text-sm font-bold text-white hover:bg-[#B91C1C] min-h-[44px] cursor-pointer"
              >
                Hapus Grup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
