import React, { useState, useRef, useEffect } from 'react';
import {
  getCategoryFallbackImage,
  LOCAL_DEFAULT_FALLBACK,
  normalizeImageUrl,
} from '../utils/imageHelpers';

interface ArchitecturalImageProps
  extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  category?: string;
  fallbackSrc?: string;
  wrapperClassName?: string;
  priority?: boolean;
  fill?: boolean;
}

export const ArchitecturalImage: React.FC<ArchitecturalImageProps> = ({
  src,
  alt,
  category,
  fallbackSrc,
  wrapperClassName = '',
  className = '',
  priority = false,
  fill = true,
  width = 1200,
  height = 900,
  ...rest
}) => {
  const resolvedFallback = fallbackSrc || getCategoryFallbackImage(category);
  const normalizedSrc = normalizeImageUrl(src, resolvedFallback);

  const imgRef = useRef<HTMLImageElement>(null);
  const prevSrcRef = useRef<string>(normalizedSrc);

  const [imgSrc, setImgSrc] = useState<string>(normalizedSrc);
  const [fallbackStep, setFallbackStep] = useState<number>(0);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  // Only reset when `normalizedSrc` genuinely changes (immune to React StrictMode double-effect)
  useEffect(() => {
    if (prevSrcRef.current !== normalizedSrc) {
      prevSrcRef.current = normalizedSrc;
      setImgSrc(normalizedSrc);
      setFallbackStep(0);
      setIsLoaded(false);
    }
  }, [normalizedSrc]);

  // Synchronously detect already-cached / completed images + 5s external stall safeguard
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setIsLoaded(true);
      return;
    }

    const isExternal = imgSrc.startsWith('http://') || imgSrc.startsWith('https://');
    if (!isExternal || isLoaded) return;

    const timeoutId = window.setTimeout(() => {
      const currentEl = imgRef.current;
      if (!currentEl || !currentEl.complete || currentEl.naturalWidth === 0) {
        if (imgSrc !== resolvedFallback) {
          setFallbackStep(1);
          setImgSrc(resolvedFallback);
        } else if (imgSrc !== LOCAL_DEFAULT_FALLBACK) {
          setFallbackStep(2);
          setImgSrc(LOCAL_DEFAULT_FALLBACK);
        }
      }
    }, 5500);

    return () => window.clearTimeout(timeoutId);
  }, [imgSrc, isLoaded, resolvedFallback]);

  const handleError = () => {
    if (fallbackStep === 0 && imgSrc !== resolvedFallback) {
      setFallbackStep(1);
      setImgSrc(resolvedFallback);
    } else if (fallbackStep <= 1 && imgSrc !== LOCAL_DEFAULT_FALLBACK) {
      setFallbackStep(2);
      setImgSrc(LOCAL_DEFAULT_FALLBACK);
    } else {
      setIsLoaded(true);
    }
  };

  const isExternal = imgSrc.startsWith('http://') || imgSrc.startsWith('https://');

  return (
    <div
      className={`${
        fill ? 'absolute inset-0' : 'relative'
      } overflow-hidden bg-linen ${wrapperClassName}`}
    >
      {!isLoaded && (
        <div
          className="absolute inset-0 z-0 skeleton-shimmer pointer-events-none"
          aria-hidden="true"
        />
      )}
      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        referrerPolicy={isExternal ? 'no-referrer' : undefined}
        onLoad={() => setIsLoaded(true)}
        onError={handleError}
        className={`${
          fill ? 'absolute inset-0 h-full w-full' : 'relative block h-full w-full'
        } z-10 object-cover ${className}`}
        {...rest}
      />
    </div>
  );
};
