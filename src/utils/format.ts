const LOCALE_IN = 'en-IN';
const LOCALE_GB = 'en-GB';
const EMPTY = '—';

function asText(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '';
}

function asNumber(value: unknown) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const amount = Number(asText(value));
  return Number.isFinite(amount) ? amount : null;
}

function parseDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const raw = asText(value);
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [year, month, day] = raw.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value: unknown, options: Intl.DateTimeFormatOptions, locale = LOCALE_GB, empty = EMPTY) {
  const date = parseDate(value);
  if (!date) return asText(value) || empty;
  return new Intl.DateTimeFormat(locale, options).format(date);
}

function formatCoins(amount: number) {
  return new Intl.NumberFormat(LOCALE_IN).format(amount);
}

function formatMoney(amount: number, currency = 'INR', fractionDigits = 0) {
  return new Intl.NumberFormat(LOCALE_IN, {
    style: 'currency',
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits
  }).format(amount);
}

function money(value: unknown, currency = 'INR', fractionDigits = 0) {
  const amount = asNumber(value);
  if (amount == null) return EMPTY;
  return formatMoney(amount, currency, fractionDigits);
}

function date(value: unknown, empty = EMPTY) {
  const dateValue = parseDate(value);
  if (!dateValue) return asText(value) || empty;
  return formatDate(dateValue, { day: '2-digit', month: 'short', year: 'numeric' }, LOCALE_GB, empty);
}

function datetime(value: unknown, empty = EMPTY) {
  const dateValue = parseDate(value);
  if (!dateValue) return asText(value) || empty;
  return formatDate(dateValue, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }, LOCALE_GB, empty);
}

function timeParts(value: unknown) {
  const raw = asText(value);
  const match = /^(\d{1,2}):(\d{2})/.exec(raw);
  if (match) {
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    if (hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60) return { hours, minutes };
  }
  const dateValue = parseDate(value);
  if (!dateValue) return null;
  return { hours: dateValue.getHours(), minutes: dateValue.getMinutes() };
}

function time(value: unknown, empty = EMPTY, hour12 = true) {
  const parts = timeParts(value);
  if (!parts) return asText(value) || empty;
  const minute = String(parts.minutes).padStart(2, '0');
  if (!hour12) return `${String(parts.hours).padStart(2, '0')}:${minute}`;
  const suffix = parts.hours >= 12 ? 'PM' : 'AM';
  const hour = parts.hours % 12 || 12;
  return `${hour}:${minute} ${suffix}`;
}

type DateFormatPart = 'MM' | 'YY' | 'YYYY' | 'DD';

function dateFormat(value: unknown, part: DateFormatPart, empty = EMPTY) {
  const dateValue = parseDate(value);
  if (!dateValue) return empty;
  const year = dateValue.getFullYear();
  if (part === 'YYYY') return String(year);
  if (part === 'YY') return String(year).slice(-2);
  if (part === 'DD') return String(dateValue.getDate());
  return dateValue.toLocaleDateString(LOCALE_GB, { month: 'short' }).toLowerCase();
}

function hours(value: unknown, empty = EMPTY) {
  const amount = asNumber(value);
  if (amount == null) return empty;
  const rounded = Math.round(amount * 100) / 100;
  return `${rounded} h`;
}

function hourMin(value: unknown, empty = EMPTY) {
  const amount = asNumber(value);
  if (amount == null) return empty;
  const sign = amount < 0 ? '-' : '';
  const absolute = Math.abs(amount);
  let hourCount = Math.floor(absolute);
  let minutes = Math.round((absolute - hourCount) * 60);
  if (minutes === 60) {
    hourCount += 1;
    minutes = 0;
  }
  const hourLabel = `${hourCount} h`;
  const minuteLabel = `${minutes} min`;
  if (!hourCount && !minutes) return '0 h';
  if (!minutes) return `${sign}${hourLabel}`;
  if (!hourCount) return `${sign}${minuteLabel}`;
  return `${sign}${hourLabel} ${minuteLabel}`;
}

function duration(start: unknown, end: unknown) {
  const from = time(start, '');
  const to = time(end, '');
  const fromMatch = /^(\d{2}):(\d{2})$/.exec(from);
  const toMatch = /^(\d{2}):(\d{2})$/.exec(to);
  if (!fromMatch || !toMatch) return '';
  const minutes = Number(toMatch[1]) * 60 + Number(toMatch[2]) - (Number(fromMatch[1]) * 60 + Number(fromMatch[2]));
  if (minutes <= 0) return '';
  const hourCount = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hourCount) return `${rest} min`;
  if (!rest) return `${hourCount} h`;
  return `${hourCount} h ${rest} min`;
}



