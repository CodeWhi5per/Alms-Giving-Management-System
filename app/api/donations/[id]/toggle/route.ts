import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get current donation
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

    const donation = donations[0];
    const newCollectedStatus = !Boolean(donation.collected);

    // Update the donation
    const result = await executeUpdate(
      'UPDATE donations SET collected = ? WHERE id = ?',
      [newCollectedStatus, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Failed to toggle donation' },
        { status: 500 }
      );
    }

    // Return updated donation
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
    console.error('Error toggling donation:', error);
    return NextResponse.json(
      { error: 'Failed to toggle donation' },
      { status: 500 }
    );
  }
}

