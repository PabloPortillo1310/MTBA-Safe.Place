'use client';

import MainLayout from "@/components/layout/main-layout";
import Dashboard from "@/components/dashboard/dashboard";
import { useUI } from "@/context/ui-context";

export default function PanelPage() {
  const { t } = useUI();

  return (
    <MainLayout>
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-6">{t('dashboard')}</h1>
            <Dashboard />
        </div>
    </MainLayout>
  );
}
