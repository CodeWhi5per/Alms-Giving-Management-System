import { executeQuery } from './db';
import { Donation, FoodItem, BudgetItem, Totals } from './types';

export async function calculateTotals(): Promise<Totals> {
  try {
    // Fetch all data
    const donations = await executeQuery<Donation>(
      'SELECT * FROM donations'
    );
    const foodItems = await executeQuery<FoodItem>(
      'SELECT * FROM food_items'
    );
    const budgetItems = await executeQuery<BudgetItem>(
      'SELECT * FROM budget_items'
    );
    const budgetLineItems = await executeQuery<any>(
      'SELECT * FROM budget_line_items'
    );

    // Calculate totals
    const totalDonations = donations.reduce((sum, d) => sum + d.amount, 0);
    const totalCollectedDonations = donations
      .filter((d) => d.collected)
      .reduce((sum, d) => sum + d.amount, 0);
    const totalPendingDonations = donations
      .filter((d) => !d.collected)
      .reduce((sum, d) => sum + d.amount, 0);

    const totalFoodExpenses = foodItems.reduce((sum, i) => sum + i.total, 0);
    const totalBudgetExpenses = budgetLineItems.reduce(
      (sum, i) => sum + i.total,
      0
    );
    const totalExpenses = totalFoodExpenses + totalBudgetExpenses;

    const netBalance = totalCollectedDonations - totalExpenses;

    return {
      totalDonations,
      totalCollectedDonations,
      totalPendingDonations,
      totalFoodExpenses,
      totalBudgetExpenses,
      totalExpenses,
      netBalance,
      donorCount: donations.length,
      collectedDonorCount: donations.filter((d) => d.collected).length,
      pendingDonorCount: donations.filter((d) => !d.collected).length,
      expenseEntryCount: foodItems.length + budgetItems.length,
    };
  } catch (error) {
    console.error('Error calculating totals:', error);
    return {
      totalDonations: 0,
      totalCollectedDonations: 0,
      totalPendingDonations: 0,
      totalFoodExpenses: 0,
      totalBudgetExpenses: 0,
      totalExpenses: 0,
      netBalance: 0,
      donorCount: 0,
      collectedDonorCount: 0,
      pendingDonorCount: 0,
      expenseEntryCount: 0,
    };
  }
}

