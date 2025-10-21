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
  { id: 'c2', name: 'Modern Physics', subject: 'Science' },
  { id: 'c5', name: 'Quantum Mechanics', subject: 'Science' },
];

export const studentCalendar: CalendarEvent[] = [
  { id: 'e1', title: 'Modern Physics Lecture', time: '10:00 AM - 11:30 AM', type: 'class' },
  { id: 'e2', title: 'Calculus Assignment Due', time: '11:59 PM', type: 'deadline' },
  { id: 'e3', title: 'History Study Group', time: '4:00 PM - 5:00 PM', type: 'event' },
];

export const studentFinances: Finance[] = [
    { id: 'f1', description: 'Fall Semester Tuition', amount: 5500, status: 'Paid', dueDate: '2024-08-01' },
    { id: 'f2', description: 'Lab Fee - Physics', amount: 150, status: 'Due', dueDate: '2024-09-15' },
    { id: 'f3', description: 'Library Fine', amount: 25, status: 'Overdue', dueDate: '2024-09-01' },
];

export const predefinedCurricula = {
  'Modern Physics': '1. Introduction to Relativity (4 hours)\n2. Basics of Quantum Mechanics (6 hours)\n3. Atomic Structures (5 hours)\n4. Nuclear Physics (5 hours)',
  'Quantum Mechanics': '1. The Wave Function (6 hours)\n2. The Schrödinger Equation (8 hours)\n3. Quantum Tunneling (4 hours)\n4. Spin and Angular Momentum (6 hours)',
};
