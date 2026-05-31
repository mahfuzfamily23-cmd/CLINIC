import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';
import { roleLabels } from '../lib/constants';

export function StaffPage() {
  const { profile } = useClinic();
  const staff = [
    profile,
    { id: 'staff-demo', full_name: 'موظفة الاستقبال', email: 'staff@clinic.test', phone: '966511111111', role: 'staff' as const, is_active: true },
    { id: 'manager-demo', full_name: 'مدير التقارير', email: 'manager@clinic.test', phone: '966522222222', role: 'manager' as const, is_active: true },
  ].filter(Boolean);

  return (
    <div className="space-y-6">
      <PageHeader title="إدارة الموظفين" subtitle="تدار حسابات الدخول فعليًا من Supabase Auth، وتظهر هنا ملفات الفريق وصلاحياتهم." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((member) => member && (
          <div className="panel" key={member.id}>
            <p className="text-xl font-extrabold">{member.full_name}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{member.email}</p>
            <p className="mt-4 rounded-full bg-clinic-teal/15 px-3 py-1 text-sm font-bold text-clinic-teal">{roleLabels[member.role]}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
