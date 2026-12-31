import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
          messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
            };

            const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

            export const db = getFirestore(app);

            let authInstance: Auth | null = null;
            try {
              authInstance = getAuth(app);
              } catch {
                authInstance = null;
                }
                export const auth = authInstance;

                let storageInstance: FirebaseStorage | null = null;
                try {
                  storageInstance = getStorage(app);
                  } catch {
                    storageInstance = null;
                    }
                    export const storage = storageInstance;