import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Property } from '../types';
import { fetchPropertyById } from '../services/propertyApi';
import { PropertyDetails } from '../components/PropertyDetails';

export const PropertyDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [similar, setSimilar] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!id) {
      setIsLoading(false);
      setProperty(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchPropertyById(id, controller.signal)
      .then((res) => {
        setProperty(res.property);
        setSimilar(res.similar || []);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setProperty(null);
        setError(err instanceof Error ? err.message : 'Unable to load residence');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [id, retryCount]);

  if (isLoading) {
    return (
      <div className="bg-alabaster pt-28 pb-24">
        <div className="mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-10 space-y-6">
          <div className="h-5 w-48 skeleton-shimmer rounded-sm" />
          <div className="h-12 w-2/3 skeleton-shimmer rounded-sm" />
          <div className="aspect-[21/10] w-full skeleton-shimmer rounded-sm" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center bg-alabaster px-6 pt-32 pb-24 text-center">
        <p className="editorial-eyebrow text-forest mb-3">
          {error && !error.toLowerCase().includes('not found')
            ? 'Connection Error'
            : '404 — Residence Not Found'}
        </p>
        <h1 className="font-display text-3xl font-normal text-obsidian sm:text-4xl">
          {error && !error.toLowerCase().includes('not found')
            ? 'Unable to reach the property database.'
            : 'This listing is no longer in our active portfolio.'}
        </h1>
        <p className="mt-3 max-w-md text-sm text-stone">
          {error || 'Explore our current architectural residences or connect with an advisor.'}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {error && !error.toLowerCase().includes('not found') && (
            <button
              type="button"
              onClick={() => setRetryCount((c) => c + 1)}
              className="inline-flex items-center gap-2 rounded-sm border border-obsidian/25 bg-white px-5 py-3 text-sm font-medium text-obsidian hover:border-obsidian"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          )}
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 rounded-sm bg-forest px-6 py-3 text-sm font-medium text-white hover:bg-forest-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Explore Active Listings</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <PropertyDetails property={property} similarProperties={similar} />
    </motion.div>
  );
};
