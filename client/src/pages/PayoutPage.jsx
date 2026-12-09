import { useEffect, useMemo, useState } from 'react';
import { createWorker } from 'tesseract.js';
import { api } from '../services/api';

const empty = {
  payoutDate: '', workerId: '', platformName: '', trips: '', deliveries: '',
  basePay: '', incentives: '', bonuses: '', penalties: '', deductions: '',
  otherDeductions: '', displayedPayout: ''
};

const rupeesToPaise = (value) => value === '' ? null : Math.round(Number(value) * 100);
const paiseToRupees = (value) => value === null || value === undefined ? '' : (value / 100).toFixed(2);

function toEditableValues(extracted) {
  return {
    payoutDate: extracted.payoutDate || '',
    workerId: extracted.workerId || '',
    platformName: extracted.platformName || '',
    trips: extracted.trips ?? '',
    deliveries: extracted.deliveries ?? '',
    basePay: paiseToRupees(extracted.basePayPaise),
    incentives: paiseToRupees(extracted.incentivePaise),
    bonuses: paiseToRupees(extracted.bonusPaise),
    penalties: paiseToRupees(extracted.penaltiesPaise),
    deductions: paiseToRupees(extracted.deductionsPaise),
    otherDeductions: paiseToRupees(extracted.otherDeductionsPaise),
    displayedPayout: paiseToRupees(extracted.displayedTotalPaise)
  };
}

function localLines(result) {
  return (result.data.lines || []).map((line) => ({
    text: line.text,
    confidence: Number.isFinite(line.confidence) ? line.confidence / 100 : null,
    boundingPolygon: [
      { x: line.bbox.x0, y: line.bbox.y0 },
      { x: line.bbox.x1, y: line.bbox.y0 },
      { x: line.bbox.x1, y: line.bbox.y1 },
      { x: line.bbox.x0, y: line.bbox.y1 }
    ]
  }));
}

