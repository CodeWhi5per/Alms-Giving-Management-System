'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Donation,
  FoodItem,
  BudgetItem,
  BudgetLineItem,
  Totals,
} from '@/lib/types';

interface UseDataReturn {
  donations: Donation[];
  foodItems: FoodItem[];
  budgetItems: BudgetItem[];
  loading: boolean;
  error: string | null;

  // Donation functions
  addDonation: (donation: Omit<Donation, 'id'>) => Promise<void>;
  updateDonation: (id: string, donation: Partial<Omit<Donation, 'id'>>) => Promise<void>;
  deleteDonation: (id: string) => Promise<void>;
  toggleDonationCollected: (id: string) => Promise<void>;

  // Food item functions
  addFoodItem: (item: Omit<FoodItem, 'id' | 'total'>) => Promise<void>;
  updateFoodItem: (id: string, item: Omit<FoodItem, 'id' | 'total'>) => Promise<void>;
  deleteFoodItem: (id: string) => Promise<void>;

  // Budget functions
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => Promise<void>;
  updateBudgetItem: (id: string, item: Omit<BudgetItem, 'id'>) => Promise<void>;
  deleteBudgetItem: (id: string) => Promise<void>;
  addBudgetLineItem: (budgetId: string, lineItem: Omit<BudgetLineItem, 'id' | 'budget_id' | 'total'>) => Promise<void>;
  updateBudgetLineItem: (budgetId: string, lineItemId: string, lineItem: Omit<BudgetLineItem, 'id' | 'budget_id' | 'total'>) => Promise<void>;
  deleteBudgetLineItem: (budgetId: string, lineItemId: string) => Promise<void>;

  // Totals
  totals: Totals;
}

