import {
  ArrowRight,
  BookOpen,
  Calendar,
  CreditCard,
  GraduationCap,
} from 'lucide-react';
import type { User } from '@/lib/types';
import {
  studentCourses,
  studentGrades,
  studentCalendar,
  studentFinances,
} from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

interface StudentDashboardProps {
  user: User;
}

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
};

const getStatusColor = (status: 'Paid' | 'Due' | 'Overdue') => {
    switch (status) {
        case 'Paid': return 'bg-green-500/20 text-green-700 dark:bg-green-500/10 dark:text-green-400 border-green-500/30';
        case 'Due': return 'bg-yellow-500/20 text-yellow-700 dark:bg-yellow-500/10 dark:text-yellow-400 border-yellow-500/30';
        case 'Overdue': return 'bg-red-500/20 text-red-700 dark:bg-red-500/10 dark:text-red-400 border-red-500/30';
    }
}

export default function StudentDashboard({ user }: StudentDashboardProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-3">
        <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          {getGreeting()}, {user.name.split(' ')[0]}!
        </h2>
        <p className="text-muted-foreground">
          Here's your academic overview for today.
        </p>
      </div>

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            Subject Progress
          </CardTitle>
          <CardDescription>
            Your progress in your current courses.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {studentCourses.map((course) => (
            <div key={course.id}>
              <div className="mb-2 flex justify-between">
                <p className="font-medium">{course.name}</p>
                <p className="text-sm text-muted-foreground">{course.progress}%</p>
              </div>
              <Progress value={course.progress} aria-label={`${course.name} progress`} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming
          </CardTitle>
          <CardDescription>Your schedule for today.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {studentCalendar.map((event, index) => (
              <li key={event.id} className="flex items-start gap-4">
                <div
                  className={`mt-1 flex h-8 w-8 items-center justify-center rounded-lg ${
                    event.type === 'class' ? 'bg-primary/10' : 'bg-accent/10'
                  }`}
                >
                  {event.type === 'class' ? (
                    <BookOpen className="h-4 w-4 text-primary" />
                  ) : (
                    <Calendar className="h-4 w-4 text-accent-foreground" />
                  )}
                </div>
                <div>
                  <p className="font-medium">{event.title}</p>
                  <p className="text-sm text-muted-foreground">{event.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            Recent Grades
          </CardTitle>
          <CardDescription>Your latest assessment scores.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Assessment</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentGrades.map((grade) => (
                <TableRow key={grade.id}>
                  <TableCell className="font-medium">{grade.courseName}</TableCell>
                  <TableCell>{grade.assessment}</TableCell>
                  <TableCell className="text-right">
                    {grade.score}/{grade.total}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter>
            <Button variant="outline" className="ml-auto">View All Grades <ArrowRight className="ml-2 h-4 w-4"/></Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Finances
          </CardTitle>
          <CardDescription>Your account balance and fees.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {studentFinances.map((item) => (
            <div key={item.id}>
                <div className="flex justify-between items-center">
                    <div>
                        <p className="font-medium">{item.description}</p>
                        <p className="text-sm text-muted-foreground">
                            ${item.amount.toFixed(2)}
                        </p>
                    </div>
                    <Badge className={getStatusColor(item.status)} variant="outline">{item.status}</Badge>
                </div>
                <Separator className="my-3" />
            </div>
          ))}
          <Button className="w-full" variant="secondary">Go to Billing</Button>
        </CardContent>
      </Card>

    </div>
  );
}
