'use client';

import { useState, useMemo } from 'react';
import { useData } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { AmountDisplay } from './AmountDisplay';
import { EmptyState } from './EmptyState';
import { ConfirmModal } from './ConfirmModal';
import { Toast } from './Toast';
import { UtensilsCrossed, Plus, Trash2, Filter, Edit2 } from 'lucide-react';

const FOOD_CATEGORIES = ['Ingredients', 'Cooking Gas', 'Utensils', 'Other'];
const UNITS = ['kg', 'g', 'liters', 'ml', 'packets', 'units', 'boxes', 'pieces'];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function FoodBilling() {
  const { foodItems, addFoodItem, updateFoodItem, deleteFoodItem } = useData();
  const { isAdmin } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [formData, setFormData] = useState({
    itemName: '',
    quantity: '',
    unit: 'kg',
    unitPrice: '',
    category: 'Ingredients',
    date: new Date().toISOString().split('T')[0],
  });

  const filteredItems = useMemo(() => {
    if (!categoryFilter) return foodItems;
    return foodItems.filter((item) => item.category === categoryFilter);
  }, [foodItems, categoryFilter]);

  const totalAmount = filteredItems.reduce((sum, item) => sum + item.total, 0);

  const calculatedTotal = useMemo(() => {
    const qty = parseFloat(formData.quantity) || 0;
    const price = parseFloat(formData.unitPrice) || 0;
    return qty * price;
  }, [formData.quantity, formData.unitPrice]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.itemName || !formData.quantity || !formData.unitPrice) return;

    try {
      if (editingId) {
        await updateFoodItem(editingId, {
          itemName: formData.itemName,
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          unitPrice: parseFloat(formData.unitPrice),
          category: formData.category,
          date: formData.date,
        });
        setToast({ message: 'Food expense updated successfully!', type: 'success' });
        setEditingId(null);
      } else {
        await addFoodItem({
          itemName: formData.itemName,
          quantity: parseFloat(formData.quantity),
          unit: formData.unit,
          unitPrice: parseFloat(formData.unitPrice),
          category: formData.category,
          date: formData.date,
        });
        setToast({ message: 'Food expense added successfully!', type: 'success' });
      }

      setFormData({
        itemName: '',
        quantity: '',
        unit: 'kg',
        unitPrice: '',
        category: 'Ingredients',
        date: new Date().toISOString().split('T')[0],
      });
      setShowForm(false);
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error processing food expense', type: 'error' });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteFoodItem(deleteId);
      setDeleteId(null);
      setToast({ message: 'Food expense deleted successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error deleting food expense', type: 'error' });
    }
  };

  const handleEdit = (item: typeof foodItems[0]) => {
    setFormData({
      itemName: item.itemName,
      quantity: item.quantity.toString(),
      unit: item.unit,
      unitPrice: item.unitPrice.toString(),
      category: item.category,
      date: item.date,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setFormData({
      itemName: '',
      quantity: '',
      unit: 'kg',
      unitPrice: '',
      category: 'Ingredients',
      date: new Date().toISOString().split('T')[0],
    });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink-900">Food Billing</h1>
          <p className="text-ink-500 mt-1">Track food and ingredient expenses</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Add Item
          </button>
        )}
      </div>

      {/* Total Food Expenses Card */}
      <div className="bg-gradient-to-r from-saffron-500 to-saffron-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <UtensilsCrossed className="w-8 h-8" />
          </div>
          <div>
            <p className="text-white/80 text-sm font-medium">Total Food Expenses</p>
            <p className="text-4xl font-bold">
              <AmountDisplay amount={totalAmount} size="xl" className="text-white" />
            </p>
          </div>
        </div>
      </div>

      {/* Add Food Item Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6">
          <h2 className="text-lg font-semibold text-ink-900 mb-4">{editingId ? 'Edit Food Expense' : 'Add Food Expense'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Item Name</label>
              <input
                type="text"
                value={formData.itemName}
                onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                placeholder="e.g., Noodles"
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all bg-white"
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Quantity</label>
              <input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="10"
                min="0"
                step="0.01"
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Unit</label>
              <select
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all bg-white"
              >
                {UNITS.map((unit) => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Unit Price (LKR)</label>
              <input
                type="number"
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                placeholder="180"
                min="0"
                step="0.01"
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div className="md:col-span-2 lg:col-span-3">
              <div className="bg-cream-200 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ink-600">Calculated Total:</span>
                  <AmountDisplay amount={calculatedTotal} size="lg" className="text-saffron-600" />
                </div>
              </div>
            </div>
            <div className="md:col-span-2 lg:col-span-3 flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors"
              >
                {editingId ? 'Update Item' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-5 h-5 text-ink-400" />
        <span className="text-sm text-ink-600">Filter:</span>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setCategoryFilter(null)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              !categoryFilter
                ? 'bg-saffron-500 text-white'
                : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
            }`}
          >
            All
          </button>
          {FOOD_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-saffron-500 text-white'
                  : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Food Items Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-ink-100 overflow-hidden">
        {filteredItems.length === 0 ? (
          <EmptyState icon="🥢" message="No food expenses yet. Add the first one above!" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-cream-300 border-b border-ink-100">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink-700">#</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink-700">Item</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink-700">Category</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-ink-700">Qty</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink-700">Unit</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-ink-700">Unit Price</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold text-ink-700">Total</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-ink-700">Date</th>
                    {isAdmin && <th className="px-4 py-3 text-center text-sm font-semibold text-ink-700">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {filteredItems.map((item, index) => (
                    <tr key={item.id} className="hover:bg-cream-200 transition-colors">
                      <td className="px-4 py-3 text-sm text-ink-500">{index + 1}</td>
                      <td className="px-4 py-3 font-medium text-ink-900">{item.itemName}</td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-saffron-100 text-saffron-700 rounded-lg text-xs font-medium">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-ink-700">{item.quantity}</td>
                      <td className="px-4 py-3 text-sm text-ink-500">{item.unit}</td>
                      <td className="px-4 py-3 text-right text-sm">
                        <AmountDisplay amount={item.unitPrice} size="sm" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <AmountDisplay amount={item.total} className="text-saffron-600" />
                      </td>
                      <td className="px-4 py-3 text-sm text-ink-500">{formatDate(item.date)}</td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-center">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className="p-2 text-ink-400 hover:text-saffron-600 hover:bg-saffron-50 rounded-lg transition-colors"
                              title="Edit item"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeleteId(item.id)}
                              className="p-2 text-ink-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Total Footer */}
            <div className="bg-saffron-500 px-4 py-4 flex items-center justify-between">
              <span className="font-medium text-white">Total Food Expenses</span>
              <AmountDisplay amount={totalAmount} size="lg" className="text-white font-bold" />
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Food Expense"
        message="Are you sure you want to delete this food expense entry? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
