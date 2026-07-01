import { NextRequest, NextResponse } from 'next/server';
import { executeQuery, executeInsert } from '@/lib/db';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET() {
  try {
    const bills = await executeQuery<any>(
      'SELECT * FROM bills ORDER BY bill_date DESC, created_at DESC'
    );
    const converted = bills.map(b => ({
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
    }));
    return NextResponse.json(converted);
  } catch (error) {
    console.error('Error fetching bills:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bills' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const category = formData.get('category') as string;
    const vendor = formData.get('vendor') as string;
    const billDate = formData.get('billDate') as string;
    const file = formData.get('file') as File;

    if (!title || !amount || !category || !billDate || !file) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Save file
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const fileExtension = path.extname(file.name);
    const fileName = `${generateId()}${fileExtension}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'bills');

    // Ensure directory exists
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, fileName);
    await writeFile(filePath, buffer);

    const imagePath = `/uploads/bills/${fileName}`;
    const id = generateId();

    await executeInsert(
      'INSERT INTO bills (id, title, description, amount, category, vendor, bill_date, image_path) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, title, description || null, amount, category, vendor || null, billDate, imagePath]
    );

    const newBill = {
      id,
      title,
      description,
      amount,
      category,
      vendor,
      billDate,
      imagePath,
    };

    return NextResponse.json(newBill, { status: 201 });
  } catch (error) {
    console.error('Error creating bill:', error);
    return NextResponse.json(
      { error: 'Failed to create bill' },
      { status: 500 }
    );
  }
}

