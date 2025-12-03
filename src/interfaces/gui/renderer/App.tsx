import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import MainLayout from './layouts/MainLayout';
import { ResourcesPage } from './src/modules/resources/pages/ResourcesPage';
import { SettingsPage } from './src/modules/settings/pages/SettingsPage';
import { useAppStore } from './src/shared/store/app-store';

function App() {
  const { selectedCollectionId, theme, setTheme } = useAppStore();

  console.log('[App] Rendering, window.api:', typeof window.api);
  console.log('[App] window.api object:', window.api);

  // Initialize theme
  useEffect(() => {
    console.log('[App] useEffect running - initializing theme...');
    console.log('[App] window.api available:', !!window.api);
    console.log('[App] window.api.config available:', !!window.api?.config);
    
    const initTheme = async () => {
      try {
        console.log('[App] Calling window.api.config.getTheme()...');
        const savedTheme = await window.api.config.getTheme();
        console.log('[App] Got saved theme:', savedTheme);
        setTheme(savedTheme);
        
        if (savedTheme === 'system') {
          const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          console.log('[App] System theme, isDark:', isDark);
          document.documentElement.classList.toggle('dark', isDark);
        } else {
          console.log('[App] Setting theme to:', savedTheme);
          document.documentElement.classList.toggle('dark', savedTheme === 'dark');
        }
        console.log('[App] Theme initialized successfully');
      } catch (error) {
        console.error('[App] Failed to get theme from API:', error);
        console.log('[App] Falling back to system theme');
        // Default to system theme if API not available
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.classList.toggle('dark', isDark);
      }
    };
    initTheme();

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      console.log('[App] System theme changed, current app theme:', useAppStore.getState().theme);
      if (useAppStore.getState().theme === 'system') {
        document.documentElement.classList.toggle('dark', e.matches);
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [setTheme]);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<ResourcesPage collectionId={selectedCollectionId} />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
