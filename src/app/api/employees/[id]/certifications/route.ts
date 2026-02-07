import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const snapshot = await db.collection('certifications')
      .where('employeeId', '==', id)
      .orderBy('dateEarned', 'desc')
      .get();
    const certs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ data: certs });
  } catch (error: any) {
    return NextResponse.json({ error: { code: 'INTERNAL_ERROR', message: error.message } }, { status: 500 });
  }
}

// ... existing POST ...
import { validateApiKey } from '@/lib/api-key';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { name, issuingBody, dateEarned, expirationDate, verificationUrl } = body;

    // 1. Create Career Event
    const eventRef = await db.collection('career_events').add({
      employeeId: id,
      type: 'certification',
      title: `Earned Certification: ${name}`,
      description: `Issued by ${issuingBody}`,
      metadata: { name, issuingBody, dateEarned },
      occurredAt: dateEarned || new Date().toISOString(),
      verificationStatus: 'pending',
      haloTransactionHash: null,
      createdAt: new Date().toISOString(),
    });

    // 2. Create Certification Record
    const certRef = await db.collection('certifications').add({
      employeeId: id,
      name,
      issuingBody,
      dateEarned: dateEarned || new Date().toISOString(),
      expirationDate: expirationDate || null,
      verificationUrl: verificationUrl || null,
      careerEventId: eventRef.id,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ 
      data: { 
        id: certRef.id, 
        careerEventId: eventRef.id 
      } 
    }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
