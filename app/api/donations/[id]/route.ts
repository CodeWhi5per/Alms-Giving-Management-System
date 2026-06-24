import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const donations = await executeQuery<any>(
      'SELECT * FROM donations WHERE id = ?',
      [id]
    );

    if (donations.length === 0) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    const d = donations[0];
    const converted = {
      id: d.id,
      name: d.name,
      amount: Number(d.amount) || 0,
      collected: Boolean(d.collected),
      date: d.date,
      created_at: d.created_at,
      updated_at: d.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching donation:', error);
    return NextResponse.json(
      { error: 'Failed to fetch donation' },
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
    const { name, amount, collected, date } = body;

    const result = await executeUpdate(
      'UPDATE donations SET name = ?, amount = ?, collected = ?, date = ? WHERE id = ?',
      [name, amount, collected, date, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    const updated = await executeQuery<any>(
      'SELECT * FROM donations WHERE id = ?',
      [id]
    );

    const d = updated[0];
    const converted = {
      id: d.id,
      name: d.name,
      amount: Number(d.amount) || 0,
      collected: Boolean(d.collected),
      date: d.date,
      created_at: d.created_at,
      updated_at: d.updated_at,
    };

    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error updating donation:', error);
    return NextResponse.json(
      { error: 'Failed to update donation' },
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
      'DELETE FROM donations WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Donation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ message: 'Donation deleted successfully' });
  } catch (error) {
    console.error('Error deleting donation:', error);
    return NextResponse.json(
      { error: 'Failed to delete donation' },
      { status: 500 }
    );
  }
}

