import { FormEvent, useState } from 'react';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function ServicesPage() {
  const { services, saveService } = useClinic();
  const [form, setForm] = useState({ name: '', duration_minutes: 30, price: 0 });
  async function submit(event: FormEvent) {
    event.preventDefault();
    await saveService({ ...form, is_active: true });
    setForm({ name: '', duration_minutes: 30, price: 0 });
  }
  return (
    <div className="space-y-6">
      <PageHeader title="إدارة الخدمات" subtitle="تعريف الخدمات التي تظهر في نموذج الحجز والتقارير." />
      <form className="panel grid gap-3 md:grid-cols-4" onSubmit={submit}>
        <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="اسم الخدمة" required />
        <input className="input" type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })} placeholder="المدة بالدقائق" />
        <input className="input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="السعر" />
        <button className="btn-primary">حفظ</button>
      </form>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {services.map((service) => (
          <div className="panel" key={service.id}>
            <p className="font-extrabold">{service.name}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-300">{service.duration_minutes} دقيقة</p>
            <p className="mt-3 text-2xl font-extrabold text-clinic-teal">{service.price} ر.س</p>
          </div>
        ))}
      </div>
    </div>
  );
}
