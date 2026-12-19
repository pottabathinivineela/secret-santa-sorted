import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SFX, startAmbient, stopAmbient } from '../utils/audio.js';

const KEY = 'sss_prefs_v1'; // UI preferences only (never app data)
const PrefsContext = createContext(null);
export const usePrefs = () => useContext(PrefsContext);

const systemReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* ignore */ }
  return { reduceMotion: saved.reduceMotion ?? systemReduced(), sound: !!saved.sound, popups: saved.popups ?? true, music: false /* always muted by default */ };
}

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(load);
  useEffect(() => { document.documentElement.dataset.motion = prefs.reduceMotion ? 'reduced' : 'full'; }, [prefs.reduceMotion]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ reduceMotion: prefs.reduceMotion, sound: prefs.sound, popups: prefs.popups })); }, [prefs]);
  useEffect(() => { if (prefs.music) startAmbient(); else stopAmbient(); return stopAmbient; }, [prefs.music]);
  const set = useCallback((patch) => setPrefs((p) => ({ ...p, ...patch })), []);
  const play = useCallback((name) => { if (prefs.sound) SFX[name]?.(); }, [prefs.sound]);
  const value = useMemo(() => ({ prefs, set, play }), [prefs, set, play]);
  return (
    <PrefsContext.Provider value={value}>
      <MotionConfig reducedMotion={prefs.reduceMotion ? 'always' : 'user'}>{children}</MotionConfig>
    </PrefsContext.Provider>
  );
}
