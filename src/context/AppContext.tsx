import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, authFetch, logOut, optionalAuthFetch, signInWithGoogle } from '../lib/firebase.ts';
import type { FavoriteItem, GraphicsQuality, UserProfile } from '../types/index.ts';

interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

export interface PreferencesState {
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;
  backgroundAnimations: boolean;
  notifyNews: boolean;
  notifyCommunity: boolean;
}

const DEFAULT_PREFS: PreferencesState = {
  graphicsQuality: 'auto',
  reducedMotion: false,
  backgroundAnimations: true,
  notifyNews: true,
  notifyCommunity: true,
};

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  profile: UserProfile | null;
  profileLoading: boolean;
  favorites: FavoriteItem[];
  clanCounts: Record<string, number>;
  preferences: PreferencesState;
  unreadNotifications: number;
  authModalOpen: boolean;
  authModalReason: string | null;
  openAuthModal: (reason?: string) => void;
  closeAuthModal: () => void;
  handleSignIn: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  refreshClanCounts: () => Promise<void>;
  refreshNotificationsCount: () => Promise<void>;
  isFavorited: (entityType: FavoriteItem['entityType'], entityId: string) => boolean;
  toggleFavorite: (item: {
    entityType: FavoriteItem['entityType'];
    entityId: string;
    title: string;
    subtitle?: string;
    imageUrl?: string;
  }) => Promise<boolean>;
  updatePreferences: (patch: Partial<PreferencesState>) => Promise<void>;
  setProfileState: React.Dispatch<React.SetStateAction<UserProfile | null>>;
  setClanCountsState: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  toasts: ToastMessage[];
  pushToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  effectiveQuality: 'high' | 'medium' | 'low';
}

const AppContext = createContext<AppContextValue | null>(null);

