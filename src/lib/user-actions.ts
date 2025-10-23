'use client';

import { doc, setDoc, updateDoc, deleteDoc, getFirestore } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAuth, createUserWithEmailAndPassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { initializeApp, getApps } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";
import type { User, Role } from './types';
import { errorEmitter } from "@/firebase/error-emitter";
import { FirestorePermissionError } from "@/firebase/errors";


export type UserData = {
    name: string;
    email: string;
    password?: string;
    role: Role;
    grade?: string;
    semestre?: string;
    department?: string;
    phone?: string;
    address?: string;
    birthDate?: string;
    photoFile?: File;
    photoURL?: string;
    institutionId?: string;
    sedeId?: string;
    programaId?: string;
};

// Create a temporary secondary Firebase app instance to manage users
// This is a workaround to create/delete users from the client-side without signing out the current admin user.
const mainApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const secondaryApp = getApps().find(app => app.name === 'secondary') || initializeApp(firebaseConfig, "secondary");
const secondaryAuth = getAuth(secondaryApp);
const firestore = getFirestore(mainApp);
const storage = getStorage(mainApp);

export const reauthenticateUser = async (password: string) => {
    const mainAuth = getAuth(mainApp);
    const user = mainAuth.currentUser;
    if (!user) throw new Error("No hay un usuario actualmente autenticado.");
    if (!user.email) throw new Error("El usuario actual no tiene un email para re-autenticar.");

    const credential = EmailAuthProvider.credential(user.email, password);
    return reauthenticateWithCredential(user, credential);
};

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
        grade: data.grade || '',
        semestre: data.semestre || '',
        department: data.department || '',
        phone: data.phone || '',
        address: data.address || '',
        birthDate: data.birthDate || '',
        institutionId: data.institutionId,
        sedeId: data.sedeId,
        programaId: data.programaId,
    };
    
    // Remove undefined fields before saving
    Object.keys(userProfile).forEach(key => (userProfile as any)[key] === undefined && delete (userProfile as any)[key]);

    setDoc(userDocRef, userProfile)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: userProfile,
        });
        errorEmitter.emit('permission-error', permissionError);
      });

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
        grade: data.grade,
        semestre: data.semestre,
        department: data.role !== 'student' ? data.department : undefined,
        phone: data.phone,
        address: data.address,
        birthDate: data.birthDate,
        photoURL: photoURL,
        institutionId: data.institutionId,
        sedeId: data.sedeId,
        programaId: data.programaId,
    };
    
    // Remove undefined fields before updating
    Object.keys(updateData).forEach(key => (updateData as any)[key] === undefined && delete (updateData as any)[key]);

    updateDoc(userDocRef, updateData)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });


    return { id, ...data, photoURL };
};


export const deleteUser = async (uid: string) => {
    // IMPORTANT: This function is simulating an admin action from the client-side.
    // In a real-world production app, this should be a secure Cloud Function
    // triggered by the client, not executed directly in the client.
    
    // 1. Delete user from Firestore
    const userDocRef = doc(firestore, "users", uid);
    await deleteDoc(userDocRef);

    // 2. Delete user from Firebase Authentication
    // This is the part that typically requires admin privileges on a backend.
    // We are using a workaround here for the prototyping environment.
    // In a real app, you would call a Cloud Function here.
    // For example: `const deleteUserFn = httpsCallable(functions, 'deleteUser'); await deleteUserFn({ uid });`
    
    // As we can't call a real backend function, we can't truly delete the user from Auth here.
    // The placeholder `deleteUserAction` in `usuarios/page.tsx` will just remove it from firestore.
    // To make this fully work, a backend function is required.
    // For now, we just log a message that this part is simulated.
    console.warn(`User ${uid} deleted from Firestore. In a real app, a Cloud Function should be called to delete the user from Firebase Authentication.`);


    return { message: `Usuario ${uid} eliminado de Firestore.` };
};
