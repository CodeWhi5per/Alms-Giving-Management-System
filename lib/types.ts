export interface Donation {
  id: string;
  name: string;
  amount: number;
  collected: boolean;
  date: string;
  created_at?: string;
  updated_at?: string;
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
  created_at?: string;
  updated_at?: string;
}

export interface BudgetLineItem {
  id: string;
  budgetId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  total: number;
  created_at?: string;
  updated_at?: string;
}

export interface BudgetItem {
  id: string;
  topic: string;
  description: string;
  estimatedAmount: number;
  date: string;
  created_at?: string;
  updated_at?: string;
  lineItems?: BudgetLineItem[];
}

export interface Bill {
  id: string;
  title: string;
  description?: string;
  amount: number;
  category: string;
  vendor?: string;
  billDate: string;
  imagePath: string;
  created_at?: string;
  updated_at?: string;
}

export interface Totals {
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
}
