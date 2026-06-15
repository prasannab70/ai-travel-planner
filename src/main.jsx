import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext';
import './utils/toast';

// ── Capacitor native setup ─────────────────────────────────────────
const setupCapacitor = async () => {
  try {
    // Handle Android back button
    const { App: CapApp } = await import('@capacitor/app');
    CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) window.history.back();
      else CapApp.exitApp();
    });
  } catch (e) {}

  try {
    // Configure status bar to NOT overlay content
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: '#0d1117' });
    // Do NOT set overlay - let the status bar push content down
    await StatusBar.setOverlaysWebView({ overlay: false });
  } catch (e) {}

  try {
    // Hide splash screen once app is ready
    const { SplashScreen } = await import('@capacitor/splash-screen');
    await SplashScreen.hide();
  } catch (e) {}
};

// Run setup after a short delay to let the app render first
setTimeout(setupCapacitor, 300);

// ── Unregister any stale service workers (causes double-load in Capacitor) ──
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(registrations => {
    registrations.forEach(r => r.unregister());
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
);
