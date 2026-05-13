import { useState } from 'react';
import {
  X, Check, Trash2, Users, AlertCircle, Calendar,
  CreditCard, Home, UserCheck, User, FileText, CheckCircle2
} from 'lucide-react';
import type { Store } from '../store';
import type { DebtRecord, DebtType, Resident, UserRole } from '../types';
import { formatCurrency, formatDate, generateId, MONTHS, PAYMENT_METHODS } from '../utils/helpers';

interface Props {
  store: Store;
  role: UserRole;
}

const DEBT_TYPES: Record<DebtType, { label: string; emoji: string }> = {
  dues: { label: 'Aidat', emoji: '💰' },
  fixture: { label: 'Demirbaş', emoji: '🪑' },
  maintenance: { label: 'Bina Bakım', emoji: '🔧' },
};

// Her daire için seçim + ödeme sorumlusu
interface ResidentSelection {
  residentId: string;
  selected: boolean;
  paysOwner: boolean; // true = mülk sahibi öder, false = kiracı öder
}

export default function Debts({ store, role }: Props) {
  const { residents, debts, addBulkDebts, updateDebt, deleteDebt, addAnnouncement, addExpense } = store;
  const isAdmin = role === 'admin';
  const [activeView, setActiveView] = useState<'unpaid' | 'paid'>('unpaid');
  const [showBulkForm, setShowBulkForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [showPaymentDetail, setShowPaymentDetail] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'eft' | 'other'>('cash');

  // Bulk form
  const [bulkType, setBulkType] = useState<DebtType>('dues');
  const [bulkDesc, setBulkDesc] = useState('');
  const [bulkAmount, setBulkAmount] = useState(0);
  const [bulkDebtDate, setBulkDebtDate] = useState(new Date().toISOString().split('T')[0]);
  const [bulkDueDate, setBulkDueDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [residentSelections, setResidentSelections] = useState<ResidentSelection[]>(
    residents.map(r => ({ residentId: r.id, selected: false, paysOwner: r.isOwner }))
  );

  const resetBulkForm = () => {
    setBulkType('dues');
    setBulkDesc('');
    setBulkAmount(0);
    setBulkDebtDate(new Date().toISOString().split('T')[0]);
    setBulkDueDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setResidentSelections(residents.map(r => ({ residentId: r.id, selected: false, paysOwner: r.isOwner })));
  };

  const getResidentDebts = (residentId: string) => debts.filter(d => d.residentId === residentId && !d.isPaid);
  const getTotalDebt = (residentId: string) => getResidentDebts(residentId).reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  const totalUnpaidDebts = debts.filter(d => !d.isPaid).reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);
  const totalPaidDebts = debts.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const paidDebts = debts.filter(d => d.isPaid).sort((a, b) => new Date(b.paidDate || '').getTime() - new Date(a.paidDate || '').getTime());
  const unpaidDebts = debts.filter(d => !d.isPaid).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const selectedCount = residentSelections.filter(s => s.selected).length;

  const handleSelectAll = () => {
    const allSelected = residentSelections.every(s => s.selected);
    setResidentSelections(prev => prev.map(s => ({ ...s, selected: !allSelected })));
  };

  const toggleResident = (id: string) => {
    setResidentSelections(prev => prev.map(s => s.residentId === id ? { ...s, selected: !s.selected } : s));
  };



  const handleBulkSubmit = () => {
    const selected = residentSelections.filter(s => s.selected);
    if (selected.length === 0 || bulkAmount <= 0 || !bulkDesc.trim()) return;

    const newDebts: DebtRecord[] = selected.map(sel => ({
      id: generateId(),
      residentId: sel.residentId,
      type: bulkType,
      description: bulkDesc,
      amount: bulkAmount,
      paidAmount: 0,
      isPaid: false,
      debtDate: bulkDebtDate,
      dueDate: bulkDueDate,
      paidDate: null,
      paymentMethod: null,
      targetOwner: sel.paysOwner,
      responsibleLabel: sel.paysOwner ? 'Mülk Sahibi Öder' : 'Kiracı Öder',
    }));

    addBulkDebts(newDebts);

    // Otomatik gider
    const typeInfo = DEBT_TYPES[bulkType];
    addExpense({
      id: generateId(),
      category: bulkType === 'maintenance' ? 'repair' : bulkType === 'fixture' ? 'other' : 'management',
      description: `${typeInfo.emoji} ${bulkDesc} (${selected.length} daire)`,
      amount: selected.length * bulkAmount,
      date: bulkDebtDate,
      paidBy: 'Toplu Borçlandırma',
      receiptNote: `${typeInfo.label} - ${selected.length} daire x ${formatCurrency(bulkAmount)}`,
    });

    // Otomatik duyuru
    const dueDateObj = new Date(bulkDueDate);
    const dueDateStr = `${dueDateObj.getDate()} ${MONTHS[dueDateObj.getMonth()]} ${dueDateObj.getFullYear()}`;
    const ownerCount = selected.filter(s => s.paysOwner).length;
    const tenantCount = selected.filter(s => !s.paysOwner).length;
    let payerInfo = '';
    if (ownerCount > 0 && tenantCount > 0) payerInfo = `👥 ${ownerCount} mülk sahibi, ${tenantCount} kiracı`;
    else if (ownerCount > 0) payerInfo = `👥 Borç Sahibi: Mülk Sahipleri`;
    else payerInfo = `👥 Borç Sahibi: Kiracılar`;

    addAnnouncement({
      id: generateId(),
      title: `${typeInfo.emoji} Yeni ${typeInfo.label} Borçlandırması`,
      content: `${selected.length} daireye ${typeInfo.label.toLowerCase()} borcu tanımlandı.\n\n📋 Açıklama: ${bulkDesc}\n💰 Tutar: ${formatCurrency(bulkAmount)}\n📅 Son Ödeme: ${dueDateStr}\n${payerInfo}\n\nToplam borçlandırma: ${formatCurrency(selected.length * bulkAmount)}`,
      date: new Date().toISOString().split('T')[0],
      priority: 'high',
    });

    setShowBulkForm(false);
    resetBulkForm();
  };

  const handleMarkPaid = (debt: DebtRecord) => {
    updateDebt({ ...debt, isPaid: true, paidAmount: debt.amount, paidDate: new Date().toISOString().split('T')[0], paymentMethod });
    setShowPaymentDetail(null);
    setPaymentMethod('cash');
  };

  const handleMarkUnpaid = (debt: DebtRecord) => {
    updateDebt({ ...debt, isPaid: false, paidAmount: 0, paidDate: null, paymentMethod: null });
  };

  const getResident = (id: string): Resident | undefined => residents.find(r => r.id === id);

  // ─── Card renderer ───
  const renderDebtCard = (debt: DebtRecord, isPaidView: boolean) => {
    const resident = getResident(debt.residentId);
    const typeInfo = DEBT_TYPES[debt.type];
    const isOverdue = !debt.isPaid && new Date(debt.dueDate) < new Date();
    const isOwnerPaying = debt.targetOwner;
    const residentIsOwner = resident?.isOwner ?? true;
    const mismatch = isOwnerPaying !== residentIsOwner; // kiracı dairesinde mülk sahibi öder veya tersi

    return (
      <div key={debt.id} className={`bg-white rounded-xl p-4 shadow-sm border ${isPaidView ? 'border-emerald-100' : isOverdue ? 'border-red-300 bg-red-50' : 'border-gray-100'}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-lg ${isPaidView ? 'bg-emerald-100' : debt.type === 'dues' ? 'bg-blue-100' : debt.type === 'fixture' ? 'bg-purple-100' : 'bg-orange-100'}`}>
              {isPaidView ? <CheckCircle2 size={20} className="text-emerald-600" /> : typeInfo.emoji}
            </div>
            <div>
              <h4 className="font-semibold text-sm text-gray-800">{resident?.name || 'Bilinmiyor'}</h4>
              <p className="text-xs text-gray-500">Daire {resident?.apartment}</p>
              <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${debt.type === 'dues' ? 'bg-blue-100 text-blue-700' : debt.type === 'fixture' ? 'bg-purple-100 text-purple-700' : 'bg-orange-100 text-orange-700'}`}>{typeInfo.label}</span>
                {isOverdue && <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-100 text-red-700">Vadesi Geçti</span>}
                {isPaidView && debt.paymentMethod && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">{PAYMENT_METHODS[debt.paymentMethod]}</span>}
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-bold text-sm ${isPaidView ? 'text-emerald-600' : 'text-red-600'}`}>{formatCurrency(isPaidView ? debt.paidAmount : debt.amount - debt.paidAmount)}</p>
            {isPaidView && debt.paidDate && <p className="text-[10px] text-gray-400">Ödeme: {formatDate(debt.paidDate)}</p>}
            {!isPaidView && <p className="text-[10px] text-gray-400">Son: {formatDate(debt.dueDate)}</p>}
          </div>
        </div>

        {/* Ödeme sorumlusu */}
        <div className={`mt-2 flex items-center gap-2 px-3 py-1.5 rounded-lg ${mismatch ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}>
          {isOwnerPaying ? <UserCheck size={14} className="text-emerald-600 shrink-0" /> : <User size={14} className="text-purple-600 shrink-0" />}
          <span className={`text-[11px] font-medium ${isOwnerPaying ? 'text-emerald-700' : 'text-purple-700'}`}>
            {debt.responsibleLabel || (isOwnerPaying ? 'Mülk Sahibi Öder' : 'Kiracı Öder')}
          </span>
          {mismatch && (
            <span className="text-[10px] text-amber-600 ml-auto">
              ⚠️ Dairede {residentIsOwner ? 'malik' : 'kiracı'} oturuyor
            </span>
          )}
        </div>

        {/* Açıklama */}
        <div className="mt-2 bg-gray-50 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 mb-0.5">Borç Nedeni:</p>
          <p className="text-sm text-gray-700">{debt.description}</p>
        </div>

        <div className="mt-2 flex gap-4 text-[10px] text-gray-400">
          <span>📅 Borçlandırma: {formatDate(debt.debtDate)}</span>
          <span>⏰ Son Ödeme: {formatDate(debt.dueDate)}</span>
        </div>

        {/* Admin - Unpaid actions */}
        {isAdmin && !isPaidView && (
          <>
            <div className="mt-3 flex gap-2">
              <button onClick={() => { setShowPaymentDetail(debt.id); setPaymentMethod('cash'); }} className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1 active:scale-95 transition-transform">
                <CreditCard size={14} /> Ödendi
              </button>
              <a href={resident?.phone
                  ? `https://api.whatsapp.com/send?phone=90${resident.phone.replace(/\D/g, '').replace(/^0/, '')}&text=${encodeURIComponent(`Sayın ${resident.name}, (Daire ${resident.apartment})\n\n${typeInfo.label} borcunuzu hatırlatmak isteriz.\n\n📋 ${debt.description}\n💰 Tutar: ${formatCurrency(debt.amount)}\n📅 Son Ödeme: ${formatDate(debt.dueDate)}\n\nRegula Apartmanı Yönetimi`)}`
                  : `https://api.whatsapp.com/send?text=${encodeURIComponent(`Sayın ${resident?.name || ''}, (Daire ${resident?.apartment || ''})\n\n${typeInfo.label} borcunuzu hatırlatmak isteriz.\n\n📋 ${debt.description}\n💰 Tutar: ${formatCurrency(debt.amount)}\n📅 Son Ödeme: ${formatDate(debt.dueDate)}\n\nRegula Apartmanı Yönetimi`)}`}
                target="_blank" rel="noopener noreferrer"
                className="px-3 py-2 bg-green-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 active:scale-95 transition-transform"
              >💬 Hatırlat</a>
              <button onClick={() => setConfirmDelete(debt.id)} className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium active:scale-95"><Trash2 size={14} /></button>
            </div>
            {showPaymentDetail === debt.id && (
              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <p className="text-xs text-gray-600 mb-2 font-medium">Ödeme Yöntemi:</p>
                <div className="grid grid-cols-4 gap-1 mb-3">
                  {(Object.entries(PAYMENT_METHODS) as [typeof paymentMethod, string][]).map(([key, label]) => (
                    <button key={key} onClick={() => setPaymentMethod(key)} className={`py-2 rounded-lg text-[10px] font-medium ${paymentMethod === key ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>{label}</button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleMarkPaid(debt)} className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium active:scale-95">✓ Onayla</button>
                  <button onClick={() => setShowPaymentDetail(null)} className="px-3 py-2 bg-gray-200 text-gray-600 rounded-lg text-xs font-medium">İptal</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Admin - Paid actions */}
        {isAdmin && isPaidView && (
          <div className="mt-3 flex gap-2">
            <button onClick={() => handleMarkUnpaid(debt)} className="flex-1 py-2 bg-amber-100 text-amber-700 rounded-lg text-xs font-medium flex items-center justify-center gap-1 active:scale-95">↩ Ödenmedi Yap</button>
            <button onClick={() => setConfirmDelete(debt.id)} className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium active:scale-95"><Trash2 size={14} /></button>
          </div>
        )}

        {/* Delete confirm */}
        {confirmDelete === debt.id && isAdmin && (
          <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center justify-between">
            <span className="text-xs text-red-700">Silmek istediğinize emin misiniz?</span>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 text-xs bg-gray-200 rounded-lg">İptal</button>
              <button onClick={() => { deleteDebt(debt.id); setConfirmDelete(null); }} className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg">Sil</button>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="pb-4 space-y-4">
      {/* Summary */}
      <div className={`rounded-2xl p-5 text-white shadow-lg ${isAdmin ? 'bg-gradient-to-br from-red-500 to-rose-700' : 'bg-gradient-to-br from-orange-500 to-red-600'}`}>
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm"><FileText size={24} /></div>
          <div>
            <p className="text-red-100 text-sm">{isAdmin ? 'Borç Yönetimi' : 'Bina Borçları'}</p>
            <p className="text-2xl font-bold">{formatCurrency(totalUnpaidDebts)}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setActiveView('unpaid')} className={`rounded-xl p-2.5 text-center transition-all ${activeView === 'unpaid' ? 'bg-white/25' : 'bg-white/10'}`}>
            <p className="text-lg font-bold">{unpaidDebts.length}</p>
            <p className="text-[10px] text-red-200">Bekleyen</p>
          </button>
          <button onClick={() => setActiveView('paid')} className={`rounded-xl p-2.5 text-center transition-all ${activeView === 'paid' ? 'bg-white/25' : 'bg-white/10'}`}>
            <p className="text-lg font-bold">{formatCurrency(totalPaidDebts)}</p>
            <p className="text-[10px] text-red-200">Tahsil Edilen</p>
          </button>
        </div>
      </div>

      {isAdmin && (
        <button onClick={() => { resetBulkForm(); setShowBulkForm(true); }} className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl font-semibold shadow-md active:scale-95 transition-transform">
          <Users size={20} /> Toplu Borçlandırma
        </button>
      )}

      {!isAdmin && unpaidDebts.length > 0 && activeView === 'unpaid' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm text-amber-800"><AlertCircle size={16} className="inline mr-1 -mt-0.5" />Aşağıda binaya ait bekleyen borçlar listelenmektedir.</p>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        <button onClick={() => setActiveView('unpaid')} className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${activeView === 'unpaid' ? 'bg-red-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}>⏳ Bekleyen ({unpaidDebts.length})</button>
        <button onClick={() => setActiveView('paid')} className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${activeView === 'paid' ? 'bg-emerald-500 text-white shadow-md' : 'bg-white text-gray-600 border border-gray-200'}`}>✅ Tahsil Edilen ({paidDebts.length})</button>
      </div>

      {/* Lists */}
      <div className="space-y-2">
        {activeView === 'unpaid' ? (
          unpaidDebts.length === 0 ? <div className="text-center py-8 text-gray-400"><FileText size={40} className="mx-auto mb-2 opacity-50" /><p>Bekleyen borç yok 🎉</p></div>
          : unpaidDebts.map(d => renderDebtCard(d, false))
        ) : (
          paidDebts.length === 0 ? <div className="text-center py-8 text-gray-400"><CheckCircle2 size={40} className="mx-auto mb-2 opacity-50" /><p>Henüz tahsil edilen borç yok</p></div>
          : <>
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-center">
                <p className="text-sm text-emerald-700 font-medium">Toplam Tahsilat: {formatCurrency(totalPaidDebts)}</p>
                <p className="text-[10px] text-emerald-500">{paidDebts.length} ödeme</p>
              </div>
              {paidDebts.map(d => renderDebtCard(d, true))}
            </>
        )}
      </div>

      {/* ─── Bulk Form ─── */}
      {showBulkForm && isAdmin && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col animate-slide-up">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white shrink-0">
            <button onClick={() => setShowBulkForm(false)} className="flex items-center gap-1 text-gray-500 px-2 py-1.5 rounded-lg"><X size={20} /><span className="text-sm">İptal</span></button>
            <h3 className="text-base font-bold text-gray-800">Toplu Borçlandırma</h3>
            <button onClick={handleBulkSubmit} disabled={selectedCount === 0 || bulkAmount <= 0}
              className={`flex items-center gap-1 px-4 py-2 rounded-xl text-sm font-semibold active:scale-95 transition-transform ${selectedCount > 0 && bulkAmount > 0 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-400'}`}
            ><Check size={16} /> Borçlandır</button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-5 space-y-5 max-w-lg mx-auto pb-10">

              {/* Tip */}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Borçlandırma Tipi</label>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.entries(DEBT_TYPES) as [DebtType, typeof DEBT_TYPES.dues][]).map(([key, info]) => (
                    <button key={key} onClick={() => setBulkType(key)}
                      className={`flex flex-col items-center p-3 rounded-xl text-sm transition-all border-2 ${bulkType === key ? key === 'dues' ? 'border-blue-500 bg-blue-50 text-blue-700' : key === 'fixture' ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-500 bg-gray-50'}`}
                    ><span className="text-xl mb-1">{info.emoji}</span><span className="text-xs font-medium">{info.label}</span></button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Açıklama *</label>
                <input type="text" value={bulkDesc} onChange={e => setBulkDesc(e.target.value)} className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-gray-50" placeholder="Örn: Haziran 2026 Aidatı" />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tutar (₺) *</label>
                <input type="number" value={bulkAmount || ''} onChange={e => setBulkAmount(Number(e.target.value))} className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-gray-50" placeholder="0" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block flex items-center gap-1"><Calendar size={14} /> Borç Tarihi</label>
                  <input type="date" value={bulkDebtDate} onChange={e => setBulkDebtDate(e.target.value)} className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-gray-50" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block flex items-center gap-1"><AlertCircle size={14} /> Son Ödeme</label>
                  <input type="date" value={bulkDueDate} onChange={e => setBulkDueDate(e.target.value)} className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent bg-gray-50" />
                </div>
              </div>

              {/* Daire Seçimi + Ödeme Sorumlusu */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Daireler & Ödeme Sorumlusu</label>
                  <button onClick={handleSelectAll} className="text-xs text-red-600 font-medium">
                    {residentSelections.every(s => s.selected) ? 'Hiçbirini Seçme' : 'Tümünü Seç'}
                  </button>
                </div>

                <div className="space-y-2">
                  {residents.map(r => {
                    const sel = residentSelections.find(s => s.residentId === r.id)!;
                    const existingDebt = getTotalDebt(r.id);

                    return (
                      <div key={r.id} className={`rounded-xl border-2 transition-all overflow-hidden ${sel.selected ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-white'}`}>
                        {/* Üst kısım - Seçim */}
                        <button onClick={() => toggleResident(r.id)} className="w-full flex items-center justify-between p-3">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${sel.selected ? 'bg-red-500 text-white' : 'bg-gray-100'}`}>
                              {sel.selected ? <Check size={18} /> : <Home size={18} className="text-gray-400" />}
                            </div>
                            <div className="text-left">
                              <p className="font-medium text-sm text-gray-800">{r.name}</p>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-gray-400">Daire {r.apartment}</span>
                                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${r.isOwner ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'}`}>
                                  {r.isOwner ? 'Malik' : 'Kiracı'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            {existingDebt > 0 && <div className="text-xs text-red-600 font-medium mb-0.5">Mevcut: {formatCurrency(existingDebt)}</div>}
                            {sel.selected && bulkAmount > 0 && <div className="text-xs text-gray-600 font-bold">Toplam: {formatCurrency(existingDebt + bulkAmount)}</div>}
                          </div>
                        </button>

                        {/* Alt kısım - Ödeme sorumlusu seçimi (sadece seçiliyse) */}
                        {sel.selected && (
                          <div className="px-3 pb-3 pt-0">
                            <div className="flex gap-2">
                              <button onClick={() => { const newSel = [...residentSelections]; const idx = newSel.findIndex(s => s.residentId === r.id); newSel[idx] = { ...newSel[idx], paysOwner: true }; setResidentSelections(newSel); }}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-medium border transition-all ${sel.paysOwner ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-white text-gray-500 border-gray-200'}`}
                              ><UserCheck size={14} /> Mülk Sahibi Öder</button>
                              <button onClick={() => { const newSel = [...residentSelections]; const idx = newSel.findIndex(s => s.residentId === r.id); newSel[idx] = { ...newSel[idx], paysOwner: false }; setResidentSelections(newSel); }}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-medium border transition-all ${!sel.paysOwner ? 'bg-purple-500 text-white border-purple-500' : 'bg-white text-gray-500 border-gray-200'}`}
                              ><User size={14} /> Kiracı Öder</button>
                            </div>
                            {!r.isOwner && sel.paysOwner && (
                              <p className="text-[10px] text-amber-600 mt-1.5 flex items-center gap-1">⚠️ Bu dairede kiracı oturuyor, borç mülk sahibine atanacak</p>
                            )}
                            {r.isOwner && !sel.paysOwner && (
                              <p className="text-[10px] text-amber-600 mt-1.5 flex items-center gap-1">⚠️ Bu dairede malik oturuyor, borç kiracıya atanacak</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Özet */}
              {selectedCount > 0 && bulkAmount > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <h4 className="font-semibold text-red-800 text-sm mb-2">Özet</h4>
                  <div className="space-y-1 text-sm text-red-700">
                    <p>• {selectedCount} daire seçildi</p>
                    <p>• Her birine {formatCurrency(bulkAmount)} borç eklenecek</p>
                    {(() => {
                      const ownerC = residentSelections.filter(s => s.selected && s.paysOwner).length;
                      const tenantC = residentSelections.filter(s => s.selected && !s.paysOwner).length;
                      return <>
                        {ownerC > 0 && <p>• 🏠 {ownerC} daire → Mülk sahibi ödeyecek</p>}
                        {tenantC > 0 && <p>• 👤 {tenantC} daire → Kiracı ödeyecek</p>}
                      </>;
                    })()}
                    <p className="font-bold">• Toplam: {formatCurrency(selectedCount * bulkAmount)}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-red-200 space-y-1">
                    <p className="text-xs text-red-600">📢 Otomatik duyuru yayınlanacak</p>
                    <p className="text-xs text-red-600">💸 Giderlere otomatik eklenecek</p>
                    <p className="text-xs text-red-600">💰 Ödemeler kasaya yansıyacak</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
