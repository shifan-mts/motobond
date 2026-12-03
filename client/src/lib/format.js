const NUMBER_FORMAT = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const METRE_FORMAT = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const CURRENCY_FORMAT = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const DATE_FORMAT = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const DATETIME_FORMAT = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function formatMetres(metres) {
  return `${METRE_FORMAT.format(toNumber(metres))} m`;
}

export function formatNumber(value) {
  return NUMBER_FORMAT.format(toNumber(value));
}

export function formatINR(value) {
  return CURRENCY_FORMAT.format(toNumber(value));
}

export function formatDate(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : DATE_FORMAT.format(date);
}

export function formatDateTime(iso) {
  if (!iso) return '—';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : DATETIME_FORMAT.format(date);
}

export function formatPercent(value) {
  return `${Math.round(toNumber(value) * 100)}%`;
}
