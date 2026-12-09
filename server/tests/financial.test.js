const { rupeesToPaise, reconcilePayout } = require('../utils/financial');

describe('financial calculations', () => {
  it('converts rupees to integer paise', () => {
    expect(rupeesToPaise('123.45')).toBe(12345);
    expect(rupeesToPaise('0.29')).toBe(29);
  });

  it('matches a reconciled payout', () => {
    const result = reconcilePayout({
      basePayPaise: 50000,
      incentivesPaise: 7500,
      bonusesPaise: 2500,
      penaltiesPaise: 1000,
      deductionsPaise: 2000,
      displayedPayoutPaise: 57000
    });
    expect(result.status).toBe('MATCHED');
    expect(result.calculatedPaise).toBe(57000);
  });

  it('flags arithmetic mismatch for review', () => {
    const result = reconcilePayout({
      basePayPaise: 50000,
      incentivesPaise: 5000,
      bonusesPaise: 0,
      penaltiesPaise: 1000,
      deductionsPaise: 1000,
      displayedPayoutPaise: 55000
    });
    expect(result.status).toBe('NEEDS REVIEW');
  });

  it('marks missing values incomplete', () => {
    const result = reconcilePayout({
      basePayPaise: null,
      incentivesPaise: 0,
      bonusesPaise: 0,
      penaltiesPaise: 0,
      deductionsPaise: 0,
      displayedPayoutPaise: 50000
    });
    expect(result.status).toBe('INCOMPLETE');
  });
});
