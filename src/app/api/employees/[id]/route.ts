import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey } from '@/lib/api-key';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const doc = await db.collection('employees').doc(id).get();
    if (!doc.exists) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Employee not found' } },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: { id: doc.id, ...doc.data() } });
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const body = await request.json();
    await db.collection('employees').doc(id).update({
      ...body,
      updatedAt: new Date().toISOString()
    });
    const updated = await db.collection('employees').doc(id).get();
    return NextResponse.json({ data: { id, ...updated.data() } });
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}
