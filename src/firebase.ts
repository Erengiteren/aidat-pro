import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getDatabase, ref, set, onValue, off } from 'firebase/database';

// ─── Firebase Ayarları ───
// Bu bağlantı, verilen Realtime Database URL'si ile kuruluyor.
// Not: Firebase kuralları yine Firebase Console içinden ayrıca tanımlanmalıdır.
const firebaseConfig: FirebaseOptions = {
  databaseURL: 'https://aidatpro-3ebbf-default-rtdb.firebaseio.com/',
  projectId: 'aidatpro-3ebbf',
};

let db: ReturnType<typeof getDatabase> | null = null;
let isFirebaseReady = false;

try {
  if (firebaseConfig.databaseURL) {
    const app = initializeApp(firebaseConfig);
    db = getDatabase(app);
    isFirebaseReady = true;
    console.log('✅ Firebase bağlantısı başarılı');
  } else {
    console.log('⚠️ Firebase yapılandırılmamış, veriler sadece bu cihazda saklanacak');
  }
} catch (error) {
  console.error('❌ Firebase bağlantı hatası:', error);
}

export function saveToFirebase<T>(path: string, data: T): void {
  if (!db || !isFirebaseReady) return;
  try {
    set(ref(db, `aidatpro/${path}`), data);
  } catch (error) {
    console.error('Firebase kayıt hatası:', error);
  }
}

export function listenFirebase<T>(
  path: string,
  callback: (data: T | null) => void
): () => void {
  if (!db || !isFirebaseReady) return () => {};

  const dbRef = ref(db, `aidatpro/${path}`);
  onValue(dbRef, (snapshot) => {
    callback(snapshot.val());
  });

  return () => off(dbRef);
}

export { isFirebaseReady };
