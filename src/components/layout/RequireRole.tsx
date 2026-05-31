import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useClinic } from '../providers/ClinicDataProvider';
import type { Role } from '../../types/database';

export function RequireRole({ allowed, children }: { allowed: Role[]; children: ReactNode }) {
  const { profile } = useClinic();
  if (!profile || !allowed.includes(profile.role)) {
    return (
      <div className="panel mx-auto mt-16 max-w-xl text-center">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">لا تملك صلاحية الوصول</h1>
        <p className="mt-3 text-slate-500 dark:text-slate-300">هذه الصفحة مخصصة لأدوار محددة داخل العيادة.</p>
        <Link className="btn-primary mt-6" to="/">العودة للوحة التحكم</Link>
      </div>
    );
  }
  return <>{children}</>;
}
