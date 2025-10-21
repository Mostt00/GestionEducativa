export type Role = 'student' | 'teacher' | 'admin' | 'coordinator';

export type User = {
  id: string;
  name: string;
  email: string;
  avatarId: string;
  role: Role;
  phone?: string;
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
  name: string;
  subject: string;
  progress?: number;
  grade?: string;
  teacher?: string;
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
