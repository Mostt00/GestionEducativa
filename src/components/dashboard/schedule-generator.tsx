'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateCourseSchedule } from '@/ai/flows/generate-course-schedule';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { predefinedCurricula } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  courseName: z.string().min(1, 'Please select a course.'),
  teacherAvailability: z.string().min(10, 'Please enter your availability.'),
});

type FormValues = z.infer<typeof formSchema>;

export function ScheduleGenerator() {
  const [generatedSchedule, setGeneratedSchedule] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseName: '',
      teacherAvailability: 'Mon 9am-12pm, Wed 2pm-5pm, Fri 9am-11am',
    },
  });

  const onSubmit = async (data: FormValues) => {
    setIsLoading(true);
    setGeneratedSchedule(null);
    try {
      const result = await generateCourseSchedule({
        ...data,
        predefinedCurricula: predefinedCurricula[data.courseName as keyof typeof predefinedCurricula],
      });
      setGeneratedSchedule(result.schedule);
    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Error generating schedule',
        description: 'An unexpected error occurred. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="courseName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a course to schedule" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.keys(predefinedCurricula).map((course) => (
                      <SelectItem key={course} value={course}>
                        {course}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="teacherAvailability"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Your Availability</FormLabel>
                <FormControl>
                  <Textarea placeholder="e.g., Monday 9am-12pm, Wednesday 2pm-5pm" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate Schedule
          </Button>
        </form>
      </Form>
      {(isLoading || generatedSchedule) && (
        <div className="mt-6 rounded-lg border bg-muted/50 p-4">
          <h3 className="mb-2 font-semibold">Generated Schedule</h3>
          {isLoading ? (
            <div className="space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted-foreground/20"></div>
                <div className="h-4 w-1/2 animate-pulse rounded bg-muted-foreground/20"></div>
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted-foreground/20"></div>
            </div>
          ) : (
            <pre className="whitespace-pre-wrap font-sans text-sm">{generatedSchedule}</pre>
          )}
        </div>
      )}
    </div>
  );
}
