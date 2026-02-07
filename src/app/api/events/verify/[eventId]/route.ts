import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { signPayload } from '@/lib/verification';
import { validateApiKey, withCors } from '@/lib/api-key';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  const { eventId } = await params;

  try {
    const eventDoc = await db.collection('career_events').doc(eventId).get();
    if (!eventDoc.exists) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Event not found' } },
        { status: 404 }
      );
    }

    const event = { id: eventDoc.id, ...eventDoc.data() } as any;
    const employeeDoc = await db.collection('employees').doc(event.employeeId).get();
    const employee = { id: employeeDoc.id, ...employeeDoc.data() } as any;
    
    // Fetch organization from Firestore
    const orgSnapshot = await db.collection('organizations').limit(1).get();
    const orgDoc = orgSnapshot.docs[0];
    const organization = orgDoc 
      ? { id: orgDoc.id, name: orgDoc.data().name }
      : { id: 'org_meridian', name: 'Meridian Technologies' }; // fallback

    const payload = {
      verified: true,
      event,
      organization,
      employee: {
        id: employee.id,
        name: `${employee.firstName} ${employee.lastName}`,
        currentTitle: employee.currentTitle,
        haloId: employee.haloId
      },
      timestamp: new Date().toISOString()
    };

    const signature = signPayload(payload);

    const response = NextResponse.json({
      ...payload,
      signature
    });
    return withCors(response);

  } catch (error: any) {
    console.error('Verification API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
