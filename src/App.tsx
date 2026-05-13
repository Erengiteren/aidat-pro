import { useState, useEffect } from 'react';
import {
  LayoutDashboard, Users, CreditCard, Receipt, Megaphone, Settings,
  Building2, ShieldCheck, Eye, LogOut, ArrowRight, FileText
} from 'lucide-react';
import { useStore } from './store';
import type { TabType, UserRole } from './types';
import Dashboard from './components/Dashboard';
import Residents from './components/Residents';
import Dues from './components/Dues';
import Debts from './components/Debts';
import Expenses from './components/Expenses';
import Announcements from './components/Announcements';
import SettingsPage from './components/Settings';

const adminTabs: { id: TabType; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Ana', icon: LayoutDashboard },
  { id: 'residents', label: 'Daire', icon: Users },
  { id: 'dues', label: 'Aidat', icon: CreditCard },
  { id: 'debts', label: 'Borç', icon: FileText },
  { id: 'expenses', label: 'Gider', icon: Receipt },
  { id: 'announcements', label: 'Duyuru', icon: Megaphone },
  { id: 'settings', label: 'Ayar', icon: Settings },
];

const viewerTabs: { id: TabType; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Ana Sayfa', icon: LayoutDashboard },
  { id: 'debts', label: 'Borçlar', icon: FileText },
  { id: 'expenses', label: 'Giderler', icon: Receipt },
  { id: 'announcements', label: 'Duyurular', icon: Megaphone },
];

/* ─── Admin credentials ─── */
const ADMIN_EMAIL = 'eren';
const ADMIN_PASSWORD = 'Regula9351';

/* ─── Welcome / Role Selection Screen ─── */
function WelcomeScreen({ onSelectRole }: { onSelectRole: (role: UserRole) => void }) {
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleAdminLogin = () => {
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setError('');
      onSelectRole('admin');
    } else {
      setError('E-posta veya şifre hatalı!');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAdminLogin();
  };

  // Admin login form
  if (showLogin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm animate-fade-in">
          {/* Back + Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg border border-white/20">
              <ShieldCheck size={32} className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-white mb-1">Yönetici Girişi</h1>
            <p className="text-blue-200 text-sm">Devam etmek için giriş yapın</p>
          </div>

          {/* Login Form */}
          <div className="bg-white rounded-2xl p-6 shadow-xl space-y-4">
            {/* Email */}
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1.5 block">E-posta Adresi</label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setError(''); }}
                  onKeyDown={handleKeyDown}
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="E-posta adresiniz"
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-sm font-medium text-gray-600 mb-1.5 block">Şifre</label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  onKeyDown={handleKeyDown}
                  className="w-full pl-11 pr-12 py-3.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="Şifreniz"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" x2="23" y1="1" y2="23"/></svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl border border-red-200">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
                <span className="text-sm text-red-600">{error}</span>
              </div>
            )}

            {/* Login Button */}
            <button
              onClick={handleAdminLogin}
              className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold text-sm shadow-lg active:scale-[0.97] transition-transform flex items-center justify-center gap-2"
            >
              <ShieldCheck size={18} /> Giriş Yap
            </button>
          </div>

          {/* Back link */}
          <button
            onClick={() => { setShowLogin(false); setEmail(''); setPassword(''); setError(''); }}
            className="w-full mt-4 py-3 text-blue-200 text-sm font-medium flex items-center justify-center gap-2 active:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            Geri Dön
          </button>
        </div>
      </div>
    );
  }

  // Role selection screen
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-white/15 rounded-3xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm border border-white/20">
            <Building2 size={40} className="text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-white mb-1">Aidat Pro</h1>
          <p className="text-blue-200 text-sm">Bina Aidat Yönetim Sistemi</p>
        </div>

        {/* Role Cards */}
        <div className="space-y-4">
          {/* Admin Card */}
          <button
            onClick={() => setShowLogin(true)}
            className="w-full bg-white rounded-2xl p-5 shadow-xl text-left active:scale-[0.98] transition-transform group"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center shadow-lg shrink-0">
                <ShieldCheck size={28} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-gray-800">Yönetici Girişi</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Tüm yetkilere sahip tam erişim. E-posta ve şifre ile giriş yapın.
                </p>
              </div>
              <ArrowRight size={20} className="text-gray-300 group-hover:text-blue-500 transition-colors shrink-0" />
            </div>
          </button>

          {/* Viewer Card */}
          <button
            onClick={() => onSelectRole('viewer')}
            className="w-full bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 text-left active:scale-[0.98] transition-transform group"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shrink-0">
                <Eye size={28} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-bold text-white">Site Sakini Girişi</h3>
                <p className="text-xs text-blue-200 mt-0.5">
                  Sadece görüntüleme. Ana sayfa, giderler ve duyuruları inceleyin.
                </p>
              </div>
              <ArrowRight size={20} className="text-white/40 group-hover:text-white transition-colors shrink-0" />
            </div>
          </button>
        </div>

        <p className="text-center text-blue-300/60 text-[10px] mt-8">Aidat Pro v1.0 · Bina Aidat Yönetimi</p>
      </div>
    </div>
  );
}

