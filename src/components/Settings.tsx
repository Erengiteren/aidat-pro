import { useState } from 'react';
import {
  Building2, Save, RotateCcw, Download, Upload, Settings as SettingsIcon,
  User, Phone, MapPin, Hash, Banknote, Layers, Cloud
} from 'lucide-react';
import type { Store } from '../store';
import type { BuildingSettings } from '../types';
import { formatCurrency } from '../utils/helpers';
import { saveToFirebase } from '../firebase';

interface Props {
  store: Store;
}

export default function Settings({ store }: Props) {
  const { settings, updateSettings, resetAllData, residents, dues, expenses } = store;
  const [form, setForm] = useState<BuildingSettings>(settings);
  const [saved, setSaved] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [firebaseMsg, setFirebaseMsg] = useState('');

  const handleSave = () => {
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleExport = () => {
    const data = {
      settings: form,
      residents: store.residents,
      dues: store.dues,
      expenses: store.expenses,
      announcements: store.announcements,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aidatpro_yedek_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string);
          if (data.settings) updateSettings(data.settings);
          if (data.residents) {
            data.residents.forEach((r: any) => store.addResident(r));
          }
          alert('Veriler başarıyla yüklendi!');
        } catch {
          alert('Dosya okunamadı!');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  // Stats
  const initialBalance = form.initialBalance || 0;
  const totalCollected = dues.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const totalDebtCollected = store.debts.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const totalIncome = totalCollected + totalDebtCollected;
  const totalDebt = dues.filter(d => !d.isPaid).reduce((sum, d) => sum + d.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  const currentBalance = initialBalance + totalIncome - totalExpense;

  return (
    <div className="pb-4 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-br from-gray-700 to-gray-900 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <SettingsIcon size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Ayarlar</h2>
            <p className="text-gray-300 text-sm">Bina bilgileri ve yönetim</p>
          </div>
        </div>
      </div>

      {/* Building Info Form */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Building2 size={18} className="text-blue-500" /> Bina Bilgileri
        </h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <Building2 size={12} /> Bina Adı
            </label>
            <input
              type="text"
              value={form.buildingName}
              onChange={e => setForm({ ...form, buildingName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <MapPin size={12} /> Adres
            </label>
            <textarea
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                <Layers size={12} /> Toplam Kat
              </label>
              <input
                type="number"
                value={form.totalFloors}
                onChange={e => setForm({ ...form, totalFloors: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
                <Hash size={12} /> Toplam Daire
              </label>
              <input
                type="number"
                value={form.totalApartments}
                onChange={e => setForm({ ...form, totalApartments: Number(e.target.value) })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <Banknote size={12} /> Aylık Aidat Tutarı (₺)
            </label>
            <input
              type="number"
              value={form.monthlyDues}
              onChange={e => setForm({ ...form, monthlyDues: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <Banknote size={12} /> 2025 Devir Bakiyesi (₺)
            </label>
            <input
              type="number"
              value={form.initialBalance || 0}
              onChange={e => setForm({ ...form, initialBalance: Number(e.target.value) })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <p className="text-[10px] text-gray-400 mt-1">2025 yılından devreden kasa bakiyesi</p>
          </div>
        </div>
      </div>

      {/* Manager Info */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
          <User size={18} className="text-emerald-500" /> Yönetici Bilgileri
        </h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <User size={12} /> Yönetici Adı
            </label>
            <input
              type="text"
              value={form.managerName}
              onChange={e => setForm({ ...form, managerName: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 flex items-center gap-1">
              <Phone size={12} /> Telefon
            </label>
            <input
              type="tel"
              value={form.managerPhone}
              onChange={e => setForm({ ...form, managerPhone: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <button
        onClick={handleSave}
        className={`w-full py-3.5 rounded-xl font-medium text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 ${
          saved ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white'
        }`}
      >
        <Save size={18} /> {saved ? 'Kaydedildi ✓' : 'Ayarları Kaydet'}
      </button>

      {/* Statistics */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">📊 Genel İstatistikler (2026)</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-600">Kayıtlı Daire</span>
            <span className="font-bold text-gray-800">{residents.length}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-600">2025 Devir Bakiyesi</span>
            <span className="font-bold text-blue-600">{formatCurrency(initialBalance)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-600">2026 Toplam Tahsilat</span>
            <span className="font-bold text-emerald-600">{formatCurrency(totalIncome)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-600">Bekleyen Aidat Borcu</span>
            <span className="font-bold text-red-600">{formatCurrency(totalDebt)}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-50">
            <span className="text-sm text-gray-600">2026 Toplam Gider</span>
            <span className="font-bold text-purple-600">{formatCurrency(totalExpense)}</span>
          </div>
          <div className="flex justify-between items-center py-2 bg-emerald-50 rounded-lg px-3 -mx-3">
            <span className="text-sm text-gray-700 font-medium">Mevcut Kasa Bakiyesi</span>
            <span className={`font-bold text-lg ${currentBalance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
              {formatCurrency(currentBalance)}
            </span>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-4">💾 Veri Yönetimi</h3>
        <div className="space-y-2">
          <button
            onClick={() => {
              saveToFirebase('residents', store.residents);
              saveToFirebase('dues', store.dues);
              saveToFirebase('expenses', store.expenses);
              saveToFirebase('announcements', store.announcements);
              saveToFirebase('settings', store.settings);
              saveToFirebase('debts', store.debts);
              setFirebaseMsg('✅ Tüm veriler Firebase\'e yedeklendi!');
              setTimeout(() => setFirebaseMsg(''), 3000);
            }}
            className="w-full py-3 bg-orange-50 text-orange-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:bg-orange-100 transition-colors"
          >
            <Cloud size={16} /> Firebase'e Yedekle
          </button>
          {firebaseMsg && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-xs text-emerald-700 font-medium">
              {firebaseMsg}
            </div>
          )}
          <button
            onClick={handleExport}
            className="w-full py-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:bg-blue-100 transition-colors"
          >
            <Download size={16} /> Verileri Dışa Aktar (JSON)
          </button>
          <button
            onClick={handleImport}
            className="w-full py-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:bg-emerald-100 transition-colors"
          >
            <Upload size={16} /> Verileri İçe Aktar
          </button>
          <button
            onClick={() => setShowReset(true)}
            className="w-full py-3 bg-red-50 text-red-700 rounded-xl text-sm font-medium flex items-center justify-center gap-2 active:bg-red-100 transition-colors"
          >
            <RotateCcw size={16} /> Tüm Verileri Sıfırla
          </button>
        </div>
      </div>

      {/* Reset Confirm */}
      {showReset && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-6" onClick={() => setShowReset(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm" onClick={e => e.stopPropagation()}>
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RotateCcw size={28} className="text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Emin misiniz?</h3>
              <p className="text-sm text-gray-500 mb-6">
                Tüm veriler silinecek ve örnek verilerle değiştirilecek. Bu işlem geri alınamaz.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowReset(false)}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl text-sm font-medium"
                >
                  İptal
                </button>
                <button
                  onClick={() => { resetAllData(); setShowReset(false); setForm(store.settings); }}
                  className="flex-1 py-3 bg-red-500 text-white rounded-xl text-sm font-medium"
                >
                  Sıfırla
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* App Info */}
      <div className="text-center py-4">
        <p className="text-xs text-gray-400">Aidat Pro v1.0</p>
        <p className="text-xs text-gray-300">Bina Aidat Yönetim Sistemi</p>
      </div>
    </div>
  );
}
