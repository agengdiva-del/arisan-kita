import React, { useMemo, useState } from 'react';
import { ArrowRight, PlusSquare, Search, Users } from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ActiveView, ArisanCategory } from '../types/arisan';
import { formatIndonesianDate, formatRupiah } from '../utils/formatters';
import { GroupIllustration } from './Illustrations';

interface KatalogViewProps {
  onNavigate: (view: ActiveView) => void;
}

type FilterOption = 'Semua' | ArisanCategory;

export const KatalogView: React.FC<KatalogViewProps> = ({ onNavigate }) => {
  const { arisans, joinCatalogArisan } = useArisan();
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [justJoinedId, setJustJoinedId] = useState<string | null>(null);

  const categories: FilterOption[] = ['Semua', 'Keluarga', 'Sahabat', 'Kantor', 'Komunitas'];

  const filtered = useMemo(() => {
    return arisans.filter((item) => {
      const matchesCat = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [arisans, selectedCategory, searchQuery]);

  const handleJoin = (id: string) => {
    joinCatalogArisan(id);
    setJustJoinedId(id);
    setTimeout(() => setJustJoinedId(null), 3000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#16221C]">Katalog Arisan</h2>
          <p className="text-xs sm:text-sm text-[#56685E]">
            Gabung grup arisan terpercaya atau buat kelompok arisan baru
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate({ type: 'buat' })}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#08753E] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
        >
          <PlusSquare className="w-4 h-4" />
          Buat Arisan Baru
        </button>
      </div>

      {/* Filter Tabs + Search matching reference */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0B8E4C] text-white shadow-xs'
                    : 'bg-white text-[#4A5D52] border border-[#DCE8E0] hover:bg-[#EAF5EE]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#6B7F73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama arisan..."
            className="w-full rounded-xl border border-[#DCE8E0] bg-white pl-10 pr-4 py-2.5 text-sm text-[#16221C] placeholder:text-[#7E9085] focus:outline-none focus:ring-2 focus:ring-[#0B8E4C]/25 focus:border-[#0B8E4C]"
          />
        </div>
      </div>

      {justJoinedId && (
        <div className="rounded-xl bg-[#EAF5EE] border border-[#A7DFBE] px-4 py-3 text-sm text-[#08713C] font-medium flex items-center justify-between gap-2">
          <span>Berhasil bergabung ke grup arisan! Anda dapat melihat detail & melakukan setoran.</span>
          <button
            type="button"
            onClick={() => onNavigate({ type: 'detail', arisanId: justJoinedId })}
            className="text-xs font-bold underline whitespace-nowrap cursor-pointer"
          >
            Buka Detail
          </button>
        </div>
      )}

      {/* Arisan Catalog List matching reference */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2ECE5] p-8 text-center">
          <Users className="w-10 h-10 text-[#92A69A] mx-auto" />
          <p className="mt-2 text-sm font-semibold text-[#16221C]">Arisan tidak ditemukan</p>
          <p className="mt-1 text-xs text-[#56685E]">
            Coba kata kunci lain atau buat kelompok arisan baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((group) => {
            const paidCount = group.members.filter((m) => m.paymentStatus === 'paid').length;
            return (
              <div
                key={group.id}
                className="rounded-2xl bg-white border border-[#E2ECE5] p-4 flex items-center justify-between gap-3 hover:border-[#0B8E4C]/40 transition-colors"
              >
                <div
                  onClick={() => onNavigate({ type: 'detail', arisanId: group.id })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate({ type: 'detail', arisanId: group.id });
                    }
                  }}
                  className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
                >
                  <GroupIllustration variant={group.illustrationVariant} size={60} />
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-[#16221C] truncate">{group.name}</h3>
                    <p className="text-sm font-semibold text-[#16221C] tabular-nums mt-0.5">
                      {formatRupiah(group.nominalPerMember)}{' '}
                      <span className="font-normal text-[#56685E]">/ orang</span>
                    </p>
                    <p className="text-xs text-[#56685E] tabular-nums mt-0.5">
                      {group.totalMembers} anggota · Putaran {group.currentRound}/{group.totalRounds} ·{' '}
                      {paidCount} lunas
                    </p>
                    <p className="text-xs text-[#6B7F73] mt-0.5 truncate">
                      Jatuh tempo {formatIndonesianDate(group.dueDate)}
                    </p>
                  </div>
                </div>

                {group.isJoined ? (
                  <button
                    type="button"
                    onClick={() => onNavigate({ type: 'detail', arisanId: group.id })}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#EAF5EE] text-[#0B8E4C] border border-[#CBE7D5] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-[#D9EFE1] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                  >
                    Buka <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleJoin(group.id)}
                    className="rounded-xl bg-[#0B8E4C] text-white px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-[#08753E] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
                  >
                    Gabung
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
