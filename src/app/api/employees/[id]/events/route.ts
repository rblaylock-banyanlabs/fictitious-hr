import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey } from '@/lib/api-key';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const snapshot = await db.collection('career_events')
      .where('employeeId', '==', id)
      .orderBy('occurredAt', 'desc')
      .get();
    const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ data: events });
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const body = await request.json();
    const eventData = {
      ...body,
      employeeId: id,
      verificationStatus: 'pending',
      haloTransactionHash: null,
      createdAt: new Date().toISOString(),
    };

    const docRef = await db.collection('career_events').add(eventData);
    
    // Auto-update employee if promotion or role change
    if (body.type === 'promotion' || body.type === 'role_change') {
      await db.collection('employees').doc(id).update({
        currentTitle: body.metadata.newTitle,
        currentLevel: body.metadata.newLevel || body.metadata.level || 'Manager', // fallback
        updatedAt: new Date().toISOString()
      });
    }

    return NextResponse.json({ data: { id: docRef.id, ...eventData } }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}
