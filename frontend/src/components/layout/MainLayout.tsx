'use client';

import React, { useEffect, useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useSignalR } from '../../hooks/useSignalR';

interface MainLayoutProps {
  children: React.ReactNode;
  fullBleed?: boolean;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children, fullBleed = false }) => {
  const { bellCount } = useSignalR();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('sidebar_collapsed');
      if (saved === 'true') setSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        localStorage.setItem('sidebar_collapsed', String(next));
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex text-[#141619]">
      <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Navbar bellCount={bellCount} onToggleSidebar={toggleSidebar} />
        <main
          className={
            fullBleed
              ? 'flex-1 min-w-0 w-full'
              : 'flex-1 min-w-0 p-5 md:p-8 max-w-7xl mx-auto w-full'
          }
        >
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
