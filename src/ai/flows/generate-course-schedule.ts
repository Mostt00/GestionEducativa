'use server';

/**
 * @fileOverview An AI agent for generating course schedules based on teacher availability and predefined curricula.
 *
 * - generateCourseSchedule - A function that handles the course schedule generation process.
 * - GenerateCourseScheduleInput - The input type for the generateCourseSchedule function.
 * - GenerateCourseScheduleOutput - The return type for the generateCourseSchedule function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCourseScheduleInputSchema = z.object({
  teacherAvailability: z
    .string()
    .describe(
      'The teacher availability, including days of the week and time slots. Example: Monday 9am-12pm, Wednesday 2pm-5pm'
    ),
  predefinedCurricula: z
    .string()
    .describe(
      'The predefined curricula for the course, including topics to cover and duration for each topic.'
    ),
  courseName: z.string().describe('The name of the course.'),
});
export type GenerateCourseScheduleInput = z.infer<typeof GenerateCourseScheduleInputSchema>;

const GenerateCourseScheduleOutputSchema = z.object({
  schedule: z.string().describe('The generated course schedule.'),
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
  prompt: `You are an expert in generating course schedules for teachers based on their availability and the predefined curricula.

  Generate a detailed course schedule, taking into account the teacher's availability and ensuring all topics in the predefined curricula are covered.
  The course schedule should be well-structured and easy to follow.

  Teacher Availability: {{{teacherAvailability}}}
  Predefined Curricula: {{{predefinedCurricula}}}
  Course Name: {{{courseName}}}
  \nOutput the schedule in plain text format.
  Example:\nCourse: Math 101\nMonday 9:00 AM - 10:00 AM: Introduction to Algebra\nWednesday 2:00 PM - 3:00 PM: Solving Equations\nFriday 9:00 AM - 10:00 AM: Geometry Basics`,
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
