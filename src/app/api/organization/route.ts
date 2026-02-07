import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { withCors } from '@/lib/api-key';

export async function GET() {
  try {
    const orgs = await db.collection('organizations').limit(1).get();
    
    if (orgs.empty) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Organization not found' } },
        { status: 404 }
      );
    }

    const org = { id: orgs.docs[0].id, ...orgs.docs[0].data() };
    
    return withCors(NextResponse.json({
      data: org,
      meta: {
        api_version: '1.0.0',
        trust_system: 'HALO_COMPLIANT'
      }
    }));

  } catch (error: any) {
    console.error('Organization API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
