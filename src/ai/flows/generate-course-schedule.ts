'use server';

/**
 * @fileOverview Un agente de IA para generar horarios de cursos basado en la disponibilidad del profesor y los currículos predefinidos.
 *
 * - generateCourseSchedule - Una función que maneja el proceso de generación de horarios de cursos.
 * - GenerateCourseScheduleInput - El tipo de entrada para la función generateCourseSchedule.
 * - GenerateCourseScheduleOutput - El tipo de retorno para la función generateCourseSchedule.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCourseScheduleInputSchema = z.object({
  teacherAvailability: z
    .string()
    .describe(
      'La disponibilidad del profesor, incluyendo días de la semana y franjas horarias. Ejemplo: Lunes 9am-12pm, Miércoles 2pm-5pm'
    ),
  predefinedCurricula: z
    .string()
    .describe(
      'El currículo predefinido para el curso, incluyendo temas a cubrir y duración de cada tema.'
    ),
  courseName: z.string().describe('El nombre del curso.'),
});
export type GenerateCourseScheduleInput = z.infer<typeof GenerateCourseScheduleInputSchema>;

const GenerateCourseScheduleOutputSchema = z.object({
  schedule: z.string().describe('El horario del curso generado.'),
});
export type GenerateCourseScheduleOutput = z.infer<typeof GenerateCourseScheduleOutputSchema>;

export async function generateCourseSchedule(
  input: GenerateCourseScheduleInput
): Promise<GenerateCourseScheduleOutput> {
  return generateCourseScheduleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCourseSchedulePrompt',
  input: {schema: GenerateCourseScheduleInputSchema},
  output: {schema: GenerateCourseScheduleOutputSchema},
  prompt: `Eres un experto en generar horarios de cursos para profesores basándose en su disponibilidad y los currículos predefinidos.

  Genera un horario de curso detallado, teniendo en cuenta la disponibilidad del profesor y asegurando que todos los temas del currículo predefinido estén cubiertos.
  El horario del curso debe estar bien estructurado y ser fácil de seguir.

  Disponibilidad del Profesor: {{{teacherAvailability}}}
  Currículo Predefinido: {{{predefinedCurricula}}}
  Nombre del Curso: {{{courseName}}}
  \nGenera el horario en formato de texto plano.
  Ejemplo:\nCurso: Matemáticas 101\nLunes 9:00 AM - 10:00 AM: Introducción al Álgebra\nMiércoles 2:00 PM - 3:00 PM: Resolución de Ecuaciones\nViernes 9:00 AM - 10:00 AM: Fundamentos de Geometría`,
});

const generateCourseScheduleFlow = ai.defineFlow(
  {
    name: 'generateCourseScheduleFlow',
    inputSchema: GenerateCourseScheduleInputSchema,
    outputSchema: GenerateCourseScheduleOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
