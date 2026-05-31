import { Copy, Edit3, MessageCircle, Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';
import { appointmentTemplateValues, renderTemplate, whatsappVariables } from '../services/templates';
import type { WhatsAppTemplate } from '../types/database';

const emptyTemplate = {
  name: '',
  category: 'appointment',
  body: '',
  is_active: true,
};

export function WhatsappPage() {
  const { whatsappLogs, whatsappTemplates, appointments, saveWhatsappTemplate, deleteWhatsappTemplate } = useClinic();
  const [activeTab, setActiveTab] = useState<'templates' | 'logs'>('templates');
  const [editing, setEditing] = useState<Partial<WhatsAppTemplate>>(emptyTemplate);
  const sampleAppointment = appointments[0];
  const preview = useMemo(() => renderTemplate(editing.body || '', appointmentTemplateValues(sampleAppointment)), [editing.body, sampleAppointment]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    await saveWhatsappTemplate(editing);
    setEditing(emptyTemplate);
  }

  function insertVariable(variable: string) {
    setEditing((current) => ({ ...current, body: `${current.body || ''}${current.body ? ' ' : ''}${variable}` }));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="إعدادات واتساب" subtitle="أنشئ نماذج رسائل جاهزة باستخدام متغيرات مثل اسم المريض، التاريخ، الطبيب، والخدمة." />

      <div className="no-print flex flex-wrap gap-2">
        <button className={activeTab === 'templates' ? 'btn-primary' : 'btn-soft'} onClick={() => setActiveTab('templates')}><MessageCircle size={18} />نماذج الرسائل</button>
        <button className={activeTab === 'logs' ? 'btn-primary' : 'btn-soft'} onClick={() => setActiveTab('logs')}>سجل الرسائل</button>
      </div>

      {activeTab === 'templates' ? (
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <form className="panel space-y-4" onSubmit={submit}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-extrabold">{editing.id ? 'تعديل نموذج' : 'نموذج جديد'}</h2>
              <button type="button" className="btn-soft px-3" onClick={() => setEditing(emptyTemplate)} title="نموذج جديد"><Plus size={18} /></button>
            </div>
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">اسم النموذج</span>
              <input className="input" value={editing.name || ''} onChange={(event) => setEditing({ ...editing, name: event.target.value })} placeholder="مثال: تأكيد موعد" required />
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">التصنيف</span>
              <select className="input" value={editing.category || 'appointment'} onChange={(event) => setEditing({ ...editing, category: event.target.value })}>
                <option value="appointment">موعد</option>
                <option value="reminder">تذكير</option>
                <option value="follow_up">متابعة</option>
                <option value="report">تقرير</option>
                <option value="management">إدارة</option>
              </select>
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">نص الرسالة</span>
              <textarea className="input min-h-56" value={editing.body || ''} onChange={(event) => setEditing({ ...editing, body: event.target.value })} placeholder="اكتب الرسالة واستخدم المتغيرات من القائمة" required />
            </label>
            <div>
              <p className="mb-2 text-sm font-bold text-slate-600 dark:text-slate-200">المتغيرات</p>
              <div className="flex flex-wrap gap-2">
                {whatsappVariables.map((variable) => (
                  <button key={variable.key} type="button" className="btn-soft px-3 py-2 text-xs" onClick={() => insertVariable(variable.key)} title={variable.label}>
                    {variable.key}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-white/50 bg-white/55 p-4 dark:border-white/10 dark:bg-white/5">
              <p className="mb-2 text-sm font-bold text-slate-500 dark:text-slate-300">معاينة الرسالة</p>
              <pre className="whitespace-pre-wrap text-sm leading-7 text-slate-700 dark:text-slate-100">{preview || 'ستظهر المعاينة هنا بعد كتابة الرسالة.'}</pre>
            </div>
            <button className="btn-primary w-full"><Save size={18} />حفظ النموذج</button>
          </form>

          <div className="space-y-4">
            {whatsappTemplates.map((template) => (
              <div className="panel" key={template.id}>
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xl font-extrabold">{template.name}</p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-300">{template.category}</p>
                  </div>
                  <div className="flex gap-2">
                    <button className="btn-soft px-3 py-2" onClick={() => navigator.clipboard?.writeText(template.body)} title="نسخ"><Copy size={17} /></button>
                    <button className="btn-soft px-3 py-2" onClick={() => setEditing(template)} title="تعديل"><Edit3 size={17} /></button>
                    <button className="btn-soft px-3 py-2 text-rose-600" onClick={() => deleteWhatsappTemplate(template.id)} title="حذف"><Trash2 size={17} /></button>
                  </div>
                </div>
                <pre className="mt-4 max-h-44 overflow-auto whitespace-pre-wrap rounded-2xl bg-white/55 p-4 text-sm leading-7 dark:bg-white/5">{template.body}</pre>
              </div>
            ))}
            {!whatsappTemplates.length && <div className="panel text-center text-slate-500 dark:text-slate-300">لا توجد نماذج محفوظة بعد.</div>}
          </div>
        </div>
      ) : (
        <div className="panel overflow-x-auto p-0">
          <table className="w-full min-w-[850px]">
            <thead className="bg-white/50 dark:bg-white/5">
              <tr>
                <th className="table-th">المستلم</th>
                <th className="table-th">الجوال</th>
                <th className="table-th">السياق</th>
                <th className="table-th">الرسالة</th>
                <th className="table-th">التاريخ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/10">
              {whatsappLogs.map((log) => (
                <tr key={log.id}>
                  <td className="table-td">{log.recipient_name}</td>
                  <td className="table-td" dir="ltr">{log.recipient_phone}</td>
                  <td className="table-td">{log.context_type}</td>
                  <td className="table-td max-w-md truncate">{log.message}</td>
                  <td className="table-td">{new Date(log.created_at).toLocaleString('ar-SA')}</td>
                </tr>
              ))}
              {!whatsappLogs.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-slate-500">لا توجد رسائل مسجلة.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