function readLocalPrefs(): PreferencesState {
  try {
    const raw = localStorage.getItem('sv_prefs_v1');
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function detectDeviceTier(): 'high' | 'medium' | 'low' {
  if (typeof window === 'undefined') return 'medium';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return 'low';
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency ?? 4;
  if ((mem && mem <= 2) || cores <= 2) return 'low';
  if ((mem && mem <= 4) || window.innerWidth < 768) return 'medium';
  return 'high';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [clanCounts, setClanCounts] = useState<Record<string, number>>({});
  const [preferences, setPreferences] = useState<PreferencesState>(() => readLocalPrefs());
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((message: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openAuthModal = useCallback((reason?: string) => {
    setAuthModalReason(reason ?? null);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthModalReason(null);
  }, []);

  const refreshClanCounts = useCallback(async () => {
    try {
      const res = await fetch('/api/clans/counts');
      if (!res.ok) return;
      const data = (await res.json()) as { counts?: Record<string, number> };
      if (data.counts) setClanCounts(data.counts);
    } catch {
      // Non-fatal
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) {
      setProfile(null);
      setFavorites([]);
      setUnreadNotifications(0);
      return;
    }
    setProfileLoading(true);
    try {
      const [profRes, favRes, notifRes, prefRes] = await Promise.all([
        authFetch('/api/profile/me'),
        authFetch('/api/favorites'),
        authFetch('/api/notifications'),
        authFetch('/api/preferences'),
      ]);
      if (profRes.ok) {
        const d = (await profRes.json()) as { profile: UserProfile };
        setProfile(d.profile);
      }
      if (favRes.ok) {
        const d = (await favRes.json()) as { items: FavoriteItem[] };
        setFavorites(d.items ?? []);
      }
      if (notifRes.ok) {
        const d = (await notifRes.json()) as { items: Array<{ read: boolean }> };
        setUnreadNotifications((d.items ?? []).filter((n) => !n.read).length);
      }
      if (prefRes.ok) {
        const d = (await prefRes.json()) as { preferences: PreferencesState };
        if (d.preferences) {
          setPreferences((prev) => {
            const merged = { ...prev, ...d.preferences };
            try {
              localStorage.setItem('sv_prefs_v1', JSON.stringify(merged));
            } catch {
              // Ignore quota
            }
            return merged;
          });
        }
      }
    } catch (err) {
      console.error('Profile sync error:', err);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const refreshNotificationsCount = useCallback(async () => {
    if (!auth.currentUser) {
      setUnreadNotifications(0);
      return;
    }
    try {
      const res = await optionalAuthFetch('/api/notifications');
      if (!res.ok) return;
      const d = (await res.json()) as { items: Array<{ read: boolean }> };
      setUnreadNotifications((d.items ?? []).filter((n) => !n.read).length);
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    void refreshClanCounts();
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
      if (firebaseUser) {
        void refreshProfile();
      } else {
        setProfile(null);
        setFavorites([]);
        setUnreadNotifications(0);
      }
    });
    return () => unsub();
  }, [refreshClanCounts, refreshProfile]);

  useEffect(() => {
    if (preferences.reducedMotion) {
      document.documentElement.classList.add('reduced-motion');
    } else {
      document.documentElement.classList.remove('reduced-motion');
    }
  }, [preferences.reducedMotion]);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      closeAuthModal();
      pushToast('Signed in successfully. Welcome back, shinobi.', 'success');
    } catch (err: unknown) {
      const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: string }).code) : '';
      if (code === 'auth/popup-closed-by-user') return;
      pushToast('Sign-in was interrupted. Please try again.', 'error');
    }
  }, [closeAuthModal, pushToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await logOut();
      setProfile(null);
      setFavorites([]);
      setUnreadNotifications(0);
      pushToast('Signed out of SHINOBIVERSE.', 'info');
    } catch {
      pushToast('Could not sign out right now.', 'error');
    }
  }, [pushToast]);

  const isFavorited = useCallback(
    (entityType: FavoriteItem['entityType'], entityId: string) =>
      favorites.some((f) => f.entityType === entityType && f.entityId === entityId),
    [favorites],
  );

  const toggleFavorite = useCallback(
    async (item: {
      entityType: FavoriteItem['entityType'];
      entityId: string;
      title: string;
      subtitle?: string;
      imageUrl?: string;
    }) => {
      if (!auth.currentUser) {
        openAuthModal('Sign in to save favourites to your Ninja ID.');
        return false;
      }
      const existing = favorites.some(
        (f) => f.entityType === item.entityType && f.entityId === item.entityId,
      );
      try {
        if (existing) {
          const res = await authFetch(
            `/api/favorites/${encodeURIComponent(item.entityType)}/${encodeURIComponent(item.entityId)}`,
            { method: 'DELETE' },
          );
          if (!res.ok) throw new Error();
          setFavorites((prev) =>
            prev.filter((f) => !(f.entityType === item.entityType && f.entityId === item.entityId)),
          );
          pushToast(`Removed ${item.title} from favourites.`, 'info');
          return false;
        }
        const res = await authFetch('/api/favorites', {
          method: 'POST',
          body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error();
        const data = (await res.json()) as { item: FavoriteItem };
        setFavorites((prev) => [data.item, ...prev]);
        pushToast(`Saved ${item.title} to your favourites.`, 'success');
        return true;
      } catch {
        pushToast('Could not update favourites. Please try again.', 'error');
        return existing;
      }
    },
    [favorites, openAuthModal, pushToast],
  );

  const updatePreferences = useCallback(
    async (patch: Partial<PreferencesState>) => {
      const next = { ...preferences, ...patch };
      setPreferences(next);
      try {
        localStorage.setItem('sv_prefs_v1', JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (auth.currentUser) {
        try {
          await authFetch('/api/preferences', {
            method: 'PUT',
            body: JSON.stringify(patch),
          });
        } catch {
          // Local setting still applied
        }
      }
    },
    [preferences],
  );

  const effectiveQuality = useMemo<'high' | 'medium' | 'low'>(() => {
    if (preferences.graphicsQuality === 'high') return 'high';
    if (preferences.graphicsQuality === 'medium') return 'medium';
    if (preferences.graphicsQuality === 'low') return 'low';
    return detectDeviceTier();
  }, [preferences.graphicsQuality]);

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      authLoading,
      profile,
      profileLoading,
      favorites,
      clanCounts,
      preferences,
      unreadNotifications,
      authModalOpen,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      handleSignIn,
      handleSignOut,
      refreshProfile,
      refreshClanCounts,
      refreshNotificationsCount,
      isFavorited,
      toggleFavorite,
      updatePreferences,
      setProfileState: setProfile,
      setClanCountsState: setClanCounts,
      toasts,
      pushToast,
      dismissToast,
      effectiveQuality,
    }),
    [
      user,
      authLoading,
      profile,
      profileLoading,
      favorites,
      clanCounts,
      preferences,
      unreadNotifications,
      authModalOpen,
      authModalReason,
      openAuthModal,
      closeAuthModal,
      handleSignIn,
      handleSignOut,
      refreshProfile,
      refreshClanCounts,
      refreshNotificationsCount,
      isFavorited,
      toggleFavorite,
      updatePreferences,
      toasts,
      pushToast,
      dismissToast,
      effectiveQuality,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
