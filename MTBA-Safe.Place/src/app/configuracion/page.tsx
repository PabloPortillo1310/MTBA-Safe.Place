'use client';

import MainLayout from "@/components/layout/main-layout";
import ThresholdForm from "@/components/config/threshold-form";
import { useUI } from "@/context/ui-context";

export default function ConfiguracionPage() {
  const { t } = useUI();

  return (
    <MainLayout>
      <div className="container mx-auto py-8">
        <h1 className="text-3xl font-bold mb-6">{t('configThresholds')}</h1>
        <p className="text-muted-foreground mb-8">
          {t('configThresholdsDesc')}
        </p>
        <ThresholdForm />
      </div>
    </MainLayout>
  );
}
