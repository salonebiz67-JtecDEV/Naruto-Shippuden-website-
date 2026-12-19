import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Heart, Shield, User } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { authFetch } from '../lib/firebase.ts';
import { VILLAGES } from '../data/villages.ts';
import { CLANS } from '../data/clans.ts';
import { ClanEmblem } from '../components/shared/ChakraEmblem.tsx';
import { ChakraSpinner, MetadataLine } from '../components/shared/UI.tsx';

export function NinjaIDPage() {
  const { user, authLoading, profile, profileLoading, favorites, openAuthModal, pushToast, refreshProfile, setProfileState } = useApp();
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [villageSlug, setVillageSlug] = useState('konohagakure');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      void refreshProfile();
    }
  }, [user, refreshProfile]);

  useEffect(() => {
    if (profile) {
      setUsername(profile.username);
      setBio(profile.bio);
      setVillageSlug(profile.selectedVillageSlug);
      setAvatarUrl(profile.avatarUrl ?? '');
    }
  }, [profile]);

  if (authLoading || (user && profileLoading && !profile)) {
    return <ChakraSpinner label="Retrieving your Ninja ID..." />;
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[#171923] border border-[#252836] flex items-center justify-center mx-auto">
          <User className="w-8 h-8 text-[#F47721]" />
        </div>
        <h1 className="font-display text-4xl font-bold text-[#F4F4F6]">Claim Your Ninja ID</h1>
        <p className="text-sm text-[#989AA6] leading-relaxed">
          Sign in to receive a unique digital Ninja ID card, select your home village, join a noble clan, save favourites, and track your quiz rank from Genin to Kage.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('Sign in with Google to generate your personal Ninja ID.')}
          className="px-6 min-h-[48px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors"
        >
          Sign In with Google
        </button>
      </div>
    );
  }

  const authoritativeClanSlug = profile?.membership?.clanSlug ?? profile?.selectedClanSlug ?? null;
  const clan = authoritativeClanSlug ? CLANS.find((c) => c.slug === authoritativeClanSlug) ?? null : null;
  const village = VILLAGES.find((v) => v.slug === profile?.selectedVillageSlug);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await authFetch('/api/profile/me', {
        method: 'PUT',
        body: JSON.stringify({
          username: username.trim(),
          bio: bio.trim(),
          selectedVillageSlug: villageSlug,
          avatarUrl: avatarUrl.trim(),
        }),
      });
      const d = (await res.json()) as { profile?: typeof profile; error?: string };
      if (!res.ok) {
        pushToast(d.error || 'Could not update Ninja ID.', 'error');
        return;
      }
      if (d.profile) setProfileState(d.profile);
      setEditing(false);
      pushToast('Ninja ID updated.', 'success');
    } catch {
      pushToast('Could not save profile changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Identification Card</p>
          <h1 className="font-display text-4xl font-bold text-[#F4F4F6]">My Ninja ID</h1>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="inline-flex items-center gap-2 px-4 min-h-[42px] rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 text-sm font-medium text-[#F4F4F6]"
        >
          <Edit3 className="w-4 h-4 text-[#F47721]" />
          {editing ? 'Close Editor' : 'Edit Profile'}
        </button>
      </div>

      {/* Digital Shinobi Card */}
      <div
        className="rounded-2xl border border-[#252836] p-6 relative overflow-hidden space-y-6"
        style={{
          backgroundImage: `radial-gradient(circle at 88% 18%, ${(clan?.accentColor || '#F47721')}30, transparent 52%), linear-gradient(135deg, #171923 0%, #0D0F15 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-[#090A0E] border-2 border-[#F47721]/60 overflow-hidden shrink-0 flex items-center justify-center">
              {profile?.avatarUrl ? (
                <img src={profile.avatarUrl} alt={profile.username} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                <User className="w-8 h-8 text-[#F47721]" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-mono text-xs text-[#F47721] tracking-widest">{profile?.ninjaId}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F4F6] truncate">{profile?.username}</h2>
              <MetadataLine items={[profile?.rank, `${profile?.quizPoints ?? 0} Quiz Pts`]} />
            </div>
          </div>
          {clan && <ClanEmblem type={clan.emblemType} color={clan.accentColor} className="w-12 h-12 shrink-0" />}
        </div>

        <p className="text-sm text-[#D1D3DC] leading-relaxed">{profile?.bio}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-white/10 text-xs">
          <div>
            <span className="text-[#989AA6] block">Village</span>
            <span className="text-[#F4F4F6] font-semibold mt-0.5 block">{village?.name || 'Konohagakure'}</span>
          </div>
          <div>
            <span className="text-[#989AA6] block">Clan</span>
            <span className="text-[#F4F4F6] font-semibold mt-0.5 block">
              {clan ? (
                <Link to={`/clans/${clan.slug}`} className="hover:text-[#F47721] transition-colors">
                  {clan.name}
                </Link>
              ) : (
                'Unaligned'
              )}
            </span>
            {clan && profile?.membership?.joinedAt && (
              <span className="text-[11px] text-[#989AA6] block tabular-nums">
                Joined {new Date(profile.membership.joinedAt).toLocaleDateString()}
              </span>
            )}
          </div>
          <div>
            <span className="text-[#989AA6] block">Registered</span>
            <span className="text-[#F4F4F6] font-semibold mt-0.5 block">
              {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '—'}
            </span>
          </div>
        </div>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#F4F4F6]">Update Profile</h3>
          <div>
            <label className="text-xs text-[#989AA6] block mb-1">Shinobi Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              minLength={3}
              maxLength={24}
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6]"
            />
          </div>
          <div>
            <label className="text-xs text-[#989AA6] block mb-1">Home Village</label>
            <select
              value={villageSlug}
              onChange={(e) => setVillageSlug(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6]"
            >
              {VILLAGES.map((v) => (
                <option key={v.slug} value={v.slug}>{v.name} ({v.country})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[#989AA6] block mb-1">Avatar Image URL (https://)</label>
            <input
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6]"
            />
          </div>
          <div>
            <label className="text-xs text-[#989AA6] block mb-1">Bio</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={240}
              rows={3}
              className="w-full p-3.5 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="px-4 min-h-[44px] rounded-xl border border-[#252836] text-sm text-[#989AA6]">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-5 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link to={clan ? `/clans/${clan.slug}` : '/clans'} className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 p-4 flex items-center gap-3">
          <Shield className="w-5 h-5 text-[#F47721]" />
          <div>
            <p className="text-sm font-semibold text-[#F4F4F6]">Manage Clan Membership</p>
            <p className="text-xs text-[#989AA6]">{clan ? `${clan.name} · View or leave` : 'Choose a clan to join'}</p>
          </div>
        </Link>
        <Link to="/favourites" className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 p-4 flex items-center gap-3">
          <Heart className="w-5 h-5 text-[#A91D2B]" />
          <div>
            <p className="text-sm font-semibold text-[#F4F4F6]">Saved Favourites</p>
            <p className="text-xs text-[#989AA6] tabular-nums">{favorites.length} item(s) saved</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
