'use client';

import React from 'react';
import ProtectedRoute from '../../components/common/ProtectedRoute';
import MainLayout from '../../components/layout/MainLayout';
import MaintenanceGuard from '../../components/common/MaintenanceGuard';

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <MaintenanceGuard>
        <MainLayout>
          {children}
        </MainLayout>
      </MaintenanceGuard>
    </ProtectedRoute>
  );
}
