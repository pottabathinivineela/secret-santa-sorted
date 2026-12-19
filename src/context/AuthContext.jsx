import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/authService.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { auth.getSession().then(setUser).finally(() => setLoading(false)); }, []);
  const value = useMemo(() => ({
    user, loading,
    login: async (f) => { const u = await auth.login(f); setUser(u); return u; },
    register: async (f) => { const r = await auth.register(f); if (!r.needsConfirmation) setUser(r.user); return r; },
    confirm: (email, code) => auth.confirmRegistration(email, code),
    resend: (email) => auth.resendCode(email),
    logout: async () => { await auth.logout(); setUser(null); },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
