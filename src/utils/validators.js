export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim());
export const isUrl = (v) => { try { const u = new URL(v); return ['http:', 'https:'].includes(u.protocol); } catch { return false; } };

export function validateRegister({ name, email, password, confirm }) {
  const e = {};
  if (!name || name.trim().length < 2) e.name = 'Enter your full name (at least 2 characters).';
  if (!isEmail(email)) e.email = 'Enter a valid email address, like name@example.com.';
  if (!password || password.length < 8) e.password = 'Use at least 8 characters.';
  else if (!/\d/.test(password) || !/[a-zA-Z]/.test(password)) e.password = 'Include at least one letter and one number.';
  if (confirm !== password) e.confirm = 'Passwords do not match.';
  return e;
}
export function validateLogin({ email, password }) {
  const e = {};
  if (!isEmail(email)) e.email = 'Enter a valid email address.';
  if (!password) e.password = 'Enter your password.';
  return e;
}
export function validateExchange(f, todayIso) {
  const e = {};
  if (!f.name || f.name.trim().length < 3) e.name = 'Give the exchange a name (at least 3 characters).';
  if (!f.description || f.description.trim().length < 10) e.description = 'Add a short description (at least 10 characters).';
  const budget = Number(f.budget);
  if (!f.budget || Number.isNaN(budget) || budget <= 0) e.budget = 'Enter a gift budget greater than 0.';
  if (f.maxParticipants !== '' && f.maxParticipants != null) {
    const m = Number(f.maxParticipants);
    if (!Number.isInteger(m) || m < 3 || m > 200) e.maxParticipants = 'Use a whole number from 3 to 200, or leave blank.';
  }
  if (!f.date) e.date = 'Choose the exchange date.';
  else if (todayIso && f.date < todayIso) e.date = 'The exchange date cannot be in the past.';
  if (f.deadline && f.date && f.deadline >= f.date) e.deadline = 'The joining deadline must be before the exchange date.';
  if (f.deliveryDeadline && f.date && f.deliveryDeadline > f.date) e.deliveryDeadline = 'Gifts should arrive on or before the exchange date.';
  return e;
}
export function validateWishItem(f) {
  const e = {};
  if (!f.name || !f.name.trim()) e.name = 'Enter a gift name.';
  if (f.price !== '' && (Number.isNaN(Number(f.price)) || Number(f.price) < 0)) e.price = 'Enter a valid price or leave blank.';
  if (f.url && !isUrl(f.url)) e.url = 'Enter a full link starting with http:// or https://';
  return e;
}
