import { formatScheduleDate } from './forms';

export function fieldText(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

export function fieldOrDash(value: unknown) {
  return fieldText(value) || '—';
}

export function scheduleLabel(date: unknown, time: unknown, extra?: unknown) {
  const rawTime = fieldText(time);
  const clock = /^\d{2}:\d{2}/.test(rawTime) ? rawTime.slice(0, 5) : rawTime;
  const parts = [formatScheduleDate(fieldText(date)), clock, extra ? fieldText(extra) : ''].filter(Boolean);
  return parts.join(' · ') || '—';
}

export function createdLabel(value: unknown) {
  const raw = fieldText(value);
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
