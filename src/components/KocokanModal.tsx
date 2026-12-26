import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Dices, ShieldCheck, Trophy, X } from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ArisanGroup, RoundDrawRecord } from '../types/arisan';
import { formatRupiah } from '../utils/formatters';
import { MemberAvatar } from './Illustrations';

interface KocokanModalProps {
  arisan: ArisanGroup;
  onClose: () => void;
}

export const KocokanModal: React.FC<KocokanModalProps> = ({ arisan, onClose }) => {
  const { runAutomatedDraw } = useArisan();
  const [phase, setPhase] = useState<'ready' | 'spinning' | 'done'>('ready');
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [drawResult, setDrawResult] = useState<RoundDrawRecord | null>(null);
  const timerRef = useRef<number | null>(null);

  const notYetWon = useMemo(() => arisan.members.filter((m) => !m.hasWon), [arisan.members]);
  const paidEligible = useMemo(
    () => notYetWon.filter((m) => m.paymentStatus === 'paid'),
    [notYetWon]
  );
  const eligiblePool = paidEligible.length > 0 ? paidEligible : notYetWon;
  const payoutTotal = arisan.nominalPerMember * arisan.members.length;

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const startDrawAnimation = () => {
    if (eligiblePool.length === 0 || phase === 'spinning') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || eligiblePool.length === 1) {
      const record = runAutomatedDraw(arisan.id);
      if (record) {
        setDrawResult(record);
        setPhase('done');
      }
      return;
    }

    setPhase('spinning');

    // Determine fair winner index first via secure random / sequential rule, then spin smoothly to it
    let targetIdx = 0;
    if (arisan.drawMethod === 'Urut') {
      const sorted = [...eligiblePool].sort((a, b) => a.orderNumber - b.orderNumber);
      targetIdx = eligiblePool.findIndex((m) => m.id === sorted[0].id);
    } else if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      targetIdx = arr[0] % eligiblePool.length;
    } else {
      targetIdx = Math.floor(Math.random() * eligiblePool.length);
    }

    const totalSteps = 22 + targetIdx;
    let step = 0;

    const tick = () => {
      step += 1;
      setHighlightedIndex(step % eligiblePool.length);

      if (step >= totalSteps) {
        const chosenMember = eligiblePool[targetIdx];
        const record = runAutomatedDraw(arisan.id, chosenMember.id);
        if (record) {
          setDrawResult(record);
          setPhase('done');
        }
        return;
      }

      // Smooth deceleration curve from 55ms up to 220ms
      const progress = step / totalSteps;
      const delay = Math.round(55 + progress * progress * 175);
      timerRef.current = window.setTimeout(tick, delay);
    };

    timerRef.current = window.setTimeout(tick, 60);
  };

  const activeCandidate = eligiblePool[highlightedIndex] || eligiblePool[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kocokan-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 sm:p-6 shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="w-10 h-1.5 rounded-full bg-[#D3E0D7] mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 id="kocokan-title" className="text-lg font-bold text-[#16221C]">
              Kocokan Otomatis · Putaran ke-{arisan.currentRound}
            </h3>
            <p className="text-xs text-[#56685E]">
              {arisan.name} · Metode {arisan.drawMethod} Transparan
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={phase === 'spinning'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] disabled:opacity-40 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drum / Result Stage */}
        <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#EAF5EE] to-[#F6FAF7] border border-[#CBE7D5] p-5 text-center">
          {phase === 'done' && drawResult ? (
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0B8E4C] px-3 py-1 text-xs font-bold text-white">
                <Trophy className="w-3.5 h-3.5" /> Pemenang Putaran ke-{drawResult.round}
              </div>
              <div className="flex justify-center pt-1">
                <MemberAvatar
                  variant={drawResult.winnerAvatar}
                  name={drawResult.winnerName}
                  size={72}
                  className="ring-4 ring-white shadow-md"
                />
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#16221C]">{drawResult.winnerName}</p>
                <p className="text-sm font-bold text-[#0B8E4C] tabular-nums mt-0.5">
                  Dana Arisan: {formatRupiah(drawResult.payoutAmount)}
                </p>
              </div>
              <div className="rounded-xl bg-white border border-[#DCE8E0] p-3 text-left text-xs space-y-1">
                <div className="flex items-center justify-between text-[#56685E]">
                  <span>Kode Verifikasi Transparan</span>
                  <span className="font-mono-num font-semibold text-[#16221C]">
                    {drawResult.verificationCode}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#56685E]">
                  <span>Kandidat Memenuhi Syarat</span>
                  <span className="font-semibold text-[#16221C] tabular-nums">
                    {drawResult.eligibleCount} anggota
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#56685E]">
                  <span>Waktu Pengundian</span>
                  <span className="font-semibold text-[#16221C]">{drawResult.drawnAt}</span>
                </div>
              </div>
            </div>
          ) : activeCandidate ? (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#08713C]">
                {phase === 'spinning'
                  ? 'Mengacak kandidat secara transparan...'
                  : `Total Dana Putaran: ${formatRupiah(payoutTotal)}`}
              </p>
              <div className="flex justify-center">
                <MemberAvatar
                  variant={activeCandidate.avatarVariant}
                  name={activeCandidate.name}
                  size={68}
                  className={`ring-4 ring-white shadow-sm transition-transform duration-100 ${
                    phase === 'spinning' ? 'scale-105' : ''
                  }`}
                />
              </div>
              <div>
                <p className="text-lg font-bold text-[#16221C]">{activeCandidate.name}</p>
                <p className="text-xs text-[#56685E] tabular-nums">
                  Nomor Urut #{activeCandidate.orderNumber} ·{' '}
                  {eligiblePool.length} kandidat berhak ikut undian
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#56685E]">Semua anggota sudah pernah memenangkan arisan ini.</p>
          )}
        </div>

        {/* Transparent Eligible Pool List */}
        {phase !== 'done' && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#16221C] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#0B8E4C]" />
                Daftar Peserta Undian Putaran #{arisan.currentRound}
              </span>
              <span className="text-[#56685E] tabular-nums">
                {paidEligible.length > 0
                  ? `${paidEligible.length} lunas & belum menang`
                  : `${eligiblePool.length} belum menang`}
              </span>
            </div>

            <div className="max-h-40 overflow-y-auto rounded-xl border border-[#E2ECE5] divide-y divide-[#EDF3EE]">
              {eligiblePool.map((m, idx) => {
                const isHighlighted = phase === 'spinning' && idx === highlightedIndex;
                return (
                  <div
                    key={m.id}
                    className={`px-3 py-2 flex items-center justify-between text-xs transition-colors ${
                      isHighlighted ? 'bg-[#0B8E4C] text-white' : 'bg-white text-[#16221C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono-num w-5 text-center opacity-75">
                        #{m.orderNumber}
                      </span>
                      <span className="font-semibold truncate">{m.name}</span>
                    </div>
                    <span
                      className={`shrink-0 font-medium ${
                        isHighlighted
                          ? 'text-white'
                          : m.paymentStatus === 'paid'
                            ? 'text-[#0B8E4C]'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {m.paymentStatus === 'paid' ? 'Sudah bayar' : 'Menunggu'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-5 flex gap-3">
          {phase === 'done' ? (
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Selesai & Umumkan ke Grup
            </button>
          ) : (
            <button
              type="button"
              onClick={startDrawAnimation}
              disabled={phase === 'spinning' || eligiblePool.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              {phase === 'spinning'
                ? 'Sedang Mengocok...'
                : arisan.drawMethod === 'Urut'
                  ? 'Tetapkan Pemenang Urut'
                  : 'Putar Kocokan Otomatis'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
