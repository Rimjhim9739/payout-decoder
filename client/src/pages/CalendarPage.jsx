import { useEffect, useState } from 'react';
import { api } from '../services/api';

const money = (paise) => `₹${((paise || 0) / 100).toLocaleString('en-IN')}`;

export default function CalendarPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [payouts, setPayouts] = useState([]);

  useEffect(() => { api.get('/payouts', { params: { month } }).then(({ data }) => setPayouts(data.payouts)).catch(() => setPayouts([])); }, [month]);

  function shiftMonth(offset) {
    const date = new Date(`${month}-01T00:00:00`);
    date.setMonth(date.getMonth() + offset);
    setMonth(date.toISOString().slice(0, 7));
  }

  const sorted = [...payouts].sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  const best = sorted.reduce((a, b) => (b.displayedPayoutPaise > (a?.displayedPayoutPaise || -1) ? b : a), null);
  const lowest = sorted.reduce((a, b) => (b.displayedPayoutPaise < (a?.displayedPayoutPaise || Infinity) ? b : a), null);

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Daily records</p><h1>Earnings Calendar</h1></div><div className="month-control"><button onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button><strong>{month}</strong><button onClick={() => shiftMonth(1)} aria-label="Next month">›</button></div></div>
      <section className="metric-grid"><article className="metric-card"><span>Best earning day</span><strong>{best ? money(best.displayedPayoutPaise) : '—'}</strong><small>{best?.date || 'No record'}</small></article><article className="metric-card"><span>Lowest earning day</span><strong>{lowest ? money(lowest.displayedPayoutPaise) : '—'}</strong><small>{lowest?.date || 'No record'}</small></article><article className="metric-card accent-card"><span>Total trips</span><strong>{payouts.reduce((sum, item) => sum + (item.trips || 0), 0)}</strong><small>Selected month</small></article></section>
      <section className="panel"><div className="table-wrap"><table><thead><tr><th>Date</th><th>Trips</th><th>Incentives</th><th>Deductions</th><th>Earnings</th></tr></thead><tbody>{payouts.map((item) => <tr key={item._id}><td>{item.date || '—'}</td><td>{item.trips}</td><td>{money(item.incentivesPaise)}</td><td>{money(item.deductionsPaise + item.penaltiesPaise)}</td><td><strong>{money(item.displayedPayoutPaise)}</strong></td></tr>)}</tbody></table></div>{!payouts.length && <div className="empty-state"><span>▣</span><p>No payout records for this month</p></div>}</section>
    </>
  );
}
