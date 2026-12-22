import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Home, DollarSign, BedDouble, Search, ChevronDown } from 'lucide-react';
import { categories } from '../data/categories';
import { CityAutocomplete } from './CityAutocomplete';
import { useApp } from '../context/AppContext';

export const SearchPanel: React.FC = () => {
  const navigate = useNavigate();
  const { databaseLocations } = useApp();
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [budget, setBudget] = useState('');
  const [bedrooms, setBedrooms] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set('location', location);
    if (propertyType) params.set('category', propertyType);
    if (bedrooms) params.set('bedrooms', bedrooms);

    if (budget === 'rent') {
      params.set('status', 'rent');
    } else if (budget === 'commercial') {
      params.set('status', 'commercial');
    } else if (budget === 'under-5m') {
      params.set('status', 'buy');
      params.set('maxPrice', '5000000');
    } else if (budget === '5m-15m') {
      params.set('status', 'buy');
      params.set('minPrice', '5000000');
      params.set('maxPrice', '15000000');
    } else if (budget === 'india-luxury') {
      params.set('status', 'buy');
      params.set('minPrice', '50000000');
    }

    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : '/properties');
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.85, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-30 mx-auto -mt-14 sm:-mt-16 max-w-[1220px] px-5 sm:px-8 lg:px-10"
    >
      <form
        onSubmit={handleSubmit}
        aria-label="Property quick search"
        className="rounded-sm border border-hairline bg-white p-4 sm:p-5 lg:p-6 shadow-panel"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:items-end lg:gap-0 lg:divide-x lg:divide-hairline">
          {/* Location with Top 100+ Indian Cities Autocomplete */}
          <div className="lg:col-span-3 lg:pr-5">
            <label
              htmlFor="hero-location"
              className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone mb-1.5"
            >
              <MapPin className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
              <span>Location</span>
            </label>
            <CityAutocomplete
              id="hero-location"
              value={location}
              onChange={setLocation}
              additionalLocations={databaseLocations}
              placeholder="Search 100+ Indian & global cities"
              allOptionLabel="All Locations"
              variant="hero"
            />
          </div>

          {/* Property Type */}
          <div className="lg:col-span-3 lg:px-5">
            <label
              htmlFor="hero-property-type"
              className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone mb-1.5"
            >
              <Home className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
              <span>Property Type</span>
            </label>
            <div className="relative">
              <select
                id="hero-property-type"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full appearance-none rounded-sm border border-hairline bg-alabaster/70 py-2.5 pl-3 pr-9 text-sm font-medium text-obsidian transition-colors hover:border-stone/40 focus:border-forest focus:bg-white focus:outline-none lg:border-0 lg:bg-transparent lg:pl-0"
              >
                <option value="">All Property Types</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.title}>
                    {cat.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone lg:right-0" />
            </div>
          </div>

          {/* Budget / Intent */}
          <div className="lg:col-span-2 lg:px-5">
            <label
              htmlFor="hero-budget"
              className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone mb-1.5"
            >
              <DollarSign className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
              <span>Budget</span>
            </label>
            <div className="relative">
              <select
                id="hero-budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full appearance-none rounded-sm border border-hairline bg-alabaster/70 py-2.5 pl-3 pr-9 text-sm font-medium text-obsidian transition-colors hover:border-stone/40 focus:border-forest focus:bg-white focus:outline-none lg:border-0 lg:bg-transparent lg:pl-0"
              >
                <option value="">Any Budget</option>
                <option value="under-5m">Under $5M (Buy)</option>
                <option value="5m-15m">$5M – $15M (Buy)</option>
                <option value="india-luxury">₹5 Cr+ Luxury (India)</option>
                <option value="rent">Curated Rentals</option>
                <option value="commercial">Commercial Spaces</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone lg:right-0" />
            </div>
          </div>

          {/* Bedrooms */}
          <div className="lg:col-span-2 lg:px-5">
            <label
              htmlFor="hero-bedrooms"
              className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-stone mb-1.5"
            >
              <BedDouble className="h-3.5 w-3.5 text-forest" strokeWidth={1.7} />
              <span>Bedrooms</span>
            </label>
            <div className="relative">
              <select
                id="hero-bedrooms"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full appearance-none rounded-sm border border-hairline bg-alabaster/70 py-2.5 pl-3 pr-9 text-sm font-medium text-obsidian transition-colors hover:border-stone/40 focus:border-forest focus:bg-white focus:outline-none lg:border-0 lg:bg-transparent lg:pl-0"
              >
                <option value="">Any Beds</option>
                <option value="1">1+ Bedrooms</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone lg:right-0" />
            </div>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2 lg:col-span-2 lg:pl-5 lg:border-l-0">
            <button
              type="submit"
              className="group flex w-full items-center justify-center gap-2 rounded-sm bg-forest px-5 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:bg-forest-dark hover:shadow-md"
            >
              <Search className="h-4 w-4 shrink-0" strokeWidth={1.8} />
              <span>Search Properties</span>
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
};
