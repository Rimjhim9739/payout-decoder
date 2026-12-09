import { useEffect, useState } from 'react';
import { api } from '../services/api';

const empty = { name: '', target: '', current: '', targetDate: '' };
const money = (paise) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export default function SavingsPage() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');

  async function load() { setGoals((await api.get('/savings')).data.goals); }
  useEffect(() => { load().catch(() => setError('Unable to load savings goals')); }, []);

  async function save(event) {
    event.preventDefault();
    try {
      await api.post('/savings', { ...form, target: Number(form.target), current: Number(form.current || 0) });
      setForm(empty); await load();
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to save goal'); }
  }

  function calculate(goal) {
    const remaining = Math.max(0, goal.targetPaise - goal.currentPaise);
    const days = Math.max(1, Math.ceil((new Date(`${goal.targetDate}T00:00:00`) - new Date()) / 86400000));
    return { daily: remaining / days / 100, weekly: remaining / 7 / 100 };
  }

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Plan ahead</p><h1>Smart Savings</h1></div></div>
      <div className="two-column">
        <form className="panel" onSubmit={save}><h2>Create savings goal</h2><div className="form-grid"><label>Goal name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/></label><label>Target amount (₹)<input type="number" min="1" step="0.01" required value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}/></label><label>Current savings (₹)<input type="number" min="0" step="0.01" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })}/></label><label>Target date<input type="date" required value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })}/></label></div>{error && <div className="form-error">{error}</div>}<button className="primary-button" type="submit">Create goal</button></form>
        <section className="panel"><h2>How it works</h2><p>Set an amount and date. Payout Decoder estimates what to save each day and week to reach it.</p></section>
      </div>
      <section className="goals-grid">{goals.map((goal) => { const progress = Math.min(100, Math.round(goal.currentPaise / goal.targetPaise * 100)); const plan = calculate(goal); return <article className="panel goal-card" key={goal._id}><div className="goal-heading"><span className="goal-icon">◎</span><button type="button" className="table-action danger" onClick={async () => { await api.delete(`/savings/${goal._id}`); await load(); }}>Delete</button></div><h2>{goal.name}</h2><p><strong>{money(goal.currentPaise)}</strong> of {money(goal.targetPaise)}</p><div className="progress"><span style={{ width: `${progress}%` }}/></div><small>{progress}% complete · Target {goal.targetDate}</small><div className="savings-plan"><span><small>Daily</small><strong>₹{plan.daily.toFixed(0)}</strong></span><span><small>Weekly</small><strong>₹{plan.weekly.toFixed(0)}</strong></span></div></article>; })}{!goals.length && <div className="empty-state panel"><span>◎</span><p>No savings goals yet</p></div>}</section>
    </>
  );
}
