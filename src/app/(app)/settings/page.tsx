
'use client';

import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { LogOut, Save, HandCoins } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const { t, setLanguage, language } = useLanguage();
  
  const [username, setUsername] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleLogout = async () => {
    if (logout) {
      logout();
    }
    router.push('/login');
  };

  const handleSave = async () => {
    if (!user || !updateUser) return;
    
    setIsSaving(true);
    try {
        await updateUser({ name: username });
        toast({
            title: t('settings.toastUpdateTitle'),
            description: t('settings.toastUpdateDescription'),
        });
    } catch (error) {
         toast({
            variant: 'destructive',
            title: t('settings.toastUpdateFailedTitle'),
            description: t('settings.toastUpdateFailedDescription'),
        });
    } finally {
        setIsSaving(false);
    }

  };
  
  const formatRole = (role: string) => {
    if (role.toLowerCase() === 'admin') return t('roles.admin');
    if (role.toLowerCase() === 'ajk') return t('roles.ajk');
    return role;
  }


  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{t('settings.title')}</CardTitle>
          <CardDescription>{t('settings.description')}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="space-y-1">
            <Label htmlFor="fullname">{t('settings.fullName')}</Label>
            <p id="fullname" className="text-sm text-muted-foreground">{user.fullname}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">{t('settings.username')}</Label>
            <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">{t('settings.email')}</Label>
            <p id="email" className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="space-y-2">
            <Label>{t('settings.role')}</Label>
            <div>
              <Badge variant={user.role.toLowerCase() === 'admin' ? 'destructive' : 'secondary'}>{formatRole(user.role)}</Badge>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="language">{t('settings.language')}</Label>
            <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language" className="w-full sm:w-[180px]">
                    <SelectValue placeholder={t('settings.selectLanguage')} />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ms">Bahasa Melayu</SelectItem>
                </SelectContent>
            </Select>
          </div>
        </CardContent>
        <CardFooter className='border-t px-6 py-4 flex flex-col-reverse sm:flex-row sm:justify-between gap-2'>
            <Button variant="destructive" size="sm" onClick={handleLogout} className="w-full sm:w-auto">
                <LogOut className='mr-2 h-4 w-4' />
                {t('settings.logOut')}
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || username === user.name} className="w-full sm:w-auto">
              {isSaving ? <HandCoins className="mr-2 h-4 w-4 animate-bounce" /> : <Save className="mr-2 h-4 w-4" />}
              {t('settings.saveChanges')}
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
