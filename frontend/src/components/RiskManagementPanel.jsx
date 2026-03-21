import { MetricCard } from './MetricCard.jsx';

export function RiskManagementPanel({ riskPlan }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Account size" value={`$${riskPlan.accountSize.toLocaleString()}`} helper="Configured portfolio balance" />
      <MetricCard label="Risk amount" value={`$${riskPlan.riskAmount}`} helper={`${riskPlan.riskPercent}% per trade`} tone="positive" />
      <MetricCard label="Position size" value={riskPlan.positionSize.toLocaleString()} helper={`Stop distance ${riskPlan.stopDistance}`} />
      <MetricCard label="Discipline warning" value={riskPlan.overtradingWarning} helper="1–2% rule reminder" tone={riskPlan.riskPercent > 2 ? 'negative' : 'neutral'} />
    </div>
  );
}
