export const todayIso = () => new Date().toISOString().slice(0, 10);
export function formatDate(iso) {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}
/** Time remaining until the end of the given ISO date (local time). */
export function countdown(iso, now = new Date()) {
  const [y, m, d] = iso.split('-').map(Number);
  const diff = new Date(y, m - 1, d, 23, 59, 59) - now;
  if (diff <= 0) return { past: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  return {
    past: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}
export const CURRENCIES = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
export const formatMoney = (amount, currency = 'INR') => `${CURRENCIES[currency] || ''}${Number(amount).toLocaleString('en-IN')}`;
