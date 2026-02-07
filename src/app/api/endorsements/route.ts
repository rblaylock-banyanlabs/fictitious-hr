import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey, withCors } from '@/lib/api-key';

/**
 * GET /api/endorsements
 * 
 * Global search for career events (endorsements) across the HR system.
 * supports filtering by haloId or email to find events for a specific user.
 */
export async function GET(request: Request) {
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  const { searchParams } = new URL(request.url);
  const haloId = searchParams.get('haloId');
  const email = searchParams.get('email');
  const type = searchParams.get('type');

  try {
    let employeeId: string | null = null;

    // 1. Resolve employee first if filtering by haloId or email
    if (haloId || email) {
      let empQuery = db.collection('employees');
      if (haloId) empQuery = empQuery.where('haloId', '==', haloId) as any;
      if (email) empQuery = empQuery.where('email', '==', email) as any;
      
      const empSnapshot = await empQuery.limit(1).get();
      if (!empSnapshot.empty) {
        employeeId = empSnapshot.docs[0].id;
      } else {
        // Return empty if employee not found
        return withCors(NextResponse.json({ data: [], organization: null }));
      }
    }

    // 2. Query events
    let eventQuery = db.collection('career_events');
    if (employeeId) {
      eventQuery = eventQuery.where('employeeId', '==', employeeId) as any;
    }
    if (type) {
      eventQuery = eventQuery.where('type', '==', type) as any;
    }

    const snapshot = await eventQuery.orderBy('occurredAt', 'desc').get();
    const events = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    // 3. Fetch Organization Identity
    const orgSnapshot = await db.collection('organizations').limit(1).get();
    const orgDoc = orgSnapshot.docs[0];
    const organization = orgDoc ? { id: orgDoc.id, name: orgDoc.data().name } : null;

    return withCors(NextResponse.json({
      data: events,
      organization,
      meta: {
        count: events.length,
        orgId: organization?.id
      }
    }));

  } catch (error: any) {
    console.error('Endorsements API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
