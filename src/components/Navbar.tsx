import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Heart,
  Menu,
  X,
  ArrowUpRight,
  LogOut,
  User,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useApp } from '../context/AppContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const {
    wishlistIds,
    user,
    signOut,
    openSearch,
    openWishlist,
    openSignIn,
    openListProperty,
  } = useApp();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === '/';
  const isTransparentHero = isHome && !scrolled && !mobileOpen;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Prevent background scroll while mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const searchParams = new URLSearchParams(location.search);
  const statusParam = searchParams.get('status');

  const navLinks = [
    {
      label: 'Home',
      to: '/',
      active: location.pathname === '/',
    },
    {
      label: 'Buy',
      to: '/properties?status=buy',
      active: location.pathname === '/properties' && statusParam === 'buy',
    },
    {
      label: 'Rent',
      to: '/properties?status=rent',
      active: location.pathname === '/properties' && statusParam === 'rent',
    },
    {
      label: 'Properties',
      to: '/properties',
      active:
        (location.pathname === '/properties' && !statusParam) ||
        location.pathname.startsWith('/properties/'),
    },
    {
      label: 'About',
      to: '/about',
      active: location.pathname === '/about',
    },
    {
      label: 'Contact',
      to: '/contact',
      active: location.pathname === '/contact',
    },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? 'bg-white/92 backdrop-blur-md border-b border-hairline shadow-[0_6px_28px_-14px_rgba(32,33,31,0.09)] py-3.5'
            : isHome
            ? 'bg-transparent py-5'
            : 'bg-alabaster/80 backdrop-blur-sm border-b border-hairline/60 py-4'
        }`}
      >
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 sm:px-8 lg:px-10">
          {/* Left: Custom Logo */}
          <Link
            to="/"
            aria-label="ESTATELY Home"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/50 rounded-sm"
          >
            <BrandLogo inverted={isTransparentHero} />
          </Link>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-8 xl:gap-9"
          >
            {navLinks.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className={`nav-underline text-[13.5px] font-medium tracking-[0.01em] transition-colors duration-300 ${
                  item.active ? 'is-active' : ''
                } ${
                  isTransparentHero
                    ? item.active
                      ? 'text-white'
                      : 'text-white/85 hover:text-white'
                    : item.active
                    ? 'text-forest'
                    : 'text-obsidian/80 hover:text-obsidian'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right: Interactive Actions */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-4">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search properties"
              className={`flex h-9 w-9 items-center justify-center rounded-sm transition-colors duration-300 ${
                isTransparentHero
                  ? 'text-white/90 hover:bg-white/15 hover:text-white'
                  : 'text-obsidian/80 hover:bg-linen hover:text-obsidian'
              }`}
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={openWishlist}
              aria-label={`Saved properties (${wishlistIds.length})`}
              className={`relative flex h-9 w-9 items-center justify-center rounded-sm transition-colors duration-300 ${
                isTransparentHero
                  ? 'text-white/90 hover:bg-white/15 hover:text-white'
                  : 'text-obsidian/80 hover:bg-linen hover:text-obsidian'
              }`}
            >
              <Heart
                className={`h-[18px] w-[18px] transition-colors ${
                  wishlistIds.length > 0 && !isTransparentHero ? 'text-forest' : ''
                }`}
                strokeWidth={1.6}
                fill={wishlistIds.length > 0 ? 'currentColor' : 'none'}
              />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-semibold text-white tabular-nums-clean">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <span
              className={`h-4 w-px transition-colors duration-300 ${
                isTransparentHero ? 'bg-white/30' : 'bg-hairline'
              }`}
              aria-hidden="true"
            />

            {user ? (
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex items-center gap-2 text-[13px] font-medium ${
                    isTransparentHero ? 'text-white' : 'text-obsidian'
                  }`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-forest text-[11px] font-semibold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[96px] truncate">{user.name.split(' ')[0]}</span>
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label="Sign out"
                  title="Sign out"
                  className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                    isTransparentHero
                      ? 'text-white/80 hover:bg-white/15 hover:text-white'
                      : 'text-stone hover:bg-linen hover:text-obsidian'
                  }`}
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={openSignIn}
                className={`px-2.5 py-1.5 text-[13.5px] font-medium transition-colors duration-300 ${
                  isTransparentHero
                    ? 'text-white/90 hover:text-white'
                    : 'text-obsidian/85 hover:text-forest'
                }`}
              >
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={openListProperty}
              className={`group inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-[13px] font-medium tracking-[0.01em] transition-all duration-300 ${
                isTransparentHero
                  ? 'bg-white text-obsidian hover:bg-alabaster shadow-sm'
                  : 'bg-forest text-white hover:bg-forest-dark'
              }`}
            >
              <span>List Your Property</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                strokeWidth={1.8}
              />
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search properties"
              className={`flex h-10 w-10 items-center justify-center rounded-sm transition-colors ${
                isTransparentHero
                  ? 'text-white hover:bg-white/15'
                  : 'text-obsidian hover:bg-linen'
              }`}
            >
              <Search className="h-[19px] w-[19px]" strokeWidth={1.6} />
            </button>

            <button
              type="button"
              onClick={openWishlist}
              aria-label={`Saved properties (${wishlistIds.length})`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-sm transition-colors ${
                isTransparentHero
                  ? 'text-white hover:bg-white/15'
                  : 'text-obsidian hover:bg-linen'
              }`}
            >
              <Heart
                className="h-[19px] w-[19px]"
                strokeWidth={1.6}
                fill={wishlistIds.length > 0 ? 'currentColor' : 'none'}
              />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-forest px-1 text-[10px] font-semibold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className={`flex h-10 w-10 items-center justify-center rounded-sm transition-colors ${
                isTransparentHero
                  ? 'text-white hover:bg-white/15'
                  : 'text-obsidian hover:bg-linen'
              }`}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.7} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.7} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-white pt-24 pb-8 px-6 overflow-y-auto lg:hidden flex flex-col justify-between"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-hairline">
              {navLinks.map((item, idx) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, x: -14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * idx, duration: 0.35 }}
                >
                  <Link
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between py-4 font-display text-2xl font-normal transition-colors ${
                      item.active ? 'text-forest' : 'text-obsidian hover:text-forest'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-stone" strokeWidth={1.5} />
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="mt-8 space-y-3 border-t border-hairline pt-6">
              {user ? (
                <div className="flex items-center justify-between rounded-sm bg-linen px-4 py-3">
                  <div className="flex items-center gap-3">
                    <User className="h-4 w-4 text-forest" />
                    <div>
                      <p className="text-sm font-medium text-obsidian">{user.name}</p>
                      <p className="text-xs text-stone">{user.email}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      signOut();
                      setMobileOpen(false);
                    }}
                    className="text-xs font-medium text-forest underline"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openSignIn();
                  }}
                  className="w-full rounded-sm border border-hairline bg-alabaster py-3.5 text-sm font-medium text-obsidian transition-colors hover:border-obsidian"
                >
                  Sign In to ESTATELY
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openListProperty();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-forest py-3.5 text-sm font-medium text-white transition-colors hover:bg-forest-dark"
              >
                <span>List Your Property</span>
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
