'use client';

import { useAuth } from "@/hooks/use-auth";
import { UserRole } from "@/lib/types";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

interface ProtectedRouteProps {
  children: React.ReactNode;
  role: UserRole;
}

export default function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  const { role: userRole, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && userRole && userRole !== role) {
      router.replace('/dashboard'); // or a dedicated '/unauthorized' page
    }
  }, [userRole, loading, role, router]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (userRole === role) {
    return <>{children}</>;
  }

  return (
    <Card className="border-destructive">
        <CardHeader className="flex flex-row items-center gap-4">
            <ShieldAlert className="h-8 w-8 text-destructive" />
            <CardTitle className="text-destructive">Access Denied</CardTitle>
        </CardHeader>
        <CardContent>
            <p>You do not have permission to view this page. Redirecting...</p>
        </CardContent>
    </Card>
  );
}
