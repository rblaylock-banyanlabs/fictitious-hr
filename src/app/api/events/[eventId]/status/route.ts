import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey, withCors } from '@/lib/api-key';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { verificationStatus, haloTransactionHash } = body;

    await db.collection('career_events').doc(eventId).update({
      verificationStatus,
      haloTransactionHash,
      updatedAt: new Date().toISOString()
    });

    return withCors(NextResponse.json({ data: { success: true } }));
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}
