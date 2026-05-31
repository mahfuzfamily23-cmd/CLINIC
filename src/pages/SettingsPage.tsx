import { AlertTriangle, RotateCcw } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';
import { clinicConfig, isSupabaseConfigured } from '../lib/supabase';

export function SettingsPage() {
  const { resetClinicData } = useClinic();
  const [confirmText, setConfirmText] = useState('');
  const [includeSetup, setIncludeSetup] = useState(false);
  const [message, setMessage] = useState('');
  const canReset = confirmText.trim() === 'حذف البيانات';

  async function submitReset(event: FormEvent) {
    event.preventDefault();
    if (!canReset) return;
    await resetClinicData(includeSetup);
    setConfirmText('');
    setMessage(includeSetup ? 'تم حذف جميع البيانات والقوائم الأساسية.' : 'تم حذف بيانات التشغيل مع إبقاء الأطباء والخدمات والقوالب.');
  }

  return (
    <div className="space-y-6">
      <PageHeader title="إعدادات العيادة" subtitle="إعدادات الربط الأساسية وأدوات الصيانة الإدارية للنظام." />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="panel"><p className="text-sm text-slate-500">اسم العيادة</p><p className="mt-2 text-xl font-extrabold">{clinicConfig.name}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">رقم الإدارة</p><p className="mt-2 text-xl font-extrabold" dir="ltr">{clinicConfig.managementWhatsapp}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">حالة Supabase</p><p className="mt-2 text-xl font-extrabold">{isSupabaseConfigured ? 'متصل' : 'وضع تجريبي'}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">الأمان</p><p className="mt-2 text-xl font-extrabold">RLS + صلاحيات حسب الدور</p></div>
      </div>

      <form className="panel border-rose-200/80 bg-rose-50/65 dark:border-rose-400/20 dark:bg-rose-950/20" onSubmit={submitReset}>
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-200">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-rose-800 dark:text-rose-100">حذف البيانات والبدء من جديد</h2>
            <p className="mt-2 text-sm leading-7 text-rose-700 dark:text-rose-100/80">
              هذا الإجراء يحذف المواعيد والمرضى والتقارير وسجل واتساب. يمكن اختيار الحذف الشامل ليشمل الأطباء والخدمات ونماذج الرسائل أيضًا.
            </p>
          </div>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
          <label>
            <span className="mb-2 block text-sm font-bold text-rose-800 dark:text-rose-100">اكتب: حذف البيانات</span>
            <input className="input border-rose-200 focus:border-rose-500 focus:ring-rose-500/10" value={confirmText} onChange={(event) => setConfirmText(event.target.value)} />
          </label>
          <label className="flex items-center gap-3 rounded-xl border border-rose-200 bg-white/60 px-4 py-3 text-sm font-bold text-rose-800 dark:border-rose-400/20 dark:bg-white/5 dark:text-rose-100">
            <input type="checkbox" checked={includeSetup} onChange={(event) => setIncludeSetup(event.target.checked)} />
            حذف شامل
          </label>
        </div>
        <button className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50" disabled={!canReset}>
          <RotateCcw size={18} />
          حذف وبدء جديد
        </button>
        {message && <p className="mt-4 rounded-xl bg-white/70 px-4 py-3 text-sm font-bold text-rose-800 dark:bg-white/10 dark:text-rose-100">{message}</p>}
      </form>
    </div>
  );
}
