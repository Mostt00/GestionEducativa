import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { teacherCourses } from '@/lib/data';
import { BookOpen, Bot, GraduationCap, ArrowRight } from 'lucide-react';
import { ScheduleGenerator } from './schedule-generator';

interface TeacherDashboardProps {
  user: User;
}

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
};

export default function TeacherDashboard({ user }: TeacherDashboardProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-3">
            <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
                {getGreeting()}, {user.name}!
            </h2>
            <p className="text-muted-foreground">
                Ready to inspire some students today?
            </p>
        </div>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            AI Schedule Generator
          </CardTitle>
          <CardDescription>
            Automatically generate a course schedule based on your availability and curriculum.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScheduleGenerator />
        </CardContent>
      </Card>
      
      <div className="space-y-6">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    My Courses
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ul className="space-y-3">
                {teacherCourses.map(course => (
                    <li key={course.id} className="flex items-center justify-between">
                        <span className="font-medium">{course.name}</span>
                        <Button variant="ghost" size="sm">Manage</Button>
                    </li>
                ))}
                </ul>
            </CardContent>
            <CardFooter>
                 <Button variant="outline" className="ml-auto w-full">View All Courses <ArrowRight className="ml-2 h-4 w-4"/></Button>
            </CardFooter>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Gradebook
                </CardTitle>
                <CardDescription>
                    Manage student grades for your courses.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button className="w-full">Open Gradebook</Button>
            </CardContent>
        </Card>
      </div>

    </div>
  );
}
