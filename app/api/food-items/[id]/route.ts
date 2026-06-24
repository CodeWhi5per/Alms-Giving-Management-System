import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';
import { FoodItem } from '@/lib/types';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const foodItems = await executeQuery<any>(
      'SELECT * FROM food_items WHERE id = ?',
      [id]
    );

    if (foodItems.length === 0) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }

    const item = foodItems[0];
    const converted: FoodItem = {
      id: item.id,
      itemName: item.item_name,
      quantity: Number(item.quantity) || 0,
      unit: item.unit,
      unitPrice: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      category: item.category,
      date: item.date,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching food item:', error);
    return NextResponse.json(
      { error: 'Failed to fetch food item' },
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
    const { itemName, quantity, unit, unitPrice, category, date } = body;

    const total = quantity * unitPrice;

    const result = await executeUpdate(
      'UPDATE food_items SET item_name = ?, quantity = ?, unit = ?, unit_price = ?, total = ?, category = ?, date = ? WHERE id = ?',
      [itemName, quantity, unit, unitPrice, total, category, date, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }

    const updated = await executeQuery<any>(
      'SELECT * FROM food_items WHERE id = ?',
      [id]
    );

    const item = updated[0];
    const converted: FoodItem = {
      id: item.id,
      itemName: item.item_name,
      quantity: Number(item.quantity) || 0,
      unit: item.unit,
      unitPrice: Number(item.unit_price) || 0,
      total: Number(item.total) || 0,
      category: item.category,
      date: item.date,
      created_at: item.created_at,
      updated_at: item.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error updating food item:', error);
    return NextResponse.json(
      { error: 'Failed to update food item' },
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
      'DELETE FROM food_items WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Food item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Food item deleted successfully' });
  } catch (error) {
    console.error('Error deleting food item:', error);
    return NextResponse.json(
      { error: 'Failed to delete food item' },
      { status: 500 }
    );
  }
}

