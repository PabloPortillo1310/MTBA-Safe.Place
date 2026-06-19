'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { useUI } from '@/context/ui-context';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { t } = useUI();

  useEffect(() => {
    if (!isUserLoading) {
      if (user) {
        router.push('/panel');
      } else {
        router.push('/login');
      }
    }
  }, [user, isUserLoading, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      {t('loadingData')}
    </div>
  );
}
