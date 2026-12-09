import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Area, AreaChart, ResponsiveContainer, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';

const colors = ['#0d6b5c', '#f4b942', '#7aa89e', '#dfece8', '#b6cbc5', '#d78c64'];
const formatMoney = (paise) => `₹${((paise || 0) / 100).toLocaleString('en-IN')}`;

export default function DashboardPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [payouts, setPayouts] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/payouts'), api.get('/expenses')])
      .then(([payoutResult, expenseResult]) => { setPayouts(payoutResult.data.payouts); setExpenses(expenseResult.data.expenses); })
      .catch(() => {});
  }, []);

  const income = payouts.reduce((sum, item) => sum + (item.displayedPayoutPaise || 0), 0);
  const expenseTotal = expenses.reduce((sum, item) => sum + item.amountPaise, 0);
  const chartData = payouts.slice(0, 7).reverse().map((item) => ({ date: item.date.slice(5), income: item.displayedPayoutPaise / 100 }));
  const categoryMap = expenses.reduce((map, item) => { map[item.category] = (map[item.category] || 0) + item.amountPaise; return map; }, {});
  const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value: value / 100 }));

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">{t('overview')}</p><h1>Good morning</h1></div><button className="primary-button" onClick={() => navigate('/decoder')}>+ {t('uploadPayout')}</button></div>
      <section className="metric-grid">
        <article className="metric-card"><span>{t('totalIncome')}</span><strong>{formatMoney(income)}</strong><small className="positive">This month</small></article>
        <article className="metric-card"><span>{t('totalExpenses')}</span><strong>{formatMoney(expenseTotal)}</strong><small>Recorded expenses</small></article>
        <article className="metric-card accent-card"><span>{t('netEarnings')}</span><strong>{formatMoney(income - expenseTotal)}</strong><small>Income less expenses</small></article>
      </section>
      <section className="dashboard-grid">
        <article className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">Earnings trend</p><h2>Income activity</h2></div></div>
          {chartData.length ? <ResponsiveContainer width="100%" height={260}><AreaChart data={chartData}><defs><linearGradient id="income" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0d6b5c" stopOpacity={0.28}/><stop offset="95%" stopColor="#0d6b5c" stopOpacity={0}/></linearGradient></defs><Tooltip/><Area type="monotone" dataKey="income" stroke="#0d6b5c" strokeWidth={3} fill="url(#income)" /></AreaChart></ResponsiveContainer> : <div className="empty-state"><span>▥</span><p>{t('noData')}</p></div>}
        </article>
        <article className="panel"><div className="panel-heading"><div><p className="eyebrow">Spending</p><h2>{t('expenseBreakdown')}</h2></div></div>
          {pieData.length ? <><ResponsiveContainer width="100%" height={210}><PieChart><Pie data={pieData} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={3}>{pieData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="legend">{pieData.map((item, i) => <span key={item.name}><i style={{ background: colors[i % colors.length] }}/>{item.name}</span>)}</div></> : <div className="empty-state"><span>◌</span><p>{t('noData')}</p></div>}
        </article>
      </section>
      <section className="panel"><div className="panel-heading"><div><p className="eyebrow">Latest records</p><h2>{t('recentPayouts')}</h2></div></div>
        {payouts.length ? <div className="table-wrap"><table><thead><tr><th>Date</th><th>Trips</th><th>Status</th><th>Payout</th></tr></thead><tbody>{payouts.slice(0, 5).map((item) => <tr key={item._id}><td>{item.date || '—'}</td><td>{item.trips}</td><td><span className={`status ${item.status === 'MATCHED' ? 'matched' : 'review'}`}>{item.status}</span></td><td><strong>{formatMoney(item.displayedPayoutPaise)}</strong></td></tr>)}</tbody></table></div> : <div className="empty-state"><span>▤</span><p>{t('noData')}</p></div>}
      </section>
    </>
  );
}
