
'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuGroup,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { HandCoins, MoreVertical, LogOut, User, Users, List, Settings } from 'lucide-react';
import Link from 'next/link';
import { useLanguage } from '@/hooks/use-language';

export default function AppHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  const handleLogout = async () => {
    if (logout) {
      await logout();
    }
    router.push('/login');
  };

  const formatRole = (role: string) => {
    if (role.toLowerCase() === 'admin') return t('roles.admin');
    if (role.toLowerCase() === 'ajk') return t('roles.ajk');
    return role;
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 print:hidden">
      <Link href="/dashboard" className="flex items-center gap-2">
        <HandCoins className="h-6 w-6 text-primary" />
        <div className="relative">
          <h1 className="text-xl font-bold text-foreground">SadaqahLink</h1>
          {user && (
            <span className="absolute -bottom-3 right-0 text-[10px] text-muted-foreground whitespace-nowrap">
              {formatRole(user.role)} | {user.name}
            </span>
          )}
        </div>
      </Link>

      {/* 3-dot menu for mobile only */}
      <div className="flex items-center gap-2 sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
               <DropdownMenuItem onClick={() => router.push('/settings')}>
                <Settings className="mr-2 h-4 w-4" />
                <span>{t('nav.settings')}</span>
              </DropdownMenuItem>
               <DropdownMenuItem onClick={() => router.push('/transactions')}>
                <List className="mr-2 h-4 w-4" />
                <span>{t('nav.transactions')}</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
           
            {user?.role.toLowerCase() === 'admin' && (
               <DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/admin/users')}>
                  <Users className="mr-2 h-4 w-4" />
                  <span>{t('nav.users')}</span>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            )}

            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>{t('nav.logout')}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
