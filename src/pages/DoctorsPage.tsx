import { FormEvent, useState } from 'react';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function DoctorsPage() {
  const { doctors, saveDoctor } = useClinic();
  const [form, setForm] = useState({ full_name: '', specialty: '', phone: '', email: '' });
  async function submit(event: FormEvent) {
    event.preventDefault();
    await saveDoctor({ ...form, is_active: true });
    setForm({ full_name: '', specialty: '', phone: '', email: '' });
  }
  return (
    <div className="space-y-6">
      <PageHeader title="إدارة الأطباء" subtitle="إضافة وتحديث بيانات الأطباء المرتبطين بالمواعيد والتقارير." />
      <form className="panel grid gap-3 md:grid-cols-5" onSubmit={submit}>
        <input className="input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="اسم الطبيب" required />
        <input className="input" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} placeholder="التخصص" required />
        <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="الجوال" />
        <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="البريد" />
        <button className="btn-primary">حفظ</button>
      </form>
      <Directory rows={doctors.map((doctor) => [doctor.full_name, doctor.specialty, doctor.phone || '-', doctor.email || '-', doctor.is_active ? 'نشط' : 'متوقف'])} headers={['الاسم', 'التخصص', 'الجوال', 'البريد', 'الحالة']} />
    </div>
  );
}

function Directory({ headers, rows }: { headers: string[]; rows: (string | number)[][] }) {
  return (
    <div className="panel overflow-x-auto p-0">
      <table className="w-full min-w-[720px]">
        <thead className="bg-white/50 dark:bg-white/5"><tr>{headers.map((header) => <th className="table-th" key={header}>{header}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/10">{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td className="table-td" key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
