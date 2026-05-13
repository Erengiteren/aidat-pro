export interface Resident {
  id: string;
  name: string;
  phone: string;
  floor: number;
  apartment: string; // e.g. "1", "2", "3"
  isOwner: boolean; // malik mi kiracı mı
  moveInDate: string;
  notes: string;
  customDues?: number; // kişiye özel aidat tutarı (boşsa genel tutar geçerli)
}

export interface DuesRecord {
  id: string;
  residentId: string;
  month: number; // 0-11
  year: number;
  amount: number;
  paidAmount: number;
  isPaid: boolean;
  paidDate: string | null;
  paymentMethod: 'cash' | 'bank' | 'eft' | 'other';
  notes: string;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  paidBy: string;
  receiptNote: string;
}

export type ExpenseCategory =
  | 'electricity'
  | 'water'
  | 'gas'
  | 'cleaning'
  | 'elevator'
  | 'garden'
  | 'repair'
  | 'insurance'
  | 'management'
  | 'other';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'low' | 'medium' | 'high';
}

export interface BuildingSettings {
  buildingName: string;
  address: string;
  totalFloors: number;
  totalApartments: number;
  monthlyDues: number;
  managerName: string;
  managerPhone: string;
  initialBalance: number; // 2025 yılından devir bakiye
}

export type TabType = 'dashboard' | 'residents' | 'dues' | 'debts' | 'expenses' | 'announcements' | 'settings';

export type UserRole = 'admin' | 'viewer';

// Borçlandırma tipleri
export type DebtType = 'dues' | 'fixture' | 'maintenance';

export interface DebtRecord {
  id: string;
  residentId: string;
  type: DebtType; // aidat, demirbaş, bina bakım
  description: string;
  amount: number;
  paidAmount: number;
  isPaid: boolean;
  debtDate: string; // borçlandırma tarihi
  dueDate: string; // son ödeme tarihi
  paidDate: string | null;
  paymentMethod: 'cash' | 'bank' | 'eft' | 'other' | null;
  targetOwner: boolean; // true = mülk sahibi öder, false = kiracı öder
  responsibleLabel?: string; // "Mülk Sahibi Öder" veya "Kiracı Öder" - ekranda gösterilecek
}
