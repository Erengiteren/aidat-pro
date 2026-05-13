import { useState, useEffect, useCallback, useRef } from 'react';
import type { Resident, DuesRecord, Expense, Announcement, BuildingSettings, DebtRecord } from './types';
import { saveToFirebase, listenFirebase, isFirebaseReady } from './firebase';

const STORAGE_KEYS = {
  residents: 'aidatpro_residents',
  dues: 'aidatpro_dues',
  expenses: 'aidatpro_expenses',
  announcements: 'aidatpro_announcements',
  settings: 'aidatpro_settings',
  debts: 'aidatpro_debts',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// Hem localStorage hem Firebase'e kaydet
function saveBoth<T>(localKey: string, firebaseKey: string, data: T) {
  saveToStorage(localKey, data);
  saveToFirebase(firebaseKey, data);
}

export const defaultSettings: BuildingSettings = {
  buildingName: 'Eren Apartmanı',
  address: '',
  totalFloors: 3,
  totalApartments: 6,
  monthlyDues: 850,
  managerName: '',
  managerPhone: '',
  initialBalance: 6000, // 2025 yılından devir bakiye
};

// Helper: get dues amount for a resident
export function getResidentDuesAmount(resident: Resident, defaultAmount: number): number {
  return resident.customDues != null ? resident.customDues : defaultAmount;
}

// Ay isimleri
const MONTH_NAMES = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Sample data generator - 2026 Ocak'tan itibaren
function generateSampleData() {
  const apartmentData: { name: string; apartment: string; floor: number; customDues?: number }[] = [
    { name: 'Daire 1', apartment: '1', floor: 1 },
    { name: 'Daire 2', apartment: '2', floor: 1 },
    { name: 'Daire 3', apartment: '3', floor: 2, customDues: 500 },
    { name: 'Daire 4', apartment: '4', floor: 2 },
    { name: 'Daire 5', apartment: '5', floor: 3 },
    { name: 'Daire 6', apartment: '6', floor: 3 },
  ];

  const residents: Resident[] = apartmentData.map((data, i) => ({
    id: `r${i + 1}`,
    name: data.name,
    phone: '',
    floor: data.floor,
    apartment: data.apartment,
    isOwner: true,
    moveInDate: '2023-01-15',
    notes: data.customDues ? 'Özel aidat: 500 ₺' : '',
    customDues: data.customDues,
  }));

  const now = new Date();
  const currentYear = 2026; // Sabit 2026
  const currentMonth = now.getMonth(); // 0-indexed (0=Ocak, 4=Mayıs, vb.)

  // Aidatlar - 2026 Ocak'tan bugüne kadar, HEPS ÖDENDİ
  const dues: DuesRecord[] = [];
  residents.forEach(r => {
    const duesAmount = getResidentDuesAmount(r, 850);
    for (let m = 0; m <= currentMonth; m++) {
      const payDay = Math.min(10 + Math.floor(Math.random() * 5), 28); // Ayın 10-15'i arası ödeme
      dues.push({
        id: `d${r.id}_${currentYear}_${m}`,
        residentId: r.id,
        month: m,
        year: currentYear,
        amount: duesAmount,
        paidAmount: duesAmount,
        isPaid: true,
        paidDate: `${currentYear}-${String(m + 1).padStart(2, '0')}-${String(payDay).padStart(2, '0')}`,
        paymentMethod: (['cash', 'bank', 'eft'] as const)[Math.floor(Math.random() * 3)],
        notes: '',
      });
    }
  });

  // Giderler - 2026 Ocak'tan bugüne kadar
  const expenses: Expense[] = [];
  let expenseId = 1;
  
  // Ocak ayına özel giderler
  // 1. Yönetim Gideri - Her yılın Ocak 15'inde (2026 için 2000 TL, her yıl %50 zam)
  const managementFee2026 = 2000; // 2026 bazı, her yıl %50 zam ile artacak
  expenses.push({
    id: `e${expenseId++}`,
    category: 'management',
    description: `${currentYear} Yılı Yönetim Gideri`,
    amount: managementFee2026,
    date: `${currentYear}-01-15`,
    paidBy: 'Yönetici',
    receiptNote: 'Yıllık yönetim gideri',
  });

  // 2. Temizlik Malzemesi - Ocak ayında 1500 TL
  expenses.push({
    id: `e${expenseId++}`,
    category: 'cleaning',
    description: `${MONTH_NAMES[0]} ${currentYear} - Temizlik Malzemesi`,
    amount: 1500,
    date: `${currentYear}-01-03`,
    paidBy: 'Yönetici',
    receiptNote: 'Yıllık temizlik malzemesi alımı',
  });

  // Aylık düzenli giderler
  for (let m = 0; m <= currentMonth; m++) {
    const monthName = MONTH_NAMES[m];
    const monthStr = String(m + 1).padStart(2, '0');
    const cleaningDate = `${currentYear}-${monthStr}-02`; // Her ayın 2'si
    const elevatorDate = `${currentYear}-${monthStr}-15`;

    // Temizlik Hizmeti gideri - Her ayın 2'si
    expenses.push({
      id: `e${expenseId++}`,
      category: 'cleaning',
      description: `${monthName} ${currentYear} - Temizlik Hizmeti`,
      amount: 1800,
      date: cleaningDate,
      paidBy: 'Yönetici',
      receiptNote: '',
    });

    // Asansör bakım gideri - Her ayın 15'i
    expenses.push({
      id: `e${expenseId++}`,
      category: 'elevator',
      description: `${monthName} ${currentYear} - Asansör Bakımı`,
      amount: 1600,
      date: elevatorDate,
      paidBy: 'Yönetici',
      receiptNote: 'Aylık bakım',
    });
  }

  const announcements: Announcement[] = [];

  return { residents, dues, expenses, announcements };
}

export function useStore() {
  const [residents, setResidents] = useState<Resident[]>(() => {
    const saved = loadFromStorage<Resident[]>(STORAGE_KEYS.residents, []);
    // Sadece hiç veri yoksa örnek veri oluştur (ilk kurulum)
    if (saved.length === 0) {
      const sample = generateSampleData();
      saveToStorage(STORAGE_KEYS.residents, sample.residents);
      saveToStorage(STORAGE_KEYS.dues, sample.dues);
      saveToStorage(STORAGE_KEYS.expenses, sample.expenses);
      saveToStorage(STORAGE_KEYS.announcements, sample.announcements);
      return sample.residents;
    }
    return saved;
  });

  const [dues, setDues] = useState<DuesRecord[]>(() =>
    loadFromStorage<DuesRecord[]>(STORAGE_KEYS.dues, [])
  );

  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadFromStorage<Expense[]>(STORAGE_KEYS.expenses, [])
  );

  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    loadFromStorage<Announcement[]>(STORAGE_KEYS.announcements, [])
  );

  const [settings, setSettings] = useState<BuildingSettings>(() =>
    loadFromStorage<BuildingSettings>(STORAGE_KEYS.settings, defaultSettings)
  );

  const [debts, setDebts] = useState<DebtRecord[]>(() =>
    loadFromStorage<DebtRecord[]>(STORAGE_KEYS.debts, [])
  );

  // Hem localStorage hem Firebase'e kaydet
  useEffect(() => saveBoth(STORAGE_KEYS.residents, 'residents', residents), [residents]);
  useEffect(() => saveBoth(STORAGE_KEYS.dues, 'dues', dues), [dues]);
  useEffect(() => saveBoth(STORAGE_KEYS.expenses, 'expenses', expenses), [expenses]);
  useEffect(() => saveBoth(STORAGE_KEYS.announcements, 'announcements', announcements), [announcements]);
  useEffect(() => saveBoth(STORAGE_KEYS.settings, 'settings', settings), [settings]);
  useEffect(() => saveBoth(STORAGE_KEYS.debts, 'debts', debts), [debts]);

  // Firebase'den gerçek zamanlı dinle — ilk veri gelene kadar bekle, boş veri gelirse yoksay
  const firebaseInitDone = useRef(false);
  useEffect(() => {
    if (!isFirebaseReady) return;

    // İlk açılışta kendi verilerimizi Firebase'e gönder (boşsa diye)
    if (!firebaseInitDone.current) {
      firebaseInitDone.current = true;
      if (residents.length > 0) {
        saveToFirebase('residents', residents);
        saveToFirebase('dues', dues);
        saveToFirebase('expenses', expenses);
        saveToFirebase('announcements', announcements);
        saveToFirebase('settings', settings);
        saveToFirebase('debts', debts);
      }
    }

    const unsubs: (() => void)[] = [];


    const listen = <T,>(path: string, setter: (val: T) => void, validator: (val: unknown) => boolean) => {
      let isFirst = true;
      unsubs.push(listenFirebase<T>(path, (data) => {
        if (isFirst) { isFirst = false; return; } // İlk veriyi atla
        if (data && validator(data)) setter(data as T);
      }));
    };

    listen<Resident[]>('residents', setResidents, (d) => Array.isArray(d) && (d as Resident[]).length > 0);
    listen<DuesRecord[]>('dues', setDues, (d) => Array.isArray(d));
    listen<Expense[]>('expenses', setExpenses, (d) => Array.isArray(d));
    listen<Announcement[]>('announcements', setAnnouncements, (d) => Array.isArray(d));
    listen<BuildingSettings>('settings', setSettings, (d) => typeof d === 'object' && d !== null);
    listen<DebtRecord[]>('debts', setDebts, (d) => Array.isArray(d));

    return () => unsubs.forEach(u => u());
  }, []);

  const addResident = useCallback((resident: Resident) => {
    setResidents(prev => [...prev, resident]);
  }, []);

  const updateResident = useCallback((resident: Resident) => {
    setResidents(prev => prev.map(r => r.id === resident.id ? resident : r));
  }, []);

  const deleteResident = useCallback((id: string) => {
    setResidents(prev => prev.filter(r => r.id !== id));
    setDues(prev => prev.filter(d => d.residentId !== id));
  }, []);

  const addDues = useCallback((record: DuesRecord) => {
    setDues(prev => [...prev, record]);
  }, []);

  const updateDues = useCallback((record: DuesRecord) => {
    setDues(prev => prev.map(d => d.id === record.id ? record : d));
  }, []);

  const deleteDues = useCallback((id: string) => {
    setDues(prev => prev.filter(d => d.id !== id));
  }, []);

  const addExpense = useCallback((expense: Expense) => {
    setExpenses(prev => [...prev, expense]);
  }, []);

  const updateExpense = useCallback((expense: Expense) => {
    setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e));
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const addAnnouncement = useCallback((announcement: Announcement) => {
    setAnnouncements(prev => [announcement, ...prev]);
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements(prev => prev.filter(a => a.id !== id));
  }, []);

  const updateSettings = useCallback((newSettings: BuildingSettings) => {
    setSettings(newSettings);
  }, []);

  const addDebt = useCallback((debt: DebtRecord) => {
    setDebts(prev => [...prev, debt]);
  }, []);

  const addBulkDebts = useCallback((newDebts: DebtRecord[]) => {
    setDebts(prev => [...prev, ...newDebts]);
  }, []);

  const updateDebt = useCallback((debt: DebtRecord) => {
    setDebts(prev => prev.map(d => d.id === debt.id ? debt : d));
  }, []);

  const deleteDebt = useCallback((id: string) => {
    setDebts(prev => prev.filter(d => d.id !== id));
  }, []);

  const resetAllData = useCallback(() => {
    const sample = generateSampleData();
    setResidents(sample.residents);
    setDues(sample.dues);
    setExpenses(sample.expenses);
    setAnnouncements(sample.announcements);
    setSettings(defaultSettings);
    setDebts([]);
  }, []);

  return {
    residents, dues, expenses, announcements, settings, debts,
    addResident, updateResident, deleteResident,
    addDues, updateDues, deleteDues,
    addExpense, updateExpense, deleteExpense,
    addAnnouncement, deleteAnnouncement,
    addDebt, addBulkDebts, updateDebt, deleteDebt,
    updateSettings, resetAllData,
  };
}

export type Store = ReturnType<typeof useStore>;
