import React, { useEffect, useState } from 'react';
import {
  Bell,
  Home,
  LayoutGrid,
  MessageSquare,
  PlusSquare,
  ReceiptText,
  User,
} from 'lucide-react';
import { BerandaView } from './components/BerandaView';
import { BuatArisanView } from './components/BuatArisanView';
import { DetailArisanView } from './components/DetailArisanView';
import { ArisanKitaLogo, MemberAvatar } from './components/Illustrations';
import { KatalogView } from './components/KatalogView';
import { NotifikasiView } from './components/NotifikasiView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PaymentModal } from './components/PaymentModal';
import { PesanView } from './components/PesanView';
import { ProfilView } from './components/ProfilView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TransaksiView } from './components/TransaksiView';
import { ArisanProvider, useArisan } from './context/ArisanContext';
import { ActiveView, MainTab } from './types/arisan';

const AppShell: React.FC = () => {
  const { arisans, profile, unreadNotificationCount, realTimeSummary } = useArisan();
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'tab', tab: 'beranda' });
  const [quickPayArisanId, setQuickPayArisanId] = useState<string | null>(null);

  const quickPayArisan = quickPayArisanId
    ? arisans.find((g) => g.id === quickPayArisanId) || null
    : null;

  const currentTab: MainTab | null =
    activeView.type === 'tab' ? activeView.tab : null;

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (quickPayArisanId) {
        setQuickPayArisanId(null);
        return;
      }
      if (event.state && event.state.view) {
        setActiveView(event.state.view as ActiveView);
      } else {
        setActiveView({ type: 'tab', tab: 'beranda' });
      }
    };
    window.addEventListener('popstate', handlePopState);
    if (!window.history.state?.view) {
      window.history.replaceState({ view: { type: 'tab', tab: 'beranda' } }, '');
    }
    return () => window.removeEventListener('popstate', handlePopState);
  }, [quickPayArisanId]);

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    if (typeof window !== 'undefined' && window.history?.pushState) {
      window.history.pushState({ view }, '');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'beranda', label: 'Beranda', icon: Home },
    { id: 'arisan', label: 'Arisan', icon: LayoutGrid },
    { id: 'transaksi', label: 'Transaksi', icon: ReceiptText },
    { id: 'pesan', label: 'Pesan', icon: MessageSquare },
    { id: 'profil', label: 'Profil', icon: User },
  ];

  const renderMainContent = () => {
    if (activeView.type === 'detail') {
      return (
        <DetailArisanView
          arisanId={activeView.arisanId}
          onNavigate={navigateTo}
        />
      );
    }
    if (activeView.type === 'buat') {
      return <BuatArisanView onNavigate={navigateTo} />;
    }
    if (activeView.type === 'notifikasi') {
      return (
        <NotifikasiView
          onNavigate={navigateTo}
          onQuickPay={(id) => setQuickPayArisanId(id)}
        />
      );
    }

    switch (activeView.tab) {
      case 'arisan':
        return <KatalogView onNavigate={navigateTo} />;
      case 'transaksi':
        return <TransaksiView />;
      case 'pesan':
        return <PesanView />;
      case 'profil':
        return <ProfilView />;
      case 'beranda':
      default:
        return (
          <BerandaView
            onNavigate={navigateTo}
            onQuickPay={(id) => setQuickPayArisanId(id)}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F6F3] text-[#16221C] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#DCE8E0] sticky top-0 h-screen no-print">
        {/* Brand Header */}
        <div className="bg-[#0B8E4C] px-5 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white p-1.5 shadow-xs">
              <ArisanKitaLogo size={32} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-none">ArisanKita</h1>
              <p className="text-[11px] text-white/85 mt-1">Bersama, Semua Bisa</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3.5 space-y-1 overflow-y-auto" aria-label="Navigasi Utama">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo({ type: 'tab', tab: item.id })}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#EAF5EE] text-[#08713C]'
                    : 'text-[#4A5D52] hover:bg-[#F4F8F5] hover:text-[#16221C]'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#0B8E4C]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => navigateTo({ type: 'notifikasi' })}
            className={`w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeView.type === 'notifikasi'
                ? 'bg-[#EAF5EE] text-[#08713C]'
                : 'text-[#4A5D52] hover:bg-[#F4F8F5] hover:text-[#16221C]'
            }`}
          >
            <span className="flex items-center gap-3">
              <Bell
                className={`w-4 h-4 shrink-0 ${
                  activeView.type === 'notifikasi' ? 'text-[#0B8E4C]' : ''
                }`}
              />
              <span>Notifikasi</span>
            </span>
            {unreadNotificationCount > 0 && (
              <span className="rounded-full bg-[#D97706] px-2 py-0.5 text-[11px] font-bold text-white tabular-nums">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          <div className="pt-3 space-y-2">
            <button
              type="button"
              onClick={() => navigateTo({ type: 'buat' })}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0B8E4C] px-4 py-3 text-sm font-bold text-white hover:bg-[#08753E] transition-colors cursor-pointer"
            >
              <PlusSquare className="w-4 h-4" />
              <span>Buat Arisan Baru</span>
            </button>
            <PWAInstallButton compact className="w-full" />
          </div>
        </nav>

        {/* Sidebar Bottom User Summary */}
        <div className="p-3.5 border-t border-[#EDF3EE]">
          <button
            type="button"
            onClick={() => navigateTo({ type: 'tab', tab: 'profil' })}
            className="w-full flex items-center gap-3 rounded-xl p-2 hover:bg-[#F4F8F5] transition-colors text-left cursor-pointer"
          >
            <MemberAvatar variant="sinta" name={profile.name} size={36} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#16221C] truncate">{profile.name}</p>
              <p className="text-[11px] text-[#56685E] tabular-nums">
                {realTimeSummary.totalActiveGroups} arisan aktif
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header matching reference */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0B8E4C] text-white px-4 pt-safe shadow-xs no-print">
        <div className="h-12 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigateTo({ type: 'tab', tab: 'beranda' })}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="rounded-lg bg-white p-1">
              <ArisanKitaLogo size={22} />
            </div>
            <div>
              <span className="text-sm font-extrabold tracking-tight block leading-none">
                ArisanKita
              </span>
              <span className="text-[10px] text-white/85 block leading-tight">
                Bersama, Semua Bisa
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigateTo({ type: 'notifikasi' })}
            className="relative flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            aria-label="Notifikasi"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[10px] font-bold text-white tabular-nums">
                {unreadNotificationCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 min-w-0 px-4 py-4 sm:px-6 sm:py-6 pb-24 lg:pb-8">
        <div className="max-w-6xl mx-auto">{renderMainContent()}</div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar matching reference */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCE8E0] pb-safe no-print"
        aria-label="Navigasi Bawah"
      >
        <div className="h-14 grid grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo({ type: 'tab', tab: item.id })}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors cursor-pointer ${
                  isActive ? 'text-[#0B8E4C]' : 'text-[#5E7065] hover:text-[#16221C]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5 tracking-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />

      {/* Quick Payment Modal triggered from Beranda or Notifikasi */}
      {quickPayArisan && (
        <PaymentModal
          arisan={quickPayArisan}
          onClose={() => setQuickPayArisanId(null)}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <ArisanProvider>
      <AppShell />
    </ArisanProvider>
  );
}
