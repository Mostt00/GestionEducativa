'use client';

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

// Simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const createUser = async (data: UserData) => {
    console.log("Simulating user creation (local):", data.email);
    
    // Simulate network delay
    await delay(500);

    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }
    
    // In a real local-only app, you might push this to a state management store.
    // Here, we just log it and return success.
    console.log(`User ${data.name} would be created and added to a local store/file.`);

    return { id: `local-${Date.now()}`, ...data };
};

export const updateUser = async (uid: string, data: Partial<UserData>) => {
    console.log(`Simulating update for user ${uid} (local):`, data);
    
    // Simulate network delay
    await delay(500);
    
    console.log(`User ${uid} would be updated in the local store/file.`);
    
    return { message: "Usuario actualizado (simulado)." };
};

export const deleteUser = async (uid: string) => {
    console.log(`Simulating delete for user ${uid} (local).`);
    
    await delay(500);

    return { message: "Usuario eliminado (simulado)." };
};

// This function is no longer needed in a local-only context
export const syncUsers = async () => {
    console.log("Sync function is disabled in local mode.");
    return Promise.resolve();
};
