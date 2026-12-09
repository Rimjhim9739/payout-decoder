const { createMonthlySummary } = require('../services/monthlySummary');

describe('monthly financial summary', () => {
  it('totals paise, expenses, trips and weekly payout amounts', () => {
    const summary = createMonthlySummary({
      month: '2026-12',
      payouts: [
        { date: '2026-12-01', basePayPaise: 10000, incentivePaise: 2000, bonusPaise: 0, deductionsPaise: 500, penaltiesPaise: 0, otherDeductionsPaise: 0, displayedTotalPaise: 11500, calculatedTotalPaise: 11500, trips: 4, verificationStatus: 'MATCHED' },
        { date: '2026-12-02', basePayPaise: 8000, incentivePaise: 1000, bonusPaise: 0, deductionsPaise: 0, penaltiesPaise: 0, otherDeductionsPaise: 0, displayedTotalPaise: 9000, calculatedTotalPaise: 9000, trips: 3, verificationStatus: 'MATCHED' }
      ],
      expenses: [{ amountPaise: 1000 }, { amountPaise: 500 }],
      goals: [{ name: 'Emergency', targetPaise: 10000, currentPaise: 2500 }],
      allPayouts: [],
    });
    expect(summary.totals.displayedTotalPaise).toBe(20500);
    expect(summary.totals.recordedExpensesPaise).toBe(1500);
    expect(summary.totals.netAfterRecordedExpensesPaise).toBe(19000);
    expect(summary.totals.trips).toBe(7);
    expect(summary.weeklyComparison[0].displayedTotalPaise).toBe(20500);
    expect(summary.savingsProgress[0].progressPercent).toBe(25);
  });
});
