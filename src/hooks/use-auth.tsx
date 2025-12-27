
'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  type User,
} from 'firebase/auth';
import { get, ref, update, set } from 'firebase/database';
import { rtdb, app } from '@/lib/firebase';
import type { AppUser, UserRole } from '@/lib/types';

// Initialize auth instance
const auth = getAuth(app);

interface AuthContextType {
  user: AppUser | null;
  role: UserRole | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (data: Partial<AppUser>) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: User | null) => {
      if (firebaseUser) {
        // User is signed in, now get their profile from RTDB
        const userRef = ref(rtdb, `users/${firebaseUser.uid}`);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          const dbUser = snapshot.val();
          const appUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || dbUser.email,
            name: dbUser.name,
            fullname: dbUser.fullname,
            role: dbUser.role || 'AJK',
          };
          setUser(appUser);
          setRole(appUser.role);
        } else {
          // Inconsistent state: user in Auth but not in RTDB. This can happen if admin creates user but RTDB write fails.
          // For a newly created user, this is fine as the registration flow will create it.
          // For an existing user, this is a problem. We will log them out.
          console.warn("User document not found in Realtime Database. Logging out.");
          await signOut(auth);
          setUser(null);
          setRole(null);
        }
      } else {
        // User is signed out
        setUser(null);
        setRole(null);
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);


  const login = async (email: string, pass: string): Promise<boolean> => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
      // onAuthStateChanged will handle setting the user state
      return true;
    } catch (error) {
      console.error("Firebase login error:", error);
      setLoading(false);
      return false;
    }
  };

  const logout = async () => {
    setLoading(true);
    await signOut(auth);
  };
  
  const updateUser = async (data: Partial<AppUser>) => {
    if (!user) throw new Error("No user is signed in.");
    const userRef = ref(rtdb, `users/${user.uid}`);
    await update(userRef, data);
    
    // Optimistically update local state
    const updatedUser = { ...user, ...data } as AppUser;
    setUser(updatedUser);
  };

  const sendPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (error: any) {
      console.error("Password reset error:", error);
      let message = "An unknown error occurred.";
      if (error.code === 'auth/user-not-found') {
        message = 'No user found with this email address.';
      }
      return { success: false, error: message };
    }
  };


  const value = { user, role, loading, login, logout, updateUser, sendPasswordReset };

  return (
    <AuthContext.Provider value={value}>
      {isMounted ? children : null}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
