import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Heart, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import type { FavoriteItem } from '../../types/index.ts';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  accentColor = '#F47721',
  loading = 'lazy',
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentColor?: string;
  loading?: 'lazy' | 'eager';
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#111219] text-center p-4 ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 30% 25%, ${accentColor}28, transparent 60%), linear-gradient(180deg, #171923 0%, #090A0E 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <span className="font-display text-2xl font-bold tracking-wider text-[#F4F4F6]/85 uppercase">
          {(fallbackTitle || alt).slice(0, 2)}
        </span>
        {fallbackTitle && (
          <span className="mt-1 text-xs text-[#989AA6] line-clamp-1">{fallbackTitle}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function FavoriteButton({
  entityType,
  entityId,
  title,
  subtitle,
  imageUrl,
  size = 'md',
}: {
  entityType: FavoriteItem['entityType'];
  entityId: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  size?: 'sm' | 'md';
}) {
  const { isFavorited, toggleFavorite } = useApp();
  const [busy, setBusy] = useState(false);
  const active = isFavorited(entityType, entityId);

  const onClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      await toggleFavorite({ entityType, entityId, title, subtitle, imageUrl });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label={active ? `Remove ${title} from favourites` : `Save ${title} to favourites`}
      className={`inline-flex items-center justify-center rounded-lg border transition-colors min-h-[40px] min-w-[40px] ${
        size === 'sm' ? 'h-10 w-10' : 'px-3.5 py-2 gap-2 text-sm font-medium'
      } ${
        active
          ? 'bg-[#A91D2B]/20 border-[#A91D2B]/60 text-[#F4F4F6]'
          : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6] hover:border-[#F47721]/50'
      }`}
    >
      <Heart className={`w-4 h-4 ${active ? 'fill-[#A91D2B] text-[#A91D2B]' : ''}`} />
      {size === 'md' && <span className="whitespace-nowrap">{active ? 'Saved' : 'Favourite'}</span>}
    </button>
  );
}

export function ChakraSpinner({ label = 'Loading chakra...' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-[#F47721]/20 border-t-[#F47721] animate-chakra-spin" />
        <div className="absolute inset-2 rounded-full border-2 border-[#A91D2B]/20 border-b-[#A91D2B] animate-chakra-spin-reverse" />
        <div className="absolute inset-[18px] rounded-full bg-[#F47721]/80" />
      </div>
      {label && <p className="text-xs text-[#989AA6] tracking-wide">{label}</p>}
    </div>
  );
}

export function SkeletonCard({ height = 'h-48' }: { height?: string }) {
  return (
    <div className={`${height} w-full rounded-xl bg-[#171923] border border-[#252836] animate-pulse`} />
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl bg-[#111219] border border-[#252836] p-8 text-center">
      <h3 className="font-display text-2xl font-semibold text-[#F4F4F6]">{title}</h3>
      <p className="mt-2 text-sm text-[#989AA6] max-w-md mx-auto">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorFallback({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl bg-[#171923] border border-[#A91D2B]/40 p-6 flex flex-col items-center text-center gap-3">
      <AlertTriangle className="w-6 h-6 text-[#F47721]" />
      <p className="text-sm text-[#F4F4F6] max-w-md">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-2 rounded-lg bg-[#F47721] text-[#090A0E] text-sm font-semibold hover:bg-[#FF8A3D] transition-colors min-h-[44px]"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border text-sm shadow-lg ${
            t.tone === 'success'
              ? 'bg-[#171923] border-[#F47721]/60 text-[#F4F4F6]'
              : t.tone === 'error'
                ? 'bg-[#171923] border-[#A91D2B]/70 text-[#F4F4F6]'
                : 'bg-[#171923] border-[#252836] text-[#F4F4F6]'
          }`}
        >
          {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-[#F47721] shrink-0" />}
          {t.tone === 'error' && <AlertTriangle className="w-4 h-4 text-[#A91D2B] shrink-0" />}
          {t.tone === 'info' && <Info className="w-4 h-4 text-[#989AA6] shrink-0" />}
          <span className="flex-1">{t.message}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-[#989AA6] hover:text-[#F4F4F6] p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

export function MetadataLine({ items }: { items: Array<string | null | undefined> }) {
  const valid = items.filter((v): v is string => Boolean(v && v.trim()));
  if (valid.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#989AA6]">
      {valid.map((item, idx) => (
        <React.Fragment key={`${item}-${idx}`}>
          {idx > 0 && <span aria-hidden="true">·</span>}
          <span className="tabular-nums">{item}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error('Uncaught UI error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090A0E] text-[#F4F4F6] flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-xl bg-[#171923] border border-[#252836] p-6 text-center space-y-4">
            <h1 className="font-display text-3xl font-bold">Something went wrong</h1>
            <p className="text-sm text-[#989AA6]">
              SHINOBIVERSE encountered an unexpected display issue. Reload to return safely to the Hidden Leaf.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full min-h-[44px] rounded-lg bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
