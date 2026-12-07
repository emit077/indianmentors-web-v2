export interface BatchHourState {
  percent: number;
  hasTotal: boolean;
  overDelivered: boolean;
  complete: boolean;
  remaining: number | null;
  color: string;
  summary: string;
  percentLabel: string;
}

export function hoursLabel(value: number | null) {
  if (value == null) return '—';
  const rounded = Math.round(value * 100) / 100;
  return `${rounded} h`;
}

export function batchHourState(total: number | null, delivered: number | null, remaining: number | null): BatchHourState {
  const hasTotal = total != null && total > 0;
  const overDelivered = delivered != null && delivered > 0 && (total == null || total <= 0 || delivered > total);
  const percent = total != null && total > 0 && delivered != null ? Math.min(100, (delivered / total) * 100) : 0;
  const complete = hasTotal && !overDelivered && percent >= 100;
  const remainingValue = remaining != null
    ? remaining
    : total != null && delivered != null
      ? Math.round(Math.max(0, total - delivered) * 100) / 100
      : null;
  const counted = 'Cancelled and rejected classes are not counted.';
  let summary = counted;
  if (!hasTotal && !overDelivered) summary = `Teaching hours are not set yet. ${counted}`;
  else if (overDelivered) summary = `Delivered hours are above the batch total. ${counted}`;
  else if (complete) summary = `Teaching hours for this batch are complete. ${counted}`;
  return {
    percent,
    hasTotal,
    overDelivered,
    complete,
    remaining: remainingValue,
    color: !hasTotal ? 'secondary' : overDelivered ? 'warning' : complete ? 'success' : 'primary',
    summary,
    percentLabel: hasTotal && delivered != null ? `${Math.round(percent)}%` : '—'
  };
}
