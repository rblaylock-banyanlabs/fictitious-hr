import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { 
  SEED_ORGANIZATION, 
  SEED_DEPARTMENTS, 
  SEED_EMPLOYEES, 
  SEED_CAREER_EVENTS 
} from '@/lib/seed-data';
import { validateApiKey } from '@/lib/api-key';

export async function POST(request: Request) {
  // Validate API Key
  const authError = validateApiKey(request as any);
  if (authError) return authError;

  try {
    const batch = db.batch();

    // 1. Clear existing data
    const collections = ['organizations', 'departments', 'employees', 'career_events', 'certifications', 'performance_reviews'];
    
    for (const collectionName of collections) {
      const snapshot = await db.collection(collectionName).get();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
    }

    // 2. Seed Organization
    const orgRef = db.collection('organizations').doc(SEED_ORGANIZATION.id);
    batch.set(orgRef, SEED_ORGANIZATION);

    // 3. Seed Departments
    SEED_DEPARTMENTS.forEach(dept => {
      const deptRef = db.collection('departments').doc(dept.id);
      batch.set(deptRef, dept);
    });

    // 4. Seed Employees
    SEED_EMPLOYEES.forEach(emp => {
      const empRef = db.collection('employees').doc(emp.id);
      batch.set(empRef, emp);
    });

    // 5. Seed Career Events
    SEED_CAREER_EVENTS.forEach(event => {
      const eventRef = db.collection('career_events').doc(event.id);
      batch.set(eventRef, event);
    });

    await batch.commit();

    return NextResponse.json({
      data: {
        seeded: true,
        counts: {
          organizations: 1,
          departments: SEED_DEPARTMENTS.length,
          employees: SEED_EMPLOYEES.length,
          careerEvents: SEED_CAREER_EVENTS.length,
        }
      }
    });

  } catch (error: any) {
    console.error('Seed Error:', error);
    return NextResponse.json(
      { error: { code: 'INTERNAL_ERROR', message: error.message } },
      { status: 500 }
    );
  }
}
