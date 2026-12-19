import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext.tsx';
import { AppErrorBoundary } from './components/shared/UI.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { SplashScreen } from './components/loading/SplashScreen.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ExplorePage } from './pages/ExplorePage.tsx';
import { VillageDetailPage, VillagesPage } from './pages/VillagesPage.tsx';
import { ClanDetailPage, ClansPage } from './pages/ClansPage.tsx';
import { OrganizationsPage } from './pages/OrganizationsPage.tsx';
import { CharacterDetailPage, CharactersPage } from './pages/CharactersPage.tsx';
import { JutsuDetailPage, JutsuPage } from './pages/JutsuPage.tsx';
import { AnimeMangaPage } from './pages/AnimeMangaPage.tsx';
import { NewsPage } from './pages/NewsPage.tsx';
import { CommunityPage } from './pages/CommunityPage.tsx';
import { QuizzesPage } from './pages/QuizzesPage.tsx';
import { RankingsPage } from './pages/RankingsPage.tsx';
import { NinjaIDPage } from './pages/NinjaIDPage.tsx';
import { FavouritesPage } from './pages/FavouritesPage.tsx';
import { SearchPage } from './pages/SearchPage.tsx';
import { NotificationsPage } from './pages/NotificationsPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(() => {
    try {
      return sessionStorage.getItem('sv_splash_seen') !== '1';
    } catch {
      return true;
    }
  });

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
    try {
      sessionStorage.setItem('sv_splash_seen', '1');
    } catch {
      // Ignore storage errors
    }
  }, []);

  return (
    <AppErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <ScrollToTop />
          {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
          <AppShell>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/villages" element={<VillagesPage />} />
              <Route path="/villages/:slug" element={<VillageDetailPage />} />
              <Route path="/clans" element={<ClansPage />} />
              <Route path="/clans/:slug" element={<ClanDetailPage />} />
              <Route path="/organizations" element={<OrganizationsPage />} />
              <Route path="/characters" element={<CharactersPage />} />
              <Route path="/characters/:slug" element={<CharacterDetailPage />} />
              <Route path="/jutsu" element={<JutsuPage />} />
              <Route path="/jutsu/:slug" element={<JutsuDetailPage />} />
              <Route path="/anime-manga" element={<AnimeMangaPage />} />
              <Route path="/news" element={<NewsPage />} />
              <Route path="/community" element={<CommunityPage />} />
              <Route path="/quizzes" element={<QuizzesPage />} />
              <Route path="/rankings" element={<RankingsPage />} />
              <Route path="/ninja-id" element={<NinjaIDPage />} />
              <Route path="/favourites" element={<FavouritesPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </BrowserRouter>
      </AppProvider>
    </AppErrorBoundary>
  );
}
