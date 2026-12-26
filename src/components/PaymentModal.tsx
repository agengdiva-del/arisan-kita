import React, { useState } from 'react';
import { CheckCircle2, CreditCard, QrCode, Smartphone, X } from 'lucide-react';
import { useArisan } from '../context/ArisanContext';
import { ArisanGroup } from '../types/arisan';
import { formatIndonesianDate, formatRupiah } from '../utils/formatters';

interface PaymentModalProps {
  arisan: ArisanGroup;
  onClose: () => void;
  onSuccess?: () => void;
}

const PAYMENT_METHODS = [
  { id: 'Transfer BCA', label: 'Transfer Bank BCA', desc: 'Verifikasi otomatis instan', icon: CreditCard },
  { id: 'QRIS', label: 'QRIS ArisanKita', desc: 'Scan dari semua e-wallet & m-banking', icon: QrCode },
  { id: 'GoPay', label: 'GoPay / OVO / DANA', desc: 'Potong saldo dompet digital', icon: Smartphone },
  { id: 'Transfer Mandiri', label: 'Virtual Account Mandiri', desc: 'Bebas biaya admin bulanan', icon: CreditCard },
];

export const PaymentModal: React.FC<PaymentModalProps> = ({ arisan, onClose, onSuccess }) => {
  const { payMemberContribution } = useArisan();
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS[0].id);
  const [completed, setCompleted] = useState(false);

  const myMember = arisan.members.find((m) => m.isCurrentUser);

  const handleConfirmPay = () => {
    if (!myMember) return;
    payMemberContribution(arisan.id, myMember.id, selectedMethod);
    setCompleted(true);
    if (onSuccess) onSuccess();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
    >
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 sm:p-6 shadow-xl">
        <div className="w-10 h-1.5 rounded-full bg-[#D3E0D7] mx-auto mb-3 sm:hidden" />

        <div className="flex items-center justify-between gap-3">
          <h3 id="payment-modal-title" className="text-lg font-bold text-[#16221C]">
            {completed ? 'Pembayaran Berhasil' : 'Bayar Setoran Arisan'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {completed ? (
          <div className="mt-5 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF5EE] text-[#0B8E4C]">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <p className="text-base font-bold text-[#16221C]">
                Setoran {arisan.name} Lunas!
              </p>
              <p className="text-sm text-[#56685E] mt-1 tabular-nums">
                Nominal {formatRupiah(arisan.nominalPerMember)} untuk Putaran ke-{arisan.currentRound} via{' '}
                {selectedMethod} telah dicatat ke riwayat transaksi & rekapitulasi real-time.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] transition-colors min-h-[48px] cursor-pointer"
            >
              Selesai
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl bg-[#F3F8F4] border border-[#DCE8E0] p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#56685E]">
                  {arisan.name} · Putaran ke-{arisan.currentRound}
                </p>
                <p className="text-xl font-bold text-[#0B8E4C] tabular-nums mt-0.5">
                  {formatRupiah(arisan.nominalPerMember)}
                </p>
              </div>
              <div className="text-right text-xs text-[#56685E]">
                <p>Jatuh tempo</p>
                <p className="font-semibold text-[#16221C] tabular-nums">
                  {formatIndonesianDate(arisan.dueDate)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#16221C]">Pilih Metode Pembayaran</p>
              <div className="space-y-2">
                {PAYMENT_METHODS.map((m) => {
                  const Icon = m.icon;
                  const active = selectedMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMethod(m.id)}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors min-h-[52px] cursor-pointer ${
                        active
                          ? 'border-[#0B8E4C] bg-[#EAF5EE]/70'
                          : 'border-[#DCE8E0] bg-white hover:bg-[#F7FAF8]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                            active ? 'bg-[#0B8E4C] text-white' : 'bg-[#F3F8F4] text-[#35493E]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#16221C]">{m.label}</p>
                          <p className="text-xs text-[#56685E]">{m.desc}</p>
                        </div>
                      </div>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                          active ? 'border-[#0B8E4C] bg-[#0B8E4C]' : 'border-[#9BB0A3]'
                        }`}
                      >
                        {active && <span className="h-2 w-2 rounded-full bg-white" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmPay}
              disabled={!myMember || myMember.paymentStatus === 'paid'}
              className="w-full rounded-xl bg-[#0B8E4C] py-3.5 text-sm font-bold text-white hover:bg-[#08753E] disabled:opacity-50 transition-colors min-h-[48px] cursor-pointer"
            >
              Konfirmasi & Bayar {formatRupiah(arisan.nominalPerMember)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
