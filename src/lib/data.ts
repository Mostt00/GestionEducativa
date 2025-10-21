import type { User, Role, Course, CalendarEvent, Finance } from './types';

export const users: User[] = [
  { id: '1', name: 'Brayan Arley Arias Santiago', email: 'brayan@school.com', avatarId: 'student-avatar', role: 'student' },
  { id: '2', name: 'Dr. Bob Williams', email: 'bob@school.com', avatarId: 'teacher-avatar', role: 'teacher' },
  { id: '3', name: 'Charlie Brown', email: 'charlie@school.com', avatarId: 'admin-avatar', role: 'admin' },
  { id: '4', name: 'Diana Miller', email: 'diana@school.com', avatarId: 'coordinator-avatar', role: 'coordinator' },
];

export const studentCourses: Course[] = [
  { id: 'c0', name: 'INDUCCION TICS - ESTUDIANTES', subject: 'Ingeniería', grade: '0.00' },
  { id: 'c1', name: 'CREATIVIDAD Y PENSAMIENTO INNOVADOR', subject: 'Ingeniería', grade: '2.51' },
  { id: 'c2', name: 'DESARROLLO WEB', subject: 'Ingeniería', grade: '1.38' },
  { id: 'c3', name: 'SECURIDAD EN REDES', subject: 'Ingeniería', grade: '1.46' },
  { id: 'c4', name: 'DISEÑO DE SOFTWARE', subject: 'Ingeniería', grade: '2.70' },
  { id: 'c5', name: 'ESTADISTICA DESCRIPTIVA', subject: 'Ingeniería', grade: '1.50' },
  { id: 'c6', name: 'CALCULO MULTIVARIADO', subject: 'Ingeniería', grade: '1.78' },
];

export const teacherCourses: Course[] = [
  { id: 'c2', name: 'Física Moderna', subject: 'Ciencia' },
  { id: 'c5', name: 'Mecánica Cuántica', subject: 'Ciencia' },
];

export const studentCalendar: CalendarEvent[] = [
  { id: 'e1', title: 'Clase de Física Moderna', time: '10:00 AM - 11:30 AM', type: 'class' },
  { id: 'e2', title: 'Entrega tarea de Cálculo', time: '11:59 PM', type: 'deadline' },
  { id: 'e3', title: 'Grupo de estudio de Historia', time: '4:00 PM - 5:00 PM', type: 'event' },
];

export const studentFinances: Finance[] = [
    { id: 'f1', description: 'Matrícula Semestre de Otoño', amount: 5500, status: 'Pagado', dueDate: '2024-08-01' },
    { id: 'f2', description: 'Tasa de Laboratorio - Física', amount: 150, status: 'Pendiente', dueDate: '2024-09-15' },
    { id: 'f3', description: 'Multa de Biblioteca', amount: 25, status: 'Vencido', dueDate: '2024-09-01' },
];

export const predefinedCurricula = {
  'Física Moderna': '1. Introducción a la Relatividad (4 horas)\n2. Fundamentos de Mecánica Cuántica (6 horas)\n3. Estructuras Atómicas (5 horas)\n4. Física Nuclear (5 horas)',
  'Mecánica Cuántica': '1. La Función de Onda (6 horas)\n2. La Ecuación de Schrödinger (8 horas)\n3. Tunelización Cuántica (4 horas)\n4. Espín y Momento Angular (6 horas)',
};
