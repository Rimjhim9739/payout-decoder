import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function AuthPage() {
  const { user, loading, login, register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  if (!loading && user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
      navigate('/');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to continue. Please try again.');
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="brand"><span className="brand-mark">P</span><span>Payout Decoder for Gig Workers</span></div>
        <div><h1>Your earnings,<br />made clear.</h1><p>Understand payouts, track expenses and plan your next milestone.</p></div>
      </section>
      <section className="auth-card-wrap">
        <form className="auth-card" onSubmit={submit}>
          <h2>{mode === 'login' ? t('signIn') : t('createAccount')}</h2>
          {mode === 'register' && <label>{t('name')}<input required minLength="2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>}
          <label>{t('email')}<input type="email" required autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>{t('password')}<input type="password" required minLength="8" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button className="primary-button" type="submit">{mode === 'login' ? t('login') : t('register')}</button>
          <button className="text-button" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'New here? Create account' : 'Already have an account? Sign in'}
          </button>
        </form>
      </section>
    </div>
  );
}
