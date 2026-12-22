import React, { useState, useEffect, useDeferredValue } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  X,
  RotateCcw,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Database,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertyGrid } from '../components/PropertyGrid';
import { CityAutocomplete } from '../components/CityAutocomplete';
import { categories } from '../data/categories';
import { fetchProperties } from '../services/propertyApi';
import {
  Property,
  PropertyFilters,
  SortOption,
  PropertyCategory,
  ListingStatus,
} from '../types';

const initialFilterState: PropertyFilters = {
  search: '',
  location: '',
  listingStatus: 'all',
  category: 'all',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minArea: '',
  maxArea: '',
};

function getPaginationWindow(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');

  pages.push(total);
  return pages;
}

export const PropertiesPage: React.FC = () => {
  const {
    stats,
    databaseLocations,
    refreshToken,
    isBackendConnected,
    isSyncing,
    syncLiveProvider,
    openListProperty,
  } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [filters, setFilters] = useState<PropertyFilters>(() => ({
    search: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    listingStatus:
      (searchParams.get('status') as 'all' | ListingStatus) || 'all',
    category:
      (searchParams.get('category') as 'all' | PropertyCategory) || 'all',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    bedrooms: searchParams.get('bedrooms') || '',
    bathrooms: searchParams.get('bathrooms') || '',
    minArea: searchParams.get('minArea') || '',
    maxArea: searchParams.get('maxArea') || '',
  }));

  const [onlyNew, setOnlyNew] = useState<boolean>(
    searchParams.get('onlyNew') === 'true'
  );
  const deferredSearch = useDeferredValue(filters.search);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAdvanced, setShowAdvanced] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [pageSize, setPageSize] = useState<number>(12);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [jumpInput, setJumpInput] = useState<string>('');

  // Live backend query state
  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState<number>(0);

  // Sync URL query params -> local filter state
  useEffect(() => {
    setFilters({
      search: searchParams.get('q') || '',
      location: searchParams.get('location') || '',
      listingStatus:
        (searchParams.get('status') as 'all' | ListingStatus) || 'all',
      category:
        (searchParams.get('category') as 'all' | PropertyCategory) || 'all',
      minPrice: searchParams.get('minPrice') || '',
      maxPrice: searchParams.get('maxPrice') || '',
      bedrooms: searchParams.get('bedrooms') || '',
      bathrooms: searchParams.get('bathrooms') || '',
      minArea: searchParams.get('minArea') || '',
      maxArea: searchParams.get('maxArea') || '',
    });
    setOnlyNew(searchParams.get('onlyNew') === 'true');
    setCurrentPage(1);
  }, [searchParams]);

  // Fetch filtered & paginated properties directly from SQLite backend API
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchProperties(
      {
        search: deferredSearch,
        location: filters.location,
        status: filters.listingStatus,
        category: filters.category,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        bedrooms: filters.bedrooms,
        bathrooms: filters.bathrooms,
        minArea: filters.minArea,
        maxArea: filters.maxArea,
        sort: sortBy,
        onlyNew,
        page: currentPage,
        pageSize,
      },
      controller.signal
    )
      .then((res) => {
        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to fetch listings from the property database.'
        );
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [
    deferredSearch,
    filters.location,
    filters.listingStatus,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms,
    filters.bathrooms,
    filters.minArea,
    filters.maxArea,
    sortBy,
    onlyNew,
    currentPage,
    pageSize,
    refreshToken,
    retryCounter,
  ]);

  const updateFilter = <K extends keyof PropertyFilters>(
    key: K,
    value: PropertyFilters[K]
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const resetAllFilters = () => {
    setFilters(initialFilterState);
    setOnlyNew(false);
    setSortBy('featured');
    setCurrentPage(1);
    setSearchParams({}, { replace: true });
  };

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, total);

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    const resultsAnchor = document.getElementById('listings-results-top');
    if (resultsAnchor) {
      resultsAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleJumpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= totalPages) {
      goToPage(parsed);
      setJumpInput('');
    }
  };

  // Active chips
  const activeChips: { label: string; clear: () => void }[] = [];
  if (onlyNew) {
    activeChips.push({
      label: 'NEW Properties Only',
      clear: () => {
        setOnlyNew(false);
        setCurrentPage(1);
      },
    });
  }
  if (filters.search) {
    activeChips.push({
      label: `Search: "${filters.search}"`,
      clear: () => updateFilter('search', ''),
    });
  }
  if (filters.listingStatus !== 'all') {
    activeChips.push({
      label:
        filters.listingStatus === 'buy'
          ? 'For Sale'
          : filters.listingStatus === 'rent'
          ? 'For Rent'
          : 'Commercial',
      clear: () => updateFilter('listingStatus', 'all'),
    });
  }
  if (filters.category !== 'all') {
    activeChips.push({
      label: filters.category,
      clear: () => updateFilter('category', 'all'),
    });
  }
  if (filters.location) {
    activeChips.push({
      label: filters.location,
      clear: () => updateFilter('location', ''),
    });
  }
  if (filters.minPrice) {
    activeChips.push({
      label: `Min ${Number(filters.minPrice).toLocaleString()}`,
      clear: () => updateFilter('minPrice', ''),
    });
  }
  if (filters.maxPrice) {
    activeChips.push({
      label: `Max ${Number(filters.maxPrice).toLocaleString()}`,
      clear: () => updateFilter('maxPrice', ''),
    });
  }
  if (filters.bedrooms) {
    activeChips.push({
      label: `${filters.bedrooms}+ Beds`,
      clear: () => updateFilter('bedrooms', ''),
    });
  }
  if (filters.bathrooms) {
    activeChips.push({
      label: `${filters.bathrooms}+ Baths`,
      clear: () => updateFilter('bathrooms', ''),
    });
  }
  if (filters.minArea) {
    activeChips.push({
      label: `Min ${Number(filters.minArea).toLocaleString()} sq ft`,
      clear: () => updateFilter('minArea', ''),
    });
  }
  if (filters.maxArea) {
    activeChips.push({
      label: `Max ${Number(filters.maxArea).toLocaleString()} sq ft`,
      clear: () => updateFilter('maxArea', ''),
    });
  }

  const pageTitle = onlyNew
    ? 'New Properties'
    : filters.category !== 'all'
    ? filters.category
    : filters.listingStatus === 'buy'
    ? 'Properties for Sale'
    : filters.listingStatus === 'rent'
    ? 'Curated Properties for Rent'
    : filters.listingStatus === 'commercial'
    ? 'Commercial Properties'
    : 'Curated Properties';

  const paginationItems = getPaginationWindow(safePage, totalPages);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-alabaster pt-28 pb-24 lg:pt-32 lg:pb-32 min-h-screen"
    >
      <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10">
        {/* Editorial Page Header */}
        <div className="border-b border-hairline pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <p className="editorial-eyebrow text-forest tabular-nums-clean">
              ESTATELY Real-Time Database · {stats.newPropertiesCount.toLocaleString()} New Properties
            </p>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-white px-3 py-1 text-[11px] font-medium text-stone">
                <Database className="h-3 w-3 text-forest" />
                <span>
                  {isBackendConnected
                    ? `${stats.totalListings.toLocaleString()} Stored (${stats.liveApiListings} Live API · ${stats.liveDbListings} Direct · ${stats.demoListings} Demo)`
                    : 'Backend Offline'}
                </span>
              </span>
              <button
                type="button"
                onClick={syncLiveProvider}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 rounded-sm border border-hairline bg-white px-3 py-1 text-[11px] font-medium text-obsidian transition-colors hover:border-forest hover:text-forest disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'Syncing...' : 'Refresh Live Feed'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-3xl font-normal tracking-editorial text-obsidian sm:text-5xl">
                {pageTitle}
              </h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-relaxed text-stone">
                Search across all 100+ Indian cities and global residences for Buy, Rent, and
                Commercial opportunities, synced directly with our real-time SQLite backend.
              </p>
            </div>

            {/* Buy / Rent / Commercial / All Segmented Switch */}
            <div
              role="group"
              aria-label="Listing type filter"
              className="inline-flex flex-wrap self-start rounded-sm border border-hairline bg-white p-1"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'buy', label: 'Buy' },
                  { id: 'rent', label: 'Rent' },
                  { id: 'commercial', label: 'Commercial' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => updateFilter('listingStatus', tab.id)}
                  className={`rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors ${
                    filters.listingStatus === tab.id
                      ? 'bg-forest text-white'
                      : 'text-stone hover:text-obsidian'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search & Advanced Filters Panel */}
        <div className="mt-8 rounded-sm border border-hairline bg-white p-5 sm:p-6 shadow-card">
          {/* Top Search Row */}
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-forest"
                strokeWidth={1.7}
              />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => updateFilter('search', e.target.value)}
                placeholder="Search by residence name, neighborhood, Indian city, or specification..."
                aria-label="Search properties"
                className="w-full rounded-sm border border-hairline bg-alabaster py-3 pl-11 pr-10 text-sm text-obsidian placeholder:text-stone/70 transition-colors focus:border-forest focus:bg-white focus:outline-none"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => updateFilter('search', '')}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone hover:text-obsidian"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setOnlyNew((prev) => !prev);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-1.5 rounded-sm border px-4 py-3 text-sm font-medium transition-colors ${
                  onlyNew
                    ? 'border-forest bg-forest text-white'
                    : 'border-hairline bg-white text-obsidian hover:border-forest hover:text-forest'
                }`}
              >
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>NEW ({stats.newPropertiesCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAdvanced((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-sm border px-4 py-3 text-sm font-medium transition-colors ${
                  showAdvanced
                    ? 'border-forest bg-forest-muted text-forest'
                    : 'border-hairline bg-white text-obsidian hover:border-obsidian'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4" strokeWidth={1.6} />
                <span>Filters</span>
              </button>

              {activeChips.length > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-hairline px-4 py-3 text-sm font-medium text-stone transition-colors hover:border-obsidian hover:text-obsidian"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Collapsible Advanced Filters Grid */}
          <AnimatePresence initial={false}>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28 }}
                className="overflow-visible"
              >
                <div className="mt-5 grid grid-cols-1 gap-4 border-t border-hairline pt-5 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Location with Top 100+ Indian Cities Autocomplete */}
                  <div>
                    <label
                      htmlFor="filter-location"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Location (100+ Indian Cities)
                    </label>
                    <CityAutocomplete
                      id="filter-location"
                      value={filters.location}
                      onChange={(loc) => updateFilter('location', loc)}
                      additionalLocations={databaseLocations}
                      placeholder="Type any Indian or global city..."
                      allOptionLabel="All Cities"
                      variant="filter"
                    />
                  </div>

                  {/* Property Type */}
                  <div>
                    <label
                      htmlFor="filter-category"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Property Type
                    </label>
                    <div className="relative">
                      <select
                        id="filter-category"
                        value={filters.category}
                        onChange={(e) =>
                          updateFilter(
                            'category',
                            e.target.value as 'all' | PropertyCategory
                          )
                        }
                        className="w-full appearance-none rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 pr-9 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option value="all">All Property Types</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.title}>
                            {cat.title}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                    </div>
                  </div>

                  {/* Bedrooms */}
                  <div>
                    <label
                      htmlFor="filter-bedrooms"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Bedrooms
                    </label>
                    <div className="relative">
                      <select
                        id="filter-bedrooms"
                        value={filters.bedrooms}
                        onChange={(e) => updateFilter('bedrooms', e.target.value)}
                        className="w-full appearance-none rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 pr-9 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option value="">Any Bedrooms</option>
                        <option value="1">1+ Bedrooms</option>
                        <option value="2">2+ Bedrooms</option>
                        <option value="3">3+ Bedrooms</option>
                        <option value="4">4+ Bedrooms</option>
                        <option value="5">5+ Bedrooms</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                    </div>
                  </div>

                  {/* Bathrooms */}
                  <div>
                    <label
                      htmlFor="filter-bathrooms"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Bathrooms
                    </label>
                    <div className="relative">
                      <select
                        id="filter-bathrooms"
                        value={filters.bathrooms}
                        onChange={(e) => updateFilter('bathrooms', e.target.value)}
                        className="w-full appearance-none rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 pr-9 text-sm text-obsidian focus:border-forest focus:bg-white focus:outline-none"
                      >
                        <option value="">Any Bathrooms</option>
                        <option value="1">1+ Bathrooms</option>
                        <option value="2">2+ Bathrooms</option>
                        <option value="3">3+ Bathrooms</option>
                        <option value="4">4+ Bathrooms</option>
                        <option value="5">5+ Bathrooms</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
                    </div>
                  </div>

                  {/* Min Price */}
                  <div>
                    <label
                      htmlFor="filter-min-price"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Minimum Price
                    </label>
                    <input
                      id="filter-min-price"
                      type="number"
                      min={0}
                      step={50000}
                      value={filters.minPrice}
                      onChange={(e) => updateFilter('minPrice', e.target.value)}
                      placeholder="No min"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian tabular-nums-clean focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Max Price */}
                  <div>
                    <label
                      htmlFor="filter-max-price"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Maximum Price
                    </label>
                    <input
                      id="filter-max-price"
                      type="number"
                      min={0}
                      step={50000}
                      value={filters.maxPrice}
                      onChange={(e) => updateFilter('maxPrice', e.target.value)}
                      placeholder="No max"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian tabular-nums-clean focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Min Area */}
                  <div>
                    <label
                      htmlFor="filter-min-area"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Minimum Area (sq ft)
                    </label>
                    <input
                      id="filter-min-area"
                      type="number"
                      min={0}
                      step={250}
                      value={filters.minArea}
                      onChange={(e) => updateFilter('minArea', e.target.value)}
                      placeholder="e.g. 1500"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian tabular-nums-clean focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>

                  {/* Max Area */}
                  <div>
                    <label
                      htmlFor="filter-max-area"
                      className="block text-[11px] font-medium uppercase tracking-[0.13em] text-stone mb-1.5"
                    >
                      Maximum Area (sq ft)
                    </label>
                    <input
                      id="filter-max-area"
                      type="number"
                      min={0}
                      step={250}
                      value={filters.maxArea}
                      onChange={(e) => updateFilter('maxArea', e.target.value)}
                      placeholder="e.g. 8500"
                      className="w-full rounded-sm border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-obsidian tabular-nums-clean focus:border-forest focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
              <span className="text-xs font-medium text-stone mr-1">Active Filters:</span>
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-forest-muted px-3 py-1 text-xs font-medium text-forest transition-colors hover:bg-forest hover:text-white"
                >
                  <span>{chip.label}</span>
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Results Toolbar: Count, Per Page, Sort, Grid/List Toggle */}
        <div
          id="listings-results-top"
          className="mt-10 mb-7 scroll-mt-24 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
        >
          <p className="text-sm text-stone tabular-nums-clean">
            {isLoading ? (
              <span>Querying real-time property database...</span>
            ) : total === 0 ? (
              <span>No matching properties currently stored for this query</span>
            ) : (
              <>
                Showing{' '}
                <span className="font-semibold text-obsidian">
                  {startIndex.toLocaleString()}–{endIndex.toLocaleString()}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-obsidian">
                  {total.toLocaleString()}
                </span>{' '}
                {total === 1 ? 'property' : 'properties'}
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {/* Items Per Page */}
            <div className="flex items-center gap-2">
              <label htmlFor="page-size-select" className="text-xs uppercase tracking-wider text-stone">
                Show:
              </label>
              <div className="relative">
                <select
                  id="page-size-select"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-sm border border-hairline bg-white py-2 pl-3 pr-8 text-sm font-medium text-obsidian tabular-nums-clean focus:border-forest focus:outline-none"
                >
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                  <option value={48}>48</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
              </div>
            </div>

            {/* Sort Select */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-properties" className="text-xs uppercase tracking-wider text-stone">
                Sort:
              </label>
              <div className="relative">
                <select
                  id="sort-properties"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-sm border border-hairline bg-white py-2 pl-3.5 pr-9 text-sm font-medium text-obsidian focus:border-forest focus:outline-none"
                >
                  <option value="featured">Featured First</option>
                  <option value="newest">Newest Listed</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="area-desc">Largest Area</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone" />
              </div>
            </div>

            {/* Grid / List View Toggle */}
            <div
              role="group"
              aria-label="View layout"
              className="inline-flex rounded-sm border border-hairline bg-white p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-forest text-white'
                    : 'text-stone hover:text-obsidian'
                }`}
              >
                <LayoutGrid className="h-4 w-4" strokeWidth={1.7} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`flex h-8 w-8 items-center justify-center rounded-sm transition-colors ${
                  viewMode === 'list'
                    ? 'bg-forest text-white'
                    : 'text-stone hover:text-obsidian'
                }`}
              >
                <List className="h-4 w-4" strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </div>

        {/* Loading, Error, or Listings Grid */}
        {error ? (
          <div className="rounded-sm border border-hairline bg-white p-12 text-center shadow-card">
            <AlertCircle className="mx-auto h-10 w-10 text-forest" strokeWidth={1.5} />
            <h3 className="mt-4 font-display text-2xl font-medium text-obsidian">
              Database Connection Issue
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone">{error}</p>
            <button
              type="button"
              onClick={() => setRetryCounter((c) => c + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-sm bg-forest px-6 py-3 text-sm font-medium text-white hover:bg-forest-dark"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry Query</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-sm border border-hairline bg-white"
              >
                <div className="aspect-[4/3] skeleton-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-1/3 skeleton-shimmer rounded-sm" />
                  <div className="h-6 w-3/4 skeleton-shimmer rounded-sm" />
                  <div className="h-4 w-1/2 skeleton-shimmer rounded-sm" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <PropertyGrid
            properties={items}
            viewMode={viewMode}
            emptyState={
              <div className="rounded-sm border border-hairline bg-white py-16 px-6 text-center shadow-card">
                <h3 className="font-display text-2xl font-medium text-obsidian">
                  {filters.location
                    ? `No live listings in ${filters.location} yet`
                    : 'No residences match those exact filters'}
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-stone">
                  {filters.location
                    ? `${filters.location} is enabled in our 100+ Indian & global cities index. Connect a live real estate API key in .env to auto-sync live listings here, or publish a property directly to the database.`
                    : 'Try broadening your location, category, price, or bedroom filters.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-2 rounded-sm border border-obsidian/25 bg-white px-5 py-3 text-sm font-medium text-obsidian hover:border-obsidian"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Clear All Filters</span>
                  </button>
                  <button
                    type="button"
                    onClick={openListProperty}
                    className="inline-flex items-center gap-2 rounded-sm bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-dark"
                  >
                    <Plus className="h-4 w-4" />
                    <span>
                      {filters.location
                        ? `List a Property in ${filters.location.split(',')[0]}`
                        : 'List a Property'}
                    </span>
                  </button>
                </div>
              </div>
            }
          />
        )}

        {/* Server-Side Numbered Pagination + Page Jump Bar */}
        {!isLoading && !error && totalPages > 1 && (
          <div className="mt-14 flex flex-col items-center justify-between gap-6 border-t border-hairline pt-8 lg:flex-row">
            <p className="text-xs text-stone tabular-nums-clean">
              Page <span className="font-semibold text-obsidian">{safePage.toLocaleString()}</span>{' '}
              of <span className="font-semibold text-obsidian">{totalPages.toLocaleString()}</span>{' '}
              ({total.toLocaleString()} properties)
            </p>

            <nav
              aria-label="Listings pagination"
              className="flex flex-wrap items-center justify-center gap-1.5"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => goToPage(safePage - 1)}
                className="inline-flex h-10 items-center gap-1 rounded-sm border border-hairline bg-white px-3.5 text-xs font-medium text-obsidian transition-colors hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              {paginationItems.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="flex h-10 w-8 items-center justify-center text-xs text-stone"
                  >
                    &hellip;
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goToPage(item)}
                    aria-current={item === safePage ? 'page' : undefined}
                    className={`flex h-10 min-w-[40px] items-center justify-center rounded-sm border px-3 text-xs font-medium tabular-nums-clean transition-colors ${
                      item === safePage
                        ? 'border-forest bg-forest text-white'
                        : 'border-hairline bg-white text-obsidian hover:border-forest hover:text-forest'
                    }`}
                  >
                    {item.toLocaleString()}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => goToPage(safePage + 1)}
                className="inline-flex h-10 items-center gap-1 rounded-sm border border-hairline bg-white px-3.5 text-xs font-medium text-obsidian transition-colors hover:border-forest hover:text-forest disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </nav>

            <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
              <label htmlFor="page-jump" className="text-xs text-stone">
                Go to page:
              </label>
              <input
                id="page-jump"
                type="number"
                min={1}
                max={totalPages}
                value={jumpInput}
                onChange={(e) => setJumpInput(e.target.value)}
                placeholder={`${safePage}`}
                className="w-20 rounded-sm border border-hairline bg-white px-2.5 py-2 text-xs text-obsidian tabular-nums-clean focus:border-forest focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-sm border border-hairline bg-white px-3 py-2 text-xs font-medium text-obsidian transition-colors hover:border-forest hover:bg-forest hover:text-white"
              >
                Go
              </button>
            </form>
          </div>
        )}
      </div>
    </motion.div>
  );
};
