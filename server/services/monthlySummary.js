const { inspectEarningsTrend, inspectPayout } = require('../utils/anomalies');

function sum(items, field) {
  return items.reduce((total, item) => total + (Number.isSafeInteger(item[field]) ? item[field] : 0), 0);
}

function sumAlias(items, canonical, legacy) {
  return items.reduce((total, item) => {
    const value = item[canonical] ?? item[legacy];
    return total + (Number.isSafeInteger(value) ? value : 0);
  }, 0);
}

function weekOfMonth(dateString) {
  const date = new Date(`${dateString}T00:00:00Z`);
  const firstDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1)).getUTCDay();
  return Math.floor((date.getUTCDate() + firstDay - 1) / 7) + 1;
}

function createMonthlySummary({ payouts, expenses, goals, allPayouts = payouts, month }) {
  const daily = new Map();
  const weeklyTotals = new Map();
  for (const payout of payouts) {
    const date = payout.payoutDate || payout.date;
    if (!date) continue;
    const current = daily.get(date) || 0;
    daily.set(date, current + (payout.displayedTotalPaise ?? payout.displayedPayoutPaise ?? 0));
    const week = weekOfMonth(date);
    weeklyTotals.set(week, (weeklyTotals.get(week) || 0) + (payout.displayedTotalPaise ?? payout.displayedPayoutPaise ?? 0));
  }
  const dailyRows = [...daily.entries()].map(([date, amountPaise]) => ({ date, amountPaise }));
  const best = dailyRows.reduce((result, item) => !result || item.amountPaise > result.amountPaise ? item : result, null);
  const lowest = dailyRows.reduce((result, item) => !result || item.amountPaise < result.amountPaise ? item : result, null);
  const discrepancyRecords = payouts.filter((item) => (item.verificationStatus || item.status) === 'NEEDS REVIEW')
    .map((item) => ({
      payoutDate: item.payoutDate || item.date,
      discrepancyPaise: item.discrepancyPaise ?? null,
      verificationStatus: item.verificationStatus || item.status
    }));

  return {
    month,
    totals: {
      basePayPaise: sum(payouts, 'basePayPaise'),
      incentivePaise: sumAlias(payouts, 'incentivePaise', 'incentivesPaise'),
      bonusPaise: sumAlias(payouts, 'bonusPaise', 'bonusesPaise'),
      deductionsPaise: sum(payouts, 'penaltiesPaise') + sum(payouts, 'deductionsPaise') + sum(payouts, 'otherDeductionsPaise'),
      displayedTotalPaise: sumAlias(payouts, 'displayedTotalPaise', 'displayedPayoutPaise'),
      calculatedTotalPaise: sum(payouts, 'calculatedTotalPaise'),
      recordedExpensesPaise: sum(expenses, 'amountPaise'),
      netAfterRecordedExpensesPaise: sumAlias(payouts, 'displayedTotalPaise', 'displayedPayoutPaise') - sum(expenses, 'amountPaise'),
      trips: payouts.reduce((total, item) => total + (item.trips || 0), 0),
      deliveries: payouts.reduce((total, item) => total + (item.deliveries || 0), 0)
    },
    bestEarningDay: best,
    lowestEarningDay: lowest,
    weeklyComparison: [...weeklyTotals.entries()].sort(([a], [b]) => a - b).map(([week, displayedTotalPaise]) => ({ week, displayedTotalPaise })),
    discrepancyRecords,
    savingsProgress: goals.map((goal) => ({
      name: goal.name,
      targetPaise: goal.targetPaise,
      currentPaise: goal.currentPaise,
      progressPercent: goal.targetPaise > 0 ? Math.min(100, Math.round(goal.currentPaise / goal.targetPaise * 100)) : 0
    })),
    anomalies: [
      ...payouts.flatMap((payout) => inspectPayout(payout, allPayouts)),
      ...inspectEarningsTrend(allPayouts)
    ]
  };
}

module.exports = { createMonthlySummary };
