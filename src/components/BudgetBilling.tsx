'use client';

import { useState } from 'react';
import { useData } from '@/hooks/useData';
import { useAuth } from '@/hooks/useAuth';
import { BudgetItem, BudgetLineItem } from '@/lib/types';
import { AmountDisplay } from './AmountDisplay';
import { EmptyState } from './EmptyState';
import { ConfirmModal } from './ConfirmModal';
import { Toast } from './Toast';
import { Wallet, Plus, Trash2, Edit, ChevronDown, ChevronUp, Package } from 'lucide-react';

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function BudgetBilling() {
  const {
    budgetItems,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    addBudgetLineItem,
    deleteBudgetLineItem,
    totals
  } = useData();
  const { isAdmin } = useAuth();

  const [showForm, setShowForm] = useState(false);
  const [editingBudget, setEditingBudget] = useState<string | null>(null);
  const [expandedBudgets, setExpandedBudgets] = useState<Set<string>>(new Set());
  const [showLineItemForm, setShowLineItemForm] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLineItemId, setDeleteLineItemId] = useState<{ budgetId: string; lineItemId: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [formData, setFormData] = useState({
    topic: '',
    description: '',
    estimatedAmount: '',
    date: new Date().toISOString().split('T')[0],
  });

  const [lineItemFormData, setLineItemFormData] = useState({
    itemName: '',
    quantity: '',
    unitPrice: '',
  });

  const toggleBudgetExpand = (budgetId: string) => {
    setExpandedBudgets((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(budgetId)) {
        newSet.delete(budgetId);
      } else {
        newSet.add(budgetId);
      }
      return newSet;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.topic || !formData.description || !formData.estimatedAmount) return;

    try {
      const budgetData = {
        topic: formData.topic,
        description: formData.description,
        estimatedAmount: parseFloat(formData.estimatedAmount),
        date: formData.date,
        lineItems: [],
      };

      if (editingBudget) {
        const existingBudget = budgetItems.find((b) => b.id === editingBudget);
        if (existingBudget) {
          await updateBudgetItem(editingBudget, { ...budgetData, lineItems: existingBudget.lineItems || [] });
          setToast({ message: 'Budget updated successfully!', type: 'success' });
        }
        setEditingBudget(null);
      } else {
        await addBudgetItem(budgetData);
        setToast({ message: 'Budget created successfully!', type: 'success' });
      }

      setFormData({
        topic: '',
        description: '',
        estimatedAmount: '',
        date: new Date().toISOString().split('T')[0],
      });
      setShowForm(false);
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error processing budget', type: 'error' });
    }
  };

  const handleEditBudget = (budget: BudgetItem) => {
    setFormData({
      topic: budget.topic,
      description: budget.description,
      estimatedAmount: budget.estimatedAmount.toString(),
      date: budget.date,
    });
    setEditingBudget(budget.id);
    setShowForm(true);
  };

  const handleAddLineItem = async (e: React.FormEvent, budgetId: string) => {
    e.preventDefault();
    if (!lineItemFormData.itemName || !lineItemFormData.quantity || !lineItemFormData.unitPrice) return;

    try {
      await addBudgetLineItem(budgetId, {
        itemName: lineItemFormData.itemName,
        quantity: parseFloat(lineItemFormData.quantity),
        unitPrice: parseFloat(lineItemFormData.unitPrice),
        budgetId: budgetId,
      });

      setLineItemFormData({
        itemName: '',
        quantity: '',
        unitPrice: '',
      });
      setShowLineItemForm(null);
      setToast({ message: 'Item added successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error adding line item', type: 'error' });
    }
  };

  const handleDeleteBudget = async () => {
    if (!deleteId) return;
    try {
      await deleteBudgetItem(deleteId);
      setDeleteId(null);
      setToast({ message: 'Budget deleted successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error deleting budget', type: 'error' });
    }
  };

  const handleDeleteLineItem = async () => {
    if (!deleteLineItemId) return;
    try {
      await deleteBudgetLineItem(deleteLineItemId.budgetId, deleteLineItemId.lineItemId);
      setDeleteLineItemId(null);
      setToast({ message: 'Item deleted successfully!', type: 'success' });
    } catch (error) {
      setToast({ message: error instanceof Error ? error.message : 'Error deleting item', type: 'error' });
    }
  };

  const getBudgetTotal = (budget: BudgetItem) => {
    return (budget.lineItems || []).reduce((sum: number, item: BudgetLineItem) => sum + item.total, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-ink-900">Budget Billing</h1>
          <p className="text-ink-500 mt-1">Manage budget topics and line items</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingBudget(null);
              setFormData({
                topic: '',
                description: '',
                estimatedAmount: '',
                date: new Date().toISOString().split('T')[0],
              });
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Create Budget
          </button>
        )}
      </div>

      {/* Total Budget Card */}
      <div className="bg-gradient-to-r from-ink-700 to-ink-800 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/20 rounded-xl">
            <Wallet className="w-8 h-8" />
          </div>
          <div>
            <p className="text-white/80 text-sm font-medium">Total Budget Expenses</p>
            <p className="text-4xl font-bold">
              <AmountDisplay amount={totals.totalBudgetExpenses} size="xl" className="text-white" />
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Budget Form */}
      {showForm && isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 p-6">
          <h2 className="text-lg font-semibold text-ink-900 mb-4">
            {editingBudget ? 'Edit Budget' : 'Create New Budget'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Budget Topic</label>
              <input
                type="text"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                placeholder="e.g., Decoration Budget"
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Description</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g., Stage and venue decoration items"
                className="w-full px-4 py-2.5 rounded-xl border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Estimated Amount (LKR)</label>
              <input
                type="number"
                value={formData.estimatedAmount}
                onChange={(e) => setFormData({ ...formData, estimatedAmount: e.target.value })}
                placeholder="15000"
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
            <div className="md:col-span-2 flex justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingBudget(null);
                }}
                className="px-4 py-2 rounded-xl bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors"
              >
                {editingBudget ? 'Update Budget' : 'Create Budget'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Budget Items */}
      {budgetItems.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-ink-100 overflow-hidden">
          <EmptyState icon="💰" message="No budgets yet. Create the first one above!" />
        </div>
      ) : (
        <div className="space-y-4">
          {budgetItems.map((budget) => {
            const isExpanded = expandedBudgets.has(budget.id);
            const actualTotal = getBudgetTotal(budget);
            const variance = actualTotal - budget.estimatedAmount;
            const isOverBudget = variance > 0;

            return (
              <div key={budget.id} className="bg-white rounded-2xl shadow-sm border border-ink-100 overflow-hidden">
                {/* Budget Header */}
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-ink-900">{budget.topic}</h3>
                        <span className="text-sm text-ink-500">{formatDate(budget.date)}</span>
                      </div>
                      <p className="text-ink-600 mb-3">{budget.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-cream-200 rounded-xl p-3">
                          <p className="text-xs text-ink-500 mb-1">Estimated Amount</p>
                          <p className="font-semibold text-ink-900">
                            <AmountDisplay amount={budget.estimatedAmount} />
                          </p>
                        </div>
                        <div className="bg-saffron-50 rounded-xl p-3">
                          <p className="text-xs text-ink-500 mb-1">Actual Total</p>
                          <p className="font-semibold text-saffron-600">
                            <AmountDisplay amount={actualTotal} />
                          </p>
                        </div>
                        <div className={`rounded-xl p-3 ${isOverBudget ? 'bg-red-50' : 'bg-forest-50'}`}>
                          <p className="text-xs text-ink-500 mb-1">Variance</p>
                          <p className={`font-semibold ${isOverBudget ? 'text-red-600' : 'text-forest-600'}`}>
                            {isOverBudget ? '+' : ''}<AmountDisplay amount={variance} />
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      {isAdmin && (
                        <>
                          <button
                            onClick={() => handleEditBudget(budget)}
                            className="p-2 text-ink-400 hover:text-saffron-600 hover:bg-saffron-50 rounded-lg transition-colors"
                            title="Edit budget"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(budget.id)}
                            className="p-2 text-ink-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete budget"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => toggleBudgetExpand(budget.id)}
                        className="p-2 text-ink-400 hover:text-ink-700 hover:bg-ink-50 rounded-lg transition-colors"
                      >
                        {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {/* Add Item Button */}
                  {isExpanded && isAdmin && (
                    <div className="mt-4">
                      {showLineItemForm !== budget.id ? (
                        <button
                          onClick={() => setShowLineItemForm(budget.id)}
                          className="flex items-center gap-2 px-4 py-2 text-sm bg-saffron-50 text-saffron-600 hover:bg-saffron-100 rounded-lg transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                          Add Item
                        </button>
                      ) : (
                        <div className="bg-cream-200 rounded-xl p-4">
                          <h4 className="text-sm font-semibold text-ink-900 mb-3">Add New Item</h4>
                          <form onSubmit={(e) => handleAddLineItem(e, budget.id)} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div>
                              <label className="block text-xs font-medium text-ink-700 mb-1">Item Name</label>
                              <input
                                type="text"
                                value={lineItemFormData.itemName}
                                onChange={(e) => setLineItemFormData({ ...lineItemFormData, itemName: e.target.value })}
                                placeholder="e.g., Tent"
                                className="w-full px-3 py-2 text-sm rounded-lg border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-ink-700 mb-1">Quantity</label>
                              <input
                                type="number"
                                value={lineItemFormData.quantity}
                                onChange={(e) => setLineItemFormData({ ...lineItemFormData, quantity: e.target.value })}
                                placeholder="1"
                                min="0"
                                step="0.01"
                                className="w-full px-3 py-2 text-sm rounded-lg border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                                required
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-ink-700 mb-1">Unit Price (LKR)</label>
                              <input
                                type="number"
                                value={lineItemFormData.unitPrice}
                                onChange={(e) => setLineItemFormData({ ...lineItemFormData, unitPrice: e.target.value })}
                                placeholder="3500"
                                min="0"
                                step="0.01"
                                className="w-full px-3 py-2 text-sm rounded-lg border border-ink-200 focus:border-saffron-500 focus:ring-2 focus:ring-saffron-500/20 outline-none transition-all"
                                required
                              />
                            </div>
                            <div className="flex items-end gap-2">
                              <button
                                type="submit"
                                className="flex-1 px-4 py-2 text-sm rounded-lg bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors"
                              >
                                Add
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowLineItemForm(null);
                                  setLineItemFormData({ itemName: '', quantity: '', unitPrice: '' });
                                }}
                                className="px-4 py-2 text-sm rounded-lg bg-ink-100 text-ink-700 font-medium hover:bg-ink-200 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </form>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Line Items Table */}
                {isExpanded && (budget.lineItems || []).length > 0 && (
                  <div className="border-t border-ink-100">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-cream-300">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-ink-700">#</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-ink-700">Item Name</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-ink-700">Quantity</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-ink-700">Unit Price</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-ink-700">Total</th>
                            {isAdmin && <th className="px-6 py-3 text-center text-xs font-semibold text-ink-700">Actions</th>}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ink-100">
                          {(budget.lineItems || []).map((item, index) => (
                            <tr key={item.id} className="hover:bg-cream-200 transition-colors">
                              <td className="px-6 py-3 text-sm text-ink-500">{index + 1}</td>
                              <td className="px-6 py-3 text-sm font-medium text-ink-900 flex items-center gap-2">
                                <Package className="w-4 h-4 text-ink-400" />
                                {item.itemName}
                              </td>
                              <td className="px-6 py-3 text-sm text-ink-700 text-right">{item.quantity}</td>
                              <td className="px-6 py-3 text-sm text-ink-700 text-right">
                                <AmountDisplay amount={item.unitPrice} />
                              </td>
                              <td className="px-6 py-3 text-sm font-semibold text-saffron-600 text-right">
                                <AmountDisplay amount={item.total} />
                              </td>
                              {isAdmin && (
                                <td className="px-6 py-3 text-center">
                                  <button
                                    onClick={() => setDeleteLineItemId({ budgetId: budget.id, lineItemId: item.id })}
                                    className="p-1.5 text-ink-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete item"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {isExpanded && (budget.lineItems || []).length === 0 && (
                  <div className="border-t border-ink-100 p-8 text-center text-ink-400">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No items added yet. Click "Add Item" to get started.</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Budget Modal */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Budget"
        message="Are you sure you want to delete this budget and all its line items? This action cannot be undone."
        onConfirm={handleDeleteBudget}
        onCancel={() => setDeleteId(null)}
      />

      {/* Delete Line Item Modal */}
      <ConfirmModal
        isOpen={!!deleteLineItemId}
        title="Delete Item"
        message="Are you sure you want to delete this line item? This action cannot be undone."
        onConfirm={handleDeleteLineItem}
        onCancel={() => setDeleteLineItemId(null)}
      />

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

