'use client';
import { initializeFirebase } from "@/firebase";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { initializeApp } from "firebase/app";
import { firebaseConfig } from "@/firebase/config";

type UserData = {
    name: string;
    email: string;
    password?: string;
    role: 'student' | 'teacher' | 'coordinator' | 'admin';
    grade?: string;
    department?: string;
    phone?: string;
    address?: string;
    birthDate?: string;
    photoFile?: File;
};

const { firestore } = initializeFirebase();
const storage = getStorage();

const uploadImage = async (file: File, uid: string): Promise<string> => {
    const storageRef = ref(storage, `user-photos/${uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

export const createUser = async (data: UserData) => {
    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }
    
    // In a real app, this should be a Cloud Function.
    // For prototyping, we use a secondary app instance to create a user without signing the admin out.
    const tempAppName = `temp-app-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);

    try {
        const userCredential = await createUserWithEmailAndPassword(tempAuth, data.email, data.password);
        const uid = userCredential.user.uid;
        
        let photoURL = '';
        const firestorePromises = [];

        if (data.photoFile) {
             photoURL = await uploadImage(data.photoFile, uid);
        }

        const userData = {
            uid: uid,
            name: data.name,
            email: data.email,
            role: data.role,
            photoURL,
            grade: data.grade || null,
            department: data.department || null,
            phone: data.phone || null,
            address: data.address || null,
            birthDate: data.birthDate || null,
        };
        
        console.log("Intentando guardar usuario en Firestore con UID:", uid);
        firestorePromises.push(setDoc(doc(firestore, "users", uid), userData));

        await Promise.all(firestorePromises);

        console.log("✅ Usuario guardado correctamente en Firestore");
        
        return { ...userData, id: uid };

    } catch (error) {
        // Handle errors (e.g., email already in use)
        console.error("Error creating user:", error);
        throw error;
    } finally {
        // Clean up the temporary auth instance
        await tempAuth.signOut();
    }
};

export const updateUser = async (uid: string, data: Partial<UserData>) => {
    const userRef = doc(firestore, "users", uid);

    const updateData: { [key: string]: any } = { ...data };
    
    if (data.photoFile) {
        updateData.photoURL = await uploadImage(data.photoFile, uid);
    }
    
    delete updateData.photoFile;
    delete updateData.password;

    await updateDoc(userRef, updateData);
};

export const deleteUser = async (uid: string) => {
    console.warn("Intentando eliminar usuario desde el lado del cliente. Esto requiere implementación de backend.");
    await deleteDoc(doc(firestore, "users", uid));
    return { message: "Documento de Firestore eliminado. La eliminación del usuario de Auth requiere backend." };
};

export const syncUsers = async () => {
    console.log("Starting user sync with Firebase Auth...");
    const { users: mockUsers } = await import('@/lib/data');

    const tempApp = initializeApp(firebaseConfig, `sync-app-${Date.now()}`);
    const tempAuth = getAuth(tempApp);

    for (const user of mockUsers) {
        try {
            await createUserWithEmailAndPassword(tempAuth, user.email, 'password123'); // Use a dummy password
            console.log(`Created user ${user.email} in Auth.`);
        } catch (error: any) {
            if (error.code === 'auth/email-already-in-use') {
                console.log(`User ${user.email} already exists in Auth.`);
            } else {
                console.error(`Error syncing user ${user.email}:`, error);
            }
        }
    }
    await tempAuth.signOut();
    console.log("User sync finished.");
};
