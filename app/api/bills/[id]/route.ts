import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeUpdate } from '@/lib/db';
import { unlink } from 'fs/promises';
import path from 'path';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bills = await executeQuery<any>(
      'SELECT * FROM bills WHERE id = ?',
      [id]
    );

    if (bills.length === 0) {
      return NextResponse.json(
        { error: 'Bill not found' },
        { status: 404 }
      );
    }

    const b = bills[0];
    return NextResponse.json({
      id: b.id,
      title: b.title,
      description: b.description,
      amount: Number(b.amount) || 0,
      category: b.category,
      vendor: b.vendor,
      billDate: b.bill_date,
      imagePath: b.image_path,
      created_at: b.created_at,
      updated_at: b.updated_at,
    });
  } catch (error) {
    console.error('Error fetching bill:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bill' },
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
    const { title, description, amount, category, vendor, billDate } = body;

    if (!title || !amount || !category || !billDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await executeUpdate(
      'UPDATE bills SET title = ?, description = ?, amount = ?, category = ?, vendor = ?, bill_date = ? WHERE id = ?',
      [title, description || null, amount, category, vendor || null, billDate, id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Bill not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id,
      title,
      description,
      amount,
      category,
      vendor,
      billDate,
    });
  } catch (error) {
    console.error('Error updating bill:', error);
    return NextResponse.json(
      { error: 'Failed to update bill' },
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

    // Get bill to find image path
    const bills = await executeQuery<any>(
      'SELECT image_path FROM bills WHERE id = ?',
      [id]
    );

    if (bills.length === 0) {
      return NextResponse.json(
        { error: 'Bill not found' },
        { status: 404 }
      );
    }

    // Delete from database
    const result = await executeUpdate(
      'DELETE FROM bills WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { error: 'Bill not found' },
        { status: 404 }
      );
    }

    // Try to delete the file
    try {
      const imagePath = bills[0].image_path;
      const fullPath = path.join(process.cwd(), 'public', imagePath);
      await unlink(fullPath);
    } catch {
      // File might not exist, ignore error
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting bill:', error);
    return NextResponse.json(
      { error: 'Failed to delete bill' },
      { status: 500 }
    );
  }
}

