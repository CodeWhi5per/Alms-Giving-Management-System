import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeInsert } from '@/lib/db';
import { BudgetLineItem } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const lineItems = await executeQuery<any>(
      'SELECT * FROM budget_line_items WHERE budget_id = ?',
      [id]
    );
    const converted = lineItems.map(item => ({
      id: item.id,
      budgetId: item.budget_id,
      itemName: item.item_name,
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      created_at: item.created_at,
      updated_at: item.updated_at,
    }));
    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching line items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch line items' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { itemName, quantity, unitPrice } = body;

    if (!itemName || !quantity || !unitPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const lineItemId = generateId();
    const total = quantity * unitPrice;

    await executeInsert(
      'INSERT INTO budget_line_items (id, budget_id, item_name, quantity, unit_price, total) VALUES (?, ?, ?, ?, ?, ?)',
      [lineItemId, id, itemName, quantity, unitPrice, total]
    );

    const newLineItem: BudgetLineItem = {
      id: lineItemId,
      budgetId: id,
      itemName,
      quantity: Number(quantity) || 0,
      unitPrice: Number(unitPrice) || 0,
      total: Number(total) || 0,
    };

    return NextResponse.json(newLineItem, { status: 201 });
  } catch (error) {
    console.error('Error creating line item:', error);
    return NextResponse.json(
      { error: 'Failed to create line item' },
      { status: 500 }
    );
  }
}

