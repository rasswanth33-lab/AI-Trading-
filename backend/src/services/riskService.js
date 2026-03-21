export function calculateRiskPlan({ accountSize = 10000, riskPercent = 1, entry = 0, stopLoss = 0 }) {
  const riskAmount = accountSize * (riskPercent / 100);
  const stopDistance = Math.abs(entry - stopLoss);
  const positionSize = stopDistance > 0 ? riskAmount / stopDistance : 0;
  const overtradingWarning = riskPercent > 2 ? 'Risk exceeds the preferred 1–2% rule.' : 'Risk is within the preferred range.';

  return {
    accountSize,
    riskPercent,
    riskAmount: Number(riskAmount.toFixed(2)),
    stopDistance: Number(stopDistance.toFixed(4)),
    positionSize: Number(positionSize.toFixed(4)),
    overtradingWarning,
  };
}
