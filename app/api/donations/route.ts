import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeInsert } from '@/lib/db';
import { Donation } from '@/lib/types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET() {
  try {
    const donations = await executeQuery<any>(
      'SELECT * FROM donations ORDER BY date DESC'
    );
    // Ensure proper type conversion
    const converted = donations.map(d => ({
      id: d.id,
      name: d.name,
      amount: Number(d.amount) || 0,
      collected: Boolean(d.collected),
      date: d.date,
      created_at: d.created_at,
      updated_at: d.updated_at,
    }));
    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching donations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch donations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, amount, collected, date } = body;

    if (!name || !amount || !date) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const id = generateId();

    await executeInsert(
      'INSERT INTO donations (id, name, amount, collected, date) VALUES (?, ?, ?, ?, ?)',
      [id, name, amount, collected || false, date]
    );

    const newDonation: Donation = {
      id,
      name,
      amount,
      collected: collected || false,
      date,
    };

    return NextResponse.json(newDonation, { status: 201 });
  } catch (error) {
    console.error('Error creating donation:', error);
    return NextResponse.json(
      { error: 'Failed to create donation' },
      { status: 500 }
    );
  }
}

