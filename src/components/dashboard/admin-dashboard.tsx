import type { User } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, BookOpen, Briefcase, PlusCircle } from 'lucide-react';
import { UserRoleChart } from './charts';

interface AdminDashboardProps {
  user: User;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const stats = [
    { name: 'Total Students', value: '1,254', icon: Users },
    { name: 'Total Teachers', value: '87', icon: Users },
    { name: 'Total Courses', value: '231', icon: BookOpen },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          Administrator Control Panel
        </h2>
        <p className="text-muted-foreground">
          Manage and monitor the entire educational system from here.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-primary" />
              System Overview
            </CardTitle>
            <CardDescription>User distribution across roles.</CardDescription>
          </CardHeader>
          <CardContent>
            <UserRoleChart />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Perform common administrative tasks.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <Button>
              <Users className="mr-2 h-4 w-4" />
              Manage Users
            </Button>
            <Button>
              <BookOpen className="mr-2 h-4 w-4" />
              Manage Courses
            </Button>
            <Button variant="secondary">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add New Announcement
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
