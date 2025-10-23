'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';

// This is a client component that will only run in the browser.
// It's used to listen for custom 'permission-error' events and
// throw them as uncaught exceptions, which Next.js will then
// display in its development error overlay. This is crucial for
// debugging Firestore security rules.

export function FirebaseErrorListener() {
  useEffect(() => {
    const handleError = (error: Error) => {
      // Throw the error so Next.js can catch it and display the overlay.
      // This provides a much better developer experience for debugging security rules.
      throw error;
    };

    errorEmitter.on('permission-error', handleError);

    return () => {
      errorEmitter.off('permission-error', handleError);
    };
  }, []);

  // This component does not render anything to the DOM.
  return null;
}
