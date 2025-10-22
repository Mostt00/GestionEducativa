import type { User, Course, CalendarEvent, Finance, Corte, NewsItem } from './types';

export const users: User[] = [
  { id: '1', name: 'Brayan Arley Arias Santiago', email: 'brayan.estudiante2025@gmail.com', avatarId: 'student-avatar', role: 'student', phone: '3115551234' },
  { id: '2', name: 'Dr. Alan Grant', email: 'profesor.cienciascomputacion@gmail.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Ciencias de la Computación' },
  { id: '3', name: 'Charlie Brown', email: 'administracion.tecnoalta@gmail.com', avatarId: 'admin-avatar', role: 'admin' },
  { id: '4', name: 'Diana Miller', email: 'coordinador.proyectos@gmail.com', avatarId: 'coordinator-avatar', role: 'coordinator', department: 'Académico' },
  // 10 Nuevos Profesores
  { id: 't1', name: 'Dr. Ian Malcolm', email: 'ian.malcolm@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Matemáticas' },
  { id: 't2', name: 'Dra. Ellie Sattler', email: 'ellie.sattler@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Biología' },
  { id: 't3', name: 'Prof. John Keating', email: 'john.keating@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Literatura' },
  { id: 't4', name: 'Prof. Severus Snape', email: 'severus.snape@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Química' },
  { id: 't5', name: 'Prof. Minerva McGonagall', email: 'minerva.mcgonagall@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Física' },
  { id: 't6', name: 'Sr. Miyagi', email: 'mr.miyagi@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Filosofía' },
  { id: 't7', name: 'Yoda', email: 'yoda@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Humanidades' },
  { id: 't8', name: 'Obi-Wan Kenobi', email: 'obiwan.kenobi@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Historia' },
  { id: 't9', name: 'Prof. Charles Xavier', email: 'charles.xavier@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Psicología' },
  { id: 't10', name: 'Gandalf el Gris', email: 'gandalf.the.grey@example.com', avatarId: 'teacher-avatar', role: 'teacher', department: 'Idiomas' },
];

const courseAssignments: { [key: string]: Corte[] } = {
  c2: [
    {
      id: 'corte1',
      name: 'Corte 1 (30%)',
      assignments: [
        { id: 'a1', title: 'Taller 1: Fundamentos de la Web', description: 'Investigación sobre HTML, CSS y JavaScript.', grade: 4.5, weight: 10 },
        { id: 'a2', title: 'Quiz 1: Conceptos Básicos', description: 'Prueba corta sobre los temas vistos en clase.', grade: 3.0, weight: 10 },
        { id: 'a3', title: 'Proyecto 1: Mi Primera Página Web', description: 'Crear una página web estática personal.', grade: 5.0, weight: 10 },
      ],
    },
    {
      id: 'corte2',
      name: 'Corte 2 (30%)',
      assignments: [
        { id: 'a4', title: 'Taller 2: Frameworks de CSS', description: 'Investigación y práctica con TailwindCSS.', grade: 4.0, weight: 15 },
        { id: 'a5', title: 'Examen Parcial', description: 'Evaluación de todos los temas del corte.', grade: 3.5, weight: 15 },
      ],
    },
    {
      id: 'corte3',
      name: 'Corte 3 (40%)',
      assignments: [
        { id: 'a6', title: 'Proyecto Final: Aplicación Web', description: 'Desarrollo de una aplicación web interactiva con React.', grade: null, weight: 20 },
        { id: 'a7', title: 'Sustentación Proyecto Final', description: 'Presentación y defensa del proyecto final.', grade: null, weight: 20 },
      ],
    }
  ],
  // You can add assignments for other courses here
};


export const studentCourses: Course[] = [
  { id: 'c0', name: 'INDUCCION TICS - ESTUDIANTES', subject: 'Ingeniería', grade: '0.00', profesorAsignado: 't1' },
  { id: 'c1', name: 'CREATIVIDAD Y PENSAMIENTO INNOVADOR', subject: 'Ingeniería', grade: '2.51', profesorAsignado: 't2' },
  { id: 'c2', name: 'DESARROLLO WEB', subject: 'Ingeniería', grade: '1.38', cortes: courseAssignments.c2, profesorAsignado: '2' },
  { id: 'c3', name: 'SECURIDAD EN REDES', subject: 'Ingeniería', grade: '1.46', profesorAsignado: 't3' },
  { id: 'c4', name: 'DISEÑO DE SOFTWARE', subject: 'Ingeniería', grade: '2.70', profesorAsignado: 't4' },
  { id: 'c5', name: 'ESTADISTICA DESCRIPTIVA', subject: 'Ingeniería', grade: '1.50', profesorAsignado: 't5' },
  { id: 'c6', name: 'CALCULO MULTIVARIADO', subject: 'Ingeniería', grade: '1.78', profesorAsignado: 't1' },
  // 10 Nuevos Cursos
  { id: 'c7', name: 'Introducción a la Biología Celular', subject: 'Ciencia', grade: '4.10', profesorAsignado: 't2' },
  { id: 'c8', name: 'Poesía Romántica Inglesa', subject: 'Literatura', grade: '3.80', profesorAsignado: 't3' },
  { id: 'c9', name: 'Química Orgánica I', subject: 'Química', grade: '2.90', profesorAsignado: 't4' },
  { id: 'c10', name: 'Termodinámica', subject: 'Física', grade: '3.30', profesorAsignado: 't5' },
  { id: 'c11', name: 'Filosofía Oriental', subject: 'Filosofía', grade: '4.50', profesorAsignado: 't6' },
  { id: 'c12', name: 'Historia del Siglo XX', subject: 'Historia', grade: '3.90', profesorAsignado: 't8' },
  { id: 'c13', name: 'Psicología Cognitiva', subject: 'Psicología', grade: '4.20', profesorAsignado: 't9' },
  { id: 'c14', name: 'Alemán para Principiantes', subject: 'Idiomas', grade: '3.50', profesorAsignado: 't10' },
  { id: 'c15', name: 'Arte del Renacimiento', subject: 'Arte', grade: '4.80', profesorAsignado: 't7' },
  { id: 'c16', name: 'Fundamentos de la Teoría del Caos', subject: 'Matemáticas', grade: '3.10', profesorAsignado: 't1' },
];

