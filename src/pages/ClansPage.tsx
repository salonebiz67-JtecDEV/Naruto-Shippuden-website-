import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, LogOut, Shield, Users, X } from 'lucide-react';
import { CLANS } from '../data/clans.ts';
import { VILLAGES } from '../data/villages.ts';
import { ASSETS } from '../data/assets.ts';
import { useApp } from '../context/AppContext.tsx';
import { authFetch, optionalAuthFetch } from '../lib/firebase.ts';
import type { Clan } from '../types/index.ts';
import { ClanEmblem } from '../components/shared/ChakraEmblem.tsx';
import { EmptyState, ErrorFallback, FavoriteButton, MetadataLine, SkeletonCard } from '../components/shared/UI.tsx';

interface ClanMembershipPayload {
  clanSlug: string;
  joinedAt: string;
  changedCount: number;
  lastChangedAt: string;
}

function LeaveClanModal({
  open,
  clanName,
  busy,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  clanName: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-clan-title"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[#171923] border border-[#252836] p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#A91D2B]/20 border border-[#A91D2B]/40 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#F47721]" />
            </div>
            <div>
              <h2 id="leave-clan-title" className="font-display text-2xl font-bold text-[#F4F4F6]">
                Leave {clanName}?
              </h2>
              <p className="text-xs text-[#989AA6]">Confirmation required</p>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="p-1.5 rounded-lg text-[#989AA6] hover:text-[#F4F4F6] hover:bg-[#111219]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#D1D3DC] leading-relaxed">
          Leaving the <strong className="text-[#F4F4F6]">{clanName}</strong> removes its emblem from your Ninja ID and marks you as unaligned until you join another clan. The clan’s member count will update immediately.
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-4 min-h-[44px] rounded-xl bg-[#111219] border border-[#252836] text-sm font-medium text-[#D1D3DC] hover:text-[#F4F4F6]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#A91D2B] hover:bg-[#C12435] text-[#F4F4F6] text-sm font-semibold transition-colors disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
            {busy ? 'Leaving...' : 'Confirm Leave'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ClansPage() {
  const { user, profile, clanCounts, openAuthModal, pushToast, setProfileState, setClanCountsState } = useApp();
  const [clans, setClans] = useState<Clan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [joiningSlug, setJoiningSlug] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [confirmLeaveTarget, setConfirmLeaveTarget] = useState<{ slug: string; name: string } | null>(null);
  const [serverMembership, setServerMembership] = useState<ClanMembershipPayload | null | undefined>(undefined);

  const loadClans = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await optionalAuthFetch('/api/clans');
      const data = (await res.json()) as {
        clans?: Clan[];
        counts?: Record<string, number>;
        currentMembership?: ClanMembershipPayload | null;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || 'Could not load clans right now.');
      }
      setClans(data.clans ?? []);
      if (data.counts) setClanCountsState(data.counts);
      if (user) {
        setServerMembership(data.currentMembership ?? null);
        setProfileState((prev) =>
          prev
            ? {
                ...prev,
                selectedClanSlug: data.currentMembership?.clanSlug ?? null,
                membership: data.currentMembership ?? null,
              }
            : prev,
        );
      } else {
        setServerMembership(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to reach the clan registry. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, [user, setClanCountsState, setProfileState]);

  useEffect(() => {
    void loadClans();
  }, [loadClans]);

  const activeMembership = user
    ? serverMembership !== undefined
      ? serverMembership
      : profile?.membership ?? null
    : null;
  const currentClanSlug = activeMembership?.clanSlug ?? (user ? profile?.selectedClanSlug ?? null : null);
  const currentClan = clans.find((c) => c.slug === currentClanSlug) || CLANS.find((c) => c.slug === currentClanSlug) || null;

  const handleJoinClan = async (slug: string, name: string) => {
    if (!user) {
      openAuthModal(`Sign in to pledge your Ninja ID to the ${name}.`);
      return;
    }
    if (currentClanSlug && currentClanSlug !== slug) {
      pushToast(`Leave the ${currentClan?.name || currentClanSlug} before joining another clan.`, 'info');
      return;
    }
    setJoiningSlug(slug);
    try {
      const res = await authFetch(`/api/clans/${encodeURIComponent(slug)}/join`, { method: 'POST' });
      const data = (await res.json()) as {
        error?: string;
        status?: string;
        membership?: ClanMembershipPayload;
        counts?: Record<string, number>;
      };
      if (data.counts) setClanCountsState(data.counts);
      if (data.membership) {
        setServerMembership(data.membership);
        setProfileState((prev) =>
          prev
            ? {
                ...prev,
                selectedClanSlug: data.membership!.clanSlug,
                membership: data.membership!,
              }
            : prev,
        );
      }
      if (!res.ok) {
        pushToast(data.error || 'Could not join clan.', 'error');
        return;
      }
      pushToast(`Welcome to the ${name}! Your Ninja ID has been updated.`, 'success');
    } catch {
      pushToast('Network error while joining clan. Please try again.', 'error');
    } finally {
      setJoiningSlug(null);
    }
  };

  const handleConfirmLeave = async () => {
    if (!confirmLeaveTarget) return;
    setLeaving(true);
    try {
      const res = await authFetch('/api/clans/membership', { method: 'DELETE' });
      const data = (await res.json()) as {
        ok?: boolean;
        counts?: Record<string, number>;
        error?: string;
      };
      if (!res.ok) {
        pushToast(data.error || 'Could not leave your current clan.', 'error');
        return;
      }
      if (data.counts) setClanCountsState(data.counts);
      setServerMembership(null);
      setProfileState((prev) => (prev ? { ...prev, selectedClanSlug: null, membership: null } : prev));
      pushToast(`You have left the ${confirmLeaveTarget.name}. Your Ninja ID is now unaligned.`, 'info');
      setConfirmLeaveTarget(null);
    } catch {
      pushToast('Network error while leaving clan. Please try again.', 'error');
    } finally {
      setLeaving(false);
    }
  };

  return (
    <div className="bg-[#090A0E]">
      {/* Itachi-inspired Crimson Moon Header */}
      <div className="relative overflow-hidden border-b border-[#252836]">
        <img
          src={ASSETS.spotlightItachi}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0E] via-[#090A0E]/82 to-[#090A0E]/55" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A91D2B]">
            Lineage & Allegiance
          </p>
          <h1 className="mt-1 font-display text-4xl md:text-6xl font-bold text-[#F4F4F6]">
            Noble Clans
          </h1>
          <p className="mt-2 text-sm text-[#D1D3DC] max-w-xl">
            Browse canon shinobi clans with live member counts from PostgreSQL. Each shinobi may belong to only one clan at a time—leave your current clan before joining another.
          </p>

          {user && currentClan && (
            <div className="mt-5 inline-flex flex-wrap items-center gap-3 px-4 py-3 rounded-2xl bg-[#171923]/95 border border-[#F47721]/50 text-xs text-[#F4F4F6]">
              <ClanEmblem type={currentClan.emblemType} color={currentClan.accentColor} className="w-8 h-8 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#F47721] shrink-0" />
                  <span className="text-[#989AA6]">Current Clan:</span>
                  <Link
                    to={`/clans/${currentClan.slug}`}
                    className="font-semibold text-[#F47721] hover:underline"
                  >
                    {currentClan.name}
                  </Link>
                </div>
                {activeMembership?.joinedAt && (
                  <p className="text-[11px] text-[#989AA6] mt-0.5 tabular-nums">
                    Joined {new Date(activeMembership.joinedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setConfirmLeaveTarget({ slug: currentClan.slug, name: currentClan.name })}
                className="ml-1 inline-flex items-center gap-1.5 px-3 min-h-[34px] rounded-lg bg-[#111219] border border-[#252836] hover:border-[#A91D2B]/70 text-xs font-medium text-[#D1D3DC] hover:text-[#F4F4F6] transition-colors"
              >
                <LogOut className="w-3.5 h-3.5 text-[#A91D2B]" />
                Leave
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} height="h-72" />
            ))}
          </div>
        )}

        {!loading && loadError && (
          <ErrorFallback message={loadError} onRetry={() => void loadClans()} />
        )}

        {!loading && !loadError && clans.length === 0 && (
          <EmptyState
            title="No clans available"
            description="The clan registry is currently empty. Check back shortly."
            action={
              <button
                type="button"
                onClick={() => void loadClans()}
                className="px-4 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold"
              >
                Refresh Directory
              </button>
            }
          />
        )}

        {!loading && !loadError && clans.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {clans.map((clan) => {
              const isMember = currentClanSlug === clan.slug;
              const lockedByOtherClan = Boolean(currentClanSlug && !isMember);
              const memberCount = clanCounts[clan.slug] ?? clan.memberCount ?? 0;

              return (
                <div
                  key={clan.slug}
                  className={`rounded-2xl bg-[#171923] border p-5 flex flex-col justify-between gap-5 transition-colors ${
                    isMember ? 'border-[#F47721]/70' : 'border-[#252836] hover:border-[#A91D2B]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link to={`/clans/${clan.slug}`} aria-label={`Open ${clan.name} profile`}>
                        <ClanEmblem type={clan.emblemType} color={clan.accentColor} className="w-12 h-12 shrink-0" />
                      </Link>
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#111219] border border-[#252836] text-xs text-[#D1D3DC] tabular-nums"
                          title="Registered members"
                        >
                          <Users className="w-3.5 h-3.5 text-[#F47721]" />
                          {memberCount}
                        </span>
                        <FavoriteButton
                          entityType="clan"
                          entityId={clan.slug}
                          title={clan.name}
                          subtitle={clan.villageName}
                          size="sm"
                        />
                      </div>
                    </div>

                    <Link to={`/clans/${clan.slug}`} className="block mt-3 group">
                      <h2 className="font-display text-3xl font-bold text-[#F4F4F6] group-hover:text-[#F47721] transition-colors">
                        {clan.name}
                      </h2>
                    </Link>
                    <MetadataLine items={[clan.villageName, clan.kekkeiGenkai]} />
                    <p className="mt-3 text-sm text-[#D1D3DC] leading-relaxed line-clamp-2">
                      {clan.description}
                    </p>
                    <p className="mt-2 text-xs text-[#989AA6] leading-relaxed line-clamp-2">
                      {clan.history}
                    </p>

                    {clan.abilities.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-[#252836]/80">
                        <p className="text-[11px] font-medium uppercase tracking-wider text-[#989AA6]">
                          Known Abilities
                        </p>
                        <p className="mt-1 text-xs text-[#D1D3DC] line-clamp-2">
                          {clan.abilities.slice(0, 3).join(' · ')}
                          {clan.abilities.length > 3 ? ` (+${clan.abilities.length - 3} more)` : ''}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#252836]">
                    {isMember ? (
                      <>
                        <span className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 rounded-xl bg-[#F47721]/15 border border-[#F47721]/40 text-sm font-semibold text-[#F47721]">
                          <Shield className="w-4 h-4 shrink-0" />
                          Your Clan
                        </span>
                        <button
                          type="button"
                          onClick={() => setConfirmLeaveTarget({ slug: clan.slug, name: clan.name })}
                          className="min-h-[44px] px-3.5 rounded-xl bg-[#111219] border border-[#252836] hover:border-[#A91D2B]/70 text-sm text-[#D1D3DC] hover:text-[#F4F4F6] inline-flex items-center justify-center"
                        >
                          Leave
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={lockedByOtherClan || joiningSlug === clan.slug}
                        onClick={() => void handleJoinClan(clan.slug, clan.name)}
                        title={
                          lockedByOtherClan
                            ? 'Leave your current clan before joining another.'
                            : `Join the ${clan.name}`
                        }
                        className={`flex-1 min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors ${
                          lockedByOtherClan
                            ? 'bg-[#111219] border border-[#252836] text-[#989AA6] cursor-not-allowed text-xs'
                            : 'bg-[#F47721] text-[#090A0E] hover:bg-[#FF8A3D]'
                        }`}
                      >
                        {joiningSlug === clan.slug
                          ? 'Joining...'
                          : lockedByOtherClan
                            ? 'Leave Current Clan First'
                            : 'Join Clan'}
                      </button>
                    )}
                    <Link
                      to={`/clans/${clan.slug}`}
                      className="min-h-[44px] px-3.5 rounded-xl bg-[#111219] border border-[#252836] hover:border-[#F47721]/50 text-sm text-[#F4F4F6] inline-flex items-center justify-center"
                    >
                      Profile
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <LeaveClanModal
        open={Boolean(confirmLeaveTarget)}
        clanName={confirmLeaveTarget?.name ?? ''}
        busy={leaving}
        onCancel={() => setConfirmLeaveTarget(null)}
        onConfirm={() => void handleConfirmLeave()}
      />
    </div>
  );
}

export function ClanDetailPage() {
  const { slug } = useParams();
  const { user, profile, clanCounts, openAuthModal, pushToast, setProfileState, setClanCountsState } = useApp();
  const [clan, setClan] = useState<Clan | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [serverMembership, setServerMembership] = useState<ClanMembershipPayload | null | undefined>(undefined);

  const loadClan = useCallback(async () => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    setNotFound(false);
    setLoadError(null);
    try {
      const res = await optionalAuthFetch(`/api/clans/${encodeURIComponent(slug)}`);
      if (res.status === 404) {
        setClan(null);
        setNotFound(true);
        return;
      }
      const data = (await res.json()) as {
        clan?: Clan;
        currentMembership?: ClanMembershipPayload | null;
        error?: string;
      };
      if (!res.ok || !data.clan) {
        throw new Error(data.error || 'Could not load clan profile.');
      }
      setClan(data.clan);
      setClanCountsState((prev) => ({ ...prev, [data.clan!.slug]: data.clan!.memberCount ?? 0 }));
      if (user) {
        setServerMembership(data.currentMembership ?? null);
        setProfileState((prev) =>
          prev
            ? {
                ...prev,
                selectedClanSlug: data.currentMembership?.clanSlug ?? null,
                membership: data.currentMembership ?? null,
              }
            : prev,
        );
      } else {
        setServerMembership(null);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load clan details right now.');
    } finally {
      setLoading(false);
    }
  }, [slug, user, setClanCountsState, setProfileState]);

  useEffect(() => {
    void loadClan();
  }, [loadClan]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-5">
        <SkeletonCard height="h-64" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard height="h-52" />
          <SkeletonCard height="h-52" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <Link to="/clans" className="inline-flex items-center gap-1.5 text-sm text-[#989AA6] hover:text-[#F4F4F6]">
          <ArrowLeft className="w-4 h-4" />
          All Clans
        </Link>
        <ErrorFallback message={loadError} onRetry={() => void loadClan()} />
      </div>
    );
  }

  if (notFound || !clan) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#F4F4F6]">Clan not found</h1>
        <p className="text-sm text-[#989AA6]">We could not find a registered clan matching that URL.</p>
        <Link to="/clans" className="inline-block text-sm text-[#F47721] hover:underline">
          Back to Clans
        </Link>
      </div>
    );
  }

  const activeMembership = user
    ? serverMembership !== undefined
      ? serverMembership
      : profile?.membership ?? null
    : null;
  const currentClanSlug = activeMembership?.clanSlug ?? (user ? profile?.selectedClanSlug ?? null : null);
  const currentClanInfo = CLANS.find((c) => c.slug === currentClanSlug) ?? null;
  const isMember = currentClanSlug === clan.slug;
  const lockedByOtherClan = Boolean(currentClanSlug && !isMember);
  const memberCount = clanCounts[clan.slug] ?? clan.memberCount ?? 0;
  const linkedVillage = VILLAGES.find((v) => v.slug === clan.villageSlug) ?? null;

  const handleJoin = async () => {
    if (!user) {
      openAuthModal(`Sign in to join the ${clan.name}.`);
      return;
    }
    if (lockedByOtherClan) {
      pushToast(`Leave the ${currentClanInfo?.name || currentClanSlug} before joining another clan.`, 'info');
      return;
    }
    setBusy(true);
    try {
      const res = await authFetch(`/api/clans/${encodeURIComponent(clan.slug)}/join`, { method: 'POST' });
      const data = (await res.json()) as {
        error?: string;
        status?: string;
        membership?: ClanMembershipPayload;
        counts?: Record<string, number>;
      };
      if (data.counts) {
        setClanCountsState(data.counts);
        setClan((prev) => (prev ? { ...prev, memberCount: data.counts![prev.slug] ?? prev.memberCount } : prev));
      }
      if (data.membership) {
        setServerMembership(data.membership);
        setProfileState((prev) =>
          prev ? { ...prev, selectedClanSlug: data.membership!.clanSlug, membership: data.membership! } : prev,
        );
      }
      if (!res.ok) {
        pushToast(data.error || 'Could not join clan.', 'error');
        return;
      }
      pushToast(`Joined the ${clan.name}. Your Ninja ID has been updated.`, 'success');
    } catch {
      pushToast('Network error while joining clan. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmLeave = async () => {
    setBusy(true);
    try {
      const res = await authFetch('/api/clans/membership', { method: 'DELETE' });
      const data = (await res.json()) as { ok?: boolean; counts?: Record<string, number>; error?: string };
      if (!res.ok) {
        pushToast(data.error || 'Could not leave clan right now.', 'error');
        return;
      }
      if (data.counts) {
        setClanCountsState(data.counts);
        setClan((prev) => (prev ? { ...prev, memberCount: data.counts![prev.slug] ?? 0 } : prev));
      }
      setServerMembership(null);
      setProfileState((prev) => (prev ? { ...prev, selectedClanSlug: null, membership: null } : prev));
      setConfirmLeaveOpen(false);
      pushToast(`You have left the ${clan.name}. Your Ninja ID is now unaligned.`, 'info');
    } catch {
      pushToast('Network error while leaving clan. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <Link to="/clans" className="inline-flex items-center gap-1.5 text-sm text-[#989AA6] hover:text-[#F4F4F6]">
        <ArrowLeft className="w-4 h-4" />
        All Clans
      </Link>

      <div
        className="rounded-2xl bg-[#171923] border border-[#252836] p-6 md:p-8 space-y-5"
        style={{
          backgroundImage: `radial-gradient(circle at 92% 14%, ${clan.accentColor}22, transparent 48%)`,
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ClanEmblem type={clan.emblemType} color={clan.accentColor} className="w-16 h-16 sm:w-18 sm:h-18 shrink-0" />
            <div>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6]">{clan.name}</h1>
              <MetadataLine items={[clan.villageName, clan.kekkeiGenkai]} />
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#D1D3DC] tabular-nums">
                <Users className="w-3.5 h-3.5 text-[#F47721]" />
                <span>{memberCount} registered {memberCount === 1 ? 'member' : 'members'}</span>
              </div>
            </div>
          </div>
          <FavoriteButton entityType="clan" entityId={clan.slug} title={clan.name} subtitle={clan.villageName} />
        </div>

        <p className="text-base text-[#D1D3DC] leading-relaxed">{clan.description}</p>

        <div className="pt-3 border-t border-[#252836]/80 space-y-1.5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F47721]">
            History & Background
          </h2>
          <p className="text-sm text-[#989AA6] leading-relaxed">{clan.history}</p>
        </div>

        {linkedVillage && (
          <div className="text-xs text-[#989AA6]">
            Village affiliation:{' '}
            <Link to={`/villages/${linkedVillage.slug}`} className="text-[#F47721] hover:underline font-medium">
              {linkedVillage.name}
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          {isMember ? (
            <>
              <span className="inline-flex items-center gap-2 px-5 min-h-[46px] rounded-xl bg-[#F47721]/15 border border-[#F47721]/40 text-sm font-semibold text-[#F47721]">
                <Shield className="w-4 h-4" />
                Active Clan Member
              </span>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmLeaveOpen(true)}
                className="inline-flex items-center gap-2 px-4 min-h-[46px] rounded-xl bg-[#111219] border border-[#252836] text-sm font-medium text-[#D1D3DC] hover:text-[#F4F4F6] hover:border-[#A91D2B]/70"
              >
                <LogOut className="w-4 h-4 text-[#A91D2B]" />
                Leave Clan
              </button>
              {activeMembership?.joinedAt && (
                <span className="text-xs text-[#989AA6] tabular-nums">
                  Joined {new Date(activeMembership.joinedAt).toLocaleDateString()}
                </span>
              )}
            </>
          ) : lockedByOtherClan ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full">
              <button
                type="button"
                disabled
                className="px-5 min-h-[46px] rounded-xl bg-[#111219] border border-[#252836] text-sm font-medium text-[#989AA6] cursor-not-allowed"
              >
                Leave Current Clan First
              </button>
              <span className="text-xs text-[#989AA6]">
                You are currently a member of{' '}
                <Link
                  to={`/clans/${currentClanSlug}`}
                  className="text-[#F47721] font-semibold hover:underline"
                >
                  {currentClanInfo?.name || currentClanSlug}
                </Link>
                . Visit that clan profile or the directory to leave first.
              </span>
            </div>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleJoin()}
              className="px-6 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold hover:bg-[#FF8A3D] transition-colors disabled:opacity-60"
            >
              {busy ? 'Joining...' : `Join ${clan.name}`}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Abilities & Traits</h2>
          <ul className="space-y-2 text-sm text-[#D1D3DC]">
            {clan.abilities.map((ab) => (
              <li key={ab} className="pb-2 border-b border-[#252836] last:border-0 last:pb-0">
                {ab}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Known Members</h2>
          <div className="space-y-2">
            {clan.knownMembers.map((m) =>
              m.slug ? (
                <Link
                  key={m.name}
                  to={`/characters/${m.slug}`}
                  className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#111219] border border-[#252836] hover:border-[#F47721]/50 text-sm text-[#F4F4F6]"
                >
                  <span>{m.name}</span>
                  <ArrowRight className="w-4 h-4 text-[#989AA6]" />
                </Link>
              ) : (
                <div
                  key={m.name}
                  className="px-3 py-2.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#D1D3DC]"
                >
                  {m.name}
                </div>
              ),
            )}
          </div>
        </div>
      </div>

      <LeaveClanModal
        open={confirmLeaveOpen}
        clanName={clan.name}
        busy={busy}
        onCancel={() => setConfirmLeaveOpen(false)}
        onConfirm={() => void handleConfirmLeave()}
      />
    </div>
  );
}
