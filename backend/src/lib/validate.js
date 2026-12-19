const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP'];
export const CATEGORIES = ['Books', 'Tech', 'Home', 'Fashion', 'Food', 'Stationery', 'Games', 'Beauty', 'Experiences', 'Other'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const GIFT_STEPS = ['Not Started', 'Gift Selected', 'Purchased', 'Wrapped', 'Delivered'];
const isDate = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isUrl = (v) => { try { return ['http:', 'https:'].includes(new URL(v).protocol); } catch { return false; } };

export function validateExchange(b, today) {
  const e = {};
  const s = (v) => (typeof v === 'string' ? v.trim() : '');
  if (s(b.name).length < 3 || s(b.name).length > 80) e.name = 'Give the exchange a name (3 to 80 characters).';
  if (s(b.description).length < 10 || s(b.description).length > 500) e.description = 'Add a short description (10 to 500 characters).';
  const budget = Number(b.budget);
  if (!(budget > 0) || budget > 10000000) e.budget = 'Enter a gift budget greater than 0.';
  if (b.currency && !CURRENCIES.includes(b.currency)) e.currency = 'Unsupported currency.';
  if (b.maxParticipants !== '' && b.maxParticipants != null) {
    const m = Number(b.maxParticipants);
    if (!Number.isInteger(m) || m < 3 || m > 200) e.maxParticipants = 'Use a whole number from 3 to 200, or leave blank.';
  }
  if (!isDate(b.date)) e.date = 'Choose the exchange date.';
  else if (today && b.date < today) e.date = 'The exchange date cannot be in the past.';
  if (b.deadline && !isDate(b.deadline)) e.deadline = 'Invalid joining deadline.';
  if (b.deliveryDeadline && !isDate(b.deliveryDeadline)) e.deliveryDeadline = 'Invalid delivery deadline.';
  else if (b.deliveryDeadline && isDate(b.date) && b.deliveryDeadline > b.date) e.deliveryDeadline = 'Gifts should arrive on or before the exchange date.';
  if (b.deadline && isDate(b.date) && b.deadline >= b.date) e.deadline = 'The joining deadline must be before the exchange date.';
  if (s(b.location).length > 120) e.location = 'Keep the location under 120 characters.';
  if (s(b.instructions).length > 500) e.instructions = 'Keep instructions under 500 characters.';
  return e;
}
export function validateWish(b) {
  const e = {};
  if (typeof b.name !== 'string' || !b.name.trim() || b.name.length > 80) e.name = 'Enter a gift name (up to 80 characters).';
  if ((b.description || '').length > 300) e.description = 'Keep the description under 300 characters.';
  if (!CATEGORIES.includes(b.category)) e.category = 'Choose a category.';
  if (!PRIORITIES.includes(b.priority)) e.priority = 'Choose a priority.';
  if (b.price !== '' && b.price != null && !(Number(b.price) >= 0)) e.price = 'Enter a valid price or leave blank.';
  if (b.url && (!isUrl(b.url) || b.url.length > 500)) e.url = 'Enter a full link starting with http:// or https://';
  return e;
}
