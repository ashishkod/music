import React from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MusicProvider } from './context/MusicContext';
import Sidebar from './components/Sidebar';
import MobileNavigation from './components/MobileNavigation';
import MiniPlayer from './components/MiniPlayer';
import QueueDrawer from './components/QueueDrawer';
import Home from './pages/Home';
import Explore from './pages/Explore';
import Search from './pages/Search';
import MyMusic from './pages/MyMusic';
import Playlists from './pages/Playlists';
import Favourites from './pages/Favourites';
import NowPlaying from './pages/NowPlaying';
import Party from './pages/Party';
import Settings from './pages/Settings';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#100C15] text-white flex flex-col items-center justify-center p-6 text-center">
          <h1 className="text-xl font-bold mb-2">Something went wrong</h1>
          <p className="text-sm text-[#A9A1B0] mb-4">
            Please reload the page to restore MrMusic.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] font-semibold text-sm"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const location = useLocation();
  const isNowPlaying = location.pathname === '/now-playing';

  return (
    <div className="flex h-screen w-full bg-[var(--bg-main)] text-[var(--text-primary)] overflow-hidden">
      {!isNowPlaying && <Sidebar />}

      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/party" element={<Party />} />
          <Route path="/search" element={<Search />} />
          <Route path="/my-music" element={<MyMusic />} />
          <Route path="/playlists" element={<Playlists />} />
          <Route path="/favourites" element={<Favourites />} />
          <Route path="/now-playing" element={<NowPlaying />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>

      <MiniPlayer />
      {!isNowPlaying && <MobileNavigation />}
      <QueueDrawer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <MusicProvider>
            <AppShell />
          </MusicProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
