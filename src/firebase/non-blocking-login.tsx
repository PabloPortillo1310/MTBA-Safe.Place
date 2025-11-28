'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance).catch(err => {
    console.error("Anonymous sign-in failed", err);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking) and create initial user data. */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
      // User created successfully. Now create their initial Firestore document.
      const user = userCredential.user;
      if (user) {
        const db = getFirestore(authInstance.app);
        const alarmStateRef = doc(db, `users/${user.uid}/alarm/state`);
        
        const initialAlarmState = {
          isArmed: false,
          presenceDetected: false,
        };

        // Set the initial document for the new user.
        // This is also non-blocking.
        setDoc(alarmStateRef, initialAlarmState, { merge: true }).catch(dbError => {
          console.error("Failed to create initial alarm state for new user:", dbError);
        });
      }
    })
    .catch(err => {
      // This will catch errors from createUserWithEmailAndPassword
      console.error("Email/password sign-up failed", err);
    });
}


/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password).catch(err => {
    console.error("Email/password sign-in failed", err);
  });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate sign-out (non-blocking). */
export function initiateSignOut(authInstance: Auth): void {
    signOut(authInstance).catch(err => {
        console.error("Sign-out failed", err);
    });
}
