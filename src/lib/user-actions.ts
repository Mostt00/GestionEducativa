'use client';
import { initializeFirebase } from "@/firebase";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth"; // This will be simulated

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
const createAuthUser = async (email: string, password_not_used: string) => {
    // In a real scenario, you'd never pass the password to the client.
    // This function simulates creating a user and returning a UID.
    console.log(`Simulating creation of user ${email} on the backend.`);
    return {
        uid: `fake-uid-${Date.now()}`,
        email: email,
    };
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
    
    // 1. Create user in Auth (simulated backend call)
    const userCredential = await createAuthUser(data.email, data.password);
    const user = { uid: userCredential.uid };

    // 2. Upload photo if it exists
    let photoURL = '';
    if (data.photoFile) {
        photoURL = await uploadImage(data.photoFile, user.uid);
    }

    // 3. Create user document in Firestore
    const userData = {
        uid: user.uid,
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
    
    await setDoc(doc(firestore, "users", user.uid), userData);
    
    // We return the full user object with the generated ID
    return { ...userData, id: user.uid };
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
