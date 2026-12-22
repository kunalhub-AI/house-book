import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Agent, DatabaseStats, Property } from '../types';
import { EMPTY_STATS, FALLBACK_PROPERTY_OF_THE_WEEK } from '../data/properties';
import {
  CreateListingPayload,
  createPropertyListing,
  fetchCurrentUser,
  fetchDatabaseLocations,
  fetchFeaturedBundle,
  fetchPropertyById,
  getStoredAuthToken,
  loginAccount,
  registerAccount,
  setStoredAuthToken,
  subscribeToPropertyStream,
  triggerProviderSync,
} from '../services/propertyApi';

export interface ToastItem {
  id: string;
  message: string;
  tone?: 'success' | 'info';
}

export interface AuthUser {
  id?: string;
  name: string;
  email: string;
  role?: 'client' | 'agent' | 'admin';
}

interface AppContextValue {
  stats: DatabaseStats;
  featuredProperties: Property[];
  propertyOfTheWeek: Property;
  databaseLocations: string[];
  isBackendConnected: boolean;
  isInitialLoading: boolean;
  backendError: string | null;
  refreshToken: number;
  isSyncing: boolean;
  refreshCatalog: () => Promise<void>;
  syncLiveProvider: () => Promise<void>;
  submitPropertyListing: (payload: CreateListingPayload) => Promise<Property>;
  wishlistIds: string[];
  wishlistProperties: Property[];
  toggleWishlist: (id: string, title?: string, snapshot?: Property) => void;
  isWishlisted: (id: string) => boolean;
  clearWishlist: () => void;
  user: AuthUser | null;
  signIn: (credentials: { email: string; password: string }) => Promise<void>;
  register: (payload: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => void;
  isSearchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  isSignInOpen: boolean;
  openSignIn: () => void;
  closeSignIn: () => void;
  isListPropertyOpen: boolean;
  openListProperty: () => void;
  closeListProperty: () => void;
  selectedAgent: Agent | null;
  openAgentProfile: (agent: Agent) => void;
  closeAgentProfile: () => void;
  legalModal: 'privacy' | 'terms' | null;
  openLegalModal: (type: 'privacy' | 'terms') => void;
  closeLegalModal: () => void;
  toasts: ToastItem[];
  addToast: (message: string, tone?: 'success' | 'info') => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const WISHLIST_STORAGE_KEY = 'estately_wishlist_v1';
const USER_STORAGE_KEY = 'estately_user_v1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stats, setStats] = useState<DatabaseStats>(EMPTY_STATS);
  const [featuredProperties, setFeaturedProperties] = useState<Property[]>([]);
  const [propertyOfTheWeek, setPropertyOfTheWeek] = useState<Property>(
    FALLBACK_PROPERTY_OF_THE_WEEK
  );
  const [databaseLocations, setDatabaseLocations] = useState<string[]>([]);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [backendError, setBackendError] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlistCache, setWishlistCache] = useState<Record<string, Property>>({});

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isListPropertyOpen, setIsListPropertyOpen] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage issues
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore storage issues
    }
  }, [user]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message: string, tone: 'success' | 'info' = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3800);
    },
    [dismissToast]
  );

  const loadInitialBackendData = useCallback(async () => {
    setIsInitialLoading(true);
    setBackendError(null);
    try {
      const [bundle, locs] = await Promise.all([
        fetchFeaturedBundle(),
        fetchDatabaseLocations(),
      ]);
      setFeaturedProperties(bundle.featured);
      if (bundle.propertyOfTheWeek) {
        setPropertyOfTheWeek(bundle.propertyOfTheWeek);
      }
      setStats(bundle.stats);
      setDatabaseLocations(locs);
      setIsBackendConnected(true);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to reach the ESTATELY property database API.';
      setBackendError(message);
      setIsBackendConnected(false);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  // Load initial data + establish real-time SSE stream
  useEffect(() => {
    loadInitialBackendData();

    const unsubscribe = subscribeToPropertyStream({
      onConnected: (liveStats) => {
        setStats(liveStats);
        setIsBackendConnected(true);
        setBackendError(null);
      },
      onPropertyAdded: ({ property, stats: updatedStats }) => {
        setStats(updatedStats);
        setDatabaseLocations((prev) =>
          prev.includes(property.location)
            ? prev
            : [...prev, property.location].sort()
        );
        setRefreshToken((t) => t + 1);
      },
      onPropertiesSynced: (syncData) => {
        setStats(syncData.stats);
        setRefreshToken((t) => t + 1);
        if (syncData.upsertedCount > 0) {
          addToast(
            `${syncData.upsertedCount} new verified listings received from ${syncData.providerName}`,
            'success'
          );
        }
      },
      onError: () => {
        // EventSource will automatically attempt reconnection
      },
    });

    return () => unsubscribe();
  }, [loadInitialBackendData, addToast]);

  // Verify persisted JWT session with backend `/api/auth/me` on mount
  useEffect(() => {
    const token = getStoredAuthToken();
    if (!token) return;
    fetchCurrentUser()
      .then((verifiedUser) => {
        setUser(verifiedUser);
      })
      .catch(() => {
        setStoredAuthToken(null);
        setUser(null);
      });
  }, []);

  // Hydrate any wishlisted property IDs when Wishlist drawer opens
  useEffect(() => {
    if (!isWishlistOpen || wishlistIds.length === 0) return;
    const missingIds = wishlistIds.filter((id) => !wishlistCache[id]);
    if (missingIds.length === 0) return;

    Promise.all(
      missingIds.map((id) =>
        fetchPropertyById(id)
          .then((res) => res.property)
          .catch(() => null)
      )
    ).then((resolved) => {
      const updates: Record<string, Property> = {};
      for (const prop of resolved) {
        if (prop) updates[prop.id] = prop;
      }
      if (Object.keys(updates).length > 0) {
        setWishlistCache((prev) => ({ ...prev, ...updates }));
      }
    });
  }, [isWishlistOpen, wishlistIds, wishlistCache]);

  const toggleWishlist = useCallback(
    (id: string, title?: string, snapshot?: Property) => {
      if (snapshot) {
        setWishlistCache((prev) => ({ ...prev, [id]: snapshot }));
      }
      setWishlistIds((prev) => {
        const exists = prev.includes(id);
        if (exists) {
          addToast(
            title ? `Removed "${title}" from saved homes` : 'Removed from saved homes',
            'info'
          );
          return prev.filter((item) => item !== id);
        } else {
          addToast(
            title ? `Saved "${title}" to your wishlist` : 'Saved to your wishlist',
            'success'
          );
          return [id, ...prev];
        }
      });
    },
    [addToast]
  );

  const isWishlisted = useCallback(
    (id: string) => wishlistIds.includes(id),
    [wishlistIds]
  );

  const clearWishlist = useCallback(() => {
    setWishlistIds([]);
    addToast('Cleared your saved properties', 'info');
  }, [addToast]);

  const submitPropertyListing = useCallback(
    async (payload: CreateListingPayload): Promise<Property> => {
      const { property, stats: updatedStats } = await createPropertyListing(payload);
      setStats(updatedStats);
      setDatabaseLocations((prev) =>
        prev.includes(property.location)
          ? prev
          : [...prev, property.location].sort()
      );
      setRefreshToken((t) => t + 1);
      addToast(`"${property.title}" published live to the ESTATELY database`, 'success');
      return property;
    },
    [addToast]
  );

  const syncLiveProvider = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await triggerProviderSync();
      setStats(res.stats);
      setRefreshToken((t) => t + 1);
      addToast(res.message, res.synced ? 'success' : 'info');
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Unable to sync external property provider',
        'info'
      );
    } finally {
      setIsSyncing(false);
    }
  }, [addToast]);

  const signIn = useCallback(
    async ({ email, password }: { email: string; password: string }) => {
      const res = await loginAccount({ email, password });
      setStoredAuthToken(res.token);
      setUser(res.user);
      setIsSignInOpen(false);
      addToast(`Welcome back, ${res.user.name}`, 'success');
    },
    [addToast]
  );

  const register = useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }) => {
      const res = await registerAccount({ name, email, password });
      setStoredAuthToken(res.token);
      setUser(res.user);
      setIsSignInOpen(false);
      addToast(`Account created — welcome, ${res.user.name}`, 'success');
    },
    [addToast]
  );

  const signOut = useCallback(() => {
    setStoredAuthToken(null);
    setUser(null);
    addToast('You have signed out', 'info');
  }, [addToast]);

  const wishlistProperties = React.useMemo(
    () =>
      wishlistIds
        .map(
          (id) =>
            wishlistCache[id] ||
            featuredProperties.find((p) => p.id === id) ||
            (propertyOfTheWeek.id === id ? propertyOfTheWeek : undefined)
        )
        .filter((p): p is Property => Boolean(p)),
    [wishlistIds, wishlistCache, featuredProperties, propertyOfTheWeek]
  );

  return (
    <AppContext.Provider
      value={{
        stats,
        featuredProperties,
        propertyOfTheWeek,
        databaseLocations,
        isBackendConnected,
        isInitialLoading,
        backendError,
        refreshToken,
        isSyncing,
        refreshCatalog: loadInitialBackendData,
        syncLiveProvider,
        submitPropertyListing,
        wishlistIds,
        wishlistProperties,
        toggleWishlist,
        isWishlisted,
        clearWishlist,
        user,
        signIn,
        register,
        signOut,
        isSearchOpen,
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        isWishlistOpen,
        openWishlist: () => setIsWishlistOpen(true),
        closeWishlist: () => setIsWishlistOpen(false),
        isSignInOpen,
        openSignIn: () => setIsSignInOpen(true),
        closeSignIn: () => setIsSignInOpen(false),
        isListPropertyOpen,
        openListProperty: () => setIsListPropertyOpen(true),
        closeListProperty: () => setIsListPropertyOpen(false),
        selectedAgent,
        openAgentProfile: (agent) => setSelectedAgent(agent),
        closeAgentProfile: () => setSelectedAgent(null),
        legalModal,
        openLegalModal: (type) => setLegalModal(type),
        closeLegalModal: () => setLegalModal(null),
        toasts,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