export function useData(): UseDataReturn {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [donationsRes, foodItemsRes, budgetItemsRes] = await Promise.all([
          fetch('/api/donations'),
          fetch('/api/food-items'),
          fetch('/api/budget-items'),
        ]);

        if (!donationsRes.ok || !foodItemsRes.ok || !budgetItemsRes.ok) {
          throw new Error('Failed to fetch data');
        }

        const donationsData = await donationsRes.json();
        const foodItemsData = await foodItemsRes.json();
        const budgetItemsData = await budgetItemsRes.json();

        setDonations(donationsData);
        setFoodItems(foodItemsData);
        setBudgetItems(budgetItemsData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
        console.error('Error fetching data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Donation functions
  const addDonation = useCallback(async (donation: Omit<Donation, 'id'>) => {
    try {
      const res = await fetch('/api/donations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(donation),
      });

      if (!res.ok) throw new Error('Failed to add donation');

      const newDonation = await res.json();
      setDonations((prev) => [...prev, newDonation]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding donation');
      throw err;
    }
  }, []);

  const updateDonation = useCallback(async (id: string, donation: Partial<Omit<Donation, 'id'>>) => {
    try {
      const current = donations.find((d) => d.id === id);
      if (!current) throw new Error('Donation not found');

      const res = await fetch(`/api/donations/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...current, ...donation }),
      });

      if (!res.ok) throw new Error('Failed to update donation');

      const updated = await res.json();
      setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating donation');
      throw err;
    }
  }, [donations]);

  const deleteDonation = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/donations/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete donation');

      setDonations((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting donation');
      throw err;
    }
  }, []);

  const toggleDonationCollected = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/donations/${id}/toggle`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Failed to toggle donation');

      const updated = await res.json();
      setDonations((prev) => prev.map((d) => (d.id === id ? updated : d)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error toggling donation');
      throw err;
    }
  }, []);

  // Food item functions
  const addFoodItem = useCallback(async (item: Omit<FoodItem, 'id' | 'total'>) => {
    try {
      const res = await fetch('/api/food-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });

      if (!res.ok) throw new Error('Failed to add food item');

      const newItem = await res.json();
      setFoodItems((prev) => [...prev, newItem]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding food item');
      throw err;
    }
  }, []);

  const updateFoodItem = useCallback(async (id: string, item: Omit<FoodItem, 'id' | 'total'>) => {
    try {
      const res = await fetch(`/api/food-items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });

      if (!res.ok) throw new Error('Failed to update food item');

      const updated = await res.json();
      setFoodItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating food item');
      throw err;
    }
  }, []);

  const deleteFoodItem = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/food-items/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete food item');

      setFoodItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting food item');
      throw err;
    }
  }, []);

  // Budget functions
  const addBudgetItem = useCallback(async (item: Omit<BudgetItem, 'id'>) => {
    try {
      const res = await fetch('/api/budget-items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: item.topic,
          description: item.description,
          estimatedAmount: item.estimatedAmount,
          date: item.date,
        }),
      });

      if (!res.ok) throw new Error('Failed to add budget');

      const newBudget = await res.json();
      setBudgetItems((prev) => [...prev, newBudget]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding budget');
      throw err;
    }
  }, []);

  const updateBudgetItem = useCallback(async (id: string, item: Omit<BudgetItem, 'id'>) => {
    try {
      const res = await fetch(`/api/budget-items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: item.topic,
          description: item.description,
          estimatedAmount: item.estimatedAmount,
          date: item.date,
        }),
      });

      if (!res.ok) throw new Error('Failed to update budget');

      const updated = await res.json();
      setBudgetItems((prev) => prev.map((b) => (b.id === id ? updated : b)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating budget');
      throw err;
    }
  }, []);

  const deleteBudgetItem = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/budget-items/${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete budget');

      setBudgetItems((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting budget');
      throw err;
    }
  }, []);

  const addBudgetLineItem = useCallback(async (budgetId: string, lineItem: Omit<BudgetLineItem, 'id' | 'budget_id' | 'total'>) => {
    try {
      const res = await fetch(`/api/budget-items/${budgetId}/line-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lineItem),
      });

      if (!res.ok) throw new Error('Failed to add line item');

      const newLineItem = await res.json();
      setBudgetItems((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? { ...b, lineItems: [...(b.lineItems || []), newLineItem] }
            : b
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error adding line item');
      throw err;
    }
  }, []);

  const updateBudgetLineItem = useCallback(async (budgetId: string, lineItemId: string, lineItem: Omit<BudgetLineItem, 'id' | 'budget_id' | 'total'>) => {
    try {
      const res = await fetch(`/api/budget-items/${budgetId}/line-items/${lineItemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lineItem),
      });

      if (!res.ok) throw new Error('Failed to update line item');

      const updated = await res.json();
      setBudgetItems((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? {
                ...b,
                lineItems: (b.lineItems || []).map((li: BudgetLineItem) =>
                  li.id === lineItemId ? updated : li
                ),
              }
            : b
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating line item');
      throw err;
    }
  }, []);

  const deleteBudgetLineItem = useCallback(async (budgetId: string, lineItemId: string) => {
    try {
      const res = await fetch(`/api/budget-items/${budgetId}/line-items/${lineItemId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Failed to delete line item');

      setBudgetItems((prev) =>
        prev.map((b) =>
          b.id === budgetId
            ? {
                ...b,
                lineItems: (b.lineItems || []).filter((li: BudgetLineItem) => li.id !== lineItemId),
              }
            : b
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error deleting line item');
      throw err;
    }
  }, []);

  // Calculate totals
  const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalCollectedDonations = donations
    .filter((d) => d.collected)
    .reduce((sum, d) => sum + d.amount, 0);
  const totalPendingDonations = donations
    .filter((d) => !d.collected)
    .reduce((sum, d) => sum + d.amount, 0);
  const collectedDonorCount = donations.filter((d) => d.collected).length;
  const pendingDonorCount = donations.filter((d) => !d.collected).length;

  const totalFoodExpenses = foodItems.reduce((sum, i) => sum + i.total, 0);
  const totalBudgetExpenses = budgetItems.reduce((sum: number, budget: BudgetItem) => {
    const lineItemsTotal = (budget.lineItems || []).reduce(
      (lineSum: number, item: BudgetLineItem) => lineSum + item.total,
      0
    );
    return sum + lineItemsTotal;
  }, 0);
  const totalExpenses = totalFoodExpenses + totalBudgetExpenses;
  const netBalance = totalCollectedDonations - totalExpenses;

  const totals: Totals = {
    totalDonations,
    totalCollectedDonations,
    totalPendingDonations,
    totalFoodExpenses,
    totalBudgetExpenses,
    totalExpenses,
    netBalance,
    donorCount: donations.length,
    collectedDonorCount,
    pendingDonorCount,
    expenseEntryCount: foodItems.length + budgetItems.length,
  };

  return {
    donations,
    foodItems,
    budgetItems,
    loading,
    error,
    addDonation,
    updateDonation,
    deleteDonation,
    toggleDonationCollected,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    addBudgetItem,
    updateBudgetItem,
    deleteBudgetItem,
    addBudgetLineItem,
    updateBudgetLineItem,
    deleteBudgetLineItem,
    totals,
  };
}

