import React from 'react';
import { Property } from '../types';
import { PropertyCard } from './PropertyCard';

interface PropertyGridProps {
  properties: Property[];
  viewMode?: 'grid' | 'list';
  emptyState?: React.ReactNode;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
  properties,
  viewMode = 'grid',
  emptyState,
}) => {
  if (properties.length === 0) {
    return (
      <>
        {emptyState || (
          <div className="rounded-sm border border-hairline bg-white py-16 px-6 text-center">
            <h3 className="font-display text-xl font-medium text-obsidian">
              No properties match your criteria
            </h3>
            <p className="mt-2 text-sm text-stone">
              Try adjusting your price range, location, or category filters.
            </p>
          </div>
        )}
      </>
    );
  }

  if (viewMode === 'list') {
    return (
      <div className="flex flex-col gap-6">
        {properties.map((property, idx) => (
          <PropertyCard
            key={property.id}
            property={property}
            viewMode="list"
            index={idx}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {properties.map((property, idx) => (
        <PropertyCard
          key={property.id}
          property={property}
          viewMode="grid"
          index={idx}
        />
      ))}
    </div>
  );
};
