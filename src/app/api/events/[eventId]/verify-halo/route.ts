import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { validateApiKey } from '@/lib/api-key';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await params;
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    // 1. Fetch Event Data
    const eventDoc = await db.collection('career_events').doc(eventId).get();
    if (!eventDoc.exists) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Event not found' } },
        { status: 404 }
      );
    }

    const event = { id: eventDoc.id, ...eventDoc.data() } as any;
    
    // 2. Fetch Employee Data
    const employeeDoc = await db.collection('employees').doc(event.employeeId).get();
    const employee = { id: employeeDoc.id, ...employeeDoc.data() } as any;

    if (!employee.haloId) {
       // For demo purposes, we'll use a placeholder or the email if haloId is missing
    }

    // 3. Construct HALO Validation Payload (Matches README.md)
    // Map Ficticious-HR event types to HALO target types
    let targetType = 'experience';
    let targetData: any = {};

    if (event.type === 'certification') {
      targetType = 'certification';
      targetData = {
        name: event.metadata.name,
        issuingOrganization: event.metadata.issuingBody,
        issueDate: { 
          month: new Date(event.occurredAt).getMonth() + 1, 
          year: new Date(event.occurredAt).getFullYear() 
        }
      };
    } else if (event.type === 'skill_endorsement') {
      targetType = 'skill';
      targetData = {
        name: event.metadata.skillName || event.title,
        category: 'technical'
      };
    } else {
      // Default to experience for promotions, role changes, etc.
      targetType = 'experience';
      targetData = {
        company: 'Meridian Technologies', // Mock org name
        title: event.metadata.newTitle || event.title,
        employmentType: 'full-time',
        startDate: { 
          month: new Date(event.occurredAt).getMonth() + 1, 
          year: new Date(event.occurredAt).getFullYear() 
        }
      };
    }

    const haloPayload = {
      targetUserId: employee.haloId || employee.email,
      targetType,
      targetData: {
        ...targetData,
        externalId: eventId // Link back to HR system event
      },
      validatorName: 'Meridian Technologies HR',
      validatorEmail: 'hr@meridian.io',
      message: `Verified career milestone: ${event.title}`,
      expirationDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 5).toISOString() // 5 years
    };

    // 4. Send to HALO API
    const haloUrl = `${process.env.NEXT_PUBLIC_HALO_APP_URL || 'http://localhost:3001'}/api/v1/validations`;
    const haloApiKey = process.env.HALO_API_KEY || 'halo_demo_key_2026';

    console.log(`Sending validation to HALO: ${haloUrl}`);

    const haloRes = await fetch(haloUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${haloApiKey}`
      },
      body: JSON.stringify(haloPayload)
    });

    if (!haloRes.ok) {
      const errorData = await haloRes.json();
      throw new Error(errorData.error?.message || `HALO API responded with ${haloRes.status}`);
    }

    const haloData = await haloRes.json();

    // 5. Update Local Event Status
    await db.collection('career_events').doc(eventId).update({
      verificationStatus: 'pending', // Still pending until user accepts in HALO
      haloValidationId: haloData.validationId,
      updatedAt: new Date().toISOString()
    });

    return NextResponse.json({ 
      success: true, 
      haloData 
    });

  } catch (error: any) {
    console.error('Verify-HALO API Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
