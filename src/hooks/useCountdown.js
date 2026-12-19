import { useEffect, useState } from 'react';
import { countdown } from '../utils/dateUtils.js';

export const nextChristmas = (now = new Date()) => {
  const y = now.getFullYear();
  const thisYear = new Date(y, 11, 25, 23, 59, 59);
  return `${now <= thisYear ? y : y + 1}-12-25`;
};
export default function useCountdown(iso) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return countdown(iso, now);
}
