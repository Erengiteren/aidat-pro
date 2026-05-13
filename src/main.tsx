import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import "./index.css";
import App from "./App";

// Native platform ayarları
if (Capacitor.isNativePlatform()) {
  // Status bar ayarla
  StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  StatusBar.setBackgroundColor({ color: '#1e40af' }).catch(() => {});
  
  // Splash screen'i uygulama yüklendikten sonra kapat
  SplashScreen.hide().catch(() => {});
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
