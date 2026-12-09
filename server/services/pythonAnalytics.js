const { spawn } = require('child_process');
const path = require('path');

function runPayoutAnalytics(payouts) {
  const script = path.join(__dirname, '..', 'analytics-python', 'analyze_payouts.py');
  const records = payouts.slice(-500).map((payout) => ({
    date: payout.payoutDate || payout.date || '',
    displayedPayoutPaise: payout.displayedTotalPaise ?? payout.displayedPayoutPaise ?? null
  }));
  const python = process.env.PYTHON_EXECUTABLE || 'python';

  return new Promise((resolve) => {
    let output = '';
    let settled = false;
    const processHandle = spawn(python, [script], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      resolve(result);
    };
    const timeout = setTimeout(() => {
      processHandle.kill();
      finish({ status: 'unavailable', reason: 'Python analytics timed out.' });
    }, 10000);

    processHandle.stdout.setEncoding('utf8');
    processHandle.stdout.on('data', (chunk) => {
      if (settled) return;
      output += chunk;
      if (output.length > 100000) {
        processHandle.kill();
        finish({ status: 'unavailable', reason: 'Python analytics output exceeded its limit.' });
      }
    });
    processHandle.stdin.on('error', () => finish({
      status: 'unavailable',
      reason: 'Python analytics could not receive the payout summary.'
    }));
    processHandle.on('error', () => finish({
      status: 'unavailable',
      reason: 'Python analytics is unavailable. Install Python and server/analytics-python/requirements.txt.'
    }));
    processHandle.on('close', (code) => {
      if (settled) return;
      if (code !== 0) return finish({
        status: 'unavailable',
        reason: 'Python analytics is unavailable. Install pandas from server/analytics-python/requirements.txt.'
      });
      try {
        finish(JSON.parse(output));
      } catch {
        finish({ status: 'unavailable', reason: 'Python analytics returned an invalid result.' });
      }
    });
    processHandle.stdin.end(JSON.stringify({ records }));
  });
}

module.exports = { runPayoutAnalytics };
