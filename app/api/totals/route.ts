import { NextResponse } from 'next/server';
import { calculateTotals } from '@/lib/totals';

export async function GET() {
  try {
    const totals = await calculateTotals();
    return NextResponse.json(totals);
  } catch (error) {
    console.error('Error fetching totals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch totals' },
      { status: 500 }
    );
  }
}

