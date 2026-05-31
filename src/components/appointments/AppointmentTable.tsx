import { Edit, MessageCircle, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { statusClasses, statusLabels } from '../../lib/constants';
import type { Appointment } from '../../types/database';

export function AppointmentTable({ appointments, highlightedId, onWhatsapp, onDelete }: { appointments: Appointment[]; highlightedId?: string; onWhatsapp?: (appointment: Appointment) => void; onDelete?: (appointment: Appointment) => void }) {
  return (
    <div className="panel overflow-hidden p-0">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse">
          <thead className="bg-white/50 dark:bg-white/5">
            <tr>
              <th className="table-th">الوقت</th>
              <th className="table-th">المريض</th>
              <th className="table-th">الجوال</th>
              <th className="table-th">الطبيب</th>
              <th className="table-th">الخدمة</th>
              <th className="table-th">الحالة</th>
              <th className="table-th">ملاحظات</th>
              <th className="table-th no-print">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/10">
            {appointments.map((appointment) => (
              <tr key={appointment.id} className={highlightedId === appointment.id ? 'bg-clinic-mint/20' : 'hover:bg-white/45 dark:hover:bg-white/5'}>
                <td className="table-td font-extrabold">{appointment.appointment_date} | {appointment.appointment_time}</td>
                <td className="table-td">{appointment.patients?.full_name}</td>
                <td className="table-td" dir="ltr">{appointment.patients?.phone}</td>
                <td className="table-td">{appointment.doctors?.full_name}</td>
                <td className="table-td">{appointment.services?.name}</td>
                <td className="table-td">
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${statusClasses[appointment.status]}`}>{statusLabels[appointment.status]}</span>
                </td>
                <td className="table-td max-w-[220px] truncate">{appointment.notes || 'لا يوجد'}</td>
                <td className="table-td no-print">
                  <div className="flex gap-2">
                    {onWhatsapp && (
                      <button className="btn-soft px-3 py-2" onClick={() => onWhatsapp(appointment)} title="إرسال واتساب">
                        <MessageCircle size={17} />
                      </button>
                    )}
                    <Link className="btn-soft px-3 py-2" to={`/appointments/${appointment.id}`} title="تعديل الموعد">
                      <Edit size={17} />
                    </Link>
                    {onDelete && (
                      <button className="btn-soft px-3 py-2 text-rose-600" onClick={() => onDelete(appointment)} title="حذف الموعد">
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!appointments.length && (
              <tr>
                <td className="px-4 py-10 text-center text-slate-500 dark:text-slate-300" colSpan={8}>لا توجد مواعيد ضمن الفلاتر الحالية.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
