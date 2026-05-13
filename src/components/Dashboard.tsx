import { } from 'react';
import {
  Building2, Users, TrendingUp, TrendingDown, AlertTriangle,
  CheckCircle2, XCircle, PieChart, ArrowUpRight, ArrowDownRight,
  Banknote, Calendar
} from 'lucide-react';
import type { Store } from '../store';
import { getResidentDuesAmount } from '../store';
import { formatCurrency, MONTHS, EXPENSE_CATEGORIES } from '../utils/helpers';
import type { TabType, UserRole } from '../types';

interface Props {
  store: Store;
  setActiveTab: (tab: TabType) => void;
  role: UserRole;
}

export default function Dashboard({ store, setActiveTab, role }: Props) {
  const { residents, dues, expenses, settings, announcements } = store;
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  // Current month dues stats
  const currentMonthDues = dues.filter(d => d.month === currentMonth && d.year === currentYear);
  const paidCount = currentMonthDues.filter(d => d.isPaid).length;
  const unpaidCount = residents.length - paidCount;
  const totalExpected = residents.reduce((sum, r) => sum + getResidentDuesAmount(r, settings.monthlyDues), 0);
  const totalCollected = currentMonthDues.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const collectionRate = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;

  // Total balance (devir bakiye + aidat tahsilatı + borç tahsilatı - giderler)
  const totalAllCollected = dues.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const totalDebtCollected = store.debts.filter(d => d.isPaid).reduce((sum, d) => sum + d.paidAmount, 0);
  const totalIncome = totalAllCollected + totalDebtCollected;
  const totalAllExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const initialBalance = settings.initialBalance || 0;
  const balance = initialBalance + totalIncome - totalAllExpenses;

  // Top debtors
  const debtors = residents.map(r => {
    const residentDues = dues.filter(d => d.residentId === r.id && !d.isPaid);
    const totalDebt = residentDues.reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);
    return { ...r, totalDebt, unpaidMonths: residentDues.length };
  }).filter(r => r.totalDebt > 0).sort((a, b) => b.totalDebt - a.totalDebt).slice(0, 5);

  // Expense by category
  const expenseByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const sortedCategories = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
  const maxExpense = sortedCategories.length > 0 ? sortedCategories[0][1] : 1;

  // Recent announcements
  const recentAnnouncements = announcements.slice(0, 3);

  // Monthly trend (last 6 months)
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    let m = currentMonth - i;
    let y = currentYear;
    if (m < 0) { m += 12; y--; }
    const monthDues = dues.filter(d => d.month === m && d.year === y && d.isPaid);
    const collected = monthDues.reduce((sum, d) => sum + d.paidAmount, 0);
    monthlyTrend.push({ month: MONTHS[m].slice(0, 3), collected });
  }
  const maxTrend = Math.max(...monthlyTrend.map(t => t.collected), 1);

  return (
    <div className="pb-4 space-y-4">
      {/* Header Card */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-5 text-white shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
            <Building2 size={24} />
          </div>
          <div>
            <h2 className="text-lg font-bold">{settings.buildingName}</h2>
            <p className="text-blue-200 text-sm">{MONTHS[currentMonth]} {currentYear}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-blue-200 text-xs mb-1">Toplanan</p>
            <p className="text-xl font-bold">{formatCurrency(totalCollected)}</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
            <p className="text-blue-200 text-xs mb-1">Beklenen</p>
            <p className="text-xl font-bold">{formatCurrency(totalExpected)}</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-left" onClick={() => role === 'admin' && setActiveTab('residents')}>
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Users size={20} className="text-emerald-600" />
            </div>
            {role === 'admin' && <ArrowUpRight size={16} className="text-gray-400" />}
          </div>
          <p className="text-2xl font-bold text-gray-800">{residents.length}</p>
          <p className="text-xs text-gray-500">Toplam Daire</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-left" onClick={() => role === 'admin' && setActiveTab('dues')}>
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <CheckCircle2 size={20} className="text-blue-600" />
            </div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              %{collectionRate.toFixed(0)}
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-800">{paidCount}/{residents.length}</p>
          <p className="text-xs text-gray-500">Ödeme Yapan</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp size={20} className="text-green-600" />
            </div>
            {totalDebtCollected > 0 && (
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                + Borç Tahsilatı
              </span>
            )}
          </div>
          <p className="text-xl font-bold text-gray-800">{formatCurrency(totalIncome)}</p>
          <p className="text-xs text-gray-500">Toplam Gelir</p>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingDown size={20} className="text-red-600" />
            </div>
          </div>
          <p className="text-xl font-bold text-gray-800">{formatCurrency(totalAllExpenses)}</p>
          <p className="text-xs text-gray-500">Toplam Gider</p>
        </div>
      </div>

      {/* Balance Card */}
      <div className={`rounded-xl p-4 shadow-sm border ${balance >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${balance >= 0 ? 'bg-emerald-200' : 'bg-red-200'}`}>
              <Banknote size={20} className={balance >= 0 ? 'text-emerald-700' : 'text-red-700'} />
            </div>
            <div>
              <p className="text-xs text-gray-500">Kasa Bakiyesi</p>
              <p className={`text-xl font-bold ${balance >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                {formatCurrency(balance)}
              </p>
            </div>
          </div>
          {balance >= 0 ? (
            <ArrowUpRight size={24} className="text-emerald-400" />
          ) : (
            <ArrowDownRight size={24} className="text-red-400" />
          )}
        </div>
      </div>

      {/* Collection Progress */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-800">Tahsilat Durumu</h3>
          <span className="text-sm text-gray-500">{MONTHS[currentMonth]}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-4 mb-2 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
            style={{ width: `${collectionRate}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 size={12} className="text-emerald-500" /> {paidCount} ödedi
          </span>
          <span className="flex items-center gap-1">
            <XCircle size={12} className="text-red-500" /> {unpaidCount} bekliyor
          </span>
        </div>
      </div>

      {/* Monthly Trend Chart */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-800 mb-4">Aylık Tahsilat Grafiği</h3>
        <div className="flex items-end gap-2 h-32">
          {monthlyTrend.map((item, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] text-gray-500 font-medium">
                {item.collected > 0 ? formatCurrency(item.collected).replace('₺', '').trim() : '0'}
              </span>
              <div className="w-full bg-gray-100 rounded-t-md overflow-hidden" style={{ height: '80px' }}>
                <div
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-md transition-all duration-500"
                  style={{
                    height: `${(item.collected / maxTrend) * 100}%`,
                    marginTop: `${100 - (item.collected / maxTrend) * 100}%`
                  }}
                />
              </div>
              <span className="text-[10px] text-gray-400 font-medium">{item.month}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Debtors */}
      {debtors.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={18} className="text-amber-500" />
            <h3 className="font-semibold text-gray-800">Borçlu Sakinler</h3>
          </div>
          <div className="space-y-3">
            {debtors.map((d, i) => (
              <div key={d.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white text-xs font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">{d.name}</p>
                    <p className="text-xs text-gray-400">Daire {d.apartment} · {d.unpaidMonths} ay</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-red-600">{formatCurrency(d.totalDebt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expense Breakdown */}
      {sortedCategories.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <PieChart size={18} className="text-purple-500" />
            <h3 className="font-semibold text-gray-800">Gider Dağılımı</h3>
          </div>
          <div className="space-y-3">
            {sortedCategories.slice(0, 5).map(([cat, amount]) => {
              const info = EXPENSE_CATEGORIES[cat as keyof typeof EXPENSE_CATEGORIES];
              const pct = (amount / maxExpense) * 100;
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{info?.emoji} {info?.label}</span>
                    <span className="text-sm font-semibold text-gray-800">{formatCurrency(amount)}</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-400 to-purple-600 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent Announcements */}
      {recentAnnouncements.length > 0 && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-blue-500" />
            <h3 className="font-semibold text-gray-800">Son Duyurular</h3>
          </div>
          <div className="space-y-2">
            {recentAnnouncements.map(a => (
              <div key={a.id} className={`p-3 rounded-lg border-l-4 ${
                a.priority === 'high' ? 'bg-red-50 border-red-400' :
                a.priority === 'medium' ? 'bg-amber-50 border-amber-400' :
                'bg-blue-50 border-blue-400'
              }`}>
                <p className="text-sm font-medium text-gray-800">{a.title}</p>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{a.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
