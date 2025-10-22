'use client';

import { doc, setDoc, updateDoc, deleteDoc, getFirestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { initializeApp, getApps } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";
import type { User, Role } from './types';

type UserData = {
    name: string;
    email: string;
    password?: string;
    role: Role;
    studentType?: 'colegio' | 'universidad';
    grade?: string;
    department?: string;
    phone?: string;
    address?: string;
    birthDate?: string;
    photoFile?: File;
    photoURL?: string;
};

// Create a temporary secondary Firebase app instance to manage users
// This is a workaround to create users from the client-side without signing out the current admin user.
const secondaryApp = getApps().find(app => app.name === 'secondary') || initializeApp(firebaseConfig, "secondary");
const secondaryAuth = getAuth(secondaryApp);
const firestore = getFirestore(secondaryApp);
const storage = getStorage(secondaryApp);

export const createUser = async (data: UserData) => {
    if (!secondaryAuth) {
        throw new Error("La autenticación secundaria no está disponible.");
    }
    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }

    // 1. Create user in Firebase Authentication
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.password);
    const user = userCredential.user;

    let photoURL = 'https://p.kindpng.com/picc/s/22-223941_transparent-user-png-samsung-user-icon-png-png.png'; // Default avatar

    // 2. Upload photo to Firebase Storage if provided
    if (data.photoFile) {
        const storageRef = ref(storage, `avatars/${user.uid}/${data.photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, data.photoFile);
        photoURL = await getDownloadURL(snapshot.ref);
    }
    
    // 3. Create user profile document in Firestore
    const userDocRef = doc(firestore, "users", user.uid);

    const userProfile: Omit<User, 'id'> = {
        uid: user.uid,
        name: data.name,
        email: data.email,
        role: data.role,
        photoURL: photoURL,
        studentType: data.role === 'student' ? data.studentType : undefined,
        grade: data.grade || '',
        department: data.department || '',
        phone: data.phone || '',
        address: data.address || '',
        birthDate: data.birthDate || '',
    };
    
    // Remove undefined fields before saving
    Object.keys(userProfile).forEach(key => (userProfile as any)[key] === undefined && delete (userProfile as any)[key]);

    await setDoc(userDocRef, userProfile);

    // Return the complete user object
    return { id: user.uid, ...userProfile };
};

export const updateUser = async (id: string, data: Partial<UserData>) => {
    const userDocRef = doc(firestore, "users", id);
    let photoURL = data.photoURL;

    // Upload new photo if provided
    if (data.photoFile) {
        const storageRef = ref(storage, `avatars/${id}/${data.photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, data.photoFile);
        photoURL = await getDownloadURL(snapshot.ref);
    }

    const updateData: Partial<User> = {
        name: data.name,
        role: data.role,
        studentType: data.role === 'student' ? data.studentType : undefined,
        grade: data.grade,
        department: data.role !== 'student' ? data.department : undefined,
        phone: data.phone,
        address: data.address,
        birthDate: data.birthDate,
        photoURL: photoURL,
    };
    
    // Remove undefined fields before updating
    Object.keys(updateData).forEach(key => (updateData as any)[key] === undefined && delete (updateData as any)[key]);

    await updateDoc(userDocRef, updateData);

    return { id, ...data, photoURL };
};


export const deleteUser = async (uid: string) => {
    // This is a placeholder. Deleting users requires admin privileges and should be done via a backend function.
    // For now, we will delete the Firestore document.
    console.warn("Simulating user deletion. Only deleting Firestore document.");
    const userDocRef = doc(firestore, "users", uid);
    await deleteDoc(userDocRef);
    return { message: `Usuario ${uid} eliminado de Firestore.` };
};
