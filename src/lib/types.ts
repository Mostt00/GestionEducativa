export type Role = 'student' | 'teacher' | 'admin' | 'coordinator';

export type User = {
  id: string;
  name: string;
  email: string;
  avatarId: string;
  role: Role;
};

export type Course = {
  id: string;
  name: string;
  subject: string;
  progress?: number;
  grade?: string;
  teacher?: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  time: string;
  type: 'class' | 'deadline' | 'event';
};

export type Finance = {
  id: string;
  description: string;
  amount: number;
  status: 'Pagado' | 'Pendiente' | 'Vencido';
  dueDate: string;
};
