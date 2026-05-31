import { AlertCircle, CalendarCheck2, CalendarX, CheckCircle2, Clock, Percent, UserPlus, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppointmentFilters } from '../components/appointments/AppointmentFilters';
import { AppointmentTable } from '../components/appointments/AppointmentTable';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { filterAppointments } from '../hooks/useClinicData';
import { calculateMetrics, chartByDay } from '../reports/calculations';
import { appointmentMessage, buildLog, openWhatsapp } from '../services/whatsapp';
import type { AppointmentFilters as Filters } from '../types/database';

export function DashboardPage() {
  const { appointments, doctors, services, saveWhatsappLog } = useClinic();
  const today = new Date().toISOString().slice(0, 10);
  const [filters, setFilters] = useState<Filters>({ dateFrom: today, dateTo: today, status: 'all' });
  const filtered = useMemo(() => filterAppointments(appointments, filters).sort((a, b) => a.appointment_time.localeCompare(b.appointment_time)), [appointments, filters]);
  const metrics = useMemo(() => calculateMetrics(filtered, appointments), [appointments, filtered]);
  const nextAppointment = filtered.find((appointment) => ['pending', 'confirmed'].includes(appointment.status));
  const closeAppointments = filtered.filter((appointment) => ['pending', 'confirmed'].includes(appointment.status)).slice(0, 3);

  async function sendWhatsapp(appointment: typeof appointments[number]) {
    const message = appointmentMessage(appointment);
    openWhatsapp(appointment.patients?.phone || '', message);
    await saveWhatsappLog(buildLog(appointment.patients?.full_name || '', appointment.patients?.phone || '', message, 'appointment', appointment.id));
  }

  return (
    <div className="space-y-6">
      <PageHeader title="لوحة التحكم" subtitle="نظرة يومية على حركة العيادة، الالتزام، والتنبيهات القريبة." />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="مواعيد اليوم" value={metrics.total} icon={CalendarCheck2} tone="teal" />
        <KpiCard title="الحضور" value={metrics.attended} icon={CheckCircle2} tone="sky" />
        <KpiCard title="الغياب" value={metrics.noShow} icon={Users} tone="amber" />
        <KpiCard title="الإلغاءات" value={metrics.cancelled} icon={CalendarX} tone="rose" />
        <KpiCard title="مرضى جدد" value={metrics.newPatients} icon={UserPlus} tone="teal" />
        <KpiCard title="معدل الالتزام" value={`${metrics.commitmentRate}%`} icon={Percent} tone="sky" />
        <KpiCard title="وقت الذروة" value={metrics.peakHour} icon={Clock} tone="slate" />
        <KpiCard title="الخدمة الأعلى" value={metrics.topService} icon={AlertCircle} tone="amber" />
      </div>
      <AppointmentFilters filters={filters} doctors={doctors} services={services} onChange={setFilters} />
      <div className="grid gap-6 xl:grid-cols-[1.45fr_0.75fr]">
        <div className="space-y-6">
          <AppointmentTable appointments={filtered} highlightedId={nextAppointment?.id} onWhatsapp={sendWhatsapp} />
          <div className="panel h-80">
            <h2 className="mb-4 font-extrabold">حركة المواعيد حسب اليوم</h2>
            <ResponsiveContainer width="100%" height="88%">
              <AreaChart data={chartByDay(appointments)}>
                <defs>
                  <linearGradient id="totalGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#159895" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#159895" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area dataKey="total" name="المواعيد" stroke="#159895" fill="url(#totalGradient)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-6">
          <div className="panel">
            <h2 className="mb-4 font-extrabold">الموعد القادم</h2>
            {nextAppointment ? (
              <div className="rounded-2xl bg-clinic-teal p-5 text-white">
                <p className="text-2xl font-extrabold">{nextAppointment.appointment_time}</p>
                <p className="mt-2 font-bold">{nextAppointment.patients?.full_name}</p>
                <p className="text-sm opacity-90">{nextAppointment.doctors?.full_name} | {nextAppointment.services?.name}</p>
              </div>
            ) : <p className="text-sm text-slate-500 dark:text-slate-300">لا توجد مواعيد قريبة ضمن الفلاتر.</p>}
          </div>
          <div className="panel">
            <h2 className="mb-4 font-extrabold">تنبيهات قريبة</h2>
            <div className="space-y-3">
              {closeAppointments.map((appointment) => (
                <div key={appointment.id} className="rounded-xl border border-white/50 bg-white/50 p-3 dark:border-white/10 dark:bg-white/5">
                  <p className="font-bold">{appointment.appointment_time} - {appointment.patients?.full_name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-300">{appointment.doctors?.full_name}</p>
                </div>
              ))}
              {!closeAppointments.length && <p className="text-sm text-slate-500 dark:text-slate-300">كل شيء هادئ حاليًا.</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
