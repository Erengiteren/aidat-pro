import type { ExpenseCategory } from '../types';

export const MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'
];

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, { label: string; emoji: string }> = {
  electricity: { label: 'Elektrik', emoji: '⚡' },
  water: { label: 'Su', emoji: '💧' },
  gas: { label: 'Doğalgaz', emoji: '🔥' },
  cleaning: { label: 'Temizlik', emoji: '🧹' },
  elevator: { label: 'Asansör', emoji: '🛗' },
  garden: { label: 'Bahçe', emoji: '🌿' },
  repair: { label: 'Tamirat', emoji: '🔧' },
  insurance: { label: 'Sigorta', emoji: '🛡️' },
  management: { label: 'Yönetim', emoji: '📋' },
  other: { label: 'Diğer', emoji: '📦' },
};

export const PAYMENT_METHODS = {
  cash: 'Nakit',
  bank: 'Banka',
  eft: 'EFT/Havale',
  other: 'Diğer',
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function getMonthYear(month: number, year: number): string {
  return `${MONTHS[month]} ${year}`;
}
