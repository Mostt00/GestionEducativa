export type Role = 'student' | 'teacher' | 'admin' | 'coordinator';

export type User = {
  id: string; // This will be the Firebase Auth UID
  uid: string; // Explicitly keeping uid as it's used in Firestore docs
  name: string;
  email: string;
  avatarId?: string; // Kept for placeholder, but photoURL will be primary
  photoURL?: string;
  role: Role;
  phone?: string;
  studentType?: 'colegio' | 'universidad';
  grade?: string; // For students
  department?: string; // For teachers/coordinators
  address?: string;
  birthDate?: string;
};

export type Assignment = {
  id: string;
  title: string;
  description: string;
  grade: number | null;
  weight: number;
};

export type Corte = {
  id: string;
  name: string;
  assignments: Assignment[];
};

export type Course = {
  id: string;
  nombre: string;
  descripcion: string;
  profesorAsignado: string; // Teacher's UID
  codigo: string;
  grado: string;
  tipoInstitucion: 'colegio' | 'universidad';
  cortePeriodo: 1 | 2 | 3;
  fechaCreacion?: any; // Firestore Timestamp
  // Old fields for student view, can be phased out or adapted
  subject?: string;
  progress?: number;
  grade?: string;
  cortes?: Corte[];
};


export type CalendarEvent = {
  id: string;
  title: string;
  time?: string;
  type: 'class' | 'deadline' | 'event' | 'note';
  date: Date;
};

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

// --- Institutional Settings Types ---

export type AcademicPeriod = {
    id: string;
    nombre: string;
    tipo: 'colegio' | 'universidad';
    divisiones: 1 | 2 | 3;
}

export type Sede = {
    id: string;
    nombre: string;
    direccion: string;
    ciudad: string;
    codigoInterno: string;
}

export type Program = {
    id: string;
    nombre: string;
    sedeId: string;
    tipo: 'colegio' | 'universidad';
}

export type BaseSubject = {
    id: string;
    nombre: string;
    codigo: string;
    area: string;
    tipo: 'colegio' | 'universidad';
}
