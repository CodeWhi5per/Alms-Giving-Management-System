'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Bill } from '@/lib/types';
import { AmountDisplay } from './AmountDisplay';
import { EmptyState } from './EmptyState';
import { ConfirmModal } from './ConfirmModal';
import { Toast } from './Toast';
import {
  Receipt,
  Plus,
  Search,
  Trash2,
  Edit2,
  Upload,
  X,
  Eye,
  Calendar,
  Tag,
  Store,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Download,
  Grid3X3,
  List,
  Filter,
  SortAsc,
  SortDesc,
  ImageIcon,
  FileText,
} from 'lucide-react';

type SortField = 'amount' | 'date' | 'title';
type SortOrder = 'asc' | 'desc';
type ViewMode = 'grid' | 'list';

const CATEGORIES = [
  'Food & Groceries',
  'Equipment',
  'Utilities',
  'Transportation',
  'Decorations',
  'Services',
  'Supplies',
  'Other',
];

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}


export function Bills() {
  const { isAdmin } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [imageZoom, setImageZoom] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    amount: '',
    category: 'Food & Groceries',
    vendor: '',
    billDate: new Date().toISOString().split('T')[0],
    file: null as File | null,
  });

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Fetch bills
  const fetchBills = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bills');
      if (!res.ok) throw new Error('Failed to fetch bills');
      const data = await res.json();
      setBills(data);
    } catch (err) {
      setToast({ message: 'Failed to load bills', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBills();
  }, [fetchBills]);

  // Calculate totals
  const totals = useMemo(() => {
    const total = bills.reduce((sum, b) => sum + b.amount, 0);
    const byCategory = bills.reduce((acc, b) => {
      acc[b.category] = (acc[b.category] || 0) + b.amount;
      return acc;
    }, {} as Record<string, number>);
    return { total, byCategory, count: bills.length };
  }, [bills]);

  const filteredAndSortedBills = useMemo(() => {
    let filtered = bills.filter((b) =>
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.vendor && b.vendor.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (b.description && b.description.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (filterCategory !== 'all') {
      filtered = filtered.filter(b => b.category === filterCategory);
    }

    return filtered.sort((a, b) => {
      if (sortField === 'amount') {
        return sortOrder === 'asc' ? a.amount - b.amount : b.amount - a.amount;
      }
      if (sortField === 'title') {
        return sortOrder === 'asc'
          ? a.title.localeCompare(b.title)
          : b.title.localeCompare(a.title);
      }
      const dateA = new Date(a.billDate).getTime();
      const dateB = new Date(b.billDate).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }, [bills, searchTerm, sortField, sortOrder, filterCategory]);

  // Handle file change
  const handleFileChange = (file: File | null) => {
    if (file) {
      if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
        setToast({ message: 'Please upload an image or PDF file', type: 'error' });
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setToast({ message: 'File size must be less than 10MB', type: 'error' });
        return;
      }
      setFormData({ ...formData, file });
      if (file.type.startsWith('image/')) {
        setPreviewUrl(URL.createObjectURL(file));
      } else {
        setPreviewUrl(null);
      }
    }
  };

  // Handle drag and drop
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || !formData.category || !formData.billDate) {
      setToast({ message: 'Please fill in all required fields', type: 'error' });
      return;
    }

    if (!editingId && !formData.file) {
      setToast({ message: 'Please upload a bill image', type: 'error' });
      return;
    }

    try {
      setUploading(true);

      if (editingId) {
        // Update bill (without changing image)
        const res = await fetch(`/api/bills/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            amount: parseFloat(formData.amount),
            category: formData.category,
            vendor: formData.vendor,
            billDate: formData.billDate,
          }),
        });

        if (!res.ok) throw new Error('Failed to update bill');
        setToast({ message: 'Bill updated successfully!', type: 'success' });
        setEditingId(null);
      } else {
        // Create new bill with file
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('description', formData.description);
        submitData.append('amount', formData.amount);
        submitData.append('category', formData.category);
        submitData.append('vendor', formData.vendor);
        submitData.append('billDate', formData.billDate);
        submitData.append('file', formData.file!);

        const res = await fetch('/api/bills', {
          method: 'POST',
          body: submitData,
        });

        if (!res.ok) throw new Error('Failed to create bill');
        setToast({ message: 'Bill uploaded successfully!', type: 'success' });
      }

      await fetchBills();
      resetForm();
    } catch (err) {
      setToast({ message: 'Failed to save bill', type: 'error' });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const res = await fetch(`/api/bills/${deleteId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete bill');
      await fetchBills();
      setToast({ message: 'Bill deleted successfully!', type: 'success' });
    } catch (err) {
      setToast({ message: 'Failed to delete bill', type: 'error' });
    } finally {
      setDeleteId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      amount: '',
      category: 'Food & Groceries',
      vendor: '',
      billDate: new Date().toISOString().split('T')[0],
      file: null,
    });
    setPreviewUrl(null);
    setShowForm(false);
    setEditingId(null);
  };

  const startEdit = (bill: Bill) => {
    setFormData({
      title: bill.title,
      description: bill.description || '',
      amount: bill.amount.toString(),
      category: bill.category,
      vendor: bill.vendor || '',
      billDate: bill.billDate.split('T')[0],
      file: null,
    });
    setEditingId(bill.id);
    setShowForm(true);
  };

  // Navigate bills in viewer
  const navigateBill = (direction: 'prev' | 'next') => {
    if (!selectedBill) return;
    const currentIndex = filteredAndSortedBills.findIndex(b => b.id === selectedBill.id);
    const newIndex = direction === 'prev'
      ? (currentIndex - 1 + filteredAndSortedBills.length) % filteredAndSortedBills.length
      : (currentIndex + 1) % filteredAndSortedBills.length;
    setSelectedBill(filteredAndSortedBills[newIndex]);
    setImageZoom(1);
  };

  // Download bill image
  const downloadBill = async (bill: Bill) => {
    try {
      const response = await fetch(bill.imagePath);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${bill.title}-${bill.billDate}${bill.imagePath.substring(bill.imagePath.lastIndexOf('.'))}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setToast({ message: 'Failed to download bill', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-saffron-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl shadow-lg">
              <Receipt className="w-8 h-8 text-white" />
            </div>
            Bills
          </h1>
          <p className="text-ink-500 mt-2">Upload and manage your bills and receipts</p>
        </div>
        {isAdmin && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
          >
            <Plus className="w-5 h-5" />
            Upload Bill
          </button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-5 border border-violet-200/50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl">
              <Receipt className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-ink-500 font-medium">Total Bills</p>
              <p className="text-2xl font-bold text-ink-900">{totals.count}</p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 border border-emerald-200/50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-ink-500 font-medium">Total Amount</p>
              <p className="text-2xl font-bold text-ink-900">
                <AmountDisplay amount={totals.total} />
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 border border-amber-200/50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl">
              <Tag className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-ink-500 font-medium">Categories</p>
              <p className="text-2xl font-bold text-ink-900">
                {Object.keys(totals.byCategory).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Form Modal */}
      {showForm && isAdmin && (
        <div className="fixed inset-0 bg-ink-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in">
            <div className="p-6 border-b border-ink-100">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-ink-900">
                  {editingId ? 'Edit Bill' : 'Upload New Bill'}
                </h2>
                <button
                  onClick={resetForm}
                  className="p-2 hover:bg-ink-100 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6 text-ink-500" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* File Upload Area */}
              {!editingId && (
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300 ${
                    dragActive
                      ? 'border-violet-500 bg-violet-50'
                      : 'border-ink-200 hover:border-violet-400 hover:bg-violet-50/50'
                  }`}
                >
                  {previewUrl ? (
                    <div className="relative">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="max-h-48 mx-auto rounded-xl shadow-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, file: null });
                          setPreviewUrl(null);
                        }}
                        className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : formData.file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText className="w-12 h-12 text-violet-500" />
                      <div className="text-left">
                        <p className="font-semibold text-ink-900">{formData.file.name}</p>
                        <p className="text-sm text-ink-500">
                          {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, file: null })}
                        className="p-2 hover:bg-red-100 rounded-xl transition-colors"
                      >
                        <X className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 mx-auto text-ink-300 mb-4" />
                      <p className="text-lg font-medium text-ink-700 mb-2">
                        Drag and drop your bill here
                      </p>
                      <p className="text-sm text-ink-500 mb-4">or click to browse</p>
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-700 rounded-xl text-sm font-medium">
                        <ImageIcon className="w-4 h-4" />
                        JPG, PNG, PDF up to 10MB
                      </span>
                    </>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Title */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Bill Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Grocery Purchase"
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
                    required
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Amount (LKR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Category *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
                    required
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Vendor */}
                <div>
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Vendor / Store
                  </label>
                  <input
                    type="text"
                    value={formData.vendor}
                    onChange={(e) => setFormData({ ...formData, vendor: e.target.value })}
                    placeholder="e.g., Keells Super"
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Bill Date *
                  </label>
                  <input
                    type="date"
                    value={formData.billDate}
                    onChange={(e) => setFormData({ ...formData, billDate: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
                    required
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-ink-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Additional notes about this bill..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none resize-none"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-6 py-3 border border-ink-200 text-ink-700 rounded-xl font-semibold hover:bg-ink-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      {editingId ? 'Update Bill' : 'Upload Bill'}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filters and Search */}
      <div className="glass rounded-2xl p-4 border border-white/20">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-400" />
            <input
              type="text"
              placeholder="Search bills by title, vendor, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-ink-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none bg-white"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <select
              value={sortField}
              onChange={(e) => setSortField(e.target.value as SortField)}
              className="px-4 py-3 rounded-xl border border-ink-200 focus:border-violet-500 focus:ring-2 focus:ring-violet-200 transition-all outline-none bg-white"
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="title">Title</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="p-3 rounded-xl border border-ink-200 hover:bg-ink-50 transition-colors"
            >
              {sortOrder === 'asc' ? (
                <SortAsc className="w-5 h-5 text-ink-600" />
              ) : (
                <SortDesc className="w-5 h-5 text-ink-600" />
              )}
            </button>
          </div>

          {/* View Mode Toggle */}
          <div className="flex rounded-xl border border-ink-200 overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-3 transition-colors ${
                viewMode === 'grid' ? 'bg-violet-500 text-white' : 'bg-white text-ink-600 hover:bg-ink-50'
              }`}
            >
              <Grid3X3 className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-3 transition-colors ${
                viewMode === 'list' ? 'bg-violet-500 text-white' : 'bg-white text-ink-600 hover:bg-ink-50'
              }`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bills Display */}
      {filteredAndSortedBills.length === 0 ? (
        <EmptyState
          icon={<Receipt className="w-16 h-16" />}
          message={searchTerm || filterCategory !== 'all'
            ? "No bills found. Try adjusting your search or filters."
            : "No bills uploaded yet. Upload your first bill to get started."
          }
          action={{
            label: "Upload Bill",
            onClick: () => setShowForm(true)
          }}
        />
      ) : viewMode === 'grid' ? (
        /* Grid View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedBills.map((bill) => (
            <div
              key={bill.id}
              className="group glass rounded-2xl overflow-hidden border border-white/20 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Image Container */}
              <div
                className="relative h-48 bg-ink-100 cursor-pointer overflow-hidden"
                onClick={() => {
                  setSelectedBill(bill);
                  setImageZoom(1);
                }}
              >
                <img
                  src={bill.imagePath}
                  alt={bill.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-sm font-semibold text-ink-900">
                    <AmountDisplay amount={bill.amount} />
                  </span>
                  <button className="p-2 bg-white/90 backdrop-blur-sm rounded-lg hover:bg-white transition-colors">
                    <Eye className="w-4 h-4 text-ink-700" />
                  </button>
                </div>
                {/* Category Badge */}
                <div className="absolute top-3 left-3">
                  <span className="px-3 py-1 bg-violet-500/90 backdrop-blur-sm rounded-lg text-xs font-semibold text-white">
                    {bill.category}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-4">
                <h3 className="font-semibold text-ink-900 truncate mb-1">{bill.title}</h3>
                {bill.vendor && (
                  <div className="flex items-center gap-1 text-sm text-ink-500 mb-2">
                    <Store className="w-4 h-4" />
                    <span className="truncate">{bill.vendor}</span>
                  </div>
                )}
                <div className="flex items-center gap-1 text-sm text-ink-400">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(bill.billDate)}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t border-ink-100">
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => startEdit(bill)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-ink-600 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => downloadBill(bill)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-ink-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Save
                      </button>
                      <button
                        onClick={() => setDeleteId(bill.id)}
                        className="p-2 text-ink-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="glass rounded-2xl overflow-hidden border border-white/20">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-ink-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-ink-700">Bill</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-ink-700">Category</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-ink-700">Vendor</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-ink-700">Date</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-ink-700">Amount</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-ink-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filteredAndSortedBills.map((bill) => (
                  <tr key={bill.id} className="hover:bg-ink-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div
                          className="w-16 h-12 rounded-lg overflow-hidden bg-ink-100 cursor-pointer flex-shrink-0"
                          onClick={() => {
                            setSelectedBill(bill);
                            setImageZoom(1);
                          }}
                        >
                          <img
                            src={bill.imagePath}
                            alt={bill.title}
                            className="w-full h-full object-cover hover:scale-110 transition-transform"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-ink-900">{bill.title}</p>
                          {bill.description && (
                            <p className="text-sm text-ink-500 truncate max-w-xs">{bill.description}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-violet-100 text-violet-700 rounded-lg text-sm font-medium">
                        {bill.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-ink-600">{bill.vendor || '-'}</td>
                    <td className="px-6 py-4 text-ink-600">{formatDate(bill.billDate)}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-semibold text-ink-900">
                        <AmountDisplay amount={bill.amount} />
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedBill(bill);
                            setImageZoom(1);
                          }}
                          className="p-2 text-ink-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => startEdit(bill)}
                              className="p-2 text-ink-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Edit"
                            >
                              <Edit2 className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => downloadBill(bill)}
                              className="p-2 text-ink-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                              title="Download"
                            >
                              <Download className="w-5 h-5" />
                            </button>
                            <button
                              onClick={() => setDeleteId(bill.id)}
                              className="p-2 text-ink-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bill Viewer Modal */}
      {selectedBill && (
        <div
          className="fixed inset-0 bg-ink-900/90 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedBill(null)}
        >
          <div
            className="relative max-w-6xl w-full max-h-[90vh] flex flex-col lg:flex-row gap-6 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Navigation Arrows */}
            <button
              onClick={() => navigateBill('prev')}
              className="absolute left-0 lg:-left-16 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full text-white transition-colors z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={() => navigateBill('next')}
              className="absolute right-0 lg:-right-16 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full text-white transition-colors z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Image Section */}
            <div className="flex-1 relative bg-ink-800 rounded-2xl overflow-hidden">
              <div
                className="w-full h-full min-h-[400px] flex items-center justify-center overflow-auto"
                style={{ cursor: imageZoom > 1 ? 'move' : 'default' }}
              >
                <img
                  src={selectedBill.imagePath}
                  alt={selectedBill.title}
                  className="max-w-full max-h-[70vh] object-contain transition-transform duration-300"
                  style={{ transform: `scale(${imageZoom})` }}
                />
              </div>

              {/* Zoom Controls */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-ink-900/80 backdrop-blur-sm rounded-full">
                <button
                  onClick={() => setImageZoom(Math.max(0.5, imageZoom - 0.25))}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  disabled={imageZoom <= 0.5}
                >
                  <ZoomOut className="w-5 h-5 text-white" />
                </button>
                <span className="text-white text-sm font-medium px-2">
                  {Math.round(imageZoom * 100)}%
                </span>
                <button
                  onClick={() => setImageZoom(Math.min(3, imageZoom + 0.25))}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  disabled={imageZoom >= 3}
                >
                  <ZoomIn className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            {/* Details Section */}
            <div className="lg:w-80 bg-white rounded-2xl p-6 flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-ink-900">Bill Details</h3>
                <button
                  onClick={() => setSelectedBill(null)}
                  className="p-2 hover:bg-ink-100 rounded-xl transition-colors"
                >
                  <X className="w-5 h-5 text-ink-500" />
                </button>
              </div>

              <div className="space-y-4 flex-1">
                <div>
                  <p className="text-sm text-ink-500 mb-1">Title</p>
                  <p className="font-semibold text-ink-900">{selectedBill.title}</p>
                </div>

                <div>
                  <p className="text-sm text-ink-500 mb-1">Amount</p>
                  <p className="text-2xl font-bold text-violet-600">
                    <AmountDisplay amount={selectedBill.amount} />
                  </p>
                </div>

                <div>
                  <p className="text-sm text-ink-500 mb-1">Category</p>
                  <span className="inline-flex px-3 py-1 bg-violet-100 text-violet-700 rounded-lg text-sm font-medium">
                    {selectedBill.category}
                  </span>
                </div>

                {selectedBill.vendor && (
                  <div>
                    <p className="text-sm text-ink-500 mb-1">Vendor</p>
                    <div className="flex items-center gap-2">
                      <Store className="w-4 h-4 text-ink-400" />
                      <p className="font-medium text-ink-700">{selectedBill.vendor}</p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm text-ink-500 mb-1">Date</p>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-ink-400" />
                    <p className="font-medium text-ink-700">{formatDate(selectedBill.billDate)}</p>
                  </div>
                </div>

                {selectedBill.description && (
                  <div>
                    <p className="text-sm text-ink-500 mb-1">Description</p>
                    <p className="text-ink-700">{selectedBill.description}</p>
                  </div>
                )}
              </div>

              {/* Actions */}
              {isAdmin && (
                <div className="flex gap-3 pt-6 border-t border-ink-100 mt-6">
                  <button
                    onClick={() => {
                      startEdit(selectedBill);
                      setSelectedBill(null);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-ink-200 text-ink-700 rounded-xl font-semibold hover:bg-ink-50 transition-colors"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => downloadBill(selectedBill)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-violet-500 to-purple-500 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deleteId}
        title="Delete Bill"
        message="Are you sure you want to delete this bill? This action cannot be undone."
        confirmText="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        type="danger"
      />

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

