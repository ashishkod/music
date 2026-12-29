import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import api from '../services/api';
import { firebaseAuth, isFirebaseConfigured } from '../services/firebase';

const AuthContext = createContext(null);

const DEFAULT_PREFS = {
  theme: 'dark-plum',
  default_volume: 0.8,
  autoplay_next: true,
  shuffle_default: false,
  display_name: 'Ashish',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ id: 'guest', name: 'Ashish', is_guest: true });
  const [preferences, setPreferences] = useState(DEFAULT_PREFS);
  const [loading, setLoading] = useState(true);

  const applyTheme = (prefs) => {
    if (prefs?.theme === 'midnight-violet') {
      document.documentElement.setAttribute('data-theme', 'midnight-violet');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  const loadPreferences = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/preferences');
      setPreferences(data);
      applyTheme(data);
    } catch {
      setPreferences(DEFAULT_PREFS);
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      setUser({ id: 'guest', name: 'Ashish', is_guest: true });
      loadPreferences().finally(() => setLoading(false));
      return;
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (fbUser) {
        setUser({
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Listener',
          email: fbUser.email,
          avatar: fbUser.photoURL,
          is_guest: false,
        });
      } else {
        setUser({ id: 'guest', name: 'Ashish', is_guest: true });
      }
      await loadPreferences();
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadPreferences]);

  const login = async (email, password) => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      throw new Error('Firebase Web config is not set in frontend/.env');
    }
    const cred = await signInWithEmailAndPassword(firebaseAuth, email, password);
    return cred.user;
  };

  const register = async (name, email, password) => {
    if (!isFirebaseConfigured || !firebaseAuth) {
      throw new Error('Firebase Web config is not set in frontend/.env');
    }
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    setUser({
      id: cred.user.uid,
      name: name.trim() || cred.user.email?.split('@')[0] || 'Listener',
      email: cred.user.email,
      avatar: cred.user.photoURL,
      is_guest: false,
    });
    return cred.user;
  };

  const logout = async () => {
    if (firebaseAuth) {
      await signOut(firebaseAuth);
    }
    setUser({ id: 'guest', name: 'Ashish', is_guest: true });
  };

  const updatePreferences = async (nextPrefs) => {
    const merged = { ...preferences, ...nextPrefs };
    setPreferences(merged);
    applyTheme(merged);
    try {
      const { data } = await api.put('/auth/preferences', merged);
      setPreferences(data);
    } catch {
      // Keep local state if Firestore is not configured yet
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        preferences,
        loading,
        isFirebaseConfigured,
        login,
        register,
        logout,
        updatePreferences,
        refreshSession: loadPreferences,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
