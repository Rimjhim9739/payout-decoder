const { parsePayoutLocally, completeExtraction } = require('../services/payoutExtraction');

describe('payout extraction validation', () => {
  it('extracts labeled synthetic values and calculates totals deterministically', () => {
    const extracted = parsePayoutLocally([
      'Payout date: 2026-12-01',
      'Trips: 24',
      'Base Pay: ₹6,800.00',
      'Incentive: ₹1,000.00',
      'Bonus: ₹0.00',
      'Penalties: ₹200.00',
      'Deductions: ₹250.00',
      'Other Deductions: ₹0.00',
      'Total Payout: ₹7,350.00'
    ].join('\n'));

    const result = completeExtraction(extracted, 'local-rules');
    expect(result.calculatedTotalPaise).toBe(735000);
    expect(result.discrepancyPaise).toBe(0);
    expect(result.verificationStatus).toBe('MATCHED');
    expect(result.provider).toBe('local-rules');
  });

  it('keeps absent values missing instead of inventing zeros', () => {
    const result = completeExtraction(parsePayoutLocally('Base Pay: ₹100.00'), 'local-rules');
    expect(result.incentivePaise).toBeNull();
    expect(result.displayedTotalPaise).toBeNull();
    expect(result.verificationStatus).toBe('INCOMPLETE');
    expect(result.missingFields).toContain('displayedTotalPaise');
  });

  it('marks a displayed total mismatch as needing review', () => {
    const result = completeExtraction(parsePayoutLocally([
      'Payout date: 2026-12-01',
      'Base Pay: ₹100.00',
      'Incentive: ₹0.00',
      'Bonus: ₹0.00',
      'Penalties: ₹0.00',
      'Deductions: ₹0.00',
      'Other Deductions: ₹0.00',
      'Total Payout: ₹90.00'
    ].join('\n')), 'local-rules');
    expect(result.verificationStatus).toBe('NEEDS REVIEW');
    expect(result.discrepancyPaise).toBe(1000);
  });
});
