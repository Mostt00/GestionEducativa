'use client';
import { initializeFirebase } from "@/firebase";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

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

// This is a mock of a backend function, as client-side user creation is not secure.
// In a real app, this would be a Firebase Cloud Function.
const createAuthUserOnBackend = async (email: string, password_not_used: string) => {
    // In a real scenario, you'd never handle the password on the client.
    // This function simulates an async backend call that creates a user and returns a UID.
    console.log(`[Backend Simulation] Creating auth user for ${email}.`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    const fakeUid = `fake-uid-${Date.now()}`;
    console.log(`[Backend Simulation] User created with UID: ${fakeUid}.`);
    return { uid: fakeUid };
};

const uploadImage = async (file: File, uid: string): Promise<string> => {
    const storageRef = ref(storage, `user-photos/${uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

export const createUser = async (data: UserData) => {
    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }
    
    // 1. Create user in Auth via a secure backend call (simulated)
    const { uid } = await createAuthUserOnBackend(data.email, data.password);

    // 2. Upload photo if it exists
    let photoURL = '';
    if (data.photoFile) {
        photoURL = await uploadImage(data.photoFile, uid);
    }

    // 3. Create user document in Firestore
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
    await setDoc(doc(firestore, "users", uid), userData);
    console.log("✅ Usuario guardado correctamente en Firestore");
    
    // We return the full user object with the generated ID
    return { ...userData, id: uid };
};

export const updateUser = async (uid: string, data: Partial<UserData>) => {
    const userRef = doc(firestore, "users", uid);

    const updateData: { [key: string]: any } = { ...data };
    
    if (data.photoFile) {
        updateData.photoURL = await uploadImage(data.photoFile, uid);
    }
    
    // Remove fields that shouldn't be directly written
    delete updateData.photoFile;
    delete updateData.password; // Never update password here

    await updateDoc(userRef, updateData);
};

export const deleteUser = async (uid: string) => {
    // This is a placeholder. Deleting a Firebase Auth user requires admin privileges
    // and MUST be done from a secure backend (e.g., a Cloud Function).
    console.warn("Intentando eliminar usuario desde el lado del cliente. Esto requiere implementación de backend.");
    
    // 1. Delete Firestore document
    await deleteDoc(doc(firestore, "users", uid));
    
    // In a real app, you would also delete from Auth and Storage via a backend call.
    return { message: "Documento de Firestore eliminado. La eliminación del usuario de Auth requiere backend." };
};
