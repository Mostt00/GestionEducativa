import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { User } from '@/lib/types';
import { DashboardSidebar } from './dashboard-sidebar';
import { DashboardHeader } from './dashboard-header';

interface DashboardLayoutProps {
  user: User;
  children: ReactNode;
}

function InnerDashboardLayout({ user, children }: DashboardLayoutProps) {
    return (
        <div className="grid min-h-screen w-full md:grid-cols-[auto_1fr]">
            <DashboardSidebar user={user} />
            <div className="flex flex-col overflow-hidden">
                <DashboardHeader user={user} />
                <main className="flex-1 overflow-y-auto bg-zinc-100/40 p-4 sm:p-6 lg:p-8 dark:bg-zinc-950/40">
                    {children}
                </main>
            </div>
        </div>
    );
}

export function DashboardLayout({ user, children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <InnerDashboardLayout user={user}>
        {children}
      </InnerDashboardLayout>
    </SidebarProvider>
  );
}
