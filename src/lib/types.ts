

export type Role = 'student' | 'teacher' | 'admin' | 'coordinator';
export type UserStatus = 'active' | 'inactive';

export type User = {
  id: string; // This will be the Firebase Auth UID
  uid: string; // Explicitly keeping uid as it's used in Firestore docs
  name: string;
  email: string;
  avatarId?: string; // Kept for placeholder, but photoURL will be primary
  photoURL?: string;
  role: Role;
  status?: UserStatus; // Added status field
  phone?: string;
  grade?: string; // For students
  semestre?: string; // For university students
  department?: string; // For teachers/coordinators
  address?: string;
  birthDate?: string;
  institutionId?: string;
  sedeId?: string;
  programaId?: string;
  periodoId?: string;
};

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
    periodoId?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  time?: string;
  type: 'class' | 'deadline' | 'event' | 'note';
  date: Date;
  isUserNote?: boolean; // Flag to distinguish user notes
};

export type UserCalendarNote = {
    id: string;
    userId: string;
    title: string;
    date: string; // Stored as 'YYYY-MM-DD'
    type: 'note';
}

export type Finance = {
  id: string;
  description: string;
  amount: number;
  status: 'Pagado' | 'Pendiente' | 'Vencido';
  dueDate: string;
};

export type NewsItem = {
    id: string;
    title: string;
    category: string;
    src: string;
}

export type Course = {
  id: string;
  name: string;
  subject: string;
  grade: string;
  cortes?: Corte[];
};

export type Corte = {
  id: string;
  name: string;
  assignments: Assignment[];
}

export type Assignment = {
    id: string;
    title: string;
    description: string;
    weight: number;
    grade: number | null;
}


// --- Institutional Settings Types ---

export type Institution = {
    id: string;
    nombre: string;
    tipo: 'colegio' | 'universidad';
    logoUrl?: string;
}

export type AcademicPeriod = {
    id: string;
    institutionId: string;
    nombre: string;
    tipo: 'colegio' | 'universidad';
    divisiones: 1 | 2 | 3;
}

export type Sede = {
    id: string;
    institutionId: string;
    nombre: string;
    direccion: string;
    ciudad: string;
    codigoInterno: string;
}

export type Program = {
    id: string;
    institutionId: string;
    nombre: string;
    sedeId: string;
    tipo: 'colegio' | 'universidad';
}

export type BaseSubject = {
    id: string;
    institutionId: string;
    nombre: string;
    codigo: string;
    tipo: 'colegio' | 'universidad';
    sedeId: string;
    programaId: string;
    periodoId: string;
    semestre?: string;
}
