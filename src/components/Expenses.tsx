import { useState } from 'react';
import { Plus, X, Trash2, Edit3, Receipt, Check } from 'lucide-react';
import type { Store } from '../store';
import type { Expense, ExpenseCategory, UserRole } from '../types';
import { EXPENSE_CATEGORIES, formatCurrency, formatDate, generateId } from '../utils/helpers';

interface Props {
  store: Store;
  role: UserRole;
}

const emptyExpense: Omit<Expense, 'id'> = {
  category: 'other',
  description: '',
  amount: 0,
  date: new Date().toISOString().split('T')[0],
  paidBy: 'Yönetici',
  receiptNote: '',
};

export default function Expenses({ store, role }: Props) {
  const { expenses, addExpense, updateExpense, deleteExpense } = store;
  const isAdmin = role === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Expense, 'id'>>(emptyExpense);
  const [filterCat, setFilterCat] = useState<ExpenseCategory | 'all'>('all');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const filtered = expenses
    .filter(e => filterCat === 'all' || e.category === filterCat)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleSubmit = () => {
    if (!form.description.trim() || form.amount <= 0) return;
    if (editingId) {
      updateExpense({ ...form, id: editingId });
    } else {
      addExpense({ ...form, id: generateId() });
    }
    setShowForm(false);
    setEditingId(null);
    setForm(emptyExpense);
  };

  const handleEdit = (e: Expense) => {
    setForm({
      category: e.category,
      description: e.description,
      amount: e.amount,
      date: e.date,
      paidBy: e.paidBy,
      receiptNote: e.receiptNote,
    });
    setEditingId(e.id);
    setShowForm(true);
  };

  return (
    <div className="pb-4 space-y-4">
      {/* Summary Card */}
      <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Receipt size={24} />
          </div>
          <div>
            <p className="text-purple-200 text-sm">Toplam Gider</p>
            <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
          </div>
        </div>
        <p className="text-purple-200 text-xs">{expenses.length} kayıt</p>
      </div>

      {/* Add Button — only admin */}
      {isAdmin && (
        <button
          onClick={() => { setForm(emptyExpense); setEditingId(null); setShowForm(true); }}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl font-medium shadow-md active:scale-95 transition-transform"
        >
          <Plus size={20} /> Yeni Gider Ekle
        </button>
      )}

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setFilterCat('all')}
          className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            filterCat === 'all' ? 'bg-purple-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
          }`}
        >
          Tümü
        </button>
        {Object.entries(EXPENSE_CATEGORIES).map(([key, val]) => (
          <button
            key={key}
            onClick={() => setFilterCat(key as ExpenseCategory)}
            className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterCat === key ? 'bg-purple-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {val.emoji} {val.label}
          </button>
        ))}
      </div>

      {/* Expense List */}
      <div className="space-y-2">
        {filtered.map(e => {
          const cat = EXPENSE_CATEGORIES[e.category];
          return (
            <div key={e.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center text-lg">
                    {cat.emoji}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-gray-800">{e.description}</h4>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] bg-purple-50 text-purple-600 px-1.5 py-0.5 rounded">{cat.label}</span>
                      <span className="text-[10px] text-gray-400">{formatDate(e.date)}</span>
                    </div>
                    {e.receiptNote && (
                      <p className="text-[10px] text-gray-400 mt-1">📝 {e.receiptNote}</p>
                    )}
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                  <p className="font-bold text-red-600">{formatCurrency(e.amount)}</p>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <button onClick={() => handleEdit(e)} className="p-1.5 rounded-lg hover:bg-gray-100">
                        <Edit3 size={14} className="text-gray-400" />
                      </button>
                      <button onClick={() => setConfirmDelete(e.id)} className="p-1.5 rounded-lg hover:bg-gray-100">
                        <Trash2 size={14} className="text-red-400" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {confirmDelete === e.id && isAdmin && (
                <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center justify-between">
                  <span className="text-xs text-red-700">Silmek istediğinize emin misiniz?</span>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 text-xs bg-gray-200 rounded-lg">İptal</button>
                    <button onClick={() => { deleteExpense(e.id); setConfirmDelete(null); }} className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg">Sil</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <Receipt size={40} className="mx-auto mb-2 opacity-50" />
            <p>Gider kaydı bulunamadı</p>
          </div>
        )}
      </div>

      {/* Form — Full screen page style, admin only */}
      {showForm && isAdmin && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col animate-slide-up">
          {/* Fixed Header with Kaydet */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white shrink-0">
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1 text-gray-500 active:text-gray-800 px-2 py-1.5 rounded-lg">
              <X size={20} />
              <span className="text-sm">İptal</span>
            </button>
            <h3 className="text-base font-bold text-gray-800">
              {editingId ? 'Gider Düzenle' : 'Yeni Gider'}
            </h3>
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1 px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-semibold active:scale-95 transition-transform"
            >
              <Check size={16} /> Kaydet
            </button>
          </div>

          {/* Scrollable form */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-5 space-y-5 max-w-lg mx-auto pb-10">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Kategori</label>
                <div className="grid grid-cols-5 gap-2">
                  {Object.entries(EXPENSE_CATEGORIES).map(([key, val]) => (
                    <button
                      key={key}
                      onClick={() => setForm({ ...form, category: key as ExpenseCategory })}
                      className={`flex flex-col items-center p-2.5 rounded-xl text-xs transition-all ${
                        form.category === key
                          ? 'bg-purple-500 text-white shadow-md'
                          : 'bg-gray-50 text-gray-600 border border-gray-200'
                      }`}
                    >
                      <span className="text-lg mb-0.5">{val.emoji}</span>
                      <span className="text-[9px] leading-tight">{val.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Açıklama *</label>
                <input
                  type="text"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                  placeholder="Gider açıklaması..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tutar *</label>
                  <input
                    type="number"
                    value={form.amount || ''}
                    onChange={e => setForm({ ...form, amount: Number(e.target.value) })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tarih</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={e => setForm({ ...form, date: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Ödeyen Kişi</label>
                <input
                  type="text"
                  value={form.paidBy}
                  onChange={e => setForm({ ...form, paidBy: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50"
                  placeholder="Yönetici"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Fatura / Makbuz Notu</label>
                <textarea
                  value={form.receiptNote}
                  onChange={e => setForm({ ...form, receiptNote: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 resize-none"
                  placeholder="Fatura numarası, not vb."
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