/* ─── Main App ─── */
export default function App() {
  const store = useStore();
  const [role, setRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem('aidatpro_role');
    return saved === 'admin' || saved === 'viewer' ? saved : null;
  });
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectRole = (r: UserRole) => {
    localStorage.setItem('aidatpro_role', r);
    setRole(r);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('aidatpro_role');
    setRole(null);
    setActiveTab('dashboard');
  };

  // Loading Screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <Building2 size={40} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Aidat Pro</h1>
          <p className="text-blue-200 text-sm">Bina Aidat Yönetimi</p>
          <div className="mt-6 flex justify-center gap-1">
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-white/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
        </div>
      </div>
    );
  }

  // Role Selection
  if (!role) {
    return <WelcomeScreen onSelectRole={handleSelectRole} />;
  }

  const isAdmin = role === 'admin';
  const tabs = isAdmin ? adminTabs : viewerTabs;

  const tabTitles: Record<TabType, string> = {
    dashboard: 'Ana Sayfa',
    residents: 'Sakinler',
    dues: 'Aidat Takibi',
    debts: 'Borçlandırma',
    expenses: 'Giderler',
    announcements: 'Duyurular',
    settings: 'Ayarlar',
  };

  return (
    <div className="min-h-screen bg-gray-50 max-w-lg mx-auto relative">
      {/* Status bar area */}
      <div className={`h-2 ${isAdmin ? 'bg-gradient-to-r from-blue-700 to-blue-800' : 'bg-gradient-to-r from-emerald-600 to-teal-700'}`} />

      {/* Header */}
      <header className={`px-5 pb-4 pt-2 sticky top-0 z-40 ${isAdmin ? 'bg-gradient-to-r from-blue-700 to-blue-800' : 'bg-gradient-to-r from-emerald-600 to-teal-700'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <Building2 size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-tight">{tabTitles[activeTab]}</h1>
              <p className={`text-[10px] ${isAdmin ? 'text-blue-200' : 'text-emerald-200'}`}>
                {store.settings.buildingName} · {isAdmin ? '👑 Yönetici' : '👤 Sakin'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right mr-1">
              <p className="text-white text-xs font-medium">
                {new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })}
              </p>
              <p className={`text-[10px] ${isAdmin ? 'text-blue-200' : 'text-emerald-200'}`}>
                {new Date().toLocaleDateString('tr-TR', { weekday: 'short' })}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center active:bg-white/25 transition-colors"
              title="Çıkış"
            >
              <LogOut size={15} className="text-white" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="px-4 pt-4 pb-24 animate-fade-in" key={activeTab}>
        {activeTab === 'dashboard' && <Dashboard store={store} setActiveTab={setActiveTab} role={role} />}
        {activeTab === 'residents' && isAdmin && <Residents store={store} />}
        {activeTab === 'dues' && isAdmin && <Dues store={store} />}
        {activeTab === 'debts' && <Debts store={store} role={role} />}
        {activeTab === 'expenses' && <Expenses store={store} role={role} />}
        {activeTab === 'announcements' && <Announcements store={store} role={role} />}
        {activeTab === 'settings' && isAdmin && <SettingsPage store={store} />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-bottom z-50">
        <div className="max-w-lg mx-auto flex">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex flex-col items-center py-2 pt-3 transition-all relative ${
                  isActive ? (isAdmin ? 'text-blue-600' : 'text-emerald-600') : 'text-gray-400'
                }`}
              >
                {isActive && (
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full ${isAdmin ? 'bg-blue-600' : 'bg-emerald-600'}`} />
                )}
                <div className={`p-1 rounded-lg transition-all ${isActive ? (isAdmin ? 'bg-blue-50' : 'bg-emerald-50') : ''}`}>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                </div>
                <span className={`text-[10px] mt-0.5 ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
