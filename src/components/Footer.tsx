import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Linkedin,
  Facebook,
  Twitter,
  Check,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { categories } from '../data/categories';
import { useApp } from '../context/AppContext';
import { subscribeToNewsletterApi } from '../services/propertyApi';

export const Footer: React.FC = () => {
  const { addToast, openLegalModal, openListProperty } = useApp();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      addToast('Please enter a valid email address', 'info');
      return;
    }
    try {
      await subscribeToNewsletterApi(email.trim());
      setSubscribed(true);
      setEmail('');
      addToast('Subscribed to the ESTATELY Editorial Dispatch', 'success');
    } catch (err) {
      addToast(
        err instanceof Error ? err.message : 'Unable to subscribe right now',
        'info'
      );
    }
  };

  return (
    <footer className="border-t border-hairline bg-linen text-obsidian">
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10 pt-20 pb-12">
        {/* Top Row: Brand + Newsletter */}
        <div className="grid grid-cols-1 gap-12 border-b border-hairline pb-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" aria-label="ESTATELY Home" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="max-w-md text-[15px] leading-relaxed text-stone">
              Curating extraordinary architectural residences, coastal villas, and bespoke
              urban sanctuaries across premier neighborhoods. Built on discretion,
              architectural literacy, and transparent advisory.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { label: 'Instagram', icon: Instagram, href: '#instagram' },
                { label: 'LinkedIn', icon: Linkedin, href: '#linkedin' },
                { label: 'Twitter', icon: Twitter, href: '#twitter' },
                { label: 'Facebook', icon: Facebook, href: '#facebook' },
              ].map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    addToast(`ESTATELY ${label} profile opened`, 'info');
                  }}
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-sm border border-hairline bg-white text-obsidian/75 transition-all duration-300 hover:border-forest hover:bg-forest hover:text-white"
                >
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-7 lg:pl-12 flex flex-col justify-between">
            <div className="rounded-sm border border-hairline bg-alabaster p-7 sm:p-8">
              <p className="editorial-eyebrow text-forest mb-2">Private Dispatch</p>
              <h3 className="font-display text-2xl font-medium text-obsidian">
                Receive curated architectural listings before they reach the market.
              </h3>
              <p className="mt-2 text-sm text-stone">
                A thoughtful fortnightly journal of remarkable homes, neighborhood notes, and
                market perspective.
              </p>

              {subscribed ? (
                <div className="mt-5 flex items-center gap-3 rounded-sm border border-forest/25 bg-forest-muted px-4 py-3.5 text-sm font-medium text-forest">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Thank you for subscribing to the ESTATELY Private Dispatch.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="mt-5 flex flex-col gap-3 sm:flex-row"
                  noValidate
                >
                  <label htmlFor="footer-newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="footer-newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="flex-1 rounded-sm border border-hairline bg-white px-4 py-3 text-sm text-obsidian placeholder:text-stone/70 focus:border-forest focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-forest px-6 py-3 text-sm font-medium text-white transition-colors duration-300 hover:bg-forest-dark"
                  >
                    <span>Subscribe</span>
                    <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Middle Columns */}
        <div className="grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h4 className="editorial-eyebrow text-obsidian mb-5">Quick Links</h4>
            <ul className="space-y-3 text-sm text-stone">
              {[
                { label: 'Home', to: '/' },
                { label: 'Properties for Sale', to: '/properties?status=buy' },
                { label: 'Curated Rentals', to: '/properties?status=rent' },
                { label: 'All Listings', to: '/properties' },
                { label: 'About ESTATELY', to: '/about' },
                { label: 'Contact Our Team', to: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="transition-colors duration-200 hover:text-forest"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={openListProperty}
                  className="transition-colors duration-200 hover:text-forest"
                >
                  List Your Property
                </button>
              </li>
            </ul>
          </div>

          {/* Property Categories */}
          <div className="lg:col-span-4">
            <h4 className="editorial-eyebrow text-obsidian mb-5">Property Categories</h4>
            <ul className="grid grid-cols-1 gap-3 text-sm text-stone sm:grid-cols-2">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/properties?category=${encodeURIComponent(cat.title)}`}
                    className="transition-colors duration-200 hover:text-forest"
                  >
                    {cat.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-5">
            <h4 className="editorial-eyebrow text-obsidian mb-5">Contact &amp; Advisory</h4>
            <ul className="space-y-4 text-sm text-stone">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" strokeWidth={1.7} />
                <span>
                  450 Park Avenue, Suite 2100, New York, NY 10022
                  <br />
                  9440 Santa Monica Blvd, Beverly Hills, CA 90210
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.7} />
                <a
                  href="tel:+12125550190"
                  className="transition-colors hover:text-forest tabular-nums-clean"
                >
                  +1 (212) 555-0190
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.7} />
                <a
                  href="mailto:advisory@estately.com"
                  className="transition-colors hover:text-forest"
                >
                  advisory@estately.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 text-xs text-stone sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} ESTATELY Real Estate Advisory LLC. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => openLegalModal('privacy')}
              className="transition-colors hover:text-obsidian"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => openLegalModal('terms')}
              className="transition-colors hover:text-obsidian"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
