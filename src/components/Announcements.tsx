import { useState } from 'react';
import { Plus, X, Trash2, Megaphone, AlertCircle, Info, AlertTriangle, Check } from 'lucide-react';
import type { Store } from '../store';
import type { Announcement, UserRole } from '../types';
import { formatDate, generateId } from '../utils/helpers';

interface Props {
  store: Store;
  role: UserRole;
}

const emptyAnnouncement: Omit<Announcement, 'id'> = {
  title: '',
  content: '',
  date: new Date().toISOString().split('T')[0],
  priority: 'medium',
};

export default function Announcements({ store, role }: Props) {
  const { announcements, addAnnouncement, deleteAnnouncement } = store;
  const isAdmin = role === 'admin';
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<Announcement, 'id'>>(emptyAnnouncement);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!form.title.trim() || !form.content.trim()) return;
    addAnnouncement({ ...form, id: generateId() });
    setShowForm(false);
    setForm(emptyAnnouncement);
  };

  const priorityConfig = {
    high: { label: 'Acil', bg: 'bg-red-50', border: 'border-red-300', text: 'text-red-700', badge: 'bg-red-500', icon: AlertCircle },
    medium: { label: 'Normal', bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-700', badge: 'bg-amber-500', icon: AlertTriangle },
    low: { label: 'Bilgi', bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-700', badge: 'bg-blue-500', icon: Info },
  };

  return (
    <div className="pb-4 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Megaphone size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Duyurular</h2>
            <p className="text-amber-100 text-sm">{announcements.length} duyuru</p>
          </div>
        </div>
      </div>

      {/* Add Button — only admin */}
      {isAdmin && (
        <button
          onClick={() => { setForm(emptyAnnouncement); setShowForm(true); }}
          className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-xl font-medium shadow-md active:scale-95 transition-transform"
        >
          <Plus size={20} /> Yeni Duyuru Ekle
        </button>
      )}

      {/* Announcement List */}
      <div className="space-y-3">
        {announcements.map(a => {
          const config = priorityConfig[a.priority];
          const Icon = config.icon;
          return (
            <div key={a.id} className={`${config.bg} rounded-xl p-4 border ${config.border}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 ${config.badge} rounded-xl flex items-center justify-center text-white mt-0.5`}>
                    <Icon size={18} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`font-bold text-sm ${config.text}`}>{a.title}</h4>
                      <span className={`text-[10px] ${config.badge} text-white px-1.5 py-0.5 rounded-full`}>
                        {config.label}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">{a.content}</p>
                    <p className="text-xs text-gray-400 mt-2">{formatDate(a.date)}</p>
                  </div>
                </div>
                {isAdmin && (
                  <button
                    onClick={() => setConfirmDelete(a.id)}
                    className="p-2 rounded-lg hover:bg-white/50 ml-2"
                  >
                    <Trash2 size={16} className="text-gray-400" />
                  </button>
                )}
              </div>

              {confirmDelete === a.id && isAdmin && (
                <div className="mt-3 p-3 bg-white rounded-lg flex items-center justify-between">
                  <span className="text-xs text-red-700">Silmek istediğinize emin misiniz?</span>
                  <div className="flex gap-2">
                    <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 text-xs bg-gray-200 rounded-lg">İptal</button>
                    <button onClick={() => { deleteAnnouncement(a.id); setConfirmDelete(null); }} className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg">Sil</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {announcements.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            <Megaphone size={40} className="mx-auto mb-2 opacity-50" />
            <p>Henüz duyuru yok</p>
          </div>
        )}
      </div>

      {/* Form — Full screen page style, admin only */}
      {showForm && isAdmin && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col animate-slide-up">
          {/* Fixed Header with Yayınla */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-white shrink-0">
            <button onClick={() => setShowForm(false)} className="flex items-center gap-1 text-gray-500 active:text-gray-800 px-2 py-1.5 rounded-lg">
              <X size={20} />
              <span className="text-sm">İptal</span>
            </button>
            <h3 className="text-base font-bold text-gray-800">Yeni Duyuru</h3>
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1 px-4 py-2 bg-amber-500 text-white rounded-xl text-sm font-semibold active:scale-95 transition-transform"
            >
              <Check size={16} /> Yayınla
            </button>
          </div>

          {/* Scrollable form */}
          <div className="flex-1 overflow-y-auto">
            <div className="px-5 py-5 space-y-5 max-w-lg mx-auto pb-10">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Başlık *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-gray-50"
                  placeholder="Duyuru başlığı..."
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">İçerik *</label>
                <textarea
                  value={form.content}
                  onChange={e => setForm({ ...form, content: e.target.value })}
                  rows={5}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-gray-50 resize-none"
                  placeholder="Duyuru detayları..."
                />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-2 block">Öncelik</label>
                <div className="grid grid-cols-3 gap-3">
                  {(Object.entries(priorityConfig) as [Announcement['priority'], typeof priorityConfig.high][]).map(([key, conf]) => (
                    <button
                      key={key}
                      onClick={() => setForm({ ...form, priority: key })}
                      className={`py-3 rounded-xl text-sm font-medium transition-all border-2 ${
                        form.priority === key
                          ? `${conf.badge} text-white border-transparent`
                          : `bg-gray-50 ${conf.text} border-gray-200`
                      }`}
                    >
                      {conf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tarih</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  className="w-full px-4 py-3.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-gray-50"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
