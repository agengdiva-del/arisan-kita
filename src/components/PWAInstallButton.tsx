import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#CBE7D5] bg-[#EAF5EE] px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#08713C] hover:bg-[#D9EFE1] transition-colors whitespace-nowrap min-h-[42px] cursor-pointer ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>{compact ? 'Pasang App' : 'Pasang ke Layar Utama'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCE8E0] bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#16221C] hover:bg-[#F3F8F4] transition-colors whitespace-nowrap min-h-[42px] cursor-pointer ${className}`}
        >
          <Share className="w-4 h-4 shrink-0 text-[#0B8E4C]" />
          <span>{compact ? 'Pasang iOS' : 'Pasang di iPhone / iPad'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white border border-[#DCE8E0] p-5 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#EDF3EE]">
                <h3 className="text-base font-bold text-[#16221C]">Pasang ArisanKita di iOS</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#56685E] hover:bg-[#F3F8F4] cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="mt-3 text-sm text-[#4A5D52] leading-relaxed">
                1. Ketuk tombol <strong>Bagikan (Share)</strong> di toolbar Safari.
                <br />
                2. Gulir ke bawah lalu pilih <strong>Tambahkan ke Layar Utama</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 w-full rounded-xl bg-[#0B8E4C] py-3 text-sm font-bold text-white hover:bg-[#08753E] min-h-[44px] cursor-pointer"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
