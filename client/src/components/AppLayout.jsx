import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import VoiceAssistant from './VoiceAssistant';

const links = [
  ['/', '▦', 'dashboard'], ['/decoder', '⌗', 'decoder'], ['/expenses', '↗', 'expenses'],
  ['/savings', '◎', 'savings'], ['/calendar', '▣', 'calendar'], ['/wallet', '▱', 'wallet'],
  ['/dispute', '⚑', 'dispute'], ['/awareness', '◉', 'awareness']
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { language, changeLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand"><span className="brand-mark">P</span><span>Payout Decoder for Gig Workers</span></div>
        <nav className="nav-list" aria-label="Primary navigation">
          {links.map(([path, icon, key]) => (
            <NavLink key={path} to={path} end={path === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{icon}</span><span>{t(key)}</span>
            </NavLink>
          ))}
        </nav>
        <button type="button" className="profile-card" onClick={() => navigate('/profile')}>
          <span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          <span><strong>{user?.name || 'User'}</strong><small>{t('profile')}</small></span>
        </button>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button type="button" className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMobileOpen((open) => !open)}>☰</button>
          <div className="topbar-actions">
            <label className="language-select">
              <span>Language</span>
              <select value={language} onChange={(event) => changeLanguage(event.target.value)} aria-label="Language">
                <option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option>
              </select>
            </label>
            <button type="button" className="icon-button" aria-label="Log out" onClick={handleLogout}>↪</button>
          </div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
      <VoiceAssistant />
    </div>
  );
}