export const teacherCourses: Course[] = [
  { id: 'c2', name: 'Física Moderna', subject: 'Ciencia', cortes: courseAssignments.c2, profesorAsignado: '2' },
  { id: 'c5', name: 'Mecánica Cuántica', subject: 'Ciencia', profesorAsignado: '2' },
];

// Get current year and month to make calendar events relevant
const now = new Date();
const year = now.getFullYear();
const month = now.getMonth();

export const studentCalendar: CalendarEvent[] = [
    { id: 'e1', title: 'Desarrollo Web', time: '10:00 AM', type: 'class', date: new Date(year, month, 2) },
    { id: 'e2', title: 'Entrega Proyecto 1', time: '11:59 PM', type: 'deadline', date: new Date(year, month, 5) },
    { id: 'e3', title: 'Reunión Grupo de Estudio', time: '4:00 PM', type: 'event', date: new Date(year, month, 5) },
    { id: 'e4', title: 'Cálculo Multivariado', time: '08:00 AM', type: 'class', date: new Date(year, month, 9) },
    { id: 'e5', title: 'Seguridad en Redes', time: '10:00 AM', type: 'class', date: new Date(year, month, 9) },
    { id: 'e6', title: 'Quiz 2 - Cálculo', time: '08:00 AM', type: 'deadline', date: new Date(year, month, 12) },
    { id: 'e7', title: 'Desarrollo Web', time: '10:00 AM', type: 'class', date: new Date(year, month, 16) },
    { id: 'e8', title: 'Cálculo Multivariado', time: '08:00 AM', type: 'class', date: new Date(year, month, 23) },
    { id: 'e9', title: 'Presentación Creatividad', time: 'Todo el día', type: 'event', date: new Date(year, month, 28) },
];

export const teacherCalendar: CalendarEvent[] = [
    { id: 't1', title: 'Clase: Física Moderna', time: '09:00 AM', type: 'class', date: new Date(year, month, 3) },
    { id: 't2', title: 'Reunión de departamento', time: '02:00 PM', type: 'event', date: new Date(year, month, 6) },
    { id: 't3', title: 'Límite para subir notas Corte 1', time: '11:59 PM', type: 'deadline', date: new Date(year, month, 10) },
    { id: 't4', title: 'Clase: Mecánica Cuántica', time: '11:00 AM', type: 'class', date: new Date(year, month, 11) },
    { id: 't5', title: 'Horas de consulta', time: '03:00 PM - 05:00 PM', type: 'event', date: new Date(year, month, 17) },
    { id: 't6', title: 'Preparar examen parcial', type: 'note', date: new Date(year, month, 18) },
];

export const adminCalendar: CalendarEvent[] = [
    { id: 'a1', title: 'Feriado Universitario', type: 'event', date: new Date(year, month, 1) },
    { id: 'a2', title: 'Reunión del Consejo', time: '10:00 AM', type: 'event', date: new Date(year, month, 5) },
    { id: 'a3', title: 'Plazo de Presupuesto', type: 'deadline', date: new Date(year, month, 15) },
    { id: 'a4', title: 'Planificación Estratégica', time: 'Todo el día', type: 'event', date: new Date(year, month, 20) },
    { id: 'a5', title: 'Revisión de Políticas', type: 'note', date: new Date(year, month, 25) },
];

export const coordinatorCalendar: CalendarEvent[] = [
    { id: 'co1', title: 'Revisión Currículo de Ciencias', time: '10:00 AM', type: 'event', date: new Date(year, month, 4) },
    { id: 'co2', title: 'Reunión Asignación Docentes', time: '01:00 PM', type: 'event', date: new Date(year, month, 8) },
    { id: 'co3', title: 'Fecha Límite Propuestas de Cursos', type: 'deadline', date: new Date(year, month, 18) },
    { id: 'co4', title: 'Revisar métricas de rendimiento', type: 'note', date: new Date(year, month, 22) },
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

export const initialNewsData: Omit<NewsItem, 'id'>[] = [
    {
      category: "Inteligencia Artificial",
      title: "Nuevas herramientas de IA para docentes.",
      src: "https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=3556&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      category: "Eventos",
      title: "Semana cultural: Inscríbete a los talleres.",
      src: "https://images.unsplash.com/photo-1531554694128-c4c6665f59c2?q=80&w=3387&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      category: "Académico",
      title: "Nuevas fechas para exámenes finales.",
      src: "https://images.unsplash.com/photo-1713869791518-a770879e60dc?q=80&w=2333&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      category: "Tecnología",
      title: "Actualización de la plataforma Moodle.",
      src: "https://images.unsplash.com/photo-1599202860130-f600f4948364?q=80&w=2515&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      category: "Comunidad",
      title: "Campaña de donación para la biblioteca.",
      src: "https://images.unsplash.com/photo-1602081957921-9137a5d6eaee?q=80&w=2793&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
];
