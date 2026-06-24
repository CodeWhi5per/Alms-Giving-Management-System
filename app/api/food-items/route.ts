import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeInsert } from '@/lib/db';
import { FoodItem } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET() {
  try {
    const foodItems = await executeQuery<any>(
      'SELECT * FROM food_items ORDER BY date DESC'
    );
    const converted = foodItems.map(item => ({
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
    }));
    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching food items:', error);
    return NextResponse.json(
      { error: 'Failed to fetch food items' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { itemName, quantity, unit, unitPrice, category, date } = body;

    if (!itemName || !quantity || !unit || !unitPrice || !date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const total = quantity * unitPrice;
    const id = generateId();

    await executeInsert(
      'INSERT INTO food_items (id, item_name, quantity, unit, unit_price, total, category, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, itemName, quantity, unit, unitPrice, total, category || null, date]
    );

    const newFoodItem: FoodItem = {
      id,
      itemName,
      quantity,
      unit,
      unitPrice,
      total,
      category: category || '',
      date,
    };

    return NextResponse.json(newFoodItem, { status: 201 });
  } catch (error) {
    console.error('Error creating food item:', error);
    return NextResponse.json(
      { error: 'Failed to create food item' },
      { status: 500 }
    );
  }
}

