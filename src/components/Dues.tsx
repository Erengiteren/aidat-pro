import { useState } from 'react';
import {
  CheckCircle2, XCircle, ChevronLeft, ChevronRight,
  CreditCard, X, Check, Clock, DollarSign
} from 'lucide-react';
import type { Store } from '../store';
import { getResidentDuesAmount } from '../store';
import { MONTHS, PAYMENT_METHODS, formatCurrency, generateId } from '../utils/helpers';

interface Props {
  store: Store;
}

export default function Dues({ store }: Props) {
  const { residents, dues, addDues, updateDues, settings } = store;
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [filter, setFilter] = useState<'all' | 'paid' | 'unpaid'>('all');
  const [showPayment, setShowPayment] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bank' | 'eft' | 'other'>('cash');
  const [paymentAmount, setPaymentAmount] = useState('');

  const navigateMonth = (dir: number) => {
    let m = selectedMonth + dir;
    let y = selectedYear;
    if (m < 0) { m = 11; y--; }
    if (m > 11) { m = 0; y++; }
    setSelectedMonth(m);
    setSelectedYear(y);
  };

  // Get or create dues for each resident for the selected month
  const residentDues = residents.map(r => {
    const existing = dues.find(d => d.residentId === r.id && d.month === selectedMonth && d.year === selectedYear);
    return {
      resident: r,
      dues: existing || null,
    };
  });

  const filteredDues = residentDues.filter(rd => {
    if (filter === 'paid') return rd.dues?.isPaid;
    if (filter === 'unpaid') return !rd.dues?.isPaid;
    return true;
  }).sort((a, b) => a.resident.apartment.localeCompare(b.resident.apartment, 'tr', { numeric: true }));

  const paidCount = residentDues.filter(rd => rd.dues?.isPaid).length;
  const unpaidCount = residents.length - paidCount;
  const totalCollected = residentDues.filter(rd => rd.dues?.isPaid).reduce((sum, rd) => sum + (rd.dues?.paidAmount || 0), 0);

  const handleMarkPaid = (residentId: string) => {
    const resident = residents.find(r => r.id === residentId);
    const resDuesAmount = resident ? getResidentDuesAmount(resident, settings.monthlyDues) : settings.monthlyDues;
    const amount = paymentAmount ? parseFloat(paymentAmount) : resDuesAmount;
    const existing = dues.find(d => d.residentId === residentId && d.month === selectedMonth && d.year === selectedYear);

    if (existing) {
      updateDues({
        ...existing,
        isPaid: true,
        paidAmount: amount,
        paidDate: new Date().toISOString().split('T')[0],
        paymentMethod,
      });
    } else {
      addDues({
        id: generateId(),
        residentId,
        month: selectedMonth,
        year: selectedYear,
        amount: resDuesAmount,
        paidAmount: amount,
        isPaid: true,
        paidDate: new Date().toISOString().split('T')[0],
        paymentMethod,
        notes: '',
      });
    }
    setShowPayment(null);
    setPaymentAmount('');
    setPaymentMethod('cash');
  };

  const handleMarkUnpaid = (residentId: string) => {
    const existing = dues.find(d => d.residentId === residentId && d.month === selectedMonth && d.year === selectedYear);
    if (existing) {
      updateDues({ ...existing, isPaid: false, paidAmount: 0, paidDate: null });
    }
  };

  const markAllPaid = () => {
    residents.forEach(r => {
      const resDuesAmount = getResidentDuesAmount(r, settings.monthlyDues);
      const existing = dues.find(d => d.residentId === r.id && d.month === selectedMonth && d.year === selectedYear);
      if (!existing || !existing.isPaid) {
        if (existing) {
          updateDues({
            ...existing,
            isPaid: true,
            paidAmount: resDuesAmount,
            paidDate: new Date().toISOString().split('T')[0],
            paymentMethod: 'cash',
          });
        } else {
          addDues({
            id: generateId(),
            residentId: r.id,
            month: selectedMonth,
            year: selectedYear,
            amount: resDuesAmount,
            paidAmount: resDuesAmount,
            isPaid: true,
            paidDate: new Date().toISOString().split('T')[0],
            paymentMethod: 'cash',
            notes: '',
          });
        }
      }
    });
  };

  return (
    <div className="pb-4 space-y-4">
      {/* Month Navigator */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <button onClick={() => navigateMonth(-1)} className="p-2 rounded-lg bg-white/20 active:bg-white/30">
            <ChevronLeft size={20} />
          </button>
          <div className="text-center">
            <h3 className="text-lg font-bold">{MONTHS[selectedMonth]} {selectedYear}</h3>
            <p className="text-blue-200 text-xs">Aidat: {formatCurrency(settings.monthlyDues)}</p>
          </div>
          <button onClick={() => navigateMonth(1)} className="p-2 rounded-lg bg-white/20 active:bg-white/30">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-white/10 rounded-xl p-2.5 text-center backdrop-blur-sm">
            <p className="text-xl font-bold">{paidCount}</p>
            <p className="text-[10px] text-blue-200">Ödendi</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-center backdrop-blur-sm">
            <p className="text-xl font-bold">{unpaidCount}</p>
            <p className="text-[10px] text-blue-200">Bekliyor</p>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5 text-center backdrop-blur-sm">
            <p className="text-lg font-bold">{formatCurrency(totalCollected)}</p>
            <p className="text-[10px] text-blue-200">Toplanan</p>
          </div>
        </div>
      </div>

      {/* Filter & Actions */}
      <div className="flex gap-2">
        {(['all', 'paid', 'unpaid'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${
              filter === f
                ? f === 'paid' ? 'bg-emerald-500 text-white shadow-md' :
                  f === 'unpaid' ? 'bg-red-500 text-white shadow-md' :
                  'bg-blue-500 text-white shadow-md'
                : 'bg-white text-gray-600 border border-gray-200'
            }`}
          >
            {f === 'all' ? `Tümü (${residents.length})` : f === 'paid' ? `Ödenen (${paidCount})` : `Bekleyen (${unpaidCount})`}
          </button>
        ))}
      </div>

      {/* Bulk action */}
      {unpaidCount > 0 && (
        <button
          onClick={markAllPaid}
          className="w-full py-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-medium active:bg-emerald-100 transition-colors"
        >
          <Check size={14} className="inline mr-1" /> Tümünü Ödendi Olarak İşaretle
        </button>
      )}

      {/* Dues List */}
      <div className="space-y-2">
        {filteredDues.map(({ resident: r, dues: d }) => {
          const isPaid = d?.isPaid || false;
          const resDuesAmount = getResidentDuesAmount(r, settings.monthlyDues);
          return (
            <div key={r.id} className={`bg-white rounded-xl overflow-hidden shadow-sm border ${isPaid ? 'border-emerald-100' : 'border-red-100'}`}>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isPaid ? 'bg-emerald-100' : 'bg-red-100'}`}>
                      {isPaid ? <CheckCircle2 size={20} className="text-emerald-600" /> : <Clock size={20} className="text-red-500" />}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm text-gray-800">{r.name}</h4>
                      <p className="text-xs text-gray-400">Daire {r.apartment}</p>
                      {r.customDues != null && (
                        <span className="text-[10px] bg-amber-50 text-amber-600 px-1.5 py-0.5 rounded mt-0.5 inline-block">Özel aidat</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${isPaid ? 'text-emerald-600' : 'text-red-600'}`}>
                      {formatCurrency(isPaid ? (d?.paidAmount || 0) : resDuesAmount)}
                    </p>
                    {isPaid && d?.paidDate && (
                      <p className="text-[10px] text-gray-400">{d.paidDate}</p>
                    )}
                    {isPaid && d?.paymentMethod && (
                      <span className="text-[10px] bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded">
                        {PAYMENT_METHODS[d.paymentMethod]}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-3 flex gap-2">
                  {!isPaid ? (
                    <>
                      <button
                        onClick={() => { setShowPayment(r.id); setPaymentAmount(resDuesAmount.toString()); }}
                        className="flex-1 py-2 bg-emerald-500 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1 active:scale-95 transition-transform"
                      >
                        <CreditCard size={14} /> Ödeme Al
                      </button>
                      <a
                        href={r.phone
                          ? `https://api.whatsapp.com/send?phone=90${r.phone.replace(/\D/g, '').replace(/^0/, '')}&text=${encodeURIComponent(`Sayın ${r.name}, ${MONTHS[selectedMonth]} ${selectedYear} ayı ${formatCurrency(resDuesAmount)} tutarındaki aidat borcunuzu hatırlatmak isteriz.\n\nRegula Apartmanı Yönetimi`)}`
                          : `https://api.whatsapp.com/send?text=${encodeURIComponent(`Sayın ${r.name}, (Daire ${r.apartment}) ${MONTHS[selectedMonth]} ${selectedYear} ayı ${formatCurrency(resDuesAmount)} tutarındaki aidat borcunuzu hatırlatmak isteriz.\n\nRegula Apartmanı Yönetimi`)}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 bg-green-500 text-white rounded-lg text-xs font-medium flex items-center gap-1 active:scale-95 transition-transform"
                      >
                        💬 Hatırlat
                      </a>
                    </>
                  ) : (
                    <button
                      onClick={() => handleMarkUnpaid(r.id)}
                      className="flex-1 py-2 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium flex items-center justify-center gap-1 active:scale-95 transition-transform"
                    >
                      <XCircle size={14} /> Ödenmedi Yap
                    </button>
                  )}
                </div>
              </div>

              {/* Payment Modal Inline */}
              {showPayment === r.id && (
                <div className="p-4 bg-blue-50 border-t border-blue-100">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-sm font-semibold text-gray-800">Ödeme Detayı</h4>
                    <button onClick={() => setShowPayment(null)} className="p-1 rounded hover:bg-blue-100">
                      <X size={16} className="text-gray-400" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Tutar</label>
                      <div className="relative">
                        <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="number"
                          value={paymentAmount}
                          onChange={e => setPaymentAmount(e.target.value)}
                          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Ödeme Yöntemi</label>
                      <div className="grid grid-cols-4 gap-1">
                        {(Object.entries(PAYMENT_METHODS) as [typeof paymentMethod, string][]).map(([key, label]) => (
                          <button
                            key={key}
                            onClick={() => setPaymentMethod(key)}
                            className={`py-2 rounded-lg text-[10px] font-medium transition-all ${
                              paymentMethod === key ? 'bg-blue-500 text-white' : 'bg-white text-gray-600 border border-gray-200'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => handleMarkPaid(r.id)}
                      className="w-full py-2.5 bg-emerald-500 text-white rounded-lg text-sm font-medium active:scale-95 transition-transform"
                    >
                      Ödemeyi Kaydet
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
