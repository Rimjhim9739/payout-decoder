import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { api } from '../services/api';

const disclaimer = 'Self-reported summary generated from user-provided payout records. Not an official platform statement, bank certificate or verified income certificate.';
const money = (paise) => `₹${((paise || 0) / 100).toFixed(2)}`;

function downloadReport(title, rows) {
  const pdf = new jsPDF();
  pdf.setFontSize(18); pdf.text(title, 14, 20);
  pdf.setFontSize(9); pdf.text(disclaimer, 14, 30, { maxWidth: 180 });
  let y = 46;
  rows.forEach((row) => { pdf.text(row, 14, y, { maxWidth: 180 }); y += 8; });
  pdf.save(`${title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
}

export default function WalletPage() {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [payouts, setPayouts] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    Promise.all([
      api.get('/payouts', { params: { month } }),
      api.get('/expenses', { params: { month } }),
      api.get('/analytics/monthly', { params: { month } })
    ])
      .then(([p, e, s]) => { setPayouts(p.data.payouts); setExpenses(e.data.expenses); setSummary(s.data); })
      .catch(() => {});
  }, [month]);

  function incomeReport() {
    const totals = summary?.totals;
    const totalsRows = totals ? [
      `Base pay: ${money(totals.basePayPaise)}`,
      `Incentives: ${money(totals.incentivePaise)}`,
      `Bonuses: ${money(totals.bonusPaise)}`,
      `Deductions: ${money(totals.deductionsPaise)}`,
      `Displayed payout: ${money(totals.displayedTotalPaise)}`,
      `Calculated payout: ${money(totals.calculatedTotalPaise)}`,
      `Recorded expenses: ${money(totals.recordedExpensesPaise)}`,
      `Net after recorded expenses: ${money(totals.netAfterRecordedExpensesPaise)}`,
      `Trips: ${totals.trips}; deliveries: ${totals.deliveries}`,
      `Best earning day: ${summary.bestEarningDay?.date || 'No data'} ${money(summary.bestEarningDay?.amountPaise)}`,
      `Lowest earning day: ${summary.lowestEarningDay?.date || 'No data'} ${money(summary.lowestEarningDay?.amountPaise)}`,
      `Payouts needing review: ${summary.discrepancyRecords.length}`,
      ...summary.weeklyComparison.map((week) => `Week ${week.week}: ${money(week.displayedTotalPaise)}`)
    ] : [];
    downloadReport(`Monthly Income Summary - ${month}`, [
      ...totalsRows,
      ...payouts.map((item) => `${item.date} | Trips: ${item.trips} | Payout: ${money(item.displayedPayoutPaise)} | Status: ${item.status}`)
    ]);
  }
  function expenseReport() {
    downloadReport(`Expense Report - ${month}`, expenses.map((item) => `${item.date} | ${item.category} | ${money(item.amountPaise)} | ${item.description || ''}`));
  }

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Digital documents</p><h1>Income Wallet</h1></div><input className="month-input" type="month" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
      <div className="wallet-actions"><button className="panel report-card" onClick={incomeReport}><span>⇩</span><div><h2>Monthly income summary</h2><p>Download payout records as a PDF.</p></div></button><button className="panel report-card" onClick={expenseReport}><span>⇩</span><div><h2>Expense report</h2><p>Download recorded expenses as a PDF.</p></div></button></div>
      {summary && <section className="metric-grid">
        <article className="metric-card"><span>Base pay + incentives</span><strong>{money(summary.totals.basePayPaise + summary.totals.incentivePaise)}</strong><small>Bonus {money(summary.totals.bonusPaise)}</small></article>
        <article className="metric-card"><span>Recorded deductions</span><strong>{money(summary.totals.deductionsPaise)}</strong><small>{summary.discrepancyRecords.length} payouts need review</small></article>
        <article className="metric-card accent-card"><span>Net after recorded expenses</span><strong>{money(summary.totals.netAfterRecordedExpensesPaise)}</strong><small>{summary.totals.trips} trips · {summary.totals.deliveries} deliveries</small></article>
      </section>}
      {summary?.anomalies.length > 0 && <section className="panel"><h2>Items to review</h2><ul>{summary.anomalies.map((item, index) => <li key={`${item.type}-${index}`}>{item.message}</li>)}</ul><p className="safety-note">These are rule-based review prompts, not findings of fraud or wrongdoing.</p></section>}
      <section className="panel"><h2>Payout history</h2><div className="table-wrap"><table><thead><tr><th>Date</th><th>Status</th><th>Payout</th></tr></thead><tbody>{payouts.map((item) => <tr key={item._id}><td>{item.date}</td><td><span className={`status ${item.status === 'MATCHED' ? 'matched' : 'review'}`}>{item.status}</span></td><td><strong>{money(item.displayedPayoutPaise)}</strong></td></tr>)}</tbody></table></div>{!payouts.length && <div className="empty-state"><span>▱</span><p>No records for this month</p></div>}</section>
      <p className="disclaimer">{disclaimer}</p>
    </>
  );
}
