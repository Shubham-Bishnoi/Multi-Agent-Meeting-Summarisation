import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);

  return (
    <div className="h-screen overflow-hidden bg-background">
      <Sidebar 
        collapsed={sidebarCollapsed} 
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} 
      />
      <Header sidebarCollapsed={sidebarCollapsed} />
      
      <main 
        className={cn(
          'transition-all duration-300 ease-in-out pt-header overflow-auto h-screen',
          sidebarCollapsed ? 'ml-sidebar-collapsed' : 'ml-sidebar'
        )}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}