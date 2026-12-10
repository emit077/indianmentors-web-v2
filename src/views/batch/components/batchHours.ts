import $format from '@/utils/format';

export interface BatchHourState {
  percent: number;
  hasTotal: boolean;
  overDelivered: boolean;
  complete: boolean;
  remaining: number | null;
  overage: number;
  color: string;
  summary: string;
  percentLabel: string;
  headline: string;
}

export function hoursLabel(value: number | null) {
  return $format.hours(value);
}

export function batchHourState(total: number | null, delivered: number | null, remaining: number | null): BatchHourState {
  const limit = total != null && total > 0 ? total : null;
  const hasTotal = limit != null;
  const taught = delivered != null && delivered > 0 ? delivered : 0;
  const overage = limit != null && delivered != null && delivered > limit ? Math.round((delivered - limit) * 100) / 100 : 0;
  const overDelivered = overage > 0;
  const percent = limit != null && delivered != null ? Math.min(100, (delivered / limit) * 100) : 0;
  const complete = hasTotal && !overDelivered && percent >= 100;
  const remainingValue = limit == null
    ? null
    : remaining != null
      ? remaining
      : delivered != null
        ? Math.round(Math.max(0, limit - delivered) * 100) / 100
        : null;
  const counted = 'Cancelled and rejected classes are not counted.';
  let summary = counted;
  let headline = 'Taught so far';
  if (!hasTotal) {
    headline = taught > 0 ? 'Taught so far. No hour limit is set yet.' : 'No classes have been counted yet.';
    summary = `Add batch hours when you want to track the time still left. ${counted}`;
  } else if (overDelivered) {
    headline = `${hoursLabel(overage)} above the ${hoursLabel(total)} limit.`;
    summary = `Delivered hours are above the batch total. ${counted}`;
  } else if (complete) {
    headline = 'The hour limit for this batch is complete.';
    summary = counted;
  } else {
    headline = `${hoursLabel(remainingValue)} still to teach.`;
  }
  return {
    percent,
    hasTotal,
    overDelivered,
    complete,
    remaining: remainingValue,
    overage,
    color: overDelivered ? 'warning' : complete ? 'success' : 'primary',
    summary,
    percentLabel: hasTotal && delivered != null ? `${Math.round(percent)}%` : '—',
    headline
  };
}
