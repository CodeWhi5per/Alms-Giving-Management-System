'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Lock,
  User,
  Eye,
  EyeOff,
  LogIn,
  Sparkles,
  UserCheck,
  Shield,
  ArrowRight,
  AlertCircle
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'admin' | 'guest'>('admin');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push('/');
        router.refresh();
      } else {
        setError(data.error || 'Invalid credentials');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guest: true }),
      });

      if (res.ok) {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-cream-200 via-cream-300 to-saffron-100">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating Circles */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-br from-saffron-400/30 to-gold-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-gradient-to-br from-gold-400/20 to-saffron-300/30 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-gradient-to-br from-forest-400/10 to-emerald-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f5c84215_1px,transparent_1px),linear-gradient(to_bottom,#f5c84215_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>

        {/* Decorative Elements */}
        <div className="absolute top-20 right-20 text-6xl opacity-20 animate-bounce-slow">🍜</div>
        <div className="absolute bottom-20 left-20 text-5xl opacity-15 animate-bounce-slow" style={{ animationDelay: '0.5s' }}>🍚</div>
        <div className="absolute top-1/3 right-1/4 text-4xl opacity-10 animate-bounce-slow" style={{ animationDelay: '1s' }}>🥢</div>
      </div>

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        {/* Card Container */}
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          {/* Header Section */}
          <div className="relative bg-gradient-to-br from-saffron-500 via-saffron-600 to-gold-500 px-8 py-10 text-center overflow-hidden">
            {/* Decorative Waves */}
            <div className="absolute bottom-0 left-0 right-0 h-6 bg-white/80 backdrop-blur-xl" style={{
              clipPath: 'ellipse(60% 100% at 50% 100%)'
            }}></div>

            {/* Logo */}
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-4 shadow-lg border border-white/30 animate-scale-in">
              <span className="text-5xl">🍜</span>
            </div>

            <h1 className="font-sinhala text-3xl font-bold text-white mb-2 drop-shadow-lg">
              නූඩ්ල්ස් දන්සල
            </h1>
            <p className="text-white/90 text-sm font-medium">
              Kossinnawaththa Village • Event Management
            </p>

            {/* Sparkle Effects */}
            <Sparkles className="absolute top-4 right-8 w-5 h-5 text-white/40 animate-pulse" />
            <Sparkles className="absolute bottom-12 left-6 w-4 h-4 text-white/30 animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>

          {/* Tab Selector */}
          <div className="flex p-2 mx-6 mt-6 bg-cream-100 rounded-2xl">
            <button
              onClick={() => setActiveTab('admin')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-saffron-500 to-gold-500 text-white shadow-lg scale-[1.02]'
                  : 'text-ink-600 hover:text-ink-900 hover:bg-white/50'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin Login
            </button>
            <button
              onClick={() => setActiveTab('guest')}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                activeTab === 'guest'
                  ? 'bg-gradient-to-r from-forest-500 to-emerald-500 text-white shadow-lg scale-[1.02]'
                  : 'text-ink-600 hover:text-ink-900 hover:bg-white/50'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Guest View
            </button>
          </div>

          {/* Form Section */}
          <div className="px-8 py-8">
            {activeTab === 'admin' ? (
              <form onSubmit={handleAdminLogin} className="space-y-5">
                {/* Error Message */}
                {error && (
                  <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl animate-slide-up">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                    <p className="text-red-600 text-sm font-medium">{error}</p>
                  </div>
                )}

                {/* Username Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-ink-700 ml-1">
                    Username
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="w-5 h-5 text-ink-400 group-focus-within:text-saffron-500 transition-colors" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      required
                      className="w-full pl-12 pr-4 py-4 bg-cream-50 border-2 border-cream-200 rounded-xl text-ink-900 placeholder-ink-400 focus:outline-none focus:border-saffron-500 focus:ring-4 focus:ring-saffron-500/10 transition-all duration-300"
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-ink-700 ml-1">
                    Password
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="w-5 h-5 text-ink-400 group-focus-within:text-saffron-500 transition-colors" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full pl-12 pr-14 py-4 bg-cream-50 border-2 border-cream-200 rounded-xl text-ink-900 placeholder-ink-400 focus:outline-none focus:border-saffron-500 focus:ring-4 focus:ring-saffron-500/10 transition-all duration-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-4 flex items-center text-ink-400 hover:text-saffron-500 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-4 bg-gradient-to-r from-saffron-500 to-gold-500 hover:from-saffron-600 hover:to-gold-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <LogIn className="w-5 h-5" />
                      Sign In as Admin
                    </>
                  )}
                </button>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Guest Info */}
                <div className="text-center p-6 bg-gradient-to-br from-forest-50 to-emerald-50 rounded-2xl border border-forest-200/50">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-forest-500 to-emerald-500 rounded-2xl mb-4 shadow-lg">
                    <UserCheck className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-ink-900 mb-2">Guest Access</h3>
                  <p className="text-ink-600 text-sm leading-relaxed">
                    View the event dashboard, donations, food billing, and reports without editing capabilities.
                  </p>
                </div>

                {/* Features List */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-cream-50 rounded-xl">
                    <div className="w-8 h-8 bg-forest-100 rounded-lg flex items-center justify-center">
                      <Eye className="w-4 h-4 text-forest-600" />
                    </div>
                    <span className="text-sm text-ink-700 font-medium">View all dashboards and reports</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-cream-50 rounded-xl">
                    <div className="w-8 h-8 bg-forest-100 rounded-lg flex items-center justify-center">
                      <Shield className="w-4 h-4 text-forest-600" />
                    </div>
                    <span className="text-sm text-ink-700 font-medium">Read-only access for security</span>
                  </div>
                </div>

                {/* Guest Login Button */}
                <button
                  onClick={handleGuestLogin}
                  disabled={isLoading}
                  className="w-full py-4 bg-gradient-to-r from-forest-500 to-emerald-500 hover:from-forest-600 hover:to-emerald-600 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
                >
                  {isLoading ? (
                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <>
                      Continue as Guest
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-8 pb-6 text-center">
            <p className="text-xs text-ink-400">
              © 2026 Kossinnawaththa Community • Noodles Dansala Event
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

