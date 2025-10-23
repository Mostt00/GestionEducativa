'use client';

import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  type Firestore,
  type CollectionReference,
  type DocumentData,
} from "firebase/firestore";
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";

type BaseEntity = { id: string };

/**
 * Listens for real-time updates to a specific collection.
 */
export const listenToCollection = <T extends BaseEntity>(
  firestore: Firestore,
  collectionName: string,
  callback: (data: T[]) => void,
  onError: (error: Error) => void
) => {
  const collRef = collection(firestore, collectionName) as CollectionReference<Omit<T, 'id'>>;
  
  const unsubscribe = onSnapshot(collRef, (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
    callback(data);
  }, (error) => {
    console.error(`Error listening to ${collectionName}:`, error);

    // Emit a detailed permission error for diagnosis
    const permissionError = new FirestorePermissionError({
        path: collRef.path,
        operation: 'list',
    });
    errorEmitter.emit('permission-error', permissionError);

    onError(new Error(`Failed to load data from ${collectionName}. Check security rules.`));
  });

  return unsubscribe;
};

/**
 * Fetches all documents from a collection once.
 */
export const getCollection = async <T extends BaseEntity>(
    firestore: Firestore,
    collectionName: string
): Promise<T[]> => {
    const collRef = collection(firestore, collectionName) as CollectionReference<Omit<T, 'id'>>;
    const snapshot = await getDocs(collRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: collRef.path,
            operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
}

/**
 * Creates a new document in a specified collection.
 */
export const createDocument = <T extends object>(
  firestore: Firestore,
  collectionName: string,
  data: T
) => {
  const collRef = collection(firestore, collectionName);
  const docData = { ...data, fechaCreacion: serverTimestamp() };
  return addDoc(collRef, docData).catch(serverError => {
    const permissionError = new FirestorePermissionError({
      path: `${collectionName}/<auto-id>`,
      operation: 'create',
      requestResourceData: docData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError; // Re-throw original error
  });
};

/**
* Updates an existing document in a specified collection.
*/
export const updateDocument = <T extends object>(
  firestore: Firestore,
  collectionName: string,
  docId: string,
  data: Partial<T>
) => {
  const docRef = doc(firestore, collectionName, docId);
  const docData = { ...data, fechaModificacion: serverTimestamp() };
  return updateDoc(docRef, docData).catch(serverError => {
    const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'update',
        requestResourceData: docData,
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError; // Re-throw original error
  });
};

/**
* Deletes a document from a specified collection.
*/
export const deleteDocument = (
  firestore: Firestore,
  collectionName: string,
  docId: string
) => {
  const docRef = doc(firestore, collectionName, docId);
  return deleteDoc(docRef).catch(serverError => {
    const permissionError = new FirestorePermissionError({
        path: docRef.path,
        operation: 'delete',
    });
    errorEmitter.emit('permission-error', permissionError);
    throw serverError; // Re-throw original error
  });
};
