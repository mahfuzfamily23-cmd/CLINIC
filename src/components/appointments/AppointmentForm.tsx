import { Save, Send } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { appointmentStatuses } from '../../lib/constants';
import type { Appointment } from '../../types/database';
import { useClinic } from '../providers/ClinicDataProvider';
import { appointmentMessage, buildLog, openWhatsapp } from '../../services/whatsapp';

const today = new Date().toISOString().slice(0, 10);

export function AppointmentForm({ editingAppointment }: { editingAppointment?: Appointment }) {
  const { doctors, services, saveAppointment, updateAppointment, saveWhatsappLog } = useClinic();
  const [saving, setSaving] = useState(false);
  const [savedAppointment, setSavedAppointment] = useState<Appointment | null>(null);
  const [form, setForm] = useState({
    patientName: '',
    patientPhone: '',
    appointmentDate: today,
    appointmentTime: '09:00',
    doctorId: doctors[0]?.id || '',
    serviceId: services[0]?.id || '',
    notes: '',
    status: 'pending' as Appointment['status'],
  });

  useEffect(() => {
    if (editingAppointment) {
      setForm({
        patientName: editingAppointment.patients?.full_name || '',
        patientPhone: editingAppointment.patients?.phone || '',
        appointmentDate: editingAppointment.appointment_date,
        appointmentTime: editingAppointment.appointment_time,
        doctorId: editingAppointment.doctor_id,
        serviceId: editingAppointment.service_id,
        notes: editingAppointment.notes || '',
        status: editingAppointment.status,
      });
    } else {
      setForm((current) => ({ ...current, doctorId: current.doctorId || doctors[0]?.id || '', serviceId: current.serviceId || services[0]?.id || '' }));
    }
  }, [doctors, editingAppointment, services]);

  const canSubmit = useMemo(() => form.patientName && form.patientPhone && form.doctorId && form.serviceId && form.appointmentDate && form.appointmentTime, [form]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingAppointment) {
        await updateAppointment(editingAppointment.id, {
          doctor_id: form.doctorId,
          service_id: form.serviceId,
          appointment_date: form.appointmentDate,
          appointment_time: form.appointmentTime,
          status: form.status,
          notes: form.notes,
        });
        setSavedAppointment({ ...editingAppointment, appointment_date: form.appointmentDate, appointment_time: form.appointmentTime, status: form.status, notes: form.notes });
      } else {
        const created = await saveAppointment(form);
        setSavedAppointment(created);
        setForm((current) => ({ ...current, patientName: '', patientPhone: '', notes: '' }));
      }
    } finally {
      setSaving(false);
    }
  }

  async function sendWhatsapp() {
    const appointment = savedAppointment || editingAppointment;
    if (!appointment) return;
    const message = appointmentMessage(appointment);
    openWhatsapp(appointment.patients?.phone || form.patientPhone, message);
    await saveWhatsappLog(buildLog(appointment.patients?.full_name || form.patientName, appointment.patients?.phone || form.patientPhone, message, 'appointment', appointment.id));
  }

  return (
    <form onSubmit={submit} className="panel space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">اسم المريض</span>
          <input className="input" value={form.patientName} onChange={(event) => setForm({ ...form, patientName: event.target.value })} required />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">رقم الجوال</span>
          <input className="input" dir="ltr" value={form.patientPhone} onChange={(event) => setForm({ ...form, patientPhone: event.target.value })} placeholder="9665xxxxxxxx" required />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">تاريخ الموعد</span>
          <input className="input" type="date" value={form.appointmentDate} onChange={(event) => setForm({ ...form, appointmentDate: event.target.value })} required />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">وقت الموعد</span>
          <input className="input" type="time" value={form.appointmentTime} onChange={(event) => setForm({ ...form, appointmentTime: event.target.value })} required />
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">الطبيب المسؤول</span>
          <select className="input" value={form.doctorId} onChange={(event) => setForm({ ...form, doctorId: event.target.value })} required>
            {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.full_name}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">نوع الخدمة</span>
          <select className="input" value={form.serviceId} onChange={(event) => setForm({ ...form, serviceId: event.target.value })} required>
            {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
          </select>
        </label>
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">حالة الموعد</span>
          <select className="input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value as Appointment['status'] })}>
            {appointmentStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
          </select>
        </label>
        <label className="md:col-span-2">
          <span className="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-200">ملاحظات</span>
          <textarea className="input min-h-24" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
        </label>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn-primary" disabled={!canSubmit || saving} type="submit">
          <Save size={18} />
          {editingAppointment ? 'حفظ التعديلات' : 'حفظ الموعد'}
        </button>
        <button className="btn-soft" type="button" onClick={sendWhatsapp} disabled={!savedAppointment && !editingAppointment}>
          <Send size={18} />
          إرسال واتساب
        </button>
      </div>
    </form>
  );
}
