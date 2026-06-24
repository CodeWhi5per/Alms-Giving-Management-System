import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';
import { BudgetItem } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const budgets = await executeQuery<any>(
      'SELECT * FROM budget_items WHERE id = ?',
      [id]
    );

    if (budgets.length === 0) {
      return NextResponse.json(
        { error: 'Budget not found' },
        { status: 404 }
      );
    }

    const lineItems = await executeQuery<any>(
      'SELECT * FROM budget_line_items WHERE budget_id = ?',
      [id]
    );

    const budget = budgets[0];
    const convertedBudget: BudgetItem = {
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

    return NextResponse.json(convertedBudget);
  } catch (error) {
    console.error('Error fetching budget:', error);
    return NextResponse.json(
      { error: 'Failed to fetch budget' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { topic, description, estimatedAmount, date } = body;

    const result = await executeUpdate(
      'UPDATE budget_items SET topic = ?, description = ?, estimated_amount = ?, date = ? WHERE id = ?',
      [topic, description, estimatedAmount, date, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Budget not found' },
        { status: 404 }
      );
    }

    const updated = await executeQuery<any>(
      'SELECT * FROM budget_items WHERE id = ?',
      [id]
    );

    const lineItems = await executeQuery<any>(
      'SELECT * FROM budget_line_items WHERE budget_id = ?',
      [id]
    );

    const budget = updated[0];
    const convertedBudget: BudgetItem = {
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

    return NextResponse.json(convertedBudget);
  } catch (error) {
    console.error('Error updating budget:', error);
    return NextResponse.json(
      { error: 'Failed to update budget' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const result = await executeUpdate(
      'DELETE FROM budget_items WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Budget not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Budget deleted successfully' });
  } catch (error) {
    console.error('Error deleting budget:', error);
    return NextResponse.json(
      { error: 'Failed to delete budget' },
      { status: 500 }
    );
  }
}