// Theme color for a status chip. Keys are lowercase so "Approved" and "approved" match.
// Green is a good outcome, blue is scheduled or shared, amber still needs action,
// red is stopped or failed, and gray is unset. An unknown status stays gray.
const statusColors: Record<string, string> = {
  active: 'green-darken-3',
  approved: 'green-darken-3',
  completed: 'green-darken-3',
  confirmed: 'green-darken-3',
  'demo success : subscription pending': 'green-darken-3',
  hired: 'green-darken-3',
  paid: 'green-darken-3',
  'profile verified': 'green-darken-3',
  'quote accepted': 'green-darken-3',
  'batch created': 'info',
  'counseling scheduled': 'info',
  'demo scheduled': 'info',
  pursuing: 'info',
  'quote revised': 'info',
  'quote shared': 'info',
  'recruiter assigned': 'info',
  scheduled: 'info',
  shortlisted: 'info',
  submitted: 'info',
  'virtual interaction scheduled': 'info',
  experienced: 'primary',
  'in progress': 'primary',
  'contact attempted': 'warning',
  'contact pending': 'warning',
  'counseling re-scheduled': 'warning',
  'decision pending': 'warning',
  'demo pending [looking for coordinator]': 'warning',
  'demo requested': 'warning',
  'demo re-scheduled': 'warning',
  'follow-up required': 'warning',
  'in-compete': 'warning',
  'on hold': 'warning',
  pending: 'warning',
  'pending approval': 'warning',
  'pending confirmation': 'warning',
  rescheduled: 'warning',
  'reschedule requested': 'warning',
  'salary negotiation pending': 'warning',
  'under review': 'warning',
  'verification pending': 'warning',
  'virtual interaction pending': 'warning',
  'virtual interaction re-scheduled': 'warning',
  'waiting for batch creation': 'warning',
  cancelled: 'error',
  'counseling cancelled': 'error',
  declined: 'error',
  'demo cancelled': 'error',
  'demo failed': 'error',
  discontinued: 'error',
  disputed: 'error',
  expired: 'error',
  'lead lost': 'error',
  'no-show': 'error',
  'quote rejected': 'error',
  rejected: 'error',
  suspended: 'error',
  'virtual interaction cancelled': 'error',
  'virtual interaction failed': 'error',
  withdrawn: 'error',
  fresher: 'secondary',
  unassigned: 'secondary'
};

// Fold spacing and case, then look up the chip color. Unknown values use gray.
function statusColor(value: unknown) {
  const key = asText(value).toLowerCase().replace(/\s+/g, ' ');
  return statusColors[key] || 'secondary';
}

function formatDistanceToNow(value: Date | string) {
  const then = parseDate(value);
  if (!then) return EMPTY;
  const diffInSeconds = Math.floor((Date.now() - then.getTime()) / 1000);
  if (diffInSeconds < 60) return 'just now';
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
  const diffInWeeks = Math.floor(diffInDays / 7);
  if (diffInWeeks < 4) return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`;
  const diffInMonths = Math.floor(diffInDays / 30);
  if (diffInMonths < 12) return `${diffInMonths} month${diffInMonths > 1 ? 's' : ''} ago`;
  const diffInYears = Math.floor(diffInDays / 365);
  return `${diffInYears} year${diffInYears > 1 ? 's' : ''} ago`;
}

export const $format = {
  empty: EMPTY,
  text: asText,
  dash: (value: unknown) => asText(value) || EMPTY,
  booleanFormat: (value: boolean) => (value ? 'Yes' : 'No'),
  statusColor,
  mobileFormat: (value: string) => `+91 ${value}`,
  date,
  dateFormat,
  datetime,
  time,
  monthYear: (value: unknown) => formatDate(value, { month: 'long', year: 'numeric' }),
  weekdayDate: (value: unknown) => formatDate(value, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }),
  longDate: (value: unknown) => formatDate(value, { day: 'numeric', month: 'long', year: 'numeric' }),
  hours,
  hourMin,
  duration,
  money,
  formatMoney,
  formatCoins,
  formatSignedCoins: (entryType: 'credit' | 'debit', amount: number) => {
    const sign = entryType === 'credit' ? '+' : '−';
    return `${sign}${formatCoins(amount)}`;
  },
  formatCoinDate: (value: string) => datetime(value, value),
  entryTypeLabel: (entryType: 'credit' | 'debit') => (entryType === 'credit' ? 'Credit' : 'Debit'),
  packTotalCoins: (pack: { coins: number; bonusCoins: number }) => pack.coins + pack.bonusCoins,
  relative: formatDistanceToNow
} as const;

export { formatDistanceToNow };

export default $format;
