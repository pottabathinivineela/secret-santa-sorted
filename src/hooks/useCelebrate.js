import { useCallback } from 'react';
import { useToast } from '../context/ToastContext.jsx';
import { usePrefs } from '../context/PrefsContext.jsx';
import { ENCOURAGE, MILESTONES } from '../content/festive.js';
import { fireConfetti } from '../utils/confetti.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** celebrate('wishlist') shows an encouraging toast; big moments also fire confetti. */
export default function useCelebrate() {
  const { success } = useToast();
  const { play } = usePrefs();
  return useCallback((kind, { confetti = false, count } = {}) => {
    const milestone = count && MILESTONES[kind]?.[count];
    success(milestone || pick(ENCOURAGE[kind] || ENCOURAGE.status));
    play(confetti || milestone ? 'win' : 'good');
    if (confetti || milestone) fireConfetti({ count: milestone ? 180 : 130 });
  }, [success, play]);
}
