'use client';

import React from 'react';
import PublicHeader from './PublicHeader';
import PublicFooter from './PublicFooter';
import MaintenanceGuard from '../common/MaintenanceGuard';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  return (
    <MaintenanceGuard>
      <div className="min-h-screen bg-[#F7F7F5] flex flex-col text-[#141619]">
        <PublicHeader />
        <div className="flex-1">{children}</div>
        <PublicFooter />
      </div>
    </MaintenanceGuard>
  );
};

export default PublicLayout;
