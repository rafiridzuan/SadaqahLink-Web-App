
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';
import {
  Home,
  LineChart,
  FileText,
} from 'lucide-react';

export default function BottomNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { t } = useLanguage();

  const navItems = [
    { href: '/dashboard', icon: Home, label: t('nav.dashboard') },
    { href: '/statistics', icon: LineChart, label: t('nav.statistics') },
    { href: '/reports', icon: FileText, label: t('nav.reports') },
  ];
  
  if (!user) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background shadow-t sm:hidden print:hidden">
      <div className={cn('grid h-16', `grid-cols-3`)}>
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 pt-2 pb-1 text-xs font-medium transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-primary'
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="truncate text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
