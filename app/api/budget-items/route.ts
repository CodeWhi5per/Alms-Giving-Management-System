import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeInsert } from '@/lib/db';
import { BudgetItem } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET() {
  try {
    const budgets = await executeQuery<any>(
      'SELECT * FROM budget_items ORDER BY date DESC'
    );

    // Fetch line items for each budget
    const budgetsWithLineItems = await Promise.all(
      budgets.map(async (budget) => {
        const lineItems = await executeQuery<any>(
          'SELECT * FROM budget_line_items WHERE budget_id = ?',
          [budget.id]
        );
        return {
          id: budget.id,
          topic: budget.topic,
          description: budget.description,
          estimatedAmount: Number(budget.estimated_amount) || 0,
          date: budget.date,
          created_at: budget.created_at,
          updated_at: budget.updated_at,
          lineItems: lineItems.map((item: any) => ({
            id: item.id,
            budgetId: item.budget_id,
            itemName: item.item_name,
            quantity: Number(item.quantity) || 0,
            unitPrice: Number(item.unit_price) || 0,
            total: Number(item.total) || 0,
            created_at: item.created_at,
            updated_at: item.updated_at,
          })),
        };
      })
    );

    return NextResponse.json(budgetsWithLineItems);
  } catch (error) {
    console.error('Error fetching budgets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budgets' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic, description, estimatedAmount, date } = body;

    if (!topic || !description || !estimatedAmount || !date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const id = generateId();
    await executeInsert(
      'INSERT INTO budget_items (id, topic, description, estimated_amount, date) VALUES (?, ?, ?, ?, ?)',
      [id, topic, description, estimatedAmount, date]
    );

    const newBudget: BudgetItem = {
      id,
      topic,
      description,
      estimatedAmount,
      date,
      lineItems: [],
    };

    return NextResponse.json(newBudget, { status: 201 });
  } catch (error) {
    console.error('Error creating budget:', error);
    return NextResponse.json(
      { error: 'Failed to create budget' },
      { status: 500 }
    );
  }
}

