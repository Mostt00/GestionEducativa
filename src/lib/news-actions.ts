'use client';

import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc,
  writeBatch,
  type Firestore,
  getDocs
} from "firebase/firestore";
import type { NewsItem } from "./types";
import { initialNewsData } from "./data";

/**
 * Listens for real-time updates to the news collection.
 * @param firestore - The Firestore instance.
 * @param callback - Function to call with the updated news list.
 * @param onError - Function to call on error.
 * @returns An unsubscribe function.
 */
export const listenToNews = (
  firestore: Firestore,
  callback: (news: NewsItem[]) => void,
  onError: (error: Error) => void
) => {
  const newsCollection = collection(firestore, "news");
  const unsubscribe = onSnapshot(newsCollection, (snapshot) => {
    const news = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NewsItem));
    callback(news);
  }, (error) => {
    console.error("Error listening to news:", error);
    onError(error);
  });
  return unsubscribe;
};

/**
 * Updates an existing news item in Firestore.
 * @param firestore - The Firestore instance.
 * @param newsId - The ID of the news item to update.
 * @param newsData - The data to update.
 * @returns A promise that resolves when the item is updated.
 */
export const updateNewsItem = async (firestore: Firestore, newsId: string, newsData: Partial<Omit<NewsItem, 'id'>>) => {
  const newsDoc = doc(firestore, "news", newsId);
  await updateDoc(newsDoc, newsData);
};

/**
 * Populates the news collection with initial data if it's empty.
 * @param firestore - The Firestore instance.
 * @returns A promise that resolves when the operation is complete.
 */
export const populateInitialNews = async (firestore: Firestore) => {
    const newsCollection = collection(firestore, "news");
    const snapshot = await getDocs(newsCollection);

    if (!snapshot.empty) {
        throw new Error("La colección de noticias ya tiene datos. No se requiere poblar.");
    }

    const batch = writeBatch(firestore);
    initialNewsData.forEach(newsItem => {
        // We let Firestore generate the document ID
        const docRef = doc(collection(firestore, "news")); 
        batch.set(docRef, newsItem);
    });

    await batch.commit();
};
