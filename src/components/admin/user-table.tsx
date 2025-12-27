
'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, UserPlus, Edit, Trash2, Eye, EyeOff, HandCoins, Send } from 'lucide-react';
import { AppUser, UserRole } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
  } from "@/components/ui/alert-dialog"
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { get, ref, onValue, set, update, remove } from 'firebase/database';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { rtdb, app } from '@/lib/firebase';
import { useAuth } from '@/hooks/use-auth';
import { useLanguage } from '@/hooks/use-language';

// Initialize secondary auth instance for creating users
const auth = getAuth(app);


export default function UserTable() {
    const { t } = useLanguage();
    const [users, setUsers] = useState<AppUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateUserOpen, setCreateUserOpen] = useState(false);
    const [isEditUserOpen, setEditUserOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const { toast } = useToast();
    const { user: adminUser, sendPasswordReset } = useAuth(); // Logged in admin

    useEffect(() => {
        const usersRef = ref(rtdb, 'users');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            if (snapshot.exists()) {
                const data = snapshot.val();
                const usersArray = Object.keys(data).map(key => ({
                    uid: key,
                    ...data[key]
                }));
                setUsers(usersArray);
            } else {
                setUsers([]);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);


    const handleEditClick = (user: AppUser) => {
        setSelectedUser(user);
        setEditUserOpen(true);
        setShowPassword(false);
    };

    const handleCreateUser = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const fullname = formData.get('fullname') as string;
        const name = formData.get('name') as string; // Username
        const email = formData.get('email') as string;
        const role = formData.get('role') as UserRole;
        
        // Generate a random temporary password
        const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

        try {
            // Step 1: Create user in Firebase Auth with the temporary password
            const userCredential = await createUserWithEmailAndPassword(auth, email, tempPassword);
            const newAuthUser = userCredential.user;

            // Step 2: Create user document in Realtime Database
            const newUserForDb = {
                fullname,
                name, // Storing Username in the 'name' field
                email,
                role,
            };

            await set(ref(rtdb, `users/${newAuthUser.uid}`), newUserForDb);
            
            // Step 3: Immediately send a password reset email
            await sendPasswordReset(email);
            
            setCreateUserOpen(false);
            toast({
                title: t('userManagement.toastInviteTitle'),
                description: t('userManagement.toastInviteDescription', { fullname, email }),
            });
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: t('userManagement.toastCreateFailedTitle'),
                description: error.message || t('userManagement.toastCreateFailedDescription'),
            });
        }
    }

    const handleUpdateUser = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedUser) return;

        const formData = new FormData(event.currentTarget);
        const fullname = formData.get('fullname') as string;
        const name = formData.get('name') as string;
        const email = formData.get('email') as string;
        const role = formData.get('role') as UserRole;
        
        try {
            const userRef = ref(rtdb, `users/${selectedUser.uid}`);
            const updates: Partial<AppUser> = { fullname, name, email, role };

            await update(userRef, updates);

            setEditUserOpen(false);
            setSelectedUser(null);
            toast({
                title: t('userManagement.toastUpdateTitle'),
                description: t('userManagement.toastUpdateDescription', { fullname: selectedUser.fullname }),
            });
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: t('userManagement.toastUpdateFailedTitle'),
                description: error.message || t('userManagement.toastUpdateFailedDescription'),
            });
        }
    }

    const handleDeleteUser = async (uid: string) => {
        // Note: This only deletes from the Realtime Database.
        // Deleting from Firebase Auth requires Admin SDK on a server.
        // This effectively "deactivates" the user in the context of this app.
        try {
            await remove(ref(rtdb, `users/${uid}`));
             toast({
                title: t('userManagement.toastDeleteTitle'),
                description: t('userManagement.toastDeleteDescription'),
            });
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: t('userManagement.toastDeleteFailedTitle'),
                description: error.message || t('userManagement.toastDeleteFailedDescription'),
            });
        }
    }
    
    const formatRole = (role: string) => {
        if (role.toLowerCase() === 'admin') return t('roles.admin');
        if (role.toLowerCase() === 'ajk') return t('roles.ajk');
        return role;
    }


  if (loading) {
      return <div className="flex justify-center items-center h-48"><HandCoins className="h-10 w-10 animate-bounce text-primary" /></div>
  }

  return (
    <>
    <div className="flex justify-end mb-4">
        <Dialog open={isCreateUserOpen} onOpenChange={setCreateUserOpen}>
            <DialogTrigger asChild>
                <Button>
                    <UserPlus className="mr-2 h-4 w-4" />
                    {t('userManagement.registerUser')}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('userManagement.dialogRegisterTitle')}</DialogTitle>
                    <DialogDescription>
                        {t('userManagement.dialogRegisterDescription')}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleCreateUser} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="fullname-create">{t('common.fullName')}</Label>
                        <Input id="fullname-create" name="fullname" required />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="name-create">{t('common.username')}</Label>
                        <Input id="name-create" name="name" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email-create">{t('common.email')}</Label>
                        <Input id="email-create" name="email" type="email" required />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="role-create">{t('common.role')}</Label>
                        <Select name="role" defaultValue="AJK">
                            <SelectTrigger id='role-create'>
                                <SelectValue placeholder={t('userManagement.selectRole')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="AJK">{t('roles.ajk')}</SelectItem>
                                <SelectItem value="Admin">{t('roles.admin')}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <DialogFooter>
                        <Button type="submit">
                           <Send className="mr-2 h-4 w-4"/>
                           {t('userManagement.registerAndInvite')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    </div>

    {/* Desktop View */}
    <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('common.fullName')}</TableHead>
              <TableHead>{t('common.username')}</TableHead>
              <TableHead>{t('common.email')}</TableHead>
              <TableHead>{t('common.role')}</TableHead>
              <TableHead className='text-right'>
                {t('common.actions')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.uid}>
                <TableCell className="font-medium">{user.fullname}</TableCell>
                <TableCell>{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Badge variant={user.role.toLowerCase() === 'admin' ? 'destructive' : 'outline'}>
                    {formatRole(user.role)}
                  </Badge>
                </TableCell>
                <TableCell className='text-right'>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost" disabled={user.uid === adminUser?.uid}>
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => handleEditClick(user)}>
                        <Edit className="mr-2 h-4 w-4" />
                        {t('common.edit')}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" className="w-full justify-start text-sm text-destructive hover:text-destructive p-2 relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent">
                               <Trash2 className="mr-2 h-4 w-4" />
                               {t('common.delete')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t('userManagement.dialogDeleteTitle')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t('userManagement.dialogDeleteDescription')}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteUser(user.uid)} className='bg-destructive hover:bg-destructive/90'>{t('common.delete')}</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
    </div>

    {/* Mobile View */}
    <div className="grid gap-4 md:hidden">
        {users.map((user) => (
            <Card key={user.uid}>
                <CardHeader>
                    <div className='flex items-center justify-between'>
                        <CardTitle className="text-lg">{user.fullname}</CardTitle>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                            <Button aria-haspopup="true" size="icon" variant="ghost" disabled={user.uid === adminUser?.uid}>
                                <MoreHorizontal className="h-4 w-4" />
                                <span className="sr-only">Toggle menu</span>
                            </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => handleEditClick(user)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    {t('common.edit')}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" className="w-full justify-start text-sm text-destructive hover:text-destructive p-2 relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-accent">
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            {t('common.delete')}
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                        <AlertDialogTitle>{t('userManagement.dialogDeleteTitle')}</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            {t('userManagement.dialogDeleteDescription')}
                                        </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                        <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => handleDeleteUser(user.uid)} className='bg-destructive hover:bg-destructive/90'>{t('common.delete')}</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-1">{t('common.username')}: {user.name}</p>
                    <div className="text-sm text-muted-foreground mb-2">{user.email}</div>
                    <Badge variant={user.role.toLowerCase() === 'admin' ? 'destructive' : 'outline'}>
                        {formatRole(user.role)}
                    </Badge>
                </CardContent>
            </Card>
        ))}
    </div>

    {/* Edit User Dialog */}
    <Dialog open={isEditUserOpen} onOpenChange={setEditUserOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('userManagement.dialogEditTitle', { name: selectedUser?.fullname })}</DialogTitle>
                    <DialogDescription>
                       {t('userManagement.dialogEditDescription')}
                    </DialogDescription>
                </DialogHeader>
                {selectedUser && (
                     <form onSubmit={handleUpdateUser} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="fullname-edit">{t('common.fullName')}</Label>
                            <Input id="fullname-edit" name="fullname" defaultValue={selectedUser.fullname} />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="name-edit">{t('common.username')}</Label>
                            <Input id="name-edit" name="name" defaultValue={selectedUser.name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email-edit">{t('common.email')}</Label>
                            <Input id="email-edit" name="email" type="email" defaultValue={selectedUser.email} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="role-edit">{t('common.role')}</Label>
                            <Select name="role" defaultValue={selectedUser.role}>
                                <SelectTrigger id="role-edit">
                                    <SelectValue placeholder={t('userManagement.selectRole')} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="AJK">{t('roles.ajk')}</SelectItem>
                                    <SelectItem value="Admin">{t('roles.admin')}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">{t('common.cancel')}</Button>
                            </DialogClose>
                            <Button type="submit">{t('common.saveChanges')}</Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    </>
  );
}
