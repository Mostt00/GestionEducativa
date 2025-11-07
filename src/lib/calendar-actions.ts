
'use client';

import {
  collection,
  onSnapshot,
  addDoc,
  deleteDoc,
  doc,
  type Firestore,
} from 'firebase/firestore';
import type { UserCalendarNote } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

/**
 * Listens for real-time updates to a user's personal calendar notes.
 */
export const listenToUserNotes = (
  firestore: Firestore,
  userId: string,
  callback: (notes: UserCalendarNote[]) => void,
  onError: (error: Error) => void
) => {
  const notesCollection = collection(firestore, `users/${userId}/calendar_notes`);

  const unsubscribe = onSnapshot(
    notesCollection,
    (snapshot) => {
      const notes = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() } as UserCalendarNote)
      );
      callback(notes);
    },
    (error) => {
      console.error(`Error listening to calendar notes for user ${userId}:`, error);
      const permissionError = new FirestorePermissionError({
        path: notesCollection.path,
        operation: 'list',
      });
      errorEmitter.emit('permission-error', permissionError);
      onError(new Error('Failed to load personal notes. Check security rules.'));
    }
  );

  return unsubscribe;
};

/**
 * Creates a new personal note for a user.
 */
export const createUserNote = (
  firestore: Firestore,
  userId: string,
  noteData: Omit<UserCalendarNote, 'id' | 'userId' | 'type'>
) => {
  const notesCollection = collection(firestore, `users/${userId}/calendar_notes`);
  const finalNote = {
    ...noteData,
    userId,
    type: 'note',
  };

  return addDoc(notesCollection, finalNote).catch((serverError) => {
    const permissionError = new FirestorePermissionError({
      path: `${notesCollection.path}/<auto-id>`,
      operation: 'create',
      requestResourceData: finalNote,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  });
};

/**
 * Deletes a user's personal note.
 */
export const deleteUserNote = (
  firestore: Firestore,
  userId: string,
  noteId: string
) => {
  const noteDoc = doc(firestore, `users/${userId}/calendar_notes`, noteId);

  return deleteDoc(noteDoc).catch((serverError) => {
    const permissionError = new FirestorePermissionError({
      path: noteDoc.path,
      operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError;
  });
};
