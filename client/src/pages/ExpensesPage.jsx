import { useEffect, useState } from 'react';
import { api } from '../services/api';

const categories = ['Fuel', 'Vehicle maintenance', 'Mobile recharge', 'Food during work', 'Insurance', 'Other expenses'];
const empty = { date: new Date().toISOString().slice(0, 10), category: 'Fuel', amount: '', description: '' };
const money = (paise) => `₹${(paise / 100).toLocaleString('en-IN')}`;

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    const { data } = await api.get('/expenses');
    setExpenses(data.expenses);
  }
  useEffect(() => { load().catch(() => setError('Unable to load expenses')); }, []);

  async function submit(event) {
    event.preventDefault();
    setError('');
    try {
      const payload = { ...form, amount: Number(form.amount) };
      if (editing) await api.patch(`/expenses/${editing}`, payload);
      else await api.post('/expenses', payload);
      setForm(empty); setEditing(null); await load();
    } catch (requestError) { setError(requestError.response?.data?.message || 'Unable to save expense'); }
  }

  async function remove(id) {
    await api.delete(`/expenses/${id}`);
    await load();
  }

  function edit(expense) {
    setEditing(expense._id);
    setForm({ date: expense.date, category: expense.category, amount: expense.amountPaise / 100, description: expense.description });
  }

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Track outflow</p><h1>Expenses</h1></div></div>
      <div className="two-column">
        <form className="panel" onSubmit={submit}>
          <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>
          <div className="form-grid">
            <label>Date<input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}/></label>
            <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Amount (₹)<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })}/></label>
            <label>Description<input value={form.description} maxLength="300" onChange={(e) => setForm({ ...form, description: e.target.value })}/></label>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="button-row"><button className="primary-button" type="submit">{editing ? 'Update expense' : 'Add expense'}</button>{editing && <button type="button" className="secondary-button" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</button>}</div>
        </form>
        <section className="panel"><div className="metric-card compact"><span>Total expenses</span><strong>{money(expenses.reduce((sum, item) => sum + item.amountPaise, 0))}</strong></div></section>
      </div>
      <section className="panel"><div className="table-wrap"><table><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{expenses.map((item) => <tr key={item._id}><td>{item.date}</td><td>{item.category}</td><td>{item.description || '—'}</td><td><strong>{money(item.amountPaise)}</strong></td><td><button className="table-action" onClick={() => edit(item)}>Edit</button><button className="table-action danger" onClick={() => remove(item._id)}>Delete</button></td></tr>)}</tbody></table></div>{!expenses.length && <div className="empty-state"><span>↗</span><p>No expense records yet</p></div>}</section>
    </>
  );
}
