import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Search,
  Heart,
  MapPin,
  ArrowRight,
  Trash2,
  Phone,
  Mail,
  Award,
  CheckCircle2,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArchitecturalImage } from './ArchitecturalImage';
import { CityAutocomplete } from './CityAutocomplete';
import { LOCAL_PORTRAIT_FALLBACK } from '../utils/imageHelpers';
import { Property, PropertyCategory, ListingStatus } from '../types';
import { categories } from '../data/categories';
import { fetchProperties } from '../services/propertyApi';

export const GlobalOverlays: React.FC = () => {
  const navigate = useNavigate();
  const {
    stats,
    featuredProperties,
    databaseLocations,
    submitPropertyListing,
    wishlistProperties,
    toggleWishlist,
    clearWishlist,
    signIn,
    register,
    isSearchOpen,
    closeSearch,
    isWishlistOpen,
    closeWishlist,
    isSignInOpen,
    closeSignIn,
    isListPropertyOpen,
    closeListProperty,
    selectedAgent,
    closeAgentProfile,
    legalModal,
    closeLegalModal,
    toasts,
    dismissToast,
    addToast,
  } = useApp();

  // Escape closes active overlay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSearch();
        closeWishlist();
        closeSignIn();
        closeListProperty();
        closeAgentProfile();
        closeLegalModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    closeSearch,
    closeWishlist,
    closeSignIn,
    closeListProperty,
    closeAgentProfile,
    closeLegalModal,
  ]);

  // Live Instant Search against SQLite backend
  const [searchTerm, setSearchTerm] = useState('');
  const [quickSearchResults, setQuickSearchResults] = useState<Property[]>([]);
  const [totalSearchMatches, setTotalSearchMatches] = useState(0);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (!isSearchOpen) return;
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setQuickSearchResults(featuredProperties.slice(0, 5));
      setTotalSearchMatches(stats.totalListings);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      fetchProperties({ search: trimmed, page: 1, pageSize: 6 }, controller.signal)
        .then((res) => {
          setQuickSearchResults(res.items);
          setTotalSearchMatches(res.total);
          setIsSearching(false);
        })
        .catch(() => {
          if (!controller.signal.aborted) setIsSearching(false);
        });
    }, 150);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchTerm, isSearchOpen, featuredProperties, stats.totalListings]);

  // Represented listings for selected Agent modal
  const [selectedAgentListings, setSelectedAgentListings] = useState<Property[]>([]);
  useEffect(() => {
    if (!selectedAgent) {
      setSelectedAgentListings([]);
      return;
    }
    const controller = new AbortController();
    fetchProperties({ page: 1, pageSize: 24 }, controller.signal)
      .then((res) => {
        setSelectedAgentListings(
          res.items.filter((p) => p.agentId === selectedAgent.id).slice(0, 4)
        );
      })
      .catch(() => {
        if (!controller.signal.aborted) setSelectedAgentListings([]);
      });
    return () => controller.abort();
  }, [selectedAgent]);

  // Sign In Modal state
  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthSubmitting, setIsAuthSubmitting] = useState(false);

  // List Your Property Modal state (writes directly to SQLite backend & broadcasts SSE!)
  const [listForm, setListForm] = useState({
    title: '',
    location: '',
    category: 'Luxury Villas' as PropertyCategory,
    listingStatus: 'buy' as ListingStatus,
    currency: 'INR' as 'INR' | 'USD',
    price: '',
    bedrooms: '4',
    bathrooms: '4',
    areaSqFt: '3800',
    image: '',
    description: '',
    ownerName: '',
    ownerEmail: '',
  });
  const [isSubmittingListing, setIsSubmittingListing] = useState(false);
  const [submittedPropertyId, setSubmittedPropertyId] = useState<string | null>(null);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword) return;
    setAuthError(null);
    setIsAuthSubmitting(true);
    try {
      if (authMode === 'register') {
        await register({
          name: authName.trim(),
          email: authEmail.trim(),
          password: authPassword,
        });
      } else {
        await signIn({
          email: authEmail.trim(),
          password: authPassword,
        });
      }
      setAuthName('');
      setAuthEmail('');
      setAuthPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setIsAuthSubmitting(false);
    }
  };

  const handleListSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listForm.location.trim()) {
      addToast('Please select a city from the location autocomplete', 'info');
      return;
    }
    setIsSubmittingListing(true);
    try {
      const numericPrice = Math.max(
        1000,
        Number(listForm.price.replace(/[^0-9]/g, '')) || 25000000
      );
      const created = await submitPropertyListing({
        title: listForm.title.trim() || 'Private Architectural Residence',
        location: listForm.location.trim(),
        category: listForm.category,
        listingStatus: listForm.listingStatus,
        currency: listForm.currency,
        price: numericPrice,
        bedrooms: Number(listForm.bedrooms) || 0,
        bathrooms: Number(listForm.bathrooms) || 1,
        areaSqFt: Number(listForm.areaSqFt) || 2400,
        image: listForm.image.trim() || undefined,
        description: listForm.description.trim() || undefined,
      });
      setSubmittedPropertyId(created.id);
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Unable to save property listing',
        'info'
      );
    } finally {
      setIsSubmittingListing(false);
    }
  };

  const resetListModal = () => {
    setSubmittedPropertyId(null);
    setListForm({
      title: '',
      location: '',
      category: 'Luxury Villas',
      listingStatus: 'buy',
      currency: 'INR',
      price: '',
      bedrooms: '4',
      bathrooms: '4',
      areaSqFt: '3800',
      image: '',
      description: '',
      ownerName: '',
      ownerEmail: '',
    });
    closeListProperty();
  };

  return (
    <>
      {/* 1. INSTANT SEARCH OVERLAY */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center bg-obsidian/45 px-4 pt-20 sm:pt-28 backdrop-blur-sm"
            onClick={closeSearch}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-sm border border-hairline bg-white shadow-panel"
            >
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  closeSearch();
                  navigate(
                    searchTerm.trim()
                      ? `/properties?q=${encodeURIComponent(searchTerm.trim())}`
                      : '/properties'
                  );
                }}
                className="flex items-center border-b border-hairline px-5 py-4"
              >
                <Search className="h-5 w-5 text-forest shrink-0" strokeWidth={1.7} />
                <input
                  type="text"
                  autoFocus
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by Indian city, residence name, neighborhood, or category..."
                  className="w-full bg-transparent px-4 text-[15px] text-obsidian placeholder:text-stone/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closeSearch}
                  aria-label="Close search"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>

              <div className="max-h-[420px] overflow-y-auto p-4 sm:p-5">
                <p className="editorial-eyebrow text-stone mb-3 px-2 tabular-nums-clean">
                  {isSearching
                    ? 'Searching real-time database...'
                    : searchTerm.trim()
                    ? `${totalSearchMatches.toLocaleString()} Matching Properties`
                    : `Curated Highlights (${stats.totalListings.toLocaleString()} in Database · ${stats.newPropertiesCount.toLocaleString()} New)`}
                </p>

                {quickSearchResults.length === 0 && !isSearching ? (
                  <div className="py-10 text-center">
                    <p className="text-sm text-stone">
                      No properties matched &ldquo;{searchTerm}&rdquo;.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('');
                        closeSearch();
                        navigate('/properties');
                      }}
                      className="mt-3 text-sm font-medium text-forest underline"
                    >
                      Browse all properties
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {quickSearchResults.map((prop) => (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => {
                          closeSearch();
                          setSearchTerm('');
                          navigate(`/properties/${prop.id}`);
                        }}
                        className="flex w-full items-center gap-4 rounded-sm p-2 text-left transition-colors hover:bg-alabaster"
                      >
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-sm">
                          <ArchitecturalImage
                            src={prop.image}
                            alt={prop.title}
                            category={prop.category}
                            width={160}
                            height={112}
                            priority
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-display text-[15px] font-medium text-obsidian">
                              {prop.title}
                            </p>
                            {prop.isNew && (
                              <span className="rounded-sm bg-forest px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-white">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="flex items-center gap-1 text-xs text-stone mt-0.5">
                            <MapPin className="h-3 w-3 text-forest" />
                            <span>{prop.location}</span>
                            <span className="mx-1 text-hairline">•</span>
                            <span>{prop.category}</span>
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-sm font-semibold text-obsidian tabular-nums-clean">
                          {prop.priceFormatted}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-hairline pt-4 px-2">
                  <span className="text-xs text-stone">Press Enter to view full search results</span>
                  <button
                    type="button"
                    onClick={() => {
                      closeSearch();
                      navigate(
                        searchTerm.trim()
                          ? `/properties?q=${encodeURIComponent(searchTerm.trim())}`
                          : '/properties'
                      );
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-forest hover:text-forest-dark"
                  >
                    <span>
                      {searchTerm.trim()
                        ? `View All ${totalSearchMatches.toLocaleString()} Matches`
                        : 'Explore All Properties'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. WISHLIST SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {isWishlistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex justify-end bg-obsidian/40 backdrop-blur-sm"
            onClick={closeWishlist}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col bg-alabaster shadow-panel"
            >
              <div className="flex items-center justify-between border-b border-hairline bg-white px-6 py-5">
                <div>
                  <p className="editorial-eyebrow text-forest">Saved Collection</p>
                  <h2 className="font-display text-xl font-medium text-obsidian mt-0.5">
                    Your Wishlist ({wishlistProperties.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeWishlist}
                  aria-label="Close wishlist"
                  className="flex h-9 w-9 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {wishlistProperties.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center py-12">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-linen text-stone">
                      <Heart className="h-6 w-6" strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-medium text-obsidian">
                      No saved residences yet
                    </h3>
                    <p className="mt-1.5 max-w-xs text-sm text-stone">
                      Tap the heart icon on any property to curate your personal shortlist.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        closeWishlist();
                        navigate('/properties');
                      }}
                      className="mt-6 rounded-sm bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-dark"
                    >
                      Explore Properties
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {wishlistProperties.map((prop) => (
                      <div
                        key={prop.id}
                        className="group flex gap-4 rounded-sm border border-hairline bg-white p-3 transition-shadow hover:shadow-card"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            closeWishlist();
                            navigate(`/properties/${prop.id}`);
                          }}
                          className="relative block h-24 w-28 shrink-0 overflow-hidden rounded-sm"
                        >
                          <ArchitecturalImage
                            src={prop.image}
                            alt={prop.title}
                            category={prop.category}
                            width={224}
                            height={192}
                            priority
                            wrapperClassName="h-full w-full"
                            className="transition-transform duration-500 group-hover:scale-105"
                          />
                        </button>
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <button
                              type="button"
                              onClick={() => {
                                closeWishlist();
                                navigate(`/properties/${prop.id}`);
                              }}
                              className="block truncate text-left font-display text-[15px] font-medium text-obsidian hover:text-forest"
                            >
                              {prop.title}
                            </button>
                            <p className="text-xs text-stone mt-0.5">{prop.location}</p>
                          </div>
                          <div className="flex items-center justify-between pt-2">
                            <span className="font-display text-sm font-semibold text-obsidian tabular-nums-clean">
                              {prop.priceFormatted}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(prop.id, prop.title)}
                              aria-label={`Remove ${prop.title} from wishlist`}
                              className="inline-flex items-center gap-1 text-xs text-stone hover:text-obsidian"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {wishlistProperties.length > 0 && (
                <div className="border-t border-hairline bg-white px-6 py-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={clearWishlist}
                    className="text-xs font-medium text-stone hover:text-obsidian"
                  >
                    Clear All
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      closeWishlist();
                      navigate('/contact');
                    }}
                    className="inline-flex items-center gap-2 rounded-sm bg-forest px-4 py-2.5 text-xs font-medium text-white hover:bg-forest-dark"
                  >
                    <span>Request Private Tour of Shortlist</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. SIGN IN / REGISTER MODAL */}
      <AnimatePresence>
        {isSignInOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/45 p-4 backdrop-blur-sm"
            onClick={closeSignIn}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-sm border border-hairline bg-white p-7 sm:p-8 shadow-panel"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="editorial-eyebrow text-forest">Private Client Access</p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-obsidian">
                    {authMode === 'signin' ? 'Sign In to ESTATELY' : 'Create Client Profile'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={closeSignIn}
                  aria-label="Close sign in"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-sm text-stone">
                Save architectural favorites, schedule private viewings, and receive live
                property alerts.
              </p>

              <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Eleanor Vance"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                    {authError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isAuthSubmitting}
                  className="w-full rounded-sm bg-forest py-3 text-sm font-medium text-white transition-colors hover:bg-forest-dark disabled:opacity-60"
                >
                  {isAuthSubmitting
                    ? 'Please wait...'
                    : authMode === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>
              </form>

              <div className="mt-5 border-t border-hairline pt-4 text-center text-xs text-stone">
                {authMode === 'signin' ? (
                  <>
                    New to ESTATELY?{' '}
                    <button
                      type="button"
                      onClick={() => setAuthMode('register')}
                      className="font-medium text-forest hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => setAuthMode('signin')}
                      className="font-medium text-forest hover:underline"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. LIST YOUR PROPERTY MODAL (Writes directly to SQLite backend + SSE broadcast!) */}
      <AnimatePresence>
        {isListPropertyOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/45 p-4 backdrop-blur-sm overflow-y-auto"
            onClick={resetListModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="my-8 w-full max-w-2xl rounded-sm border border-hairline bg-white p-6 sm:p-8 shadow-panel max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between border-b border-hairline pb-4">
                <div>
                  <p className="editorial-eyebrow text-forest">Real-Time Database Submission</p>
                  <h2 className="mt-1 font-display text-2xl font-medium text-obsidian">
                    List Your Property with ESTATELY
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetListModal}
                  aria-label="Close list property modal"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submittedPropertyId ? (
                <div className="py-10 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-forest-muted text-forest">
                    <CheckCircle2 className="h-7 w-7" strokeWidth={1.6} />
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-medium text-obsidian">
                    Published Live to Database
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-stone leading-relaxed">
                    Your property has been persisted to the ESTATELY SQLite database with a
                    green <strong>NEW</strong> badge, and the live <strong>NEW PROPERTIES</strong>{' '}
                    counter has been updated automatically.
                  </p>
                  <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const target = submittedPropertyId;
                        resetListModal();
                        navigate(`/properties/${target}`);
                      }}
                      className="rounded-sm bg-forest px-5 py-2.5 text-sm font-medium text-white hover:bg-forest-dark"
                    >
                      View Your Live Listing
                    </button>
                    <button
                      type="button"
                      onClick={resetListModal}
                      className="rounded-sm border border-hairline px-5 py-2.5 text-sm font-medium text-obsidian hover:border-obsidian"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleListSubmit} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Property Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={listForm.title}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="e.g. Bandra Seafront Villa"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        City / Location (100+ Indian Cities) *
                      </label>
                      <CityAutocomplete
                        id="list-property-city"
                        value={listForm.location}
                        onChange={(loc) =>
                          setListForm((prev) => ({ ...prev, location: loc }))
                        }
                        additionalLocations={databaseLocations}
                        allowAllOption={false}
                        required
                        placeholder="Select Indian or global city..."
                        variant="form"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Listing Type
                      </label>
                      <select
                        value={listForm.listingStatus}
                        onChange={(e) =>
                          setListForm((prev) => ({
                            ...prev,
                            listingStatus: e.target.value as ListingStatus,
                          }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option value="buy">For Sale (Buy)</option>
                        <option value="rent">For Rent</option>
                        <option value="commercial">Commercial</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Category
                      </label>
                      <select
                        value={listForm.category}
                        onChange={(e) =>
                          setListForm((prev) => ({
                            ...prev,
                            category: e.target.value as PropertyCategory,
                          }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.title}>
                            {cat.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Currency
                      </label>
                      <select
                        value={listForm.currency}
                        onChange={(e) =>
                          setListForm((prev) => ({
                            ...prev,
                            currency: e.target.value as 'INR' | 'USD',
                          }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Price *
                      </label>
                      <input
                        type="number"
                        required
                        min={1000}
                        value={listForm.price}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, price: e.target.value }))
                        }
                        placeholder={listForm.currency === 'INR' ? '45000000' : '3500000'}
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Bedrooms
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={15}
                        value={listForm.bedrooms}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, bedrooms: e.target.value }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Bathrooms
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={15}
                        value={listForm.bathrooms}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, bathrooms: e.target.value }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Area (sq ft)
                      </label>
                      <input
                        type="number"
                        min={300}
                        value={listForm.areaSqFt}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, areaSqFt: e.target.value }))
                        }
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Property Photo URL (Optional)
                    </label>
                    <input
                      type="url"
                      value={listForm.image}
                      onChange={(e) =>
                        setListForm((prev) => ({ ...prev, image: e.target.value }))
                      }
                      placeholder="https://... (leave blank for architectural placeholder)"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                      Architectural Overview
                    </label>
                    <textarea
                      rows={3}
                      value={listForm.description}
                      onChange={(e) =>
                        setListForm((prev) => ({ ...prev, description: e.target.value }))
                      }
                      placeholder="Describe key materials, light exposure, outdoor space, and notable specifications..."
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-hairline pt-4">
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={listForm.ownerName}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, ownerName: e.target.value }))
                        }
                        placeholder="Aarav Mehta"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium uppercase tracking-wider text-stone mb-1.5">
                        Your Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={listForm.ownerEmail}
                        onChange={(e) =>
                          setListForm((prev) => ({ ...prev, ownerEmail: e.target.value }))
                        }
                        placeholder="aarav@domain.com"
                        className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={resetListModal}
                      className="rounded-sm border border-hairline px-5 py-2.5 text-sm font-medium text-obsidian hover:border-obsidian"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingListing}
                      className="inline-flex items-center gap-2 rounded-sm bg-forest px-6 py-2.5 text-sm font-medium text-white hover:bg-forest-dark disabled:opacity-60"
                    >
                      <Building2 className="h-4 w-4" strokeWidth={1.7} />
                      <span>
                        {isSubmittingListing ? 'Publishing...' : 'Publish to Live Database'}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. AGENT PROFILE MODAL */}
      <AnimatePresence>
        {selectedAgent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/45 p-4 backdrop-blur-sm overflow-y-auto"
            onClick={closeAgentProfile}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-sm border border-hairline bg-white shadow-panel max-h-[90vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-5 relative min-h-[260px]">
                  <ArchitecturalImage
                    src={selectedAgent.image}
                    alt={selectedAgent.name}
                    fallbackSrc={LOCAL_PORTRAIT_FALLBACK}
                    width={600}
                    height={660}
                    priority
                    wrapperClassName="h-full w-full"
                    className="object-top"
                  />
                </div>
                <div className="sm:col-span-7 p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="editorial-eyebrow text-forest">
                          {selectedAgent.office}
                        </p>
                        <h2 className="mt-1 font-display text-2xl font-medium text-obsidian">
                          {selectedAgent.name}
                        </h2>
                        <p className="text-sm text-stone">{selectedAgent.designation}</p>
                      </div>
                      <button
                        type="button"
                        onClick={closeAgentProfile}
                        aria-label="Close agent profile"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-stone hover:bg-linen hover:text-obsidian"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-stone">
                      {selectedAgent.bio}
                    </p>

                    <div className="mt-5 grid grid-cols-3 gap-3 border-y border-hairline py-4">
                      <div>
                        <p className="font-display text-lg font-semibold text-obsidian tabular-nums-clean">
                          {selectedAgent.salesVolume}
                        </p>
                        <p className="text-[11px] uppercase tracking-wider text-stone">
                          Sales Volume
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-lg font-semibold text-obsidian tabular-nums-clean">
                          {selectedAgent.closedDeals}
                        </p>
                        <p className="text-[11px] uppercase tracking-wider text-stone">
                          Residences Sold
                        </p>
                      </div>
                      <div>
                        <p className="font-display text-lg font-semibold text-obsidian tabular-nums-clean">
                          {selectedAgent.yearsExperience} yrs
                        </p>
                        <p className="text-[11px] uppercase tracking-wider text-stone">
                          Experience
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <p className="text-xs font-medium uppercase tracking-wider text-stone mb-2">
                        Specialties
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedAgent.specialties.map((s) => (
                          <span
                            key={s}
                            className="inline-flex items-center gap-1 rounded-sm bg-linen px-2.5 py-1 text-xs text-obsidian"
                          >
                            <Award className="h-3 w-3 text-forest" />
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 space-y-2 border-t border-hairline pt-4">
                    <div className="flex flex-wrap gap-4 text-xs text-stone">
                      <a
                        href={`tel:${selectedAgent.phone}`}
                        className="inline-flex items-center gap-1.5 hover:text-forest"
                      >
                        <Phone className="h-3.5 w-3.5 text-forest" />
                        {selectedAgent.phone}
                      </a>
                      <a
                        href={`mailto:${selectedAgent.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-forest"
                      >
                        <Mail className="h-3.5 w-3.5 text-forest" />
                        {selectedAgent.email}
                      </a>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const agentName = selectedAgent.name;
                        closeAgentProfile();
                        navigate('/contact');
                        addToast(`Direct advisory request started with ${agentName}`, 'info');
                      }}
                      className="mt-2 w-full rounded-sm bg-forest py-2.5 text-sm font-medium text-white hover:bg-forest-dark"
                    >
                      Schedule Consultation with {selectedAgent.name.split(' ')[0]}
                    </button>
                  </div>
                </div>
              </div>

              {/* Agent Active Listings */}
              {selectedAgentListings.length > 0 && (
                <div className="border-t border-hairline bg-alabaster p-6">
                  <p className="editorial-eyebrow text-stone mb-3">
                    Represented Residences
                  </p>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedAgentListings.map((prop) => (
                      <button
                        key={prop.id}
                        type="button"
                        onClick={() => {
                          closeAgentProfile();
                          navigate(`/properties/${prop.id}`);
                        }}
                        className="flex items-center gap-3 rounded-sm border border-hairline bg-white p-2.5 text-left transition-colors hover:border-forest"
                      >
                        <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-sm">
                          <ArchitecturalImage
                            src={prop.image}
                            alt={prop.title}
                            category={prop.category}
                            width={128}
                            height={112}
                            priority
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-display text-sm font-medium text-obsidian">
                            {prop.title}
                          </p>
                          <p className="text-xs text-stone">{prop.location}</p>
                          <p className="text-xs font-semibold text-forest mt-0.5 tabular-nums-clean">
                            {prop.priceFormatted}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. LEGAL MODAL (PRIVACY / TERMS) */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-obsidian/45 p-4 backdrop-blur-sm"
            onClick={closeLegalModal}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-sm border border-hairline bg-white p-7 shadow-panel max-h-[80vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-4">
                <h2 className="font-display text-xl font-medium text-obsidian">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}
                </h2>
                <button
                  type="button"
                  onClick={closeLegalModal}
                  aria-label="Close legal dialog"
                  className="flex h-8 w-8 items-center justify-center rounded-sm text-stone hover:bg-linen"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-stone">
                {legalModal === 'privacy' ? (
                  <>
                    <p>
                      ESTATELY respects client confidentiality across every digital and
                      in-person interaction. Information submitted through inquiry forms,
                      saved wishlists, or property submissions is used strictly to facilitate
                      real estate advisory services.
                    </p>
                    <p>
                      Saved properties and client preferences remain under your control. We
                      never sell or broker personal data to third-party marketing networks.
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      Demo architectural showcase listings use Unsplash photography and are
                      clearly labeled as Demo Showcase entries. Live listings fetched from
                      verified external property APIs or submitted directly are attributed to
                      their originating provider or database record.
                    </p>
                    <p>
                      Private viewings require advance appointment confirmation through a
                      licensed ESTATELY advisor.
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 7. TOAST NOTIFICATIONS */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[80] flex -translate-x-1/2 flex-col items-center gap-2 px-4 w-full max-w-md"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.24 }}
              className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-sm border border-hairline bg-obsidian px-4 py-3 text-sm text-white shadow-panel"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    toast.tone === 'info' ? 'bg-alabaster/70' : 'bg-emerald-400'
                  }`}
                />
                <span className="truncate">{toast.message}</span>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-white/60 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
};
