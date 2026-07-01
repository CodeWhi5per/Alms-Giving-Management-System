import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const role = cookieStore.get('auth_role')?.value;
    const user = cookieStore.get('auth_user')?.value;

    if (!role) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      user: user || 'Unknown',
      role: role,
      isAdmin: role === 'admin',
      isGuest: role === 'guest',
    });
  } catch (error) {
    console.error('Auth check error:', error);
    return NextResponse.json({ authenticated: false });
  }
}

