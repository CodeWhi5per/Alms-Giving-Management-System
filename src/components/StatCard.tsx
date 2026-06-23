import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
  trend?: 'up' | 'down';
  trendValue?: string;
  color?: 'saffron' | 'forest' | 'gold' | 'ink' | 'purple' | 'blue';
}

export function StatCard({ icon, label, value, trend, trendValue, color = 'saffron' }: StatCardProps) {
  const colorClasses = {
    saffron: {
      gradient: 'from-saffron-500 to-gold-500',
      bg: 'bg-gradient-to-br from-saffron-50 to-gold-50',
      text: 'text-saffron-600',
      iconBg: 'bg-gradient-to-br from-saffron-500 to-gold-500',
    },
    forest: {
      gradient: 'from-forest-600 to-emerald-600',
      bg: 'bg-gradient-to-br from-forest-50 to-emerald-50',
      text: 'text-forest-700',
      iconBg: 'bg-gradient-to-br from-forest-600 to-emerald-600',
    },
    gold: {
      gradient: 'from-gold-500 to-amber-500',
      bg: 'bg-gradient-to-br from-gold-50 to-amber-50',
      text: 'text-gold-700',
      iconBg: 'bg-gradient-to-br from-gold-500 to-amber-500',
    },
    ink: {
      gradient: 'from-ink-700 to-ink-900',
      bg: 'bg-gradient-to-br from-ink-50 to-ink-100',
      text: 'text-ink-800',
      iconBg: 'bg-gradient-to-br from-ink-700 to-ink-900',
    },
    purple: {
      gradient: 'from-purple-500 to-pink-500',
      bg: 'bg-gradient-to-br from-purple-50 to-pink-50',
      text: 'text-purple-700',
      iconBg: 'bg-gradient-to-br from-purple-500 to-pink-500',
    },
    blue: {
      gradient: 'from-blue-500 to-indigo-500',
      bg: 'bg-gradient-to-br from-blue-50 to-indigo-50',
      text: 'text-blue-700',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-500',
    },
  };

  const colors = colorClasses[color];

  return (
    <div className="group relative bg-white rounded-3xl shadow-soft border border-white/50 p-6 hover:shadow-soft-lg transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Background Pattern */}
      <div className={`absolute inset-0 ${colors.bg} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>

      {/* Shimmer Effect */}
      <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100"></div>

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-ink-500 text-sm font-semibold uppercase tracking-wider mb-2">{label}</p>
            <p className="text-ink-900 text-3xl font-bold count-up">{value}</p>
          </div>
          <div className={`p-3.5 rounded-2xl ${colors.iconBg} shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
            <div className="text-white">
              {icon}
            </div>
          </div>
        </div>

        {trend && trendValue && (
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${
            trend === 'up' ? 'bg-forest-100 text-forest-700' : 'bg-red-100 text-red-700'
          }`}>
            {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {trendValue}
          </div>
        )}
      </div>
    </div>
  );
}
