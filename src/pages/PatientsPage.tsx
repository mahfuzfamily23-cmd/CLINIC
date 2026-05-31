import { Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';

export function PatientsPage() {
  const { patients, appointments } = useClinic();
  return (
    <div className="space-y-6">
      <PageHeader title="المرضى" subtitle="ملف سريع لكل مريض مع عدد الزيارات وحالة المتابعة." />
      <div className="panel overflow-x-auto p-0">
        <table className="w-full min-w-[760px]">
          <thead className="bg-white/50 dark:bg-white/5">
            <tr>
              <th className="table-th">المريض</th>
              <th className="table-th">الجوال</th>
              <th className="table-th">عدد الزيارات</th>
              <th className="table-th">آخر زيارة</th>
              <th className="table-th">متابعة</th>
              <th className="table-th">تفاصيل</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {patients.map((patient) => {
              const visits = appointments.filter((appointment) => appointment.patient_id === patient.id);
              return (
                <tr key={patient.id}>
                  <td className="table-td font-bold">{patient.full_name}</td>
                  <td className="table-td" dir="ltr">{patient.phone}</td>
                  <td className="table-td">{visits.length}</td>
                  <td className="table-td">{visits[visits.length - 1]?.appointment_date || patient.last_visit_at || 'لا يوجد'}</td>
                  <td className="table-td">{patient.needs_follow_up ? 'نعم' : 'لا'}</td>
                  <td className="table-td"><Link className="btn-soft px-3 py-2" to={`/patients/${patient.id}`}><Eye size={16} />عرض</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
