import { useParams } from 'react-router-dom';
import { AppointmentTable } from '../components/appointments/AppointmentTable';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function PatientDetailsPage() {
  const { id } = useParams();
  const { patients, appointments } = useClinic();
  const patient = patients.find((item) => item.id === id);
  const visits = appointments.filter((appointment) => appointment.patient_id === id);

  if (!patient) return <div className="panel">لم يتم العثور على المريض.</div>;

  return (
    <div className="space-y-6">
      <PageHeader title={patient.full_name} subtitle={`رقم الجوال: ${patient.phone}`} />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="panel"><p className="text-sm text-slate-500">عدد الزيارات</p><p className="mt-2 text-3xl font-extrabold">{visits.length}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">آخر زيارة</p><p className="mt-2 text-3xl font-extrabold">{visits[visits.length - 1]?.appointment_date || 'لا يوجد'}</p></div>
        <div className="panel"><p className="text-sm text-slate-500">يحتاج متابعة</p><p className="mt-2 text-3xl font-extrabold">{patient.needs_follow_up ? 'نعم' : 'لا'}</p></div>
      </div>
      <AppointmentTable appointments={visits} />
    </div>
  );
}
