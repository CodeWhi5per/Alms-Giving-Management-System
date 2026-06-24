import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';
import { BudgetLineItem } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; lineItemId: string }> }
) {
  try {
    const { lineItemId } = await params;
    const lineItems = await executeQuery<any>(
      'SELECT * FROM budget_line_items WHERE id = ?',
      [lineItemId]
    );

    if (lineItems.length === 0) {
      return NextResponse.json(
        { error: 'Line item not found' },
        { status: 404 }
      );
    }

    const item = lineItems[0];
    const converted: BudgetLineItem = {
      id: item.id,
      budgetId: item.budget_id,
      itemName: item.item_name,
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching line item:', error);
    return NextResponse.json(
      { error: 'Failed to fetch line item' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; lineItemId: string }> }
) {
  try {
    const { lineItemId } = await params;
    const body = await request.json();
    const { itemName, quantity, unitPrice } = body;

    if (!itemName || !quantity || !unitPrice) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const total = quantity * unitPrice;

    const result = await executeUpdate(
      'UPDATE budget_line_items SET item_name = ?, quantity = ?, unit_price = ?, total = ? WHERE id = ?',
      [itemName, quantity, unitPrice, total, lineItemId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Line item not found' },
        { status: 404 }
      );
    }

    const updated = await executeQuery<any>(
      'SELECT * FROM budget_line_items WHERE id = ?',
      [lineItemId]
    );

    const item = updated[0];
    const converted: BudgetLineItem = {
      id: item.id,
      budgetId: item.budget_id,
      itemName: item.item_name,
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error updating line item:', error);
    return NextResponse.json(
      { error: 'Failed to update line item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; lineItemId: string }> }
) {
  try {
    const { lineItemId } = await params;

    const result = await executeUpdate(
      'DELETE FROM budget_line_items WHERE id = ?',
      [lineItemId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Line item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Line item deleted successfully' });
  } catch (error) {
    console.error('Error deleting line item:', error);
    return NextResponse.json(
      { error: 'Failed to delete line item' },
      { status: 500 }
    );
  }
}

