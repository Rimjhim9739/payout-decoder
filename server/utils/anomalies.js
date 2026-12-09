function inspectPayout(payout, peers = []) {
  const findings = [];
  const status = payout.verificationStatus || payout.status;
  if (status === 'INCOMPLETE') {
    findings.push({ type: 'missing-information', severity: 'review', message: 'One or more payout fields are missing.' });
  }
  if (status === 'NEEDS REVIEW') {
    findings.push({ type: 'arithmetic-mismatch', severity: 'review', message: 'Calculated and displayed totals differ.' });
  }

  const basePay = payout.basePayPaise || 0;
  const incentive = payout.incentivePaise ?? payout.incentivesPaise ?? 0;
  const bonus = payout.bonusPaise ?? payout.bonusesPaise ?? 0;
  const gross = basePay + incentive + bonus;
  const deductions = (payout.penaltiesPaise || 0) + (payout.deductionsPaise || 0) + (payout.otherDeductionsPaise || 0);
  if (gross > 0 && deductions / gross > 0.5) {
    findings.push({ type: 'high-deduction-ratio', severity: 'review', message: 'Recorded deductions are over half of gross earnings; compare with the original statement.' });
  }

  const duplicate = peers.find((peer) => String(peer._id) !== String(payout._id) &&
    peer.userId && String(peer.userId) === String(payout.userId) &&
    (peer.payoutDate || peer.date) === (payout.payoutDate || payout.date) &&
    (peer.displayedTotalPaise ?? peer.displayedPayoutPaise) === (payout.displayedTotalPaise ?? payout.displayedPayoutPaise));
  if (duplicate) {
    findings.push({ type: 'possible-duplicate', severity: 'review', message: 'Another record has the same date and displayed total. Check whether both are separate payouts.' });
  }

  return findings;
}

function inspectEarningsTrend(payouts) {
  const dated = payouts.filter((item) => item.date && Number.isSafeInteger(item.displayedPayoutPaise))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (dated.length < 4) return [];
  const recent = dated.slice(-3).map((item) => item.displayedPayoutPaise);
  const earlier = dated.slice(0, -3).map((item) => item.displayedPayoutPaise);
  const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const baseline = average(earlier);
  const latest = average(recent);
  if (baseline <= 0 || Math.abs(latest - baseline) / baseline < 0.5) return [];
  return [{
    type: 'earnings-change',
    severity: 'informational',
    message: 'Recent recorded payouts differ substantially from earlier records. Check date ranges and working hours before drawing conclusions.',
    baselinePaise: Math.round(baseline),
    recentAveragePaise: Math.round(latest)
  }];
}

module.exports = { inspectPayout, inspectEarningsTrend };
