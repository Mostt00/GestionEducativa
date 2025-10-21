import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, BarChart3, PlusCircle } from 'lucide-react';
import { CourseDistributionChart } from './charts';

interface CoordinatorDashboardProps {
  user: User;
}

export default function CoordinatorDashboard({ user }: CoordinatorDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          Coordinator Workspace
        </h2>
        <p className="text-muted-foreground">
          Oversee curriculum and manage department resources.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              Department Performance
            </CardTitle>
            <CardDescription>Course distribution by subject.</CardDescription>
          </CardHeader>
          <CardContent>
            <CourseDistributionChart />
          </CardContent>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Curriculum Management
              </CardTitle>
              <CardDescription>
                Review and update course curricula.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
                <Button>Review Curricula</Button>
                <Button variant="secondary"><PlusCircle className="mr-2 h-4 w-4"/>Propose New Course</Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Teacher Assignments
              </CardTitle>
               <CardDescription>
                Assign teachers to courses for the upcoming semester.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <Button className="w-full">Manage Assignments</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
