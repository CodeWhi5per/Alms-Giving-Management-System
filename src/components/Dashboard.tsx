import { useData } from '../context/DataContext';
import { StatCard } from './StatCard';
import { AmountDisplay } from './AmountDisplay';
import {
  Heart,
  Receipt,
  TrendingUp,
  TrendingDown,
  Users,
  FileText,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { useMemo } from 'react';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function Dashboard() {
  const { donations, foodItems, budgetItems, totals } = useData();

  const recentActivity = useMemo(() => {
    const donationActivities = donations.map((d) => ({
      type: 'donation' as const,
      date: new Date(d.date),
      description: `${d.name} donated`,
      amount: d.amount,
    }));

    const foodActivities = foodItems.map((i) => ({
      type: 'expense' as const,
      date: new Date(i.date),
      description: `Food: ${i.itemName}`,
      amount: i.total,
    }));

    const budgetActivities = budgetItems.map((i) => {
      const budgetTotal = (i.lineItems || []).reduce((sum, item) => sum + item.total, 0);
      return {
        type: 'expense' as const,
        date: new Date(i.date),
        description: `Budget: ${i.topic}`,
        amount: budgetTotal,
      };
    });

    return [...donationActivities, ...foodActivities, ...budgetActivities]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 10);
  }, [donations, foodItems, budgetItems]);

  const topDonors = useMemo(() => {
    return [...donations]
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [donations]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-4xl font-bold text-ink-900 mb-2">Dashboard</h1>
        <p className="text-ink-600 text-lg">Overview of the event</p>
      </div>

      {/* Main Balance Card - Featured */}
      <div className={`relative overflow-hidden rounded-3xl shadow-glow-lg p-8 ${
        totals.netBalance >= 0 
          ? 'bg-gradient-to-br from-forest-600 via-forest-700 to-emerald-800' 
          : 'bg-gradient-to-br from-red-600 via-red-700 to-rose-800'
      } text-white`}>
        {/* Decorative Background */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-white rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-3 bg-white/20 backdrop-blur-sm rounded-2xl">
                  {totals.netBalance >= 0 ? (
                    <ArrowUpRight className="w-8 h-8" />
                  ) : (
                    <ArrowDownRight className="w-8 h-8" />
                  )}
                </div>
                <div>
                  <p className="text-white/90 text-sm font-semibold uppercase tracking-wider">
                    {totals.netBalance >= 0 ? 'Current Surplus' : 'Current Deficit'}
                  </p>
                  <p className="text-white/70 text-xs">As of {new Date().toLocaleDateString('en-GB')}</p>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                {totals.netBalance < 0 && <span className="text-4xl font-bold">-</span>}
                <AmountDisplay amount={Math.abs(totals.netBalance)} size="xl" className="text-white text-5xl font-bold" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 p-6 bg-white/10 backdrop-blur-sm rounded-2xl">
              <div className="text-center sm:text-left">
                <p className="text-white/80 text-xs font-medium mb-1">Total Donations</p>
                <p className="text-2xl font-bold">
                  <AmountDisplay amount={totals.totalDonations} className="text-white" />
                </p>
              </div>
              <div className="hidden sm:block w-px bg-white/20"></div>
              <div className="text-center sm:text-left">
                <p className="text-white/80 text-xs font-medium mb-1">Total Expenses</p>
                <p className="text-2xl font-bold">
                  <AmountDisplay amount={totals.totalExpenses} className="text-white" />
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat Cards - Uniform Grid */}
      <div>
        <h2 className="text-xl font-bold text-ink-900 mb-4">Key Metrics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <StatCard
            icon={<Heart className="w-6 h-6" />}
            label="Total Donations"
            value={new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', notation: 'compact' }).format(totals.totalDonations)}
            color="saffron"
          />
          <StatCard
            icon={<Receipt className="w-6 h-6" />}
            label="Total Expenses"
            value={new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', notation: 'compact' }).format(totals.totalExpenses)}
            color="purple"
          />
          <StatCard
            icon={totals.netBalance >= 0 ? <TrendingUp className="w-6 h-6" /> : <TrendingDown className="w-6 h-6" />}
            label="Net Balance"
            value={new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', notation: 'compact' }).format(Math.abs(totals.netBalance))}
            trend={totals.netBalance >= 0 ? 'up' : 'down'}
            trendValue={totals.netBalance >= 0 ? 'Surplus' : 'Deficit'}
            color={totals.netBalance >= 0 ? 'forest' : 'ink'}
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            label="Total Donors"
            value={totals.donorCount.toString()}
            color="gold"
          />
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            label="Expense Entries"
            value={totals.expenseEntryCount.toString()}
            color="blue"
          />
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="glass bg-white/80 rounded-3xl shadow-soft-lg border border-white/50 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-ink-900">Recent Activity</h2>
            <div className="px-3 py-1.5 bg-saffron-100 text-saffron-700 rounded-full text-xs font-semibold">
              Last 10
            </div>
          </div>
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
            {recentActivity.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-ink-100 to-ink-200 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-ink-400" />
                </div>
                <p className="text-ink-500 font-medium">No activity yet</p>
                <p className="text-ink-400 text-sm mt-1">Start adding donations and expenses</p>
              </div>
            ) : (
              recentActivity.map((activity, index) => (
                <div
                  key={index}
                  className="group flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-cream-100 to-cream-200 hover:from-cream-200 hover:to-cream-300 transition-all duration-300 hover:shadow-soft hover:-translate-y-0.5"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div
                      className={`p-3 rounded-xl shadow-sm ${
                        activity.type === 'donation' 
                          ? 'bg-gradient-to-br from-forest-500 to-emerald-500' 
                          : 'bg-gradient-to-br from-purple-500 to-pink-500'
                      }`}
                    >
                      {activity.type === 'donation' ? (
                        <Heart className="w-5 h-5 text-white" />
                      ) : (
                        <Receipt className="w-5 h-5 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-900 truncate">
                        {activity.description}
                      </p>
                      <p className="text-xs text-ink-500 mt-0.5">
                        {formatDate(activity.date.toISOString())}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <span
                      className={`font-bold text-lg whitespace-nowrap ${
                        activity.type === 'donation' ? 'text-forest-600' : 'text-purple-600'
                      }`}
                    >
                      {activity.type === 'donation' ? '+' : '-'}
                      <AmountDisplay amount={activity.amount} size="sm" />
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Donors */}
        <div className="glass bg-white/80 rounded-3xl shadow-soft-lg border border-white/50 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-ink-900">Top Donors</h2>
            <div className="px-3 py-1.5 bg-gold-100 text-gold-700 rounded-full text-xs font-semibold">
              Top 5
            </div>
          </div>
          <div className="space-y-3">
            {topDonors.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-gold-100 to-gold-200 flex items-center justify-center">
                  <Heart className="w-8 h-8 text-gold-400" />
                </div>
                <p className="text-ink-500 font-medium">No donors yet</p>
                <p className="text-ink-400 text-sm mt-1">Be the first to donate</p>
              </div>
            ) : (
              topDonors.map((donor, index) => (
                <div
                  key={donor.id}
                  className="group flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-cream-100 to-cream-200 hover:from-cream-200 hover:to-cream-300 transition-all duration-300 hover:shadow-soft hover:-translate-y-0.5"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="relative">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white shadow-lg ${
                        index === 0
                          ? 'bg-gradient-to-br from-gold-500 to-amber-500'
                          : index === 1
                          ? 'bg-gradient-to-br from-ink-400 to-ink-500'
                          : index === 2
                          ? 'bg-gradient-to-br from-saffron-400 to-saffron-500'
                          : 'bg-gradient-to-br from-ink-300 to-ink-400'
                      }`}
                    >
                      {index + 1}
                    </div>
                    {index < 3 && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white shadow-sm flex items-center justify-center">
                        <span className="text-xs">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-ink-900 truncate">{donor.name}</p>
                    {donor.note && (
                      <p className="text-xs text-ink-500 truncate mt-0.5">{donor.note}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <AmountDisplay amount={donor.amount} className="text-forest-600 font-bold" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
