import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, LogIn, LogOut, Palette, Trash2, User, Volume2 } from 'lucide-react';
import Header from '../components/Header';
import { useAuth } from '../context/AuthContext';
import { useAudioPlayer } from '../hooks/useAudioPlayer';

export default function Settings() {
  const navigate = useNavigate();
  const { user, preferences, login, register, logout, updatePreferences } = useAuth();
  const { clearHistory, localTracks, setVolume } = useAudioPlayer();

  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [showAccountDetails, setShowAccountDetails] = useState(true);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError(null);
    try {
      if (authMode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      setEmail('');
      setPassword('');
      setName('');
      setStatusMsg('Signed in successfully.');
    } catch (err) {
      setAuthError(err?.response?.data?.detail || err?.message || 'Authentication failed.');
    }
  };

  const handleClearCache = () => {
    localStorage.removeItem('MrMusic_cache');
    setStatusMsg('Local cache cleared.');
  };

  const handleClearHistory = async () => {
    await clearHistory();
    setStatusMsg('Listening history cleared.');
  };

  return (
    <div className="min-h-full pb-36 lg:pb-24 max-w-3xl mx-auto">
      <Header variant="subpage" title="Settings" />

      <div className="px-4 sm:px-6 space-y-5 mt-2">
        {statusMsg && (
          <div className="rounded-2xl bg-[#C5F45B]/15 border border-[#C5F45B]/30 px-4 py-3 text-xs font-medium text-[#C5F45B]">
            {statusMsg}
          </div>
        )}

        {/* Account Section */}
        <section className="rounded-3xl bg-[#1A1420] border border-white/10 p-5 space-y-4">
          <button
            type="button"
            onClick={() => setShowAccountDetails((v) => !v)}
            className="w-full flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-2.5">
              <User className="w-5 h-5 text-[#C5F45B]" />
              <h2 className="text-base font-semibold text-white">Account</h2>
            </div>
            {showAccountDetails ? (
              <ChevronUp className="w-4 h-4 text-[#A9A1B0]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#A9A1B0]" />
            )}
          </button>

          {showAccountDetails && (user && !user.is_guest ? (
            <div className="space-y-4 pt-1">
              <div className="rounded-2xl bg-[#241B2A] border border-white/5 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A9A1B0]">Name</span>
                  <span className="text-sm font-semibold text-white">{user.name}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A9A1B0]">Email</span>
                  <span className="text-sm font-medium text-white">{user.email}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-xs font-medium text-white flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <p className="text-xs text-[#A9A1B0]">
                Currently using <span className="text-white font-medium">Guest Mode</span>. Sign in or create an account to keep separate playlists, favourites, and history.
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium ${authMode === 'login'
                    ? 'bg-[#C5F45B] text-[#100C15] font-semibold'
                    : 'bg-[#241B2A] text-[#A9A1B0]'
                    }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium ${authMode === 'register'
                    ? 'bg-[#C5F45B] text-[#100C15] font-semibold'
                    : 'bg-[#241B2A] text-[#A9A1B0]'
                    }`}
                >
                  Register
                </button>
              </div>

              {authError && <p className="text-xs text-red-400">{authError}</p>}

              <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                {authMode === 'register' && (
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full bg-[#100C15] border border-white/10 rounded-full px-4 py-2.5 text-sm text-white outline-none focus:border-[#C5F45B]"
                  />
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="w-full bg-[#100C15] border border-white/10 rounded-full px-4 py-2.5 text-sm text-white outline-none focus:border-[#C5F45B]"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="w-full bg-[#100C15] border border-white/10 rounded-full px-4 py-2.5 text-sm text-white outline-none focus:border-[#C5F45B]"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-[#C5F45B] text-[#100C15] text-xs font-semibold flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              </form>
            </div>
          ))}
        </section>

        {/* Appearance & Theme */}
        <section className="rounded-3xl bg-[#1A1420] border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#C94CEB]" />
            <h2 className="text-base font-semibold text-white">Theme &amp; Greeting</h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'dark-plum', label: 'Dark Plum (Default)' },
              { id: 'midnight-violet', label: 'Midnight Violet' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => updatePreferences({ theme: t.id })}
                className={`px-4 py-2 rounded-full text-xs font-medium transition ${preferences.theme === t.id
                  ? 'bg-[#C5F45B] text-[#100C15] font-semibold'
                  : 'bg-[#241B2A] text-[#A9A1B0] hover:text-white'
                  }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-[#A9A1B0] shrink-0">Display Name:</label>
            <input
              type="text"
              value={preferences.display_name || 'Ashish Bhai'}
              onChange={(e) => updatePreferences({ display_name: e.target.value })}
              className="bg-[#100C15] border border-white/10 rounded-full px-3.5 py-1.5 text-xs text-white outline-none focus:border-[#C5F45B]"
            />
          </div>
        </section>

        {/* Audio Preferences */}
        <section className="rounded-3xl bg-[#1A1420] border border-white/10 p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <Volume2 className="w-5 h-5 text-[#F05BBF]" />
            <h2 className="text-base font-semibold text-white">Audio Preferences</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-white">Default Volume</span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={preferences.default_volume ?? 0.8}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    updatePreferences({ default_volume: v });
                  }}
                  className="w-28 accent-[#C5F45B]"
                />
                <span className="text-xs text-[#A9A1B0] w-9 text-right">
                  {Math.round((preferences.default_volume ?? 0.8) * 100)}%
                </span>
              </div>
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-white">Autoplay Next Track</span>
              <input
                type="checkbox"
                checked={preferences.autoplay_next !== false}
                onChange={(e) => updatePreferences({ autoplay_next: e.target.checked })}
                className="w-4 h-4 accent-[#C5F45B]"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-white">Shuffle by Default</span>
              <input
                type="checkbox"
                checked={Boolean(preferences.shuffle_default)}
                onChange={(e) => updatePreferences({ shuffle_default: e.target.checked })}
                className="w-4 h-4 accent-[#C5F45B]"
              />
            </label>
          </div>
        </section>

        {/* Storage & Library */}
        <section className="rounded-3xl bg-[#1A1420] border border-white/10 p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <Trash2 className="w-5 h-5 text-[#A9A1B0]" />
            <h2 className="text-base font-semibold text-white">Library &amp; Storage</h2>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => navigate('/my-music')}
              className="px-4 py-2 rounded-full bg-[#241B2A] hover:bg-[#2F2438] text-xs font-medium text-white"
            >
              Manage Local Library ({localTracks.length} tracks)
            </button>
            <button
              type="button"
              onClick={handleClearHistory}
              className="px-4 py-2 rounded-full bg-[#241B2A] hover:bg-red-500/20 text-xs font-medium text-white"
            >
              Clear Listening History
            </button>
            <button
              type="button"
              onClick={handleClearCache}
              className="px-4 py-2 rounded-full bg-[#241B2A] hover:bg-white/10 text-xs font-medium text-white"
            >
              Clear Local Cache
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
