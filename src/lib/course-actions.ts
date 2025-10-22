'use client';

import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  type Firestore 
} from "firebase/firestore";
import type { Course } from "./types";

// Type for the data used to create/update a course, without the ID, codigo and fechaCreacion
export type CourseData = Omit<Course, 'id' | 'codigo' | 'fechaCreacion'>;

/**
 * Listens for real-time updates to the courses collection.
 * @param firestore - The Firestore instance.
 * @param callback - Function to call with the updated courses list.
 * @param onError - Function to call on error.
 * @returns An unsubscribe function.
 */
export const listenToCourses = (
  firestore: Firestore,
  callback: (courses: Course[]) => void,
  onError: (error: Error) => void
) => {
  const coursesCollection = collection(firestore, "cursos");
  const unsubscribe = onSnapshot(coursesCollection, (snapshot) => {
    const courses = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course));
    callback(courses);
  }, (error) => {
    console.error("Error listening to courses:", error);
    onError(error);
  });
  return unsubscribe;
};

/**
 * Generates a unique course code.
 * @param courseName - The name of the course.
 * @returns A unique code (e.g., MA4582).
 */
const generateCourseCode = (courseName: string): string => {
    const prefix = courseName.substring(0, 2).toUpperCase();
    const randomNumber = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
    return `${prefix}${randomNumber}`;
};

/**
 * Creates a new course in Firestore.
 * @param firestore - The Firestore instance.
 * @param courseData - The data for the new course.
 * @returns A promise that resolves when the course is created.
 */
export const createCourse = async (firestore: Firestore, courseData: CourseData) => {
  const coursesCollection = collection(firestore, "cursos");
  const codigo = generateCourseCode(courseData.nombre);
  await addDoc(coursesCollection, {
    ...courseData,
    codigo,
    fechaCreacion: serverTimestamp(),
  });
};

/**
 * Updates an existing course in Firestore.
 * @param firestore - The Firestore instance.
 * @param courseId - The ID of the course to update.
 * @param courseData - The data to update.
 * @returns A promise that resolves when the course is updated.
 */
export const updateCourse = async (firestore: Firestore, courseId: string, courseData: Partial<CourseData>) => {
  const courseDoc = doc(firestore, "cursos", courseId);
  // We ensure `codigo` is not part of the update data.
  const { codigo, ...updateData } = courseData as any;
  await updateDoc(courseDoc, updateData);
};

/**
 * Deletes a course from Firestore.
 * @param firestore - The Firestore instance.
 * @param courseId - The ID of the course to delete.
 * @returns A promise that resolves when the course is deleted.
 */
export const deleteCourse = async (firestore: Firestore, courseId: string) => {
  const courseDoc = doc(firestore, "cursos", courseId);
  await deleteDoc(courseDoc);
};
