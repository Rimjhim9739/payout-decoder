function rupeesToPaise(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.round(number * 100);
}

function reconcilePayout(payout) {
  const basePayPaise = payout.basePayPaise;
  const incentivesPaise = payout.incentivePaise ?? payout.incentivesPaise;
  const bonusesPaise = payout.bonusPaise ?? payout.bonusesPaise;
  const penalties = payout.penaltiesPaise;
  const deductions = payout.deductionsPaise;
  const otherDeductionsPaise = Object.hasOwn(payout, 'otherDeductionsPaise')
    ? payout.otherDeductionsPaise
    : 0;
  const displayedPayoutPaise = payout.displayedTotalPaise ?? payout.displayedPayoutPaise;
  const values = [basePayPaise, incentivesPaise, bonusesPaise, penalties, deductions, otherDeductionsPaise];
  const payoutDate = payout.payoutDate ?? payout.date;
  const hasDateField = Object.hasOwn(payout, 'payoutDate') || Object.hasOwn(payout, 'date');
  if ((hasDateField && (!payoutDate || !/^\d{4}-\d{2}-\d{2}$/.test(payoutDate))) ||
      values.some((value) => !Number.isSafeInteger(value) || value < 0) ||
      !Number.isSafeInteger(displayedPayoutPaise) || displayedPayoutPaise < 0) {
    return {
      status: 'INCOMPLETE',
      calculatedPaise: null,
      calculatedTotalPaise: null,
      differencePaise: null,
      discrepancyPaise: null
    };
  }
  const calculatedPaise = basePayPaise + incentivesPaise + bonusesPaise - penalties - deductions - otherDeductionsPaise;
  const differencePaise = calculatedPaise - displayedPayoutPaise;
  const status = differencePaise === 0 ? 'MATCHED' : 'NEEDS REVIEW';
  return {
    status,
    calculatedPaise,
    calculatedTotalPaise: calculatedPaise,
    differencePaise,
    discrepancyPaise: differencePaise
  };
}

module.exports = { rupeesToPaise, reconcilePayout };
