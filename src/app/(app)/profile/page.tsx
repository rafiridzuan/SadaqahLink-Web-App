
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

export default function ProfilePage() {
  const { user, logout, updateUser } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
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
            title: "Profile Updated",
            description: "Your username has been successfully updated.",
        });
    } catch (error) {
         toast({
            variant: 'destructive',
            title: "Update Failed",
            description: "Could not update your profile. Please try again.",
        });
    } finally {
        setIsSaving(false);
    }

  };
  
  const formatRole = (role: string) => {
    if (role.toLowerCase() === 'admin') return 'Admin';
    if (role.toLowerCase() === 'ajk') return 'AJK';
    return role;
  }


  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>View and manage your profile information.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
           <div className="space-y-1">
            <Label htmlFor="fullname">Full Name</Label>
            <p id="fullname" className="text-sm text-muted-foreground">{user.fullname}</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
            <p id="email" className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <div className="space-y-2">
            <Label>Role</Label>
            <div>
              <Badge variant={user.role.toLowerCase() === 'admin' ? 'destructive' : 'secondary'}>{formatRole(user.role)}</Badge>
            </div>
          </div>
        </CardContent>
        <CardFooter className='border-t px-6 py-4 flex justify-between'>
            <Button variant="destructive" size="sm" onClick={handleLogout}>
                <LogOut className='mr-2 h-4 w-4' />
                Log Out
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || username === user.name}>
              {isSaving ? <HandCoins className="mr-2 h-4 w-4 animate-bounce" /> : <Save className="mr-2 h-4 w-4" />}
              Save Changes
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
