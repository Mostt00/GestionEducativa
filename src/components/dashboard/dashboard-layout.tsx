import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import type { Role, User } from '@/lib/types';
import { DashboardSidebar } from './dashboard-sidebar';
import { DashboardHeader } from './dashboard-header';

interface DashboardLayoutProps {
  user: User;
  setRole: Dispatch<SetStateAction<Role>>;
  children: ReactNode;
}

export function DashboardLayout({ user, setRole, children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen w-full">
        <DashboardSidebar user={user} />
        <SidebarInset>
          <div className="flex h-full flex-col">
            <DashboardHeader user={user} setRole={setRole} />
            <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              {children}
            </main>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
