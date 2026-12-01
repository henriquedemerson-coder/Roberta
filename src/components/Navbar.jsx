import { NavLink } from 'react-router-dom';
import { formatBRL } from '../services/currencyService';

export function Navbar({ rate, isManager, theme, onToggleTheme, onOpenManagerModal, onLogoutManager }) {
  return (
    <header className="navbar">
      <div className="container navbar-content">
        <div>
          <span className="brand">SuperCart PDV</span>
          <span className="rate-pill" title="Cotação em tempo real via AwesomeAPI">
            US$ 1,00 = {formatBRL(1, rate)}
          </span>
        </div>
        <nav aria-label="Navegação principal" className="nav-right">
          <ul className="nav-list">
            <li>
              <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
                Caixas / Carrinhos
              </NavLink>
            </li>
            <li>
              <NavLink to="/carts/new" className={({ isActive }) => (isActive ? 'active' : '')}>
                + Nova Compra
              </NavLink>
            </li>
          </ul>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onToggleTheme}
            aria-pressed={theme === 'dark'}
          >
            Ativar modo {theme === 'light' ? 'escuro' : 'claro'}
          </button>
          {isManager ? (
            <button type="button" className="btn btn-manager-active" onClick={onLogoutManager}>
              Gerente Ativo (Bloquear)
            </button>
          ) : (
            <button type="button" className="btn btn-manager" onClick={onOpenManagerModal}>
              Chamar Gerente
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}