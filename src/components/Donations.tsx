'use client';

import { useState, useMemo, useEffect } from 'react';
import { useData } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { AmountDisplay } from './AmountDisplay';
import { EmptyState } from './EmptyState';
import { ConfirmModal } from './ConfirmModal';
import { Toast } from './Toast';
import { Heart, Plus, Search, Trash2, SortAsc, SortDesc, CheckCircle2, Clock, Edit2, Lock, Unlock } from 'lucide-react';

type SortField = 'amount' | 'date';
type SortOrder = 'asc' | 'desc';
type FilterStatus = 'all' | 'collected' | 'pending';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function Donations() {
  const { donations, addDonation, updateDonation, deleteDonation, toggleDonationCollected, totals } = useData();
  const { isAdmin } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [paymentStatusLocked, setPaymentStatusLocked] = useState(false);

  useEffect(() => {
    // Load payment status lock state from localStorage
    const storedLockState = localStorage.getItem('donationPaymentStatusLocked');
    if (storedLockState !== null) {
      setPaymentStatusLocked(JSON.parse(storedLockState));
    }
  }, []);

  useEffect(() => {
    // Save payment status lock state to localStorage
    localStorage.setItem('donationPaymentStatusLocked', JSON.stringify(paymentStatusLocked));
  }, [paymentStatusLocked]);

  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    collected: false,
    date: new Date().toISOString().split('T')[0],
  });

  const filteredAndSortedDonations = useMemo(() => {
    let filtered = donations.filter((d) =>
      d.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Apply status filter
    if (filterStatus === 'collected') {
      filtered = filtered.filter(d => d.collected);
    } else if (filterStatus === 'pending') {
      filtered = filtered.filter(d => !d.collected);
    }

    return filtered.sort((a, b) => {
      if (sortField === 'amount') {
        return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount;
      }
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [donations, searchTerm, sortField, sortOrder, filterStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.amount) return;

    try {
      if (editingId) {
        await updateDonation(editingId, {
          name: formData.name,
          amount: parseFloat(formData.amount),
          collected: formData.collected,
          date: formData.date,
        });
        setToast({ message: 'Donation updated successfully!', type: 'success' });
        setEditingId(null);
      } else {
        await addDonation({
          name: formData.name,
          amount: parseFloat(formData.amount),
          collected: formData.collected,
          date: formData.date,
        });
        setToast({ message: 'Donation added successfully!', type: 'success' });
      }

      setFormData({
        name: '',
        amount: '',
        collected: false,
        date: new Date().toISOString().split('T')[0],
      });
      setShowForm(false);
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error processing donation', type: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteDonation(deleteId);
      setDeleteId(null);
      setToast({ message: 'Donation deleted successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error deleting donation', type: 'error' });
    }
  };

  const handleToggleCollected = async (id: string) => {
    if (paymentStatusLocked) {
      setToast({ message: 'Payment status editing is currently locked!', type: 'error' });
      return;
    }
    try {
      await toggleDonationCollected(id);
      setToast({ message: 'Payment status updated!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error updating status', type: 'error' });
    }
  };

  const handleEdit = (donation: typeof donations[0]) => {
    setFormData({
      name: donation.name,
      amount: donation.amount.toString(),
      collected: donation.collected,
      date: donation.date,
    });
    setEditingId(donation.id);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setFormData({
      name: '',
      amount: '',
      collected: false,
      date: new Date().toISOString().split('T')[0],
    });
    setEditingId(null);
    setShowForm(false);
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-ink-900 mb-2">Donations</h1>
          <p className="text-ink-600 text-lg">Track all donations and payment status</p>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <>
              <button
                onClick={() => setPaymentStatusLocked(!paymentStatusLocked)}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl font-semibold transition-all duration-300 hover:scale-105 ${
                  paymentStatusLocked
                    ? 'bg-red-500 text-white shadow-lg hover:shadow-red-500/50'
                    : 'bg-gray-200 text-gray-700 shadow-md hover:shadow-gray-400/50'
                }`}
                title={paymentStatusLocked ? 'Payment status editing is locked' : 'Click to lock payment status editing'}
              >
                {paymentStatusLocked ? (
                  <>
                    <Lock className="w-5 h-5" />
                    Status Locked
                  </>
                ) : (
                  <>
                    <Unlock className="w-5 h-5" />
                    Status Unlocked
                  </>
                )}
              </button>
              <button
                onClick={() => setShowForm(!showForm)}
                className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-saffron-500 to-gold-500 text-white font-semibold hover:shadow-glow transition-all duration-300 hover:scale-105"
              >
                <Plus className="w-5 h-5" />
                Add Donation
              </button>
            </>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass bg-gradient-to-br from-forest-50 to-emerald-50 rounded-3xl shadow-soft-lg border border-forest-200/50 p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-forest-500 to-emerald-500 rounded-2xl shadow-lg">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-forest-700 text-sm font-semibold uppercase tracking-wider mb-1">Collected</p>
              <p className="text-3xl font-bold text-forest-900">
                <AmountDisplay amount={totals.totalCollectedDonations} />
              </p>
              <p className="text-xs text-forest-600 mt-1">{totals.collectedDonorCount} donors</p>
            </div>
          </div>
        </div>

        <div className="glass bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl shadow-soft-lg border border-amber-200/50 p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl shadow-lg">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-amber-700 text-sm font-semibold uppercase tracking-wider mb-1">Pending</p>
              <p className="text-3xl font-bold text-amber-900">
                <AmountDisplay amount={totals.totalPendingDonations} />
              </p>
              <p className="text-xs text-amber-600 mt-1">{totals.pendingDonorCount} donors</p>
            </div>
          </div>
        </div>

        <div className="glass bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl shadow-soft-lg border border-purple-200/50 p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg">
              <Heart className="w-8 h-8 text-white" />
            </div>
            <div>
              <p className="text-purple-700 text-sm font-semibold uppercase tracking-wider mb-1">Total</p>
              <p className="text-3xl font-bold text-purple-900">
                <AmountDisplay amount={totals.totalDonations} />
              </p>
              <p className="text-xs text-purple-600 mt-1">{totals.donorCount} donors</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Donation Form */}
      {showForm && (
        <div className="glass bg-white/80 rounded-3xl shadow-soft-lg border border-white/50 p-8">
          <h2 className="text-2xl font-bold text-ink-900 mb-6">{editingId ? 'Edit Donation' : 'Add New Donation'}</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ink-700 mb-2">Donor Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Danushka Perera"
                  className="input-modern"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-700 mb-2">Amount (LKR)</label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="5000"
                  min="0"
                  step="0.01"
                  className="input-modern"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink-700 mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="input-modern"
                  required
                />
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={formData.collected}
                      onChange={(e) => setFormData({ ...formData, collected: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-14 h-7 bg-ink-200 rounded-full peer-checked:bg-gradient-to-r peer-checked:from-forest-500 peer-checked:to-emerald-500 transition-all duration-300 peer-focus:ring-4 peer-focus:ring-forest-500/20"></div>
                    <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 peer-checked:translate-x-7"></div>
                  </div>
                  <span className="text-sm font-semibold text-ink-700 group-hover:text-forest-600 transition-colors">
                    Payment Collected
                  </span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-6 py-3 rounded-xl bg-ink-100 text-ink-700 font-semibold hover:bg-ink-200 transition-all duration-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-3 rounded-xl bg-gradient-to-r from-saffron-500 to-gold-500 text-white font-semibold shadow-lg hover:shadow-glow transition-all duration-300 hover:scale-105"
              >
                {editingId ? 'Update Donation' : 'Add Donation'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search and Filter */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by donor name..."
            className="input-modern pl-12"
          />
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-white rounded-xl border border-ink-200 p-1">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                filterStatus === 'all'
                  ? 'bg-gradient-to-r from-saffron-500 to-gold-500 text-white shadow-md'
                  : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              All ({totals.donorCount})
            </button>
            <button
              onClick={() => setFilterStatus('collected')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                filterStatus === 'collected'
                  ? 'bg-gradient-to-r from-forest-500 to-emerald-500 text-white shadow-md'
                  : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              Collected ({totals.collectedDonorCount})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                filterStatus === 'pending'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md'
                  : 'text-ink-600 hover:bg-ink-50'
              }`}
            >
              Pending ({totals.pendingDonorCount})
            </button>
          </div>

          {/* Sort Buttons */}
          <button
            onClick={() => toggleSort('date')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold transition-all duration-300 ${
              sortField === 'date'
                ? 'bg-gradient-to-r from-saffron-500 to-gold-500 text-white border-transparent shadow-md'
                : 'bg-white text-ink-700 border-ink-200 hover:bg-ink-50'
            }`}
          >
            {sortField === 'date' && (sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />)}
            Date
          </button>
          <button
            onClick={() => toggleSort('amount')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-semibold transition-all duration-300 ${
              sortField === 'amount'
                ? 'bg-gradient-to-r from-saffron-500 to-gold-500 text-white border-transparent shadow-md'
                : 'bg-white text-ink-700 border-ink-200 hover:bg-ink-50'
            }`}
          >
            {sortField === 'amount' && (sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />)}
            Amount
          </button>
        </div>
      </div>

      {/* Donations Table */}
      <div className="glass bg-white/80 rounded-3xl shadow-soft-lg border border-white/50 overflow-hidden">
        {filteredAndSortedDonations.length === 0 ? (
          <EmptyState icon="🙏" message="No donations found. Add the first one above!" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-cream-300 to-cream-400 border-b border-ink-100">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-ink-800">#</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-ink-800">Donor Name</th>
                  <th className="px-6 py-4 text-right text-sm font-bold text-ink-800">Amount (LKR)</th>
                  <th className="px-6 py-4 text-center text-sm font-bold text-ink-800">Payment Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-ink-800">Date</th>
                  {isAdmin && <th className="px-6 py-4 text-center text-sm font-bold text-ink-800">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filteredAndSortedDonations.map((donation, index) => (
                  <tr key={donation.id} className="hover:bg-cream-200/50 transition-all duration-200 group">
                    <td className="px-6 py-4 text-sm text-ink-500 font-medium">{index + 1}</td>
                    <td className="px-6 py-4 font-semibold text-ink-900">{donation.name}</td>
                    <td className="px-6 py-4 text-right">
                      <AmountDisplay amount={donation.amount} className="text-forest-600 font-bold" />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center">
                        <button
                          onClick={() => isAdmin && handleToggleCollected(donation.id)}
                          disabled={paymentStatusLocked || !isAdmin}
                          className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all duration-300 ${
                            (paymentStatusLocked || !isAdmin)
                              ? 'opacity-70 cursor-not-allowed'
                              : 'hover:scale-105'
                          } ${
                            donation.collected
                              ? 'bg-gradient-to-r from-forest-500 to-emerald-500 text-white shadow-md hover:shadow-lg'
                              : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md hover:shadow-lg'
                          }`}
                          title={!isAdmin ? 'View only mode' : paymentStatusLocked ? 'Payment status editing is locked' : 'Click to toggle payment status'}
                        >
                          {paymentStatusLocked && isAdmin && <Lock className="w-4 h-4" />}
                          {donation.collected ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              Collected
                            </>
                          ) : (
                            <>
                              <Clock className="w-4 h-4" />
                              Pending
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-ink-600 font-medium">{formatDate(donation.date)}</td>
                    {isAdmin && (
                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(donation)}
                            className="p-2 text-ink-400 hover:text-saffron-600 hover:bg-saffron-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Edit donation"
                          >
                            <Edit2 className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(donation.id)}
                            className="p-2 text-ink-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 hover:scale-110"
                            title="Delete donation"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Donation"
        message="Are you sure you want to delete this donation? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

