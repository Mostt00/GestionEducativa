import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { SidebarProvider, useSidebar } from '@/components/ui/sidebar';
import type { Role, User } from '@/lib/types';
import { DashboardSidebar } from './dashboard-sidebar';
import { DashboardHeader } from './dashboard-header';

interface DashboardLayoutProps {
  user: User;
  setRole: Dispatch<SetStateAction<Role>>;
  children: ReactNode;
}

function InnerDashboardLayout({ user, setRole, children }: DashboardLayoutProps) {
    const { state } = useSidebar();
    return (
        <div className="min-h-screen w-full">
            <DashboardSidebar user={user} />
            <div
                className={
                    'flex flex-col h-full transition-[margin-left] duration-200 ease-linear' +
                    (state === 'expanded' ? ' md:ml-64' : ' md:ml-14')
                }
            >
                <DashboardHeader user={user} setRole={setRole} />
                <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

export function DashboardLayout({ user, setRole, children }: DashboardLayoutProps) {
  return (
    <SidebarProvider>
      <InnerDashboardLayout user={user} setRole={setRole}>
        {children}
      </InnerDashboardLayout>
    </SidebarProvider>
  );
}
