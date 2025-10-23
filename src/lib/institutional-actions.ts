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
    onError(new Error(`Failed to load data from ${collectionName}.`));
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
    const snapshot = await getDocs(collRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
}

/**
 * Creates a new document in a specified collection.
 */
export const createDocument = async <T extends object>(
  firestore: Firestore,
  collectionName: string,
  data: T
) => {
  const collRef = collection(firestore, collectionName);
  await addDoc(collRef, {
    ...data,
    fechaCreacion: serverTimestamp(),
  });
};

/**
* Updates an existing document in a specified collection.
*/
export const updateDocument = async <T extends object>(
  firestore: Firestore,
  collectionName: string,
  docId: string,
  data: Partial<T>
) => {
  const docRef = doc(firestore, collectionName, docId);
  await updateDoc(docRef, {
    ...data,
    fechaModificacion: serverTimestamp(),
  });
};

/**
* Deletes a document from a specified collection.
*/
export const deleteDocument = async (
  firestore: Firestore,
  collectionName: string,
  docId: string
) => {
  const docRef = doc(firestore, collectionName, docId);
  await deleteDoc(docRef);
};
