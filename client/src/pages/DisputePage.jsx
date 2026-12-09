import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import { api } from '../services/api';

const disclaimer = 'Self-reported summary generated from user-provided payout records. Not an official platform statement, bank certificate or verified income certificate.';

export default function DisputePage() {
  const [payouts, setPayouts] = useState([]);
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { api.get('/payouts').then(({ data }) => setPayouts(data.payouts.filter((item) => item.status !== 'MATCHED'))).catch(() => {}); }, []);

  function explain() {
    const payout = payouts.find((item) => item._id === selected);
    if (!payout) return setMessage('');
    const text = `Hello Support Team,\n\nI am reviewing my payout dated ${payout.date || 'unknown'}. The record is marked ${payout.status} and differs from my reconciliation. Please review the base pay, incentives, penalties and deductions shown in the attached screenshot or statement.\n\nI would appreciate a clear explanation of the calculation and any supporting details needed for verification.\n\nThank you.`;
    setMessage(text);
  }

  async function copyMessage() { if (message) await navigator.clipboard.writeText(message); }

  function downloadPdf() {
    const payout = payouts.find((item) => item._id === selected);
    if (!payout) return;
    const pdf = new jsPDF();
    pdf.setFontSize(18); pdf.text('Payout Clarification Record', 14, 20);
    pdf.setFontSize(10); pdf.text(disclaimer, 14, 30, { maxWidth: 180 });
    pdf.text(`Date: ${payout.date || 'Unknown'}`, 14, 50);
    pdf.text(`Displayed payout: ₹${((payout.displayedPayoutPaise || 0) / 100).toFixed(2)}`, 14, 58);
    pdf.text(`Status: ${payout.status}`, 14, 66);
    pdf.text(pdf.splitTextToSize(message, 180), 14, 78);
    pdf.save('payout-clarification.pdf');
  }

  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">Prepare a clarification</p><h1>Dispute Assistant</h1></div></div>
      <div className="two-column"><section className="panel"><label>Select a payout for review<select value={selected} onChange={(e) => setSelected(e.target.value)}><option value="">Choose a record</option>{payouts.map((item) => <option key={item._id} value={item._id}>{item.date || 'Unknown date'} — {item.status}</option>)}</select></label><button className="primary-button" type="button" onClick={explain} disabled={!selected}>Explain and draft message</button><p className="safety-note">This tool creates a clarification only. It never submits a complaint automatically.</p></section><section className="panel"><h2>Editable message</h2><textarea className="message-box" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Select a payout to generate an editable clarification."/><div className="button-row"><button className="secondary-button" type="button" onClick={copyMessage} disabled={!message}>Copy message</button><button className="primary-button" type="button" onClick={downloadPdf} disabled={!message}>Download PDF</button></div></section></div>
      <p className="disclaimer">{disclaimer}</p>
    </>
  );
}
