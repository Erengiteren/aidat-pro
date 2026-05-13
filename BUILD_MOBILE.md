# 📱 Aidat Pro - Mobil Uygulama Derleme Kılavuzu

Bu kılavuz, Aidat Pro web uygulamasını Android ve iOS için native mobil uygulamaya dönüştürme adımlarını içerir.

---

## 🛠️ Gereksinimler

### Tüm Platformlar için:
- **Node.js** 18 veya üstü
- **npm** veya **yarn**

### Android için:
- **Android Studio** (Arctic Fox veya üstü)
- **JDK 17** veya üstü
- **Android SDK** (API 22 minimum, 34 önerilen)

### iOS için (sadece macOS):
- **macOS** Monterey veya üstü
- **Xcode** 14 veya üstü
- **CocoaPods** (`sudo gem install cocoapods`)
- **Apple Developer Account** (App Store yayını için)

---

## 📥 Projeyi Hazırlama

### 1. Bağımlılıkları Yükle
```bash
npm install
```

### 2. Web Uygulamasını Derle
```bash
npm run build
```

### 3. Native Projeleri Oluştur

**Android:**
```bash
npx cap add android
```

**iOS:**
```bash
npx cap add ios
```

### 4. Web Dosyalarını Native Projelere Kopyala
```bash
npx cap sync
```

---

## 🤖 Android Uygulaması Derleme

### Android Studio ile Açma
```bash
npx cap open android
```

### Manuel APK/AAB Derleme

1. Android Studio açıldığında `Build > Generate Signed Bundle / APK` seçin
2. **APK** (test için) veya **Android App Bundle** (Play Store için) seçin
3. Keystore oluşturun veya mevcut birini kullanın
4. Release build alın

### Komut Satırından APK Derleme
```bash
cd android
./gradlew assembleRelease
```
APK dosyası: `android/app/build/outputs/apk/release/app-release.apk`

### Debug APK (Test için)
```bash
cd android
./gradlew assembleDebug
```

---

## 🍎 iOS Uygulaması Derleme

### Xcode ile Açma
```bash
npx cap open ios
```

### Derleme Adımları

1. Xcode'da projeyi açın
2. Sol panelde **App** projesini seçin
3. **Signing & Capabilities** sekmesinde:
   - Team: Apple Developer hesabınızı seçin
   - Bundle Identifier: `com.eren.aidatpro` (veya kendi domain'iniz)
4. Üst menüden cihaz seçin (iPhone veya Simulator)
5. `Cmd + R` ile çalıştırın veya `Product > Archive` ile App Store build'i alın

### TestFlight / App Store Yayını

1. `Product > Archive` ile arşiv oluşturun
2. Organizer'da arşivi seçip `Distribute App` tıklayın
3. App Store Connect seçip yükleyin

---

## 🔧 Önemli Ayarlar

### Uygulama İkonu Değiştirme

**Android:**
- `android/app/src/main/res/` klasöründeki `mipmap-*` klasörlerine ikon ekleyin

**iOS:**
- Xcode'da `App > Assets.xcassets > AppIcon` içine ikonları sürükleyin

### Splash Screen Değiştirme

**Android:**
- `android/app/src/main/res/drawable/` içine `splash.png` ekleyin

**iOS:**
- Xcode'da `App > Assets.xcassets > Splash` içine görselleri ekleyin

---

## 📲 Telefonunuza Yükleme

### Android
1. Telefonunuzda `Ayarlar > Güvenlik > Bilinmeyen Kaynaklar` açık olmalı
2. APK dosyasını telefona aktarın
3. Dosya yöneticisinden APK'ya dokunup yükleyin

### iOS (Development)
1. iPhone'u Mac'e bağlayın
2. Xcode'da cihazınızı seçin
3. `Cmd + R` ile doğrudan yükleyin

### iOS (TestFlight)
1. App Store Connect'e yükleyin
2. TestFlight'tan test kullanıcılarına dağıtın

---

## 🔄 Güncelleme Yaparken

Her kod değişikliğinden sonra:

```bash
npm run build
npx cap sync
```

Sonra Android Studio veya Xcode'dan tekrar derleyin.

---

## ⚠️ Sorun Giderme

### "SDK location not found" Hatası (Android)
`android/local.properties` dosyası oluşturup SDK yolunu ekleyin:
```
sdk.dir=/Users/KULLANICI/Library/Android/sdk
```

### CocoaPods Hataları (iOS)
```bash
cd ios/App
pod install --repo-update
```

### Gradle Hataları (Android)
```bash
cd android
./gradlew clean
./gradlew build
```

---

## 📊 Versiyon Bilgisi

- **Capacitor:** 8.x
- **Minimum Android:** API 22 (Android 5.1)
- **Minimum iOS:** 13.0

---

## 💡 İpuçları

1. **İlk derleme** uzun sürebilir (bağımlılıklar indiriliyor)
2. **Hot reload** için `npx cap run android` veya `npx cap run ios` kullanın
3. **Gerçek cihazda test** edin, emülatör performansı farklı olabilir
4. **Release build** almadan önce tüm özellikleri test edin

---

## 🆘 Yardım

Sorun yaşarsanız:
- [Capacitor Dökümantasyonu](https://capacitorjs.com/docs)
- [Android Studio Kılavuzu](https://developer.android.com/studio)
- [Xcode Kılavuzu](https://developer.apple.com/xcode/)
