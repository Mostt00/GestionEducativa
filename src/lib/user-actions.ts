'use client';

import type { Role } from './types';

type UserData = {
    name: string;
    email: string;
    password?: string;
    role: Role;
    grade?: string;
    department?: string;
    phone?: string;
    address?: string;
    birthDate?: string;
    photoFile?: File;
    photoURL?: string;
};

// Simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const createUser = async (data: UserData) => {
    console.log("Simulating user creation (local):", data.email);
    
    await delay(500);

    if (!data.password) {
        throw new Error("La contraseña es requerida para nuevos usuarios.");
    }

    const newUser = {
        id: `local-${Date.now()}`,
        uid: `local-${Date.now()}`,
        ...data,
        photoURL: data.photoFile ? URL.createObjectURL(data.photoFile) : undefined,
    };
    
    console.log(`User ${data.name} would be created.`, newUser);

    return newUser;
};

export const updateUser = async (id: string, data: Partial<UserData>) => {
    console.log(`Simulating update for user ${id} (local):`, data);
    
    await delay(500);

    const updatedUser = {
        id,
        uid: id,
        name: data.name!,
        email: data.email!,
        role: data.role!,
        ...data,
        photoURL: data.photoFile ? URL.createObjectURL(data.photoFile) : data.photoURL,
    }
    
    console.log(`User ${id} would be updated in the local store/file.`);
    
    return updatedUser;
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
