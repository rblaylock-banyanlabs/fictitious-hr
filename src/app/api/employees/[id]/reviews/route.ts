import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const snapshot = await db.collection('performance_reviews')
      .where('employeeId', '==', id)
      .orderBy('reviewPeriod', 'desc')
      .get();
    const reviews = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json({ data: reviews });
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
    const { reviewPeriod, overallRating, strengths, growthAreas, reviewerName } = body;

    // 1. Create Career Event
    const eventRef = await db.collection('career_events').add({
      employeeId: id,
      type: 'performance_review',
      title: `Performance Review: ${reviewPeriod}`,
      description: `Overall Rating: ${overallRating}/5`,
      metadata: { reviewPeriod, overallRating, reviewerName },
      occurredAt: new Date().toISOString(),
      verificationStatus: 'pending',
      haloTransactionHash: null,
      createdAt: new Date().toISOString(),
    });

    // 2. Create Review Record
    const reviewRef = await db.collection('performance_reviews').add({
      employeeId: id,
      reviewPeriod,
      overallRating,
      strengths: strengths || [],
      growthAreas: growthAreas || [],
      reviewerName,
      careerEventId: eventRef.id,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ 
      data: { 
        id: reviewRef.id, 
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
