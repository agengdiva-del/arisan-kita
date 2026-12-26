import React, { useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Users } from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ActiveView, ArisanCategory, DrawMethod } from '../types/arisan';
import { formatRupiah } from '../utils/formatters';
import { BotanicalCorner } from './Illustrations';

interface BuatArisanViewProps {
  onNavigate: (view: ActiveView) => void;
}

const NOMINAL_PRESETS = [50000, 100000, 200000, 500000, 1000000];
const MEMBER_COUNTS = [5, 8, 10, 12, 15, 20];

export const BuatArisanView: React.FC<BuatArisanViewProps> = ({ onNavigate }) => {
  const { createNewArisan } = useArisan();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ArisanCategory>('Kantor');
  const [nominal, setNominal] = useState<number>(100000);
  const [totalMembers, setTotalMembers] = useState<number>(10);
  const [drawMethod, setDrawMethod] = useState<DrawMethod>('Acak');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [description, setDescription] = useState('');
  const [initialMembersRaw, setInitialMembersRaw] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Mohon isi Nama Arisan terlebih dahulu.');
      return;
    }
    if (nominal < 10000) {
      setError('Nominal setoran minimal Rp 10.000.');
      return;
    }

    const created = createNewArisan({
      name,
      category,
      nominalPerMember: nominal,
      totalMembers,
      drawMethod,
      startDate,
      description,
      initialMembersRaw,
    });

    onNavigate({ type: 'detail', arisanId: created.id });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header */}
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
          <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">Buat Arisan Baru</h2>
          <p className="text-xs sm:text-sm text-[#56685E]">
            Atur nominal, jumlah anggota, dan metode kocokan transparan
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="relative overflow-hidden rounded-2xl bg-white border border-[#E2ECE5] p-5 sm:p-6 space-y-5 shadow-xs"
      >
        {error && (
          <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {/* Nama Arisan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="nama-arisan" className="block text-sm font-semibold text-[#16221C]">
              Nama Arisan
            </label>
            <input
              id="nama-arisan"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Arisan Kantor"
              className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] px-4 py-3 text-sm text-[#16221C] placeholder:text-[#8A9B91] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="kategori-arisan" className="block text-sm font-semibold text-[#16221C]">
              Kategori
            </label>
            <select
              id="kategori-arisan"
              value={category}
              onChange={(e) => setCategory(e.target.value as ArisanCategory)}
              className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] px-4 py-3 text-sm text-[#16221C] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
            >
              <option value="Keluarga">Keluarga</option>
              <option value="Sahabat">Sahabat</option>
              <option value="Kantor">Kantor</option>
              <option value="Komunitas">Komunitas</option>
            </select>
          </div>
        </div>

        {/* Nominal Setoran */}
        <div className="space-y-2">
          <label htmlFor="nominal-setoran" className="block text-sm font-semibold text-[#16221C]">
            Nominal Setoran
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#56685E]">
              Rp
            </span>
            <input
              id="nominal-setoran"
              type="number"
              min={10000}
              step={10000}
              value={nominal}
              onChange={(e) => setNominal(Number(e.target.value))}
              className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] pl-11 pr-4 py-3 text-sm font-semibold text-[#16221C] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {NOMINAL_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setNominal(preset)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                  nominal === preset
                    ? 'bg-[#0B8E4C] text-white'
                    : 'bg-[#F3F8F4] text-[#3B5245] hover:bg-[#E4F0E7]'
                }`}
              >
                {formatRupiah(preset)}
              </button>
            ))}
          </div>
        </div>

        {/* Jumlah Anggota & Mulai Arisan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="jumlah-anggota" className="block text-sm font-semibold text-[#16221C]">
              Jumlah Anggota
            </label>
            <div className="relative">
              <Users className="w-4 h-4 text-[#6B7F73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="jumlah-anggota"
                value={totalMembers}
                onChange={(e) => setTotalMembers(Number(e.target.value))}
                className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] pl-10 pr-4 py-3 text-sm text-[#16221C] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
              >
                {MEMBER_COUNTS.map((cnt) => (
                  <option key={cnt} value={cnt}>
                    {cnt} anggota ({cnt} putaran)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="mulai-arisan" className="block text-sm font-semibold text-[#16221C]">
              Mulai Arisan (Jatuh Tempo Pertama)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#6B7F73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="mulai-arisan"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] pl-10 pr-4 py-3 text-sm text-[#16221C] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
              />
            </div>
          </div>
        </div>

        {/* Metode Pengundian matching reference */}
        <div className="space-y-2">
          <span className="block text-sm font-semibold text-[#16221C]">Metode Pengundian</span>
          <div className="grid grid-cols-2 gap-3">
            {(['Urut', 'Acak'] as DrawMethod[]).map((method) => {
              const selected = drawMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setDrawMethod(method)}
                  className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors min-h-[48px] cursor-pointer ${
                    selected
                      ? 'border-[#0B8E4C] bg-[#EAF5EE]/70 text-[#08713C]'
                      : 'border-[#DCE8E0] bg-white text-[#35493E] hover:bg-[#F7FAF8]'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      selected ? 'border-[#0B8E4C] bg-[#0B8E4C]' : 'border-[#9BB0A3]'
                    }`}
                  >
                    {selected && <span className="h-2 w-2 rounded-full bg-white" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{method}</p>
                    <p className="text-xs text-[#56685E]">
                      {method === 'Acak'
                        ? 'Kocokan otomatis acak transparan'
                        : 'Giliran berurutan sesuai nomor anggota'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Member Names */}
        <div className="space-y-1.5">
          <label htmlFor="anggota-awal" className="block text-sm font-semibold text-[#16221C]">
            Daftar Nama Anggota (Opsional, pisahkan dengan koma)
          </label>
          <input
            id="anggota-awal"
            type="text"
            value={initialMembersRaw}
            onChange={(e) => setInitialMembersRaw(e.target.value)}
            placeholder="Contoh: Budi Santoso, Dewi Lestari, Rina Aprilia"
            className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] px-4 py-3 text-sm text-[#16221C] placeholder:text-[#8A9B91] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
          />
          <p className="text-xs text-[#56685E]">
            Slot anggota yang belum diisi akan disiapkan otomatis dan dapat diubah kapan saja.
          </p>
        </div>

        {/* Deskripsi (Opsional) */}
        <div className="space-y-1.5">
          <label htmlFor="deskripsi-arisan" className="block text-sm font-semibold text-[#16221C]">
            Deskripsi (Opsional)
          </label>
          <textarea
            id="deskripsi-arisan"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tulis keterangan arisan..."
            className="w-full rounded-xl border border-[#DCE8E0] bg-[#FAFDFB] px-4 py-3 text-sm text-[#16221C] placeholder:text-[#8A9B91] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
          />
        </div>

        {/* Summary Preview */}
        <div className="rounded-xl bg-[#F3F8F4] border border-[#DCE8E0] p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#56685E]">Estimasi Total Dana per Putaran</p>
            <p className="text-lg font-bold text-[#0B8E4C] tabular-nums">
              {formatRupiah(nominal * totalMembers)}
            </p>
          </div>
          <div className="text-xs text-[#56685E] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#0B8E4C]" />
            <span>Notifikasi tagihan bulanan aktif otomatis</span>
          </div>
        </div>

        <button
          type="submit"
          className="w-full rounded-xl bg-[#0B8E4C] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
        >
          Buat Arisan
        </button>

        {/* Botanical Footer matching reference */}
        <div className="pt-2 flex items-center justify-center gap-4 text-center">
          <BotanicalCorner className="w-12 h-10" />
          <p className="text-sm font-semibold text-[#234331] italic">
            Arisan Jadi Lebih Mudah!
          </p>
        </div>
      </form>
    </div>
  );
};
