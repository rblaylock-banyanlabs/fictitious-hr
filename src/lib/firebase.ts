import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

function initializeFirebase() {
  if (getApps().length > 0) return;

  try {
    let serviceAccount: any = null;
    const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

    if (serviceAccountJson && serviceAccountJson !== '{}') {
      try {
        let cleaned = serviceAccountJson.trim();
        
        // Stage 1: Strip outer wrapper quotes
        if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || 
            (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
          cleaned = cleaned.slice(1, -1);
        }

        // Stage 2: Recursive Unescape
        // We replace escaped quotes until there are no more, handles multiple escaping layers
        let prevCleaned = "";
        while (cleaned !== prevCleaned && cleaned.includes('\\"')) {
          prevCleaned = cleaned;
          cleaned = cleaned.replace(/\\"/g, '"');
        }
        
        // Stage 3: Normalize common mistakes in stringify-then-paste
        cleaned = cleaned.replace(/\\\\"/g, '"');

        console.log('Final unescaped string starts with:', cleaned.substring(0, 30));
        serviceAccount = JSON.parse(cleaned);
        console.log('Firebase Service Account parsed successfully.');
      } catch (e: any) {
        console.error('Firebase Service Account Parsing Failed:', e.message);
        // Emergency Fallback: If it's still failing, try to parse the raw string directly
        try {
           serviceAccount = JSON.parse(serviceAccountJson);
        } catch (finalError) {
           console.error('CRITICAL: All attempts to initialize Firebase Admin failed.');
        }
      }
    } 

    if (serviceAccount && serviceAccount.private_key) {
      // Fix for private key newline characters
      if (typeof serviceAccount.private_key === 'string') {
        serviceAccount.private_key = serviceAccount.private_key
          .replace(/\\n/g, '\n')
          .replace(/\\\\n/g, '\n');
      }

      initializeApp({
        credential: cert(serviceAccount),
        projectId: projectId,
      });
      console.log('Firebase Admin initialized with service account key');
    } else {
      console.warn('No valid service account key found. Falling back to default credentials (ADC).');
      if (process.env.NODE_ENV === 'development') {
        console.log('Environment Hint: Ensure FIREBASE_SERVICE_ACCOUNT_KEY is correctly set in .env.local');
      }
      
      initializeApp({
        projectId: projectId,
      });
    }
  } catch (error: any) {
    console.error('Error during Firebase initialization:', error.message);
  }
}

/**
 * Creates a recursive dummy proxy that prevents crashes during build.
 * It returns itself for every property access and function call.
 */
function createDummyProxy(): any {
  const dummy: any = new Proxy(() => dummy, {
    get: (target, prop) => {
      if (prop === 'then') return undefined; 
      if (prop === 'docs') return []; 
      if (prop === 'exists') return false;
      if (prop === 'data') return () => ({});
      if (prop === 'commit') return () => Promise.resolve();
      return dummy;
    },
    apply: () => {
      // If they are calling a method on the dummy, return the dummy for chaining
      return dummy;
    }
  });
  return dummy;
}

// Lazy-initialized Firestore instance using a Proxy
// This prevents getFirestore() from being called during the Next.js build phase
export const db = new Proxy({} as Firestore, {
  get(_, prop) {
    initializeFirebase();
    try {
      const instance = getFirestore();
      const value = (instance as any)[prop];
      if (typeof value === 'function') {
        return value.bind(instance);
      }
      return value;
    } catch (e) {
      // During build or when initialization fails, return a robust dummy
      const dummy = createDummyProxy();
      return dummy;
    }
  }
});
