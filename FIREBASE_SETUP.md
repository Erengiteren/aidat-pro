# 🔥 Firebase Kurulum Kılavuzu (5 Dakika)

Bu kılavuzu takip ederek verilerinizi tüm cihazlarda senkron edebilirsiniz.

---

## Adım 1: Firebase'e Git

Tarayıcıda şu adrese git:
👉 **https://console.firebase.google.com**

Google hesabınla giriş yap.

---

## Adım 2: Yeni Proje Oluştur

1. **"Proje Ekle"** (Add Project) butonuna tıkla
2. Proje adı: **AidatPro** yaz
3. Google Analytics → **Devre dışı bırak** (gerek yok)
4. **"Proje Oluştur"** tıkla
5. Hazır olunca **"Devam"** tıkla

---

## Adım 3: Realtime Database Oluştur

1. Sol menüden **"Build"** → **"Realtime Database"** tıkla
2. **"Veritabanı Oluştur"** (Create Database) tıkla
3. Konum: **Europe (europe-west1)** seç → **İleri**
4. Güvenlik kuralları: **"Test modunda başlat"** seç → **Etkinleştir**

> ⚠️ Test modu 30 gün sonra kapanır. O zaman kuralları güncellemeniz gerekir (aşağıda anlatılıyor).

---

## Adım 4: Web Uygulaması Ekle

1. Proje ana sayfasında **"Web"** ikonuna (</>) tıkla
2. Uygulama adı: **AidatPro** yaz
3. **"Uygulamayı kaydet"** tıkla
4. Ekranda **firebaseConfig** bilgileri görünecek. Şöyle bir şey:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB...",
  authDomain: "aidatpro-xxxxx.firebaseapp.com",
  databaseURL: "https://aidatpro-xxxxx-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "aidatpro-xxxxx",
  storageBucket: "aidatpro-xxxxx.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456789"
};
```

**Bu bilgileri kopyala!**

---

## Adım 5: Kodu Güncelle

`src/firebase.ts` dosyasını aç ve **firebaseConfig** kısmını kendi bilgilerinle değiştir:

```typescript
const firebaseConfig = {
  apiKey: "SENİN_API_KEY",
  authDomain: "SENİN_AUTH_DOMAIN",
  databaseURL: "SENİN_DATABASE_URL",
  projectId: "SENİN_PROJECT_ID",
  storageBucket: "SENİN_STORAGE_BUCKET",
  messagingSenderId: "SENİN_MESSAGING_ID",
  appId: "SENİN_APP_ID"
};
```

---

## Adım 6: Yeniden Derle

```bash
npm run build
```

---

## ✅ Tamam!

Artık:
- 📱 Telefonundan veri girdiğinde → bilgisayarda da görünür
- 💻 Bilgisayardan güncellediğinde → telefonda da güncellenir
- 👥 Yönetici ve sakinler aynı verileri görür
- ⚡ Gerçek zamanlı senkronizasyon

---

## 🔒 Güvenlik Kuralları (30 gün sonra)

Test modu süresi dolunca Firebase Database → Rules kısmına gidip şunu yapıştırın:

```json
{
  "rules": {
    "aidatpro": {
      ".read": true,
      ".write": true
    }
  }
}
```

**"Yayınla"** tıklayın.

---

## ❓ Sorun Giderme

### "Firebase bağlantı hatası" alıyorum
- `databaseURL` doğru mu kontrol edin
- İnternet bağlantınızı kontrol edin

### Veriler senkron olmuyor
- Tarayıcı konsolunu açın (F12 → Console)
- "✅ Firebase bağlantısı başarılı" mesajı var mı kontrol edin
- Yoksa firebaseConfig bilgilerinizi kontrol edin

### Eski verilerim kayboldu
- Firebase'e ilk bağlandığında mevcut veriler otomatik yüklenir
- Sorun olursa Ayarlar → "Verileri Dışa Aktar" ile yedek alabilirsiniz