export default function PayoutPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [ocrText, setOcrText] = useState('');
  const [ocrMetadata, setOcrMetadata] = useState({});
  const [extractionConfidence, setExtractionConfidence] = useState(null);
  const [originalOcr, setOriginalOcr] = useState({});
  const [values, setValues] = useState(empty);
  const [processing, setProcessing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const reconciliation = useMemo(() => {
    const amounts = [values.basePay, values.incentives, values.bonuses, values.penalties, values.deductions, values.otherDeductions, values.displayedPayout];
    if (!values.payoutDate || amounts.some((value) => value === '' || !Number.isFinite(Number(value)))) return { status: 'INCOMPLETE', total: null };
    const total = rupeesToPaise(values.basePay) + rupeesToPaise(values.incentives) + rupeesToPaise(values.bonuses)
      - rupeesToPaise(values.penalties) - rupeesToPaise(values.deductions) - rupeesToPaise(values.otherDeductions);
    return {
      status: total === rupeesToPaise(values.displayedPayout) ? 'MATCHED' : 'NEEDS REVIEW',
      total
    };
  }, [values]);

  function selectFile(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    if (!['image/jpeg', 'image/png'].includes(selected.type) || selected.size > 5 * 1024 * 1024) {
      setMessage('Choose a JPG or PNG image smaller than 5 MB.');
      event.target.value = '';
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setMessage('');
    setStatus('');
    setOcrText('');
    setOcrMetadata({});
    setExtractionConfidence(null);
    setOriginalOcr({});
    setValues(empty);
  }

  async function loadSample(filename) {
    try {
      const response = await fetch(`/sample-payouts/${filename}`);
      if (!response.ok) throw new Error('Sample screenshot could not be loaded');
      const sample = new File([await response.blob()], filename, { type: 'image/png' });
      if (preview) URL.revokeObjectURL(preview);
      setFile(sample);
      setPreview(URL.createObjectURL(sample));
      setMessage('');
      setStatus('');
      setOcrText('');
      setOcrMetadata({});
      setExtractionConfidence(null);
      setOriginalOcr({});
      setValues(empty);
    } catch (error) {
      setMessage(error.message || 'Sample screenshot could not be loaded.');
    }
  }

  async function localOcr(selectedFile) {
    const worker = await createWorker('eng');
    try {
      const result = await worker.recognize(selectedFile);
      return {
        provider: 'local-tesseract',
        text: result.data.text,
        lines: localLines(result),
        confidence: Number.isFinite(result.data.confidence) ? result.data.confidence / 100 : null
      };
    } finally {
      await worker.terminate();
    }
  }

  async function runOcr() {
    if (!file) return setMessage('Choose a JPG or PNG screenshot first.');
    setProcessing(true);
    setMessage('');
    try {
      let ocr;
      const formData = new FormData();
      formData.append('screenshot', file);
      try {
        const { data } = await api.post('/ocr/analyze', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        ocr = data;
      } catch (error) {
        if (error.response?.status !== 503) throw error;
        ocr = await localOcr(file);
      }

      setOcrText(ocr.text);
      setOcrMetadata({ provider: ocr.provider, lines: ocr.lines });
      setExtractionConfidence(ocr.confidence);
      setStatus(ocr.provider === 'azure-ai-vision' ? 'Azure AI Vision OCR' : 'Local Tesseract OCR fallback');
      const { data: extracted } = await api.post('/extraction/payout', {
        text: ocr.text,
        lines: ocr.lines
      });
      setOriginalOcr(extracted);
      setValues(toEditableValues(extracted));
      if (extracted.warnings?.length) setMessage(extracted.warnings.join('. '));
      if (!ocr.text.trim()) setMessage('OCR found no readable text. Please enter the values manually.');
    } catch (error) {
      setMessage(error.response?.data?.message || 'OCR failed. You can enter the payout fields manually.');
    } finally {
      setProcessing(false);
    }
  }

  function updateValue(key, value) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setSaving(true);
    const form = new FormData();
    if (file) form.append('screenshot', file);
    form.append('payoutDate', values.payoutDate);
    form.append('workerId', values.workerId);
    form.append('platformName', values.platformName);
    form.append('trips', values.trips);
    form.append('deliveries', values.deliveries);
    form.append('basePayPaise', rupeesToPaise(values.basePay) ?? '');
    form.append('incentivePaise', rupeesToPaise(values.incentives) ?? '');
    form.append('bonusPaise', rupeesToPaise(values.bonuses) ?? '');
    form.append('penaltiesPaise', rupeesToPaise(values.penalties) ?? '');
    form.append('deductionsPaise', rupeesToPaise(values.deductions) ?? '');
    form.append('otherDeductionsPaise', rupeesToPaise(values.otherDeductions) ?? '');
    form.append('displayedTotalPaise', rupeesToPaise(values.displayedPayout) ?? '');
    form.append('extractedText', ocrText);
    form.append('extractionConfidence', extractionConfidence ?? '');
    form.append('ocrMetadata', JSON.stringify(ocrMetadata));
    form.append('originalOcr', JSON.stringify(originalOcr));
    form.append('correctedValues', JSON.stringify(values));
    try {
      const { data } = await api.post('/payouts', form, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setMessage(`Payout saved with status: ${data.payout.verificationStatus}.`);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save the payout.');
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    ['payoutDate', 'Payout date', 'date'], ['workerId', 'Worker ID', 'text'],
    ['platformName', 'Platform name', 'text'], ['trips', 'Trips', 'number'],
    ['deliveries', 'Deliveries', 'number'], ['basePay', 'Base pay (₹)', 'number'],
    ['incentives', 'Incentives (₹)', 'number'], ['bonuses', 'Bonus (₹)', 'number'],
    ['penalties', 'Penalties (₹)', 'number'], ['deductions', 'Deductions (₹)', 'number'],
    ['otherDeductions', 'Other deductions (₹)', 'number'], ['displayedPayout', 'Displayed total (₹)', 'number']
  ];

  return (
    <>
      <div className="page-heading">
        <div><p className="eyebrow">OCR and reconciliation</p><h1>Payout Decoder</h1></div>
      </div>
      <form className="decoder-layout" onSubmit={submit}>
        <section className="panel upload-panel">
          <h2>Upload screenshot</h2>
          <label className="drop-zone">
            {preview ? <img src={preview} alt="Payout screenshot preview" /> : <><span>+</span><strong>Choose JPG or PNG</strong><small>Maximum 5 MB</small></>}
            <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={selectFile} />
          </label>
          <button type="button" className="secondary-button" onClick={runOcr} disabled={processing || !file}>
            {processing ? 'Reading screenshot...' : 'Extract payout details'}
          </button>
          <div className="sample-fixtures">
            <small>Try fictional samples:</small>
            <button type="button" className="table-action" onClick={() => loadSample('01-matched.png')}>Matched</button>
            <button type="button" className="table-action" onClick={() => loadSample('02-mismatch.png')}>Mismatch</button>
            <button type="button" className="table-action" onClick={() => loadSample('03-incomplete.png')}>Incomplete</button>
            <button type="button" className="table-action" onClick={() => loadSample('04-weekly-matched.png')}>Dec 04 match</button>
            <button type="button" className="table-action" onClick={() => loadSample('05-deduction-review.png')}>Dec 05 review</button>
            <button type="button" className="table-action" onClick={() => loadSample('06-weekly-matched.png')}>Dec 06 match</button>
            <button type="button" className="table-action" onClick={() => loadSample('07-small-matched.png')}>Dec 07 match</button>
            <button type="button" className="table-action" onClick={() => loadSample('08-incomplete-incentive.png')}>Dec 08 incomplete</button>
          </div>
          {status && <p className="safety-note">OCR provider: {status}</p>}
          {ocrMetadata.lines?.length > 0 && <p className="safety-note">{ocrMetadata.lines.length} text lines captured with layout metadata.</p>}
        </section>
        <section className="panel">
          <div className="panel-heading"><div><p className="eyebrow">Review and correct</p><h2>Extracted values</h2></div></div>
          <div className="form-grid">
            {fields.map(([key, label, type]) => (
              <label key={key}>{label}<input type={type} min={type === 'number' ? '0' : undefined} step={type === 'number' && !['trips', 'deliveries'].includes(key) ? '0.01' : undefined} value={values[key]} onChange={(event) => updateValue(key, event.target.value)} /></label>
            ))}
          </div>
          <div className={`status ${reconciliation.status === 'MATCHED' ? 'matched' : 'review'}`}>
            Reconciliation: {reconciliation.status}
            {reconciliation.total !== null && ` · Calculated total ₹${(reconciliation.total / 100).toFixed(2)}`}
          </div>
          {message && <div className="form-error" role="status">{message}</div>}
          <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save payout record'}</button>
        </section>
      </form>
      {ocrText && <section className="panel"><h2>Original OCR text</h2><pre className="ocr-output">{ocrText}</pre></section>}
    </>
  );
}
