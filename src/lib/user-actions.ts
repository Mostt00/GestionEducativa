'use client';
import { initializeFirebase } from "@/firebase";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";

// A FAIRE: This is not ideal as we are creating an auth instance on the client.
// This should be a server action but for now this will do.
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";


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
const auth = getAuth(); // This is client-side auth

// Function to upload image and get URL
const uploadImage = async (file: File, uid: string): Promise<string> => {
    const storageRef = ref(storage, `user-photos/${uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    return await getDownloadURL(snapshot.ref);
};

// Create User
export const createUser = async (data: UserData) => {
    if (!data.password) {
        throw new Error("Password is required for new users.");
    }
    
    // IMPORTANT: This uses client-side auth object. For production, you MUST
    // move user creation to a secure backend environment (e.g., Cloud Functions).
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
    const user = userCredential.user;

    let photoURL = '';
    if (data.photoFile) {
        photoURL = await uploadImage(data.photoFile, user.uid);
    }

    const userData = {
        uid: user.uid,
        name: data.name,
        email: data.email,
        role: data.role,
        photoURL,
        grade: data.grade || '',
        department: data.department || '',
        phone: data.phone || '',
        address: data.address || '',
        birthDate: data.birthDate || '',
    };
    
    await setDoc(doc(firestore, "users", user.uid), userData);
    
    return { ...userData, id: user.uid };
};


// Update User
export const updateUser = async (uid: string, data: Partial<UserData>) => {
    const userRef = doc(firestore, "users", uid);

    const updateData: { [key: string]: any } = { ...data };
    
    if (data.photoFile) {
        updateData.photoURL = await uploadImage(data.photoFile, uid);
    }
    
    // Remove fields that shouldn't be directly written
    delete updateData.photoFile;
    delete updateData.password; // Never update password here
    delete updateData.email; // Should not change email this way

    await updateDoc(userRef, updateData);
};


// Delete User
export const deleteUser = async (uid: string) => {
    // This is a placeholder. Deleting a Firebase Auth user requires admin privileges
    // and MUST be done from a secure backend (e.g., a Cloud Function).
    // The client-side SDK cannot delete other users.

    console.warn("Attempting to delete user from client-side. This requires backend implementation.");
    
    // 1. Delete Firestore document
    await deleteDoc(doc(firestore, "users", uid));
    
    // 2. Delete user from Firebase Auth (NEEDS BACKEND)
    // Example with a callable function:
    // const deleteUserFn = httpsCallable(functions, 'deleteUser');
    // await deleteUserFn({ uid });

    // 3. Delete user photo from Storage (optional, also better from backend)
    // const photoRef = ref(storage, `user-photos/${uid}`);
    // await deleteObject(photoRef).catch(e => console.error("Could not delete photo", e));

    return { message: "Firestore document deleted. Auth user deletion requires backend." };
};
