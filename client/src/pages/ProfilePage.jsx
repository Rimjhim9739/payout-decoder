import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [language, setLanguage] = useState(user?.language || 'en');
  const [message, setMessage] = useState('');

  async function save(event) {
    event.preventDefault();
    try {
      const { data } = await api.patch('/auth/profile', { name, language });
      setUser(data.user); setMessage('Profile updated.');
    } catch (error) { setMessage(error.response?.data?.message || 'Unable to update profile'); }
  }

  async function deleteAccount() {
    if (!window.confirm('Delete your account and all payout, expense and savings records?')) return;
    await api.delete('/auth/account');
    await logout();
    navigate('/login');
  }

  return (
    <><div className="page-heading"><div><p className="eyebrow">Account settings</p><h1>Profile</h1></div></div><section className="panel profile-form"><form onSubmit={save}><label>Name<input required minLength="2" value={name} onChange={(e) => setName(e.target.value)}/></label><label>Email<input value={user?.email || ''} disabled/></label><label>Language<select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="en">English</option><option value="hi">हिन्दी</option><option value="kn">ಕನ್ನಡ</option></select></label>{message && <div className="form-error" role="status">{message}</div>}<button className="primary-button" type="submit">Save changes</button></form><div className="danger-zone"><h2>Delete account</h2><p>This permanently removes all your application records.</p><button type="button" className="danger-button" onClick={deleteAccount}>Delete account and data</button></div></section></>
  );
}
