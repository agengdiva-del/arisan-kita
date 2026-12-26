import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Download,
  HardDriveDownload,
  HelpCircle,
  Info,
  Landmark,
  LogOut,
  RotateCcw,
  Shield,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { MemberAvatar } from './Illustrations';
import { PWAInstallButton } from './PWAInstallButton';

type ProfilePanel = 'none' | 'data' | 'bank' | 'security' | 'backup' | 'help' | 'about';

export const ProfilView: React.FC = () => {
  const {
    profile,
    updateProfile,
    addBankAccount,
    setPrimaryBankAccount,
    exportBackupJson,
    importBackupJson,
    resetDemoData,
  } = useArisan();
  const [activePanel, setActivePanel] = useState<ProfilePanel>('none');
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editEmail, setEditEmail] = useState(profile.email);
  const [bankName, setBankName] = useState('Bank BRI');
  const [accountNumber, setAccountNumber] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editName.trim();
    if (!trimmed) return;
    updateProfile({
      name: trimmed,
      shortName: trimmed.split(' ')[0],
      phone: editPhone.trim(),
      email: editEmail.trim(),
    });
    setActivePanel('none');
    showNotice('Data pribadi berhasil diperbarui.');
  };

  const handleAddBank = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber.trim()) return;
    addBankAccount(bankName, accountNumber, profile.name);
    setAccountNumber('');
    showNotice('Rekening bank pencairan berhasil ditambahkan.');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {toast && (
        <div className="rounded-xl bg-[#EAF5EE] border border-[#A7DFBE] px-4 py-3 text-sm font-medium text-[#08713C]">
          {toast}
        </div>
      )}

      {/* Profile Header Card matching reference */}
      <div className="rounded-2xl bg-white border border-[#E2ECE5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <MemberAvatar variant="sinta" name={profile.name} size={72} />
          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#16221C] truncate">
              {profile.name}
            </h2>
            <p className="text-xs sm:text-sm text-[#56685E]">
              Member sejak {profile.memberSince}
            </p>
            {profile.verified && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B8E4C]">
                <CheckCircle2 className="w-4 h-4" />
                Anggota Terverifikasi
              </p>
            )}
          </div>
        </div>
        <PWAInstallButton />
      </div>

      {/* Menu List matching reference */}
      <div className="rounded-2xl bg-white border border-[#E2ECE5] divide-y divide-[#EDF3EE]">
        {[
          { id: 'data' as const, label: 'Data Pribadi', icon: User, subtitle: profile.phone },
          {
            id: 'bank' as const,
            label: 'Rekening Bank',
            icon: Landmark,
            subtitle:
              profile.bankAccounts.find((b) => b.isPrimary)?.bankName || 'Kelola rekening pencairan',
          },
          {
            id: 'security' as const,
            label: 'Keamanan & Pengingat',
            icon: Shield,
            subtitle: profile.autoMonthlyReminder
              ? 'Notifikasi tagihan bulanan aktif'
              : 'Notifikasi manual',
          },
          {
            id: 'backup' as const,
            label: 'Cadangan & Pulihkan Data',
            icon: HardDriveDownload,
            subtitle: 'Simpan atau pulihkan data arisan (JSON)',
          },
          { id: 'help' as const, label: 'Bantuan', icon: HelpCircle, subtitle: 'Panduan arisan & kocokan' },
          {
            id: 'about' as const,
            label: 'Tentang Aplikasi',
            icon: Info,
            subtitle: 'ArisanKita — Bersama, Semua Bisa',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActivePanel(item.id)}
              className="w-full p-4 flex items-center justify-between gap-3 hover:bg-[#F6FAF7] transition-colors text-left min-h-[56px] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <Icon className="w-5 h-5 text-[#35493E] shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#16221C]">{item.label}</p>
                  <p className="text-xs text-[#56685E] truncate">{item.subtitle}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#7E9085] shrink-0" />
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            resetDemoData();
            showNotice('Data aplikasi berhasil dikembalikan ke kondisi awal.');
          }}
          className="w-full p-4 flex items-center justify-between gap-3 hover:bg-[#FFFBEB] transition-colors text-left min-h-[56px] cursor-pointer"
        >
          <div className="flex items-center gap-3.5">
            <RotateCcw className="w-5 h-5 text-[#B45309] shrink-0" />
            <div>
              <p className="text-sm font-semibold text-[#92400E]">Reset Data Simulasi</p>
              <p className="text-xs text-[#B45309]">
                Kembalikan daftar arisan & transaksi ke data awal
              </p>
            </div>
          </div>
          <LogOut className="w-4 h-4 text-[#B45309] shrink-0" />
        </button>
      </div>

      {/* Interactive Modal for Active Profile Sub-Panel */}
      {activePanel !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 sm:p-6 shadow-xl max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EDF3EE]">
              <h3 className="text-base font-bold text-[#16221C]">
                {activePanel === 'data' && 'Data Pribadi'}
                {activePanel === 'bank' && 'Rekening Bank Pencairan'}
                {activePanel === 'security' && 'Keamanan & Pengingat Tagihan'}
                {activePanel === 'backup' && 'Cadangan & Pulihkan Data'}
                {activePanel === 'help' && 'Pusat Bantuan ArisanKita'}
                {activePanel === 'about' && 'Tentang ArisanKita'}
              </h3>
              <button
                type="button"
                onClick={() => setActivePanel('none')}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activePanel === 'backup' && (
              <div className="mt-4 space-y-4 text-sm">
                <p className="text-xs sm:text-sm text-[#4A5D52] leading-relaxed">
                  Simpan seluruh data arisan, anggota, riwayat kocokan, dan transaksi ke file
                  cadangan agar aman saat ganti perangkat atau update aplikasi.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    const json = exportBackupJson();
                    const blob = new Blob([json], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `cadangan-arisankita-${new Date().toISOString().slice(0, 10)}.json`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                    showNotice('File cadangan JSON berhasil diunduh.');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] min-h-[46px] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Cadangan Data (.json)</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const text = await file.text();
                    const result = importBackupJson(text);
                    showNotice(result.message);
                    if (result.ok) setActivePanel('none');
                    e.target.value = '';
                  }}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE8E0] bg-white py-3 text-sm font-semibold text-[#16221C] hover:bg-[#F3F8F4] min-h-[46px] cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-[#0B8E4C]" />
                  <span>Pulihkan dari File Cadangan</span>
                </button>
              </div>
            )}

            {activePanel === 'data' && (
              <form onSubmit={handleSaveProfile} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#16221C] mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E0] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16221C] mb-1">
                    Nomor Telepon / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E0] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#16221C] mb-1">Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E0] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] cursor-pointer"
                >
                  Simpan Perubahan
                </button>
              </form>
            )}

            {activePanel === 'bank' && (
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  {profile.bankAccounts.map((b) => (
                    <div
                      key={b.id}
                      className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                        b.isPrimary ? 'border-[#0B8E4C] bg-[#EAF5EE]/60' : 'border-[#DCE8E0]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-bold text-[#16221C]">{b.bankName}</p>
                        <p className="text-xs font-mono-num text-[#56685E]">{b.accountNumber}</p>
                      </div>
                      {b.isPrimary ? (
                        <span className="text-xs font-bold text-[#0B8E4C]">Utama</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPrimaryBankAccount(b.id)}
                          className="rounded-lg border border-[#DCE8E0] px-2.5 py-1 text-xs font-semibold text-[#16221C] hover:bg-[#F3F8F4] cursor-pointer"
                        >
                          Jadikan Utama
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddBank} className="pt-3 border-t border-[#EDF3EE] space-y-2.5">
                  <p className="text-xs font-bold text-[#16221C]">Tambah Rekening Baru</p>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full rounded-xl border border-[#DCE8E0] px-3 py-2.5 text-sm"
                  >
                    <option value="Bank BCA">Bank BCA</option>
                    <option value="Bank Mandiri">Bank Mandiri</option>
                    <option value="Bank BRI">Bank BRI</option>
                    <option value="Bank BNI">Bank BNI</option>
                    <option value="BSI">Bank Syariah Indonesia (BSI)</option>
                  </select>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="Nomor rekening"
                    className="w-full rounded-xl border border-[#DCE8E0] px-3.5 py-2.5 text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#0B8E4C] py-2.5 text-sm font-bold text-white hover:bg-[#08753E] cursor-pointer"
                  >
                    Tambah Rekening
                  </button>
                </form>
              </div>
            )}

            {activePanel === 'security' && (
              <div className="mt-4 space-y-4 text-sm">
                <label className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE8E0] p-3.5 cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#16221C]">Pengingat Tagihan Bulanan Otomatis</p>
                    <p className="text-xs text-[#56685E]">
                      Kirim notifikasi sebelum tanggal jatuh tempo setiap putaran
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={profile.autoMonthlyReminder}
                    onChange={(e) => updateProfile({ autoMonthlyReminder: e.target.checked })}
                    className="h-5 w-5 accent-[#0B8E4C]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE8E0] p-3.5 cursor-pointer">
                  <div>
                    <p className="font-semibold text-[#16221C]">Audit Kode Verifikasi Kocokan</p>
                    <p className="text-xs text-[#56685E]">
                      Sertakan kode verifikasi unik pada setiap hasil kocokan otomatis
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={profile.requirePinForDraw}
                    onChange={(e) => updateProfile({ requirePinForDraw: e.target.checked })}
                    className="h-5 w-5 accent-[#0B8E4C]"
                  />
                </label>
              </div>
            )}

            {activePanel === 'help' && (
              <div className="mt-4 space-y-3 text-xs sm:text-sm text-[#4A5D52] leading-relaxed">
                <p>
                  <strong className="text-[#16221C]">1. Bagaimana sistem kocokan otomatis bekerja?</strong>
                  <br />
                  Hanya anggota yang belum pernah menang yang diikutkan pada undian. Untuk metode Acak, sistem menggunakan pengacakan kriptografis agar adil dan transparan.
                </p>
                <p>
                  <strong className="text-[#16221C]">2. Bagaimana pelaporan transaksi dicatat?</strong>
                  <br />
                  Setiap pembayaran setoran dan pencairan pemenang otomatis menghasilkan nomor referensi unik dan dapat diunduh dalam format CSV atau dicetak.
                </p>
              </div>
            )}

            {activePanel === 'about' && (
              <div className="mt-4 space-y-2 text-xs sm:text-sm text-[#4A5D52] leading-relaxed">
                <p className="font-bold text-[#16221C]">ArisanKita — Bersama, Semua Bisa</p>
                <p>
                  Arisan Online Lebih Mudah, Lebih Dekat. Dirancang untuk membantu keluarga, sahabat, dan komunitas mengelola arisan secara transparan, akurat, dan penuh kebersamaan.
                </p>
                <p className="text-xs text-[#0B8E4C] font-semibold pt-2">
                  Aman & Terpercaya · Mudah Digunakan · Mempererat Silaturahmi
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
