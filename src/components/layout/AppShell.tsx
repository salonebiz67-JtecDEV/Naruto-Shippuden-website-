import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bell,
  BookOpen,
  Compass,
  Flame,
  Heart,
  Home,
  IdCard,
  LogOut,
  Menu,
  MessageSquare,
  Newspaper,
  Search,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext.tsx';
import { ShinobiLogoMark } from '../shared/ChakraEmblem.tsx';
import { ToastContainer } from '../shared/UI.tsx';

const PRIMARY_TABS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/clans', label: 'Clans', icon: Shield },
  { to: '/news', label: 'News', icon: Newspaper },
];

const DRAWER_SECTIONS = [
  {
    heading: 'Encyclopedia',
    items: [
      { to: '/characters', label: 'Shinobi Database', icon: Users },
      { to: '/villages', label: 'Villages', icon: Compass },
      { to: '/organizations', label: 'Organizations', icon: Shield },
      { to: '/jutsu', label: 'Jutsu Encyclopedia', icon: Flame },
      { to: '/anime-manga', label: 'Anime & Manga', icon: BookOpen },
    ],
  },
  {
    heading: 'Community & Play',
    items: [
      { to: '/community', label: 'Community', icon: MessageSquare },
      { to: '/quizzes', label: 'Quizzes', icon: Sparkles },
      { to: '/rankings', label: 'Rankings', icon: Trophy },
    ],
  },
  {
    heading: 'Personal',
    items: [
      { to: '/ninja-id', label: 'My Ninja ID', icon: IdCard },
      { to: '/favourites', label: 'Favourites', icon: Heart },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    user,
    profile,
    unreadNotifications,
    authModalOpen,
    authModalReason,
    openAuthModal,
    closeAuthModal,
    handleSignIn,
    handleSignOut,
  } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isRootTab = ['/', '/explore', '/clans', '/news'].includes(location.pathname);

  return (
    <div className="min-h-dvh bg-[#090A0E] text-[#F4F4F6] flex flex-col">
      {/* Top Header (Mobile compact 56px + Desktop expanded 3-zone) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-[#090A0E]/92 border-b border-[#252836]/80 pt-safe">
        <div className="h-full max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            {!isRootTab && (
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label="Go back"
                className="md:hidden min-h-[40px] min-w-[40px] -ml-2 flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6]"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
              <ShinobiLogoMark className="w-7 h-7" />
              <span className="font-display text-xl md:text-2xl font-bold tracking-[0.12em] text-[#F4F4F6]">
                SHINOBIVERSE
              </span>
            </Link>
          </div>

          {/* Desktop 1-line Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#989AA6]">
            {[
              { to: '/explore', label: 'World Map' },
              { to: '/characters', label: 'Shinobi' },
              { to: '/clans', label: 'Clans' },
              { to: '/jutsu', label: 'Jutsu' },
              { to: '/news', label: 'News' },
              { to: '/community', label: 'Community' },
            ].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors ${
                    isActive ? 'text-[#F47721]' : 'hover:text-[#F4F4F6]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Header Action Icons */}
          <div className="flex items-center gap-1 shrink-0">
            <Link
              to="/search"
              aria-label="Search SHINOBIVERSE"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6] hover:bg-[#171923] transition-colors"
            >
              <Search className="w-5 h-5" />
            </Link>
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6] hover:bg-[#171923] transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#A91D2B] text-[10px] font-semibold text-[#F4F4F6] flex items-center justify-center tabular-nums">
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              to="/ninja-id"
              aria-label="My Ninja ID"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6] hover:bg-[#171923] transition-colors"
            >
              {profile?.avatarUrl || user?.photoURL ? (
                <img
                  src={profile?.avatarUrl || user?.photoURL || ''}
                  alt={profile?.username || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-[#F47721]/60"
                />
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="hidden lg:flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6] hover:bg-[#171923] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Fixed Mobile Bottom Navigation (5 items, respects Android safe area) */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#111219]/95 border-t border-[#252836] pb-safe"
      >
        <div className="grid grid-cols-5 h-15 items-center max-w-lg mx-auto">
          {PRIMARY_TABS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
                  isActive ? 'text-[#F47721]' : 'text-[#989AA6] hover:text-[#F4F4F6]'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium leading-none mt-0.5 whitespace-nowrap">
                {label}
              </span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-colors ${
              drawerOpen ? 'text-[#F47721]' : 'text-[#989AA6] hover:text-[#F4F4F6]'
            }`}
          >
            <Menu className="w-5 h-5" />
            <span className="text-[11px] font-medium leading-none mt-0.5 whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>

      {/* More Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Full navigation">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
              className="absolute inset-0 bg-black/70"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-sm h-full bg-[#111219] border-l border-[#252836] flex flex-col overflow-y-auto pb-safe"
            >
              <div className="sticky top-0 z-10 bg-[#111219] border-b border-[#252836] px-5 h-16 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShinobiLogoMark className="w-6 h-6" />
                  <span className="font-display text-xl font-bold tracking-[0.12em]">SHINOBIVERSE</span>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#989AA6] hover:text-[#F4F4F6]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-6 flex-1">
                {user ? (
                  <div className="rounded-xl bg-[#171923] border border-[#252836] p-4 flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#090A0E] border border-[#F47721]/60 overflow-hidden flex items-center justify-center shrink-0">
                      {profile?.avatarUrl || user.photoURL ? (
                        <img
                          src={profile?.avatarUrl || user.photoURL || ''}
                          alt={profile?.username || 'User'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-5 h-5 text-[#F47721]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#F4F4F6] truncate">
                        {profile?.username || user.displayName || 'Shinobi'}
                      </p>
                      <p className="text-xs text-[#989AA6] font-mono">
                        {profile?.ninjaId || 'Loading ID...'} · {profile?.rank || 'Genin'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      openAuthModal('Sign in to claim your personal Ninja ID, join a clan, and vote in polls.');
                    }}
                    className="w-full min-h-[48px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors"
                  >
                    Sign In for Ninja ID
                  </button>
                )}

                {DRAWER_SECTIONS.map((section) => (
                  <div key={section.heading} className="space-y-2">
                    <h3 className="text-xs font-medium text-[#989AA6] px-2">{section.heading}</h3>
                    <div className="space-y-1">
                      {section.items.map(({ to, label, icon: Icon }) => (
                        <NavLink
                          key={to}
                          to={to}
                          onClick={() => setDrawerOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 min-h-[46px] rounded-xl text-sm font-medium transition-colors ${
                              isActive
                                ? 'bg-[#F47721]/15 text-[#F47721]'
                                : 'text-[#F4F4F6] hover:bg-[#171923]'
                            }`
                          }
                        >
                          <Icon className="w-4 h-4 shrink-0" />
                          <span>{label}</span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ))}

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      void handleSignOut();
                    }}
                    className="w-full flex items-center justify-center gap-2 min-h-[46px] rounded-xl border border-[#252836] text-sm font-medium text-[#989AA6] hover:text-[#F4F4F6] hover:border-[#A91D2B]/60 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sign-In Modal */}
      <AnimatePresence>
        {authModalOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label="Sign in">
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeAuthModal}
              aria-label="Close sign in dialog"
              className="absolute inset-0 bg-black/75"
            />
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              className="relative w-full sm:max-w-md bg-[#111219] border-t sm:border border-[#252836] rounded-t-2xl sm:rounded-2xl p-6 space-y-5 pb-safe"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <ShinobiLogoMark className="w-8 h-8" />
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Enter SHINOBIVERSE</h2>
                    <p className="text-xs text-[#989AA6]">Secure Google account authentication</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeAuthModal}
                  aria-label="Close"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#989AA6] hover:text-[#F4F4F6]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-sm text-[#989AA6] leading-relaxed">
                {authModalReason ||
                  'Sign in to register your Ninja ID, join a clan, vote in global polls, save favourites, and publish discussions.'}
              </p>
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="w-full min-h-[48px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors"
              >
                Continue with Google
              </button>
              <p className="text-xs text-[#989AA6] text-center">
                Your email stays private and is never shown on public Ninja ID cards or community posts.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ToastContainer />
    </div>
  );
}
