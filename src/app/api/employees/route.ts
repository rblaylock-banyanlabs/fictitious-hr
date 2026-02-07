import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey } from '@/lib/api-key';

export async function GET(request: Request) {
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const departmentId = searchParams.get('department');
  const status = searchParams.get('status');
  const email = searchParams.get('email');
  const haloId = searchParams.get('haloId');

  try {
    let query = db.collection('employees');

    if (departmentId) {
      query = query.where('departmentId', '==', departmentId) as any;
    }
    if (status) {
      query = query.where('status', '==', status) as any;
    }
    if (email) {
      query = query.where('email', '==', email) as any;
    }
    if (haloId) {
      query = query.where('haloId', '==', haloId) as any;
    }

    const snapshot = await query.get();
    const employees = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    return NextResponse.json({
      data: employees,
      meta: { count: employees.length }
    });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { firstName, lastName, email, departmentId, currentTitle, currentLevel, startDate, haloId } = body;

    if (!firstName || !lastName || !email || !departmentId || !currentTitle || !currentLevel || !startDate) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Missing required fields' } },
        { status: 400 }
      );
    }

    const docRef = await db.collection('employees').add({
      firstName,
      lastName,
      email,
      departmentId,
      currentTitle,
      currentLevel,
      startDate,
      status: 'active',
      haloId: haloId || null,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const newDoc = await docRef.get();

    return NextResponse.json({
      data: { id: docRef.id, ...newDoc.data() }
    }, { status: 201 });

  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
