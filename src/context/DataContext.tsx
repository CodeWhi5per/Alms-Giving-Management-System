import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Types
export interface Donation {
  id: string;
  name: string;
  amount: number;
  collected: boolean;
  date: string;
}

export interface FoodItem {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  category: string;
  date: string;
}

export interface BudgetLineItem {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface BudgetItem {
  id: string;
  topic: string;
  description: string;
  estimatedAmount: number;
  date: string;
  lineItems: BudgetLineItem[];
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

interface DataContextType {
  donations: Donation[];
  foodItems: FoodItem[];
  budgetItems: BudgetItem[];
  addDonation: (donation: Omit<Donation, 'id'>) => void;
  updateDonation: (id: string, donation: Partial<Omit<Donation, 'id'>>) => void;
  deleteDonation: (id: string) => void;
  toggleDonationCollected: (id: string) => void;
  addFoodItem: (item: Omit<FoodItem, 'id' | 'total'>) => void;
  updateFoodItem: (id: string, item: Omit<FoodItem, 'id' | 'total'>) => void;
  deleteFoodItem: (id: string) => void;
  addBudgetItem: (item: Omit<BudgetItem, 'id'>) => void;
  updateBudgetItem: (id: string, item: Omit<BudgetItem, 'id'>) => void;
  deleteBudgetItem: (id: string) => void;
  addBudgetLineItem: (budgetId: string, lineItem: Omit<BudgetLineItem, 'id' | 'total'>) => void;
  updateBudgetLineItem: (budgetId: string, lineItemId: string, lineItem: Omit<BudgetLineItem, 'id' | 'total'>) => void;
  deleteBudgetLineItem: (budgetId: string, lineItemId: string) => void;
  totals: {
    totalDonations: number;
    totalCollectedDonations: number;
    totalPendingDonations: number;
    totalFoodExpenses: number;
    totalBudgetExpenses: number;
    totalExpenses: number;
    netBalance: number;
    donorCount: number;
    collectedDonorCount: number;
    pendingDonorCount: number;
    expenseEntryCount: number;
  };
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Seed data
const SEED_DONATIONS: Donation[] = [
  { id: '1', name: 'Danushka', amount: 5000, collected: true, date: '2025-06-15' },
  { id: '2', name: 'Priyantha', amount: 10000, collected: true, date: '2025-06-16' },
  { id: '3', name: 'Sanduni', amount: 3500, collected: false, date: '2025-06-17' },
  { id: '4', name: 'Chamara', amount: 7500, collected: true, date: '2025-06-18' },
  { id: '5', name: 'Nimal', amount: 2000, collected: false, date: '2025-06-19' },
];

const SEED_FOOD_ITEMS: FoodItem[] = [
  { id: '1', itemName: 'Noodles', quantity: 10, unit: 'kg', unitPrice: 180, total: 1800, category: 'Ingredients', date: '2025-06-18' },
  { id: '2', itemName: 'Vegetables', quantity: 5, unit: 'kg', unitPrice: 120, total: 600, category: 'Ingredients', date: '2025-06-18' },
  { id: '3', itemName: 'Cooking Oil', quantity: 3, unit: 'liters', unitPrice: 350, total: 1050, category: 'Ingredients', date: '2025-06-18' },
  { id: '4', itemName: 'Cooking Gas', quantity: 2, unit: 'units', unitPrice: 2800, total: 5600, category: 'Cooking Gas', date: '2025-06-18' },
];

const SEED_BUDGET_ITEMS: BudgetItem[] = [
  {
    id: '1',
    topic: 'Decoration Budget',
    description: 'Stage and venue decoration items',
    estimatedAmount: 15000,
    date: '2025-06-19',
    lineItems: [
      { id: 'li-1', itemName: 'Tent', quantity: 1, unitPrice: 3500, total: 3500 },
      { id: 'li-2', itemName: 'Tables', quantity: 10, unitPrice: 150, total: 1500 },
      { id: 'li-3', itemName: 'Chairs', quantity: 50, unitPrice: 80, total: 4000 },
    ]
  },
  {
    id: '2',
    topic: 'Transport Budget',
    description: 'Vehicle hire and fuel costs',
    estimatedAmount: 8000,
    date: '2025-06-18',
    lineItems: [
      { id: 'li-4', itemName: 'Van Hire', quantity: 2, unitPrice: 3000, total: 6000 },
    ]
  },
];

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [initialized, setInitialized] = useState(false);

  // Load from localStorage or seed data
  useEffect(() => {
    try {
      const storedDonations = localStorage.getItem('noodles-donations');
      const storedFoodItems = localStorage.getItem('noodles-foodItems');
      const storedBudgetItems = localStorage.getItem('noodles-budgetItems');

      setDonations(storedDonations ? JSON.parse(storedDonations) : SEED_DONATIONS);
      setFoodItems(storedFoodItems ? JSON.parse(storedFoodItems) : SEED_FOOD_ITEMS);

      // Migrate old budget format to new format
      if (storedBudgetItems) {
        const parsedBudgetItems = JSON.parse(storedBudgetItems);
        const migratedBudgetItems = parsedBudgetItems.map((item: BudgetItem & { categoryId?: string; amount?: number }) => {
          // Check if this is old format (has categoryId and amount)
          if (item.categoryId && item.amount !== undefined && !item.lineItems) {
            // Convert old format to new format
            return {
              id: item.id,
              topic: item.description || 'Budget Item',
              description: item.description || '',
              estimatedAmount: item.amount,
              date: item.date,
              lineItems: [] // Empty line items for old data
            };
          }
          // If already new format or has lineItems, ensure lineItems exists
          return {
            ...item,
            lineItems: item.lineItems || []
          };
        });
        setBudgetItems(migratedBudgetItems);
      } else {
        setBudgetItems(SEED_BUDGET_ITEMS);
      }
    } catch (error) {
      console.error('Failed to load from localStorage:', error);
      setDonations(SEED_DONATIONS);
      setFoodItems(SEED_FOOD_ITEMS);
      setBudgetItems(SEED_BUDGET_ITEMS);
    }
    setInitialized(true);
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    if (!initialized) return;
    try {
      localStorage.setItem('noodles-donations', JSON.stringify(donations));
    } catch (error) {
      console.error('Failed to save donations:', error);
    }
  }, [donations, initialized]);

