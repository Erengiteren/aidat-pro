import { useState } from 'react';
import { Plus, Search, Phone, Edit3, Trash2, X, Home, User, UserCheck, Check } from 'lucide-react';
import type { Store } from '../store';
import type { Resident } from '../types';
import { generateId } from '../utils/helpers';

interface Props {
  store: Store;
}

const emptyResident: Omit<Resident, 'id'> = {
  name: '', phone: '', floor: 1, apartment: '',
  isOwner: true, moveInDate: new Date().toISOString().split('T')[0], notes: '',
  customDues: undefined,
};

export default function Residents({ store }: Props) {
  const { residents, addResident, updateResident, deleteResident } = store;
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<Resident, 'id'>>(emptyResident);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered = residents.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.apartment.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => a.apartment.localeCompare(b.apartment, 'tr', { numeric: true }));

  const handleSubmit = () => {
    if (!form.name.trim() || !form.apartment.trim()) return;
    if (editingId) {
      updateResident({ ...form, id: editingId });
    } else {
      addResident({ ...form, id: generateId() });
    }
    setShowForm(false);
    setEditingId(null);
    setForm(emptyResident);
  };

  const handleEdit = (r: Resident) => {
    setForm({ name: r.name, phone: r.phone, floor: r.floor, apartment: r.apartment, isOwner: r.isOwner, moveInDate: r.moveInDate, notes: r.notes, customDues: r.customDues });
    setEditingId(r.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteResident(id);
    setConfirmDelete(null);
  };

  return (
    <div className="pb-4 space-y-4">
      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="İsim veya daire ara..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Add Button */}
      <button
        onClick={() => { setForm(emptyResident); setEditingId(null); setShowForm(true); }}
        className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium shadow-md active:scale-95 transition-transform"
      >
        <Plus size={20} /> Yeni Sakin Ekle
      </button>

      {/* Stats */}
      <div className="flex gap-3">
        <div className="flex-1 bg-blue-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-blue-700">{residents.length}</p>
          <p className="text-xs text-blue-500">Toplam</p>
        </div>
        <div className="flex-1 bg-emerald-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-emerald-700">{residents.filter(r => r.isOwner).length}</p>
          <p className="text-xs text-emerald-500">Malik</p>
        </div>
        <div className="flex-1 bg-purple-50 rounded-xl p-3 text-center">
          <p className="text-2xl font-bold text-purple-700">{residents.filter(r => !r.isOwner).length}</p>
          <p className="text-xs text-purple-500">Kiracı</p>
        </div>
      </div>

      {/* Resident List */}
      <div className="space-y-2">
        {filtered.map(r => (
          <div key={r.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${r.isOwner ? 'bg-emerald-100' : 'bg-purple-100'}`}>
                  <Home size={22} className={r.isOwner ? 'text-emerald-600' : 'text-purple-600'} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{r.name}</h4>
                  <p className="text-xs text-gray-500">Daire {r.apartment} · Kat {r.floor}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${r.isOwner ? 'bg-emerald-100 text-emerald-700' : 'bg-purple-100 text-purple-700'}`}>
                      {r.isOwner ? 'Malik' : 'Kiracı'}
                    </span>
                    {r.customDues != null && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">
                        Aidat: {r.customDues} ₺
                      </span>
                    )}
                    {r.phone && (
                      <a href={`tel:${r.phone}`} className="flex items-center gap-1 text-[10px] text-blue-500">
                        <Phone size={10} /> {r.phone}
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => handleEdit(r)} className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200">
                  <Edit3 size={16} className="text-gray-400" />
                </button>
                <button onClick={() => setConfirmDelete(r.id)} className="p-2 rounded-lg hover:bg-gray-100 active:bg-gray-200">
                  <Trash2 size={16} className="text-red-400" />
                </button>
              </div>
            </div>

            {/* Delete confirm */}
            {confirmDelete === r.id && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center justify-between">
                <span className="text-sm text-red-700">Silmek istediğinize emin misiniz?</span>
                <div className="flex gap-2">
                  <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 text-xs bg-gray-200 rounded-lg">İptal</button>
                  <button onClick={() => handleDelete(r.id)} className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg">Sil</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <User size={40} className="mx-auto mb-2 opacity-50" />
            <p>Sakin bulunamadı</p>
          </div>
        )}
      </div>

      {/* Form Modal — Full screen page style */}
      {showForm && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col animate-slide-up">
          {/* Fixed Header with Kaydet */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white shrink-0">
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1 text-gray-500 active:text-gray-800 px-2 py-1.5 rounded-lg">
              <X size={20} />
              <span className="text-sm">İptal</span>
            </button>
            <h3 className="text-base font-bold text-gray-800">
              {editingId ? 'Sakin Düzenle' : 'Yeni Sakin'}
            </h3>
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold active:scale-95 transition-transform"
            >
              <Check size={16} /> {editingId ? 'Güncelle' : 'Kaydet'}
            </button>
          </div>

          {/* Scrollable form — takes full remaining space */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-5 space-y-5 max-w-lg mx-auto pb-10">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Ad Soyad *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="Ahmet Yılmaz"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Telefon</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="0532 XXX XX XX"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Kat</label>
                  <input
                    type="number"
                    value={form.floor}
                    onChange={e => setForm({ ...form, floor: Number(e.target.value) })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Daire No *</label>
                  <input
                    type="text"
                    value={form.apartment}
                    onChange={e => setForm({ ...form, apartment: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                    placeholder="3A"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Durum</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setForm({ ...form, isOwner: true })}
                    className={`flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      form.isOwner ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-400 bg-gray-50'
                    }`}
                  >
                    <UserCheck size={18} /> Malik
                  </button>
                  <button
                    onClick={() => setForm({ ...form, isOwner: false })}
                    className={`flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 text-sm font-medium transition-all ${
                      !form.isOwner ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 text-gray-400 bg-gray-50'
                    }`}
                  >
                    <User size={18} /> Kiracı
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Özel Aidat Tutarı (₺)</label>
                <input
                  type="number"
                  value={form.customDues ?? ''}
                  onChange={e => setForm({ ...form, customDues: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                  placeholder="Boş bırakılırsa genel aidat geçerli"
                />
                <p className="text-[11px] text-gray-400 mt-1">Boş bırakırsanız genel aidat tutarı uygulanır.</p>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Taşınma Tarihi</label>
                <input
                  type="date"
                  value={form.moveInDate}
                  onChange={e => setForm({ ...form, moveInDate: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Not</label>
                <textarea
                  value={form.notes}
                  onChange={e => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-gray-50 resize-none"
                  placeholder="İsteğe bağlı not..."
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
