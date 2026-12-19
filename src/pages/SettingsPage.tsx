import { LogOut, Monitor, Shield, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext.tsx';
import type { GraphicsQuality } from '../types/index.ts';

export function SettingsPage() {
  const { user, preferences, effectiveQuality, updatePreferences, openAuthModal, handleSignOut, pushToast } = useApp();

  const setQuality = async (q: GraphicsQuality) => {
    await updatePreferences({ graphicsQuality: q });
    pushToast(`Graphics quality set to ${q.toUpperCase()}.`, 'info');
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Preferences</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">Settings</h1>
      </div>

      {/* Graphics & Performance */}
      <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Monitor className="w-5 h-5 text-[#F47721]" />
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">3D Graphics & Performance</h2>
        </div>
        <p className="text-xs text-[#989AA6]">
          Automatically adapts to Android and desktop hardware. Active rendering tier: <strong className="text-[#F4F4F6] uppercase">{effectiveQuality}</strong>.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(['auto', 'high', 'medium', 'low'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => void setQuality(tier)}
              className={`min-h-[44px] rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors ${
                preferences.graphicsQuality === tier
                  ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                  : 'bg-[#111219] border-[#252836] text-[#F4F4F6] hover:border-[#F47721]/50'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </section>

      {/* Motion & Accessibility */}
      <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#F47721]" />
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Motion & Visual Effects</h2>
        </div>

        <ToggleRow
          label="Background 3D & Particles"
          description="Turn off to replace the live 3D Konohagakure scene with lightweight static twilight artwork."
          checked={preferences.backgroundAnimations}
          onChange={(v) => void updatePreferences({ backgroundAnimations: v })}
        />
        <ToggleRow
          label="Reduced Motion"
          description="Minimizes intro sequences, parallax transitions, and ambient motion."
          checked={preferences.reducedMotion}
          onChange={(v) => void updatePreferences({ reducedMotion: v })}
        />
      </section>

      {/* Notifications */}
      <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Notification Preferences</h2>
        <ToggleRow
          label="News & Release Updates"
          description="Show alerts when major Naruto/Boruto announcements arrive."
          checked={preferences.notifyNews}
          onChange={(v) => void updatePreferences({ notifyNews: v })}
        />
        <ToggleRow
          label="Community & Clan Activity"
          description="Receive updates for clan allegiance changes and replies."
          checked={preferences.notifyCommunity}
          onChange={(v) => void updatePreferences({ notifyCommunity: v })}
        />
      </section>

      {/* Account & Privacy */}
      <section className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#F47721]" />
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Account & Privacy</h2>
        </div>
        <p className="text-xs text-[#989AA6] leading-relaxed">
          Authentication is verified securely through Google sign-in. Your email address is never displayed publicly on community posts, leaderboards, or Ninja ID cards.
        </p>
        <div className="flex flex-wrap gap-3">
          {user ? (
            <>
              <Link
                to="/ninja-id"
                className="px-4 min-h-[44px] inline-flex items-center rounded-xl bg-[#111219] border border-[#252836] text-sm font-medium text-[#F4F4F6]"
              >
                Edit Ninja ID
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl border border-[#A91D2B]/60 text-sm font-medium text-[#F4F4F6] hover:bg-[#A91D2B]/15"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('Sign in to sync preferences and Ninja ID across devices.')}
              className="px-5 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </section>

      {/* About */}
      <section className="rounded-2xl bg-[#111219] border border-[#252836] p-5 text-xs text-[#989AA6] space-y-2">
        <p className="font-semibold text-[#F4F4F6]">About SHINOBIVERSE</p>
        <p>
          An independent fan-built Naruto encyclopedia and community platform featuring Three.js procedural environments, live AniList & Jikan integration, and public RSS news aggregation.
        </p>
        <button
          type="button"
          onClick={() => {
            sessionStorage.removeItem('sv_splash_seen');
            pushToast('Opening intro will replay on next reload.', 'info');
          }}
          className="text-[#F47721] font-medium hover:underline pt-1"
        >
          Replay Cinematic Intro on Next Visit
        </button>
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-[#252836] last:border-0">
      <div>
        <p className="text-sm font-medium text-[#F4F4F6]">{label}</p>
        <p className="text-xs text-[#989AA6] mt-0.5">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative shrink-0 w-12 h-7 rounded-full transition-colors ${
          checked ? 'bg-[#F47721]' : 'bg-[#252836]'
        }`}
      >
        <span
          className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-[#F4F4F6] transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}