  useEffect(() => {
    if (!initialized) return;
    try {
      localStorage.setItem('noodles-foodItems', JSON.stringify(foodItems));
    } catch (error) {
      console.error('Failed to save foodItems:', error);
    }
  }, [foodItems, initialized]);

  useEffect(() => {
    if (!initialized) return;
    try {
      localStorage.setItem('noodles-budgetItems', JSON.stringify(budgetItems));
    } catch (error) {
      console.error('Failed to save budgetItems:', error);
    }
  }, [budgetItems, initialized]);


  // Donation functions
  const addDonation = (donation: Omit<Donation, 'id'>) => {
    setDonations((prev) => [...prev, { ...donation, id: generateId() }]);
  };

  const updateDonation = (id: string, donation: Partial<Omit<Donation, 'id'>>) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, ...donation } : d)));
  };

  const toggleDonationCollected = (id: string) => {
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, collected: !d.collected } : d)));
  };

  const deleteDonation = (id: string) => {
    setDonations((prev) => prev.filter((d) => d.id !== id));
  };

  // Food item functions
  const addFoodItem = (item: Omit<FoodItem, 'id' | 'total'>) => {
    const total = item.quantity * item.unitPrice;
    setFoodItems((prev) => [...prev, { ...item, id: generateId(), total }]);
  };

  const updateFoodItem = (id: string, item: Omit<FoodItem, 'id' | 'total'>) => {
    const total = item.quantity * item.unitPrice;
    setFoodItems((prev) => prev.map((i) => (i.id === id ? { ...item, id, total } : i)));
  };

  const deleteFoodItem = (id: string) => {
    setFoodItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Budget item functions
  const addBudgetItem = (item: Omit<BudgetItem, 'id'>) => {
    setBudgetItems((prev) => [...prev, { ...item, id: generateId() }]);
  };

  const updateBudgetItem = (id: string, item: Omit<BudgetItem, 'id'>) => {
    setBudgetItems((prev) =>
      prev.map((i) => (i.id === id ? { ...item, id } : i))
    );
  };

  const deleteBudgetItem = (id: string) => {
    setBudgetItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Budget line item functions
  const addBudgetLineItem = (budgetId: string, lineItem: Omit<BudgetLineItem, 'id' | 'total'>) => {
    setBudgetItems((prev) =>
      prev.map((budget) => {
        if (budget.id === budgetId) {
          const total = lineItem.quantity * lineItem.unitPrice;
          const newLineItem: BudgetLineItem = { ...lineItem, id: generateId(), total };
          return { ...budget, lineItems: [...budget.lineItems, newLineItem] };
        }
        return budget;
      })
    );
  };

  const updateBudgetLineItem = (budgetId: string, lineItemId: string, lineItem: Omit<BudgetLineItem, 'id' | 'total'>) => {
    setBudgetItems((prev) =>
      prev.map((budget) => {
        if (budget.id === budgetId) {
          const total = lineItem.quantity * lineItem.unitPrice;
          return {
            ...budget,
            lineItems: budget.lineItems.map((li) =>
              li.id === lineItemId ? { ...lineItem, id: lineItemId, total } : li
            ),
          };
        }
        return budget;
      })
    );
  };

  const deleteBudgetLineItem = (budgetId: string, lineItemId: string) => {
    setBudgetItems((prev) =>
      prev.map((budget) => {
        if (budget.id === budgetId) {
          return {
            ...budget,
            lineItems: budget.lineItems.filter((li) => li.id !== lineItemId),
          };
        }
        return budget;
      })
    );
  };

  // Calculate totals
  const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
  const totalCollectedDonations = donations.filter(d => d.collected).reduce((sum, d) => sum + d.amount, 0);
  const totalPendingDonations = donations.filter(d => !d.collected).reduce((sum, d) => sum + d.amount, 0);
  const collectedDonorCount = donations.filter(d => d.collected).length;
  const pendingDonorCount = donations.filter(d => !d.collected).length;

  const totalFoodExpenses = foodItems.reduce((sum, i) => sum + i.total, 0);
  const totalBudgetExpenses = budgetItems.reduce((sum, budget) => {
    const lineItemsTotal = (budget.lineItems || []).reduce((lineSum, item) => lineSum + item.total, 0);
    return sum + lineItemsTotal;
  }, 0);
  const totalExpenses = totalFoodExpenses + totalBudgetExpenses;
  const netBalance = totalCollectedDonations - totalExpenses;

  const totals = {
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

  return (
    <DataContext.Provider
      value={{
        donations,
        foodItems,
        budgetItems,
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
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
