'use client';

import { doc, setDoc, updateDoc, deleteDoc, getFirestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { createUserWithEmailAndPassword, initializeApp } from "firebase/auth";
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
const secondaryApp = initializeApp(firebaseConfig, "secondary");
const secondaryAuth = secondaryApp.auth ? secondaryApp.auth() : undefined;
const firestore = getFirestore();
const storage = getStorage();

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
        studentType: data.studentType || undefined,
        grade: data.grade || '',
        department: data.department || '',
        phone: data.phone || '',
        address: data.address || '',
        birthDate: data.birthDate || '',
    };
    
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
        studentType: data.studentType,
        grade: data.grade,
        department: data.department,
        phone: data.phone,
        address: data.address,
        birthDate: data.birthDate,
        photoURL: photoURL,
    };
    
    // Remove undefined fields before updating
    Object.keys(updateData).forEach(key => updateData[key as keyof typeof updateData] === undefined && delete updateData[key as keyof typeof updateData]);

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

// This function is no longer needed
export const syncUsers = async () => {
    console.log("Sync function is not needed when using live Firestore data.");
    return Promise.resolve();
};
