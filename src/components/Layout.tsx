'use client';

import { useState, ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import {
  LayoutDashboard,
  Heart,
  UtensilsCrossed,
  Wallet,
  FileText,
  Menu,
  X,
  Sparkles,
  Receipt,
  LogOut,
  Shield,
  Eye,
  User,
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', color: 'from-purple-500 to-pink-500' },
  { to: '/donations', icon: Heart, label: 'Donations', color: 'from-rose-500 to-pink-500' },
  { to: '/food-billing', icon: UtensilsCrossed, label: 'Food Billing', color: 'from-emerald-500 to-teal-500' },
  { to: '/budget-billing', icon: Wallet, label: 'Budget Billing', color: 'from-amber-500 to-orange-500' },
  { to: '/bills', icon: Receipt, label: 'Bills', color: 'from-violet-500 to-purple-500' },
  { to: '/reports', icon: FileText, label: 'Reports', color: 'from-blue-500 to-indigo-500' },
];

interface LayoutProps {
  children?: ReactNode;
}

// Inner component that uses useAuth (must be inside AuthProvider)
function LayoutInner({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAdmin, isGuest, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cream-200 via-cream-300 to-cream-400">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-saffron-500/30 border-t-saffron-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-ink-600 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream-200 via-cream-300 to-cream-400">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-40 glass shadow-lg border-b border-white/20">
        <div className="px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 to-gold-500 flex items-center justify-center shadow-lg">
              <span className="text-2xl">🍜</span>
            </div>
            <div>
              <h1 className="font-sinhala font-bold text-ink-900 text-lg">නූඩ්ල්ස් දන්සල</h1>
              <p className="text-ink-500 text-xs">Event Management</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2.5 hover:bg-saffron-50 rounded-xl transition-all duration-300 hover:scale-110"
          >
            {sidebarOpen ? <X className="w-6 h-6 text-ink-700" /> : <Menu className="w-6 h-6 text-ink-700" />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 glass shadow-2xl z-50 transform transition-all duration-500 ease-out lg:translate-x-0 border-r border-white/20 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo Section */}
          <div className="p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-saffron-500 via-gold-500 to-saffron-600 opacity-10"></div>
            <div className="relative">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-saffron-500 to-gold-500 flex items-center justify-center shadow-glow animate-scale-in">
                  <span className="text-3xl">🍜</span>
                </div>
                <div>
                  <h1 className="font-sinhala font-bold text-ink-900 text-xl leading-tight">නූඩ්ල්ස් දන්සල</h1>
                  <p className="text-ink-600 text-sm font-medium">Event Management</p>
                </div>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-forest-50 to-emerald-50 rounded-xl border border-forest-200/50">
                <Sparkles className="w-4 h-4 text-forest-600" />
                <span className="text-sm font-semibold text-forest-700">Event Active</span>
                <div className="ml-auto w-2 h-2 rounded-full bg-forest-500 animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {navItems.map((item, index) => {
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  href={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center gap-3 px-4 py-3.5 rounded-2xl font-semibold transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? 'bg-gradient-to-r from-saffron-500 to-gold-500 text-white shadow-glow scale-105'
                      : 'text-ink-700 hover:bg-white/60 hover:scale-105 hover:shadow-soft'
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className={`p-2 rounded-xl transition-all duration-300 ${
                    isActive ? 'bg-white/20' : `bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-10`
                  }`}>
                    <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? '' : 'group-hover:scale-110'}`} />
                  </div>
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="p-4 border-t border-white/20 bg-gradient-to-r from-ink-50/50 to-cream-100/50">
            {/* User Badge */}
            <div className="flex items-center gap-3 p-3 bg-white/60 rounded-xl mb-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isAdmin 
                  ? 'bg-gradient-to-br from-saffron-500 to-gold-500' 
                  : 'bg-gradient-to-br from-forest-500 to-emerald-500'
              }`}>
                {isAdmin ? (
                  <Shield className="w-5 h-5 text-white" />
                ) : (
                  <Eye className="w-5 h-5 text-white" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-ink-900 truncate flex items-center gap-2">
                  <User className="w-3.5 h-3.5" />
                  {user || 'Unknown'}
                </p>
                <p className={`text-xs font-medium ${isAdmin ? 'text-saffron-600' : 'text-forest-600'}`}>
                  {isAdmin ? 'Administrator' : 'Guest Viewer'}
                </p>
              </div>
            </div>

            {/* Guest Mode Notice */}
            {isGuest && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-3">
                <p className="text-xs text-amber-700 text-center font-medium">
                  View-only mode • No editing
                </p>
              </div>
            )}

            {/* Logout Button */}
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-ink-100 hover:bg-red-50 text-ink-700 hover:text-red-600 rounded-xl font-medium text-sm transition-all duration-300 hover:scale-[1.02]"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>

            {/* Footer Info */}
            <div className="text-center mt-3">
              <p className="text-xs text-ink-500 font-medium mb-1">Kossinnawaththa Village</p>
              <p className="text-xs text-ink-400">Community Initiative</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-72 pt-20 lg:pt-0 min-h-screen">
        <div className="p-4 md:p-6 lg:p-10 max-w-[1600px] mx-auto">
          <div className="fade-in">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

// Exported Layout wraps LayoutInner with AuthProvider so useAuth always has context
export function Layout({ children }: LayoutProps) {
  return (
    <AuthProvider>
      <LayoutInner>{children}</LayoutInner>
    </AuthProvider>
  );
}

