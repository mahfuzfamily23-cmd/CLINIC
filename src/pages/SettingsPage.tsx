import { clinicConfig, isSupabaseConfigured } from '../lib/supabase';
import { PageHeader } from '../components/ui/PageHeader';

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="إعدادات العيادة" subtitle="إعدادات الربط الأساسية مأخوذة من متغيرات البيئة لضمان أمان المفاتيح." />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel"><p className="text-sm text-slate-500">اسم العيادة</p><p className="mt-2 text-xl font-extrabold">{clinicConfig.name}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">رقم الإدارة</p><p className="mt-2 text-xl font-extrabold" dir="ltr">{clinicConfig.managementWhatsapp}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">حالة Supabase</p><p className="mt-2 text-xl font-extrabold">{isSupabaseConfigured ? 'متصل' : 'وضع تجريبي'}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">الأمان</p><p className="mt-2 text-xl font-extrabold">RLS + صلاحيات حسب الدور</p></div>
      </div>
    </div>
  );
}
