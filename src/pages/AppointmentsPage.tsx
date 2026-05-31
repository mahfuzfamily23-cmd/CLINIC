import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { AppointmentForm } from '../components/appointments/AppointmentForm';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function AppointmentsPage() {
  const { id } = useParams();
  const { appointments } = useClinic();
  const editing = useMemo(() => appointments.find((appointment) => appointment.id === id), [appointments, id]);

  return (
    <div className="space-y-6">
      <PageHeader title={editing ? 'تعديل الموعد' : 'إضافة موعد جديد'} subtitle="إدخال بيانات المريض والموعد مع رسالة واتساب جاهزة بعد الحفظ." />
      <AppointmentForm editingAppointment={editing} />
    </div>
  );
}
