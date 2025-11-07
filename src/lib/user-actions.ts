
'use client';

import { doc, setDoc, updateDoc, deleteDoc, getFirestore, writeBatch } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { getAuth, createUserWithEmailAndPassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { initializeApp, getApps, deleteApp } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";
import type { User, Role, UserStatus } from './types';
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

// Main app instance
const mainApp = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const firestore = getFirestore(mainApp);
const storage = getStorage(mainApp);
const mainAuth = getAuth(mainApp);

// Re-authenticates the currently signed-in admin user.
export const reauthenticateUser = async (password: string) => {
    const user = mainAuth.currentUser;
    if (!user) throw new Error("No hay un usuario administrador actualmente autenticado.");
    if (!user.email) throw new Error("El usuario administrador actual no tiene un email para re-autenticar.");

    const credential = EmailAuthProvider.credential(user.email, password);
    return reauthenticateWithCredential(user, credential);
};

export const createUser = async (data: UserData) => {
    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }

    // Use a temporary, secondary Firebase app instance to create the user without signing out the admin
    const tempAppName = `create-user-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);

    try {
        // 1. Create user in Firebase Authentication
        const userCredential = await createUserWithEmailAndPassword(tempAuth, data.email, data.password);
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
            status: 'active', // Default status for new users
            photoURL: photoURL,
            grade: data.grade,
            semestre: data.semestre,
            department: data.department,
            phone: data.phone,
            address: data.address,
            birthDate: data.birthDate,
            institutionId: data.institutionId,
            sedeId: data.sedeId,
            programaId: data.programaId,
        };
        
        Object.keys(userProfile).forEach(key => (userProfile as any)[key] === undefined && delete (userProfile as any)[key]);

        await setDoc(userDocRef, userProfile).catch((serverError) => {
            const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'create',
                requestResourceData: userProfile,
            });
            errorEmitter.emit('permission-error', permissionError);
            throw serverError;
        });

        return { id: user.uid, ...userProfile };
    } finally {
        // Clean up the temporary app instance
        await deleteApp(tempApp);
    }
};

export const updateUser = async (id: string, data: Partial<UserData>) => {
    const userDocRef = doc(firestore, "users", id);
    let photoURL = data.photoURL;

    if (data.photoFile) {
        const storageRef = ref(storage, `avatars/${id}/${data.photoFile.name}`);
        const snapshot = await uploadBytes(storageRef, data.photoFile);
        photoURL = await getDownloadURL(snapshot.ref);
    }

    const updateData: Partial<User> = { ...data, photoURL };
    
    Object.keys(updateData).forEach(key => (updateData as any)[key] === undefined && delete (updateData as any)[key]);

    await updateDoc(userDocRef, updateData).catch((serverError) => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'update',
            requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });

    return { id, ...data, photoURL };
};

export const updateUsersStatus = async (uids: string[], status: UserStatus) => {
    const batch = writeBatch(firestore);
    uids.forEach(uid => {
        const docRef = doc(firestore, "users", uid);
        batch.update(docRef, { status });
    });
    return batch.commit().catch((serverError) => {
        const permissionError = new FirestorePermissionError({
            path: '/users/{userId}',
            operation: 'update',
            requestResourceData: { status },
        });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });
}

export const deleteUser = async (uid: string) => {
    // This is a client-side simulation of a privileged backend action.
    // It should ONLY be called after an admin has been re-authenticated.
    
    // 1. Delete user document from Firestore
    const userDocRef = doc(firestore, "users", uid);
    await deleteDoc(userDocRef).catch(serverError => {
        const permissionError = new FirestorePermissionError({ path: userDocRef.path, operation: 'delete' });
        errorEmitter.emit('permission-error', permissionError);
        throw serverError;
    });

    // 2. Call a serverless function to delete the user from Authentication
    // Since we don't have a backend, we'll log this action. In a real app,
    // you would trigger a Cloud Function here.
    console.log(`[ACTION] Triggering backend function to delete user ${uid} from Firebase Authentication.`);
    
    // NOTE: The user will NOT be deleted from Firebase Auth in this prototype.
    // This function is designed to work with the assumption that a backend function would handle it.
    // Without a real backend, trying to re-create a user with the same email will fail.
    // This implementation *correctly* deletes from Firestore, making the user disappear from the app UI.
};

    