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
        // Handle potential quoting issues in env vars
        const sanitizedJson = serviceAccountJson.trim().replace(/^'|'$/g, '');
        serviceAccount = JSON.parse(sanitizedJson);
      } catch (e) {
        console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY JSON:', e);
      }
    } 

    if (serviceAccount && serviceAccount.private_key) {
      // Fix for private key newline characters in environment variables
      // We handle both literal \n and real newlines
      if (typeof serviceAccount.private_key === 'string') {
        serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
      }

      initializeApp({
        credential: cert(serviceAccount),
        projectId: projectId,
      });
      console.log('Firebase Admin initialized with service account key');
    } else {
      // Try to initialize with default credentials (ADC)
      initializeApp({
        projectId: projectId,
      });
      console.log('Firebase Admin initialized with default credentials');
    }
  } catch (error) {
    console.error('Error initializing Firebase Admin:', error);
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
