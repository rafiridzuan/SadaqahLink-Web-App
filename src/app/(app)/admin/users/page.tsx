
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import UserTable from '@/components/admin/user-table';
import { useLanguage } from '@/hooks/use-language';

export default function AdminUsersPage() {
  const { t } = useLanguage();
  return (
    <Card>
        <CardHeader>
            <CardTitle>{t('userManagement.title')}</CardTitle>
            <CardDescription>
            {t('userManagement.description')}
            </CardDescription>
        </CardHeader>
        <CardContent>
            <UserTable />
        </CardContent>
    </Card>
  );
}
