
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { HandCoins } from 'lucide-react';
import AppSidebar from '@/components/sidebar';
import AppHeader from '@/components/header';
import BottomNavbar from '@/components/bottom-nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);
  
  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <HandCoins className="h-10 w-10 animate-bounce text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40 print:bg-white">
      <AppSidebar />
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14 print:pl-0 print:gap-0 print:py-0">
        <AppHeader />
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 pb-20 print:p-0 print:gap-0">
          {children}
        </main>
      </div>
      <BottomNavbar />
    </div>
  );
}
