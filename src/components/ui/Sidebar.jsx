import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Trophy, Home, Plus, Menu, X, BarChart3, Calendar, Settings
} from 'lucide-react';

const navItems = [
  { icon: Home, label: 'Inicio', path: '/' },
  { icon: Plus, label: 'Nuevo Torneo', path: '/create' },
];

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const toggle = () => setMobileOpen((v) => !v);

  return (
    <>
      {/* Mobile header */}
      <header className="mobile-header">
        <div className="flex items-center gap-2">
          <div className="sidebar__logo-icon" style={{ width: 28, height: 28, fontSize: '0.9rem' }}>🏆</div>
          <span className="mobile-header__title">CHAMPIONSHIP</span>
        </div>
        <button className="btn btn--ghost btn--icon" onClick={toggle} aria-label="Menu">
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* Overlay */}
      {mobileOpen && (
        <div className="sidebar-overlay sidebar-overlay--visible" onClick={toggle} />
      )}

      {/* Sidebar */}
      <nav className={`sidebar${mobileOpen ? ' sidebar--open' : ''}`}>
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">🏆</div>
          <div>
            <div className="sidebar__logo-text">Championship</div>
            <div className="sidebar__logo-sub">Manager</div>
          </div>
        </div>

        <div className="sidebar__nav">
          <span className="sidebar__nav-label">Navegación</span>

          {navItems.map(({ icon: Icon, label, path }) => {
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                className={`nav-item${isActive ? ' nav-item--active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={18} className="nav-item__icon" />
                {label}
              </Link>
            );
          })}
        </div>

        <div className="sidebar__footer">
          <div className="sidebar__version">v1.0.0 · Solo fútbol ⚽</div>
        </div>
      </nav>
    </>
  );
}
