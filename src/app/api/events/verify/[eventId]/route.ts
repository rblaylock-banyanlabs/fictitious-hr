import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { signPayload } from '@/lib/verification';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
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
    
    // For demo simplicity, returning a mock organization
    const organization = {
      id: 'org_meridian',
      name: 'Meridian Technologies'
    };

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

    return NextResponse.json({
      ...payload,
      signature
    });

  } catch (error: any) {
    console.error('Verification API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
