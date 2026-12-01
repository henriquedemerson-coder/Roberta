import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ManagerModal } from './components/ManagerModal';
import { CartListPage } from './pages/CartListPage';
import { CartDetailPage } from './pages/CartDetailPage';
import { CartFormPage } from './pages/CartFormPage';
import { getUsdToBrlRate } from './services/currencyService';

export default function App() {
  const [rate, setRate] = useState(5.5);
  const [isManager, setIsManager] = useState(() => sessionStorage.getItem('supercart_is_manager') === 'true');
  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    getUsdToBrlRate().then(setRate);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function handleAuthorizeManager() {
    setIsManager(true);
    sessionStorage.setItem('supercart_is_manager', 'true');
  }

  function handleLogoutManager() {
    setIsManager(false);
    sessionStorage.removeItem('supercart_is_manager');
  }

  return (
    <BrowserRouter>
      <Navbar
        rate={rate}
        isManager={isManager}
        theme={theme}
        onToggleTheme={() => setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light')}
        onOpenManagerModal={() => setIsManagerModalOpen(true)}
        onLogoutManager={handleLogoutManager}
      />
      <ManagerModal
        isOpen={isManagerModalOpen}
        onClose={() => setIsManagerModalOpen(false)}
        onAuthorize={handleAuthorizeManager}
      />
      <main className="container main-content">
        <Routes>
          <Route
            path="/"
            element={<CartListPage rate={rate} isManager={isManager} onRequestManager={() => setIsManagerModalOpen(true)} />}
          />
          <Route path="/carts/new" element={<CartFormPage rate={rate} />} />
          <Route
            path="/carts/:id"
            element={<CartDetailPage rate={rate} isManager={isManager} onRequestManager={() => setIsManagerModalOpen(true)} />}
          />
        </Routes>
      </main>
    </BrowserRouter>
  );
}