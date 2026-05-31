import { Download, FileSpreadsheet, MessageCircle, Printer, Save } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AppointmentFilters } from '../components/appointments/AppointmentFilters';
import { AppointmentTable } from '../components/appointments/AppointmentTable';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { KpiCard } from '../components/ui/KpiCard';
import { PageHeader } from '../components/ui/PageHeader';
import { filterAppointments } from '../hooks/useClinicData';
import { statusLabels } from '../lib/constants';
import { clinicConfig } from '../lib/supabase';
import { buildReportSummary, calculateMetrics, chartByDay, compareWithPrevious, dateRangeAppointments, getPeriod } from '../reports/calculations';
import { exportElementToPdf, exportRowsToExcel } from '../services/export';
import { buildLog, openWhatsapp, reportMessage } from '../services/whatsapp';
import type { Appointment, AppointmentFilters as Filters, ReportType } from '../types/database';
import { CalendarCheck2, CalendarX, Percent, UserCheck, UserPlus, Users } from 'lucide-react';

const tabs: { key: ReportType | 'analytics'; label: string }[] = [
  { key: 'daily', label: 'التقرير اليومي' },
  { key: 'weekly', label: 'التقرير الأسبوعي' },
  { key: 'monthly', label: 'التقرير الشهري' },
  { key: 'analytics', label: 'تقارير إحصائية' },
];

export function ReportsPage() {
  const { appointments, doctors, services, profile, saveReport, saveWhatsappLog } = useClinic();
  const [active, setActive] = useState<ReportType | 'analytics'>('daily');
  const period = active === 'analytics' ? getPeriod('monthly') : getPeriod(active);
  const [filters, setFilters] = useState<Filters>({ dateFrom: period.start, dateTo: period.end, status: 'all' });
  const filtered = useMemo(() => filterAppointments(dateRangeAppointments(appointments, filters.dateFrom || period.start, filters.dateTo || period.end), filters), [appointments, filters, period.end, period.start]);
  const metrics = useMemo(() => calculateMetrics(filtered, appointments), [appointments, filtered]);
  const comparison = active === 'weekly' || active === 'monthly' ? compareWithPrevious(appointments, active) : undefined;
  const summary = buildReportSummary(tabs.find((tab) => tab.key === active)?.label || 'تقرير', metrics, comparison);
  const canSaveReport = active !== 'analytics' && (profile?.role === 'admin' || profile?.role === 'manager' || active === 'daily');
  const statusPie = [
    { name: 'حضور', value: metrics.attended, color: '#159895' },
    { name: 'غياب', value: metrics.noShow, color: '#f59e0b' },
    { name: 'إلغاء', value: metrics.cancelled, color: '#f43f5e' },
    { name: 'مؤكد', value: metrics.confirmed, color: '#38bdf8' },
  ].filter((item) => item.value > 0);

  async function saveCurrentReport() {
    if (active === 'analytics') return;
    await saveReport({
      report_type: active,
      period_start: filters.dateFrom || period.start,
      period_end: filters.dateTo || period.end,
      doctor_id: filters.doctorId || null,
      service_id: filters.serviceId || null,
      summary,
      metrics: metrics as unknown as Record<string, unknown>,
    });
  }

  async function sendReportWhatsapp() {
    const message = reportMessage(tabs.find((tab) => tab.key === active)?.label || 'تقرير العيادة', summary);
    openWhatsapp(clinicConfig.managementWhatsapp, message);
    await saveWhatsappLog(buildLog('الإدارة', clinicConfig.managementWhatsapp, message, 'report', null));
  }

  function excelRows() {
    return filtered.map((appointment) => ({
      التاريخ: appointment.appointment_date,
      الوقت: appointment.appointment_time,
      المريض: appointment.patients?.full_name,
      الجوال: appointment.patients?.phone,
      الطبيب: appointment.doctors?.full_name,
      الخدمة: appointment.services?.name,
      الحالة: statusLabels[appointment.status],
      ملاحظات: appointment.notes,
    }));
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="التقارير"
        subtitle="تقارير يومية وأسبوعية وشهرية وإحصائية مع حفظ، طباعة، تصدير، وإرسال ملخص واتساب."
        actions={
          <>
            <button className="btn-soft" onClick={() => window.print()}><Printer size={18} />طباعة</button>
            <button className="btn-soft" onClick={() => exportElementToPdf('reportArea', 'clinic-report')}><Download size={18} />PDF</button>
            <button className="btn-soft" onClick={() => exportRowsToExcel(excelRows(), 'appointments', 'clinic-report')}><FileSpreadsheet size={18} />Excel</button>
            <button className="btn-soft" onClick={sendReportWhatsapp}><MessageCircle size={18} />واتساب</button>
            {canSaveReport && <button className="btn-primary" onClick={saveCurrentReport}><Save size={18} />حفظ التقرير</button>}
          </>
        }
      />
      <div className="no-print flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button key={tab.key} className={active === tab.key ? 'btn-primary' : 'btn-soft'} onClick={() => {
            const nextPeriod = tab.key === 'analytics' ? getPeriod('monthly') : getPeriod(tab.key);
            setActive(tab.key);
            setFilters({ dateFrom: nextPeriod.start, dateTo: nextPeriod.end, status: 'all' });
          }}>
            {tab.label}
          </button>
        ))}
      </div>
      <AppointmentFilters filters={filters} doctors={doctors} services={services} onChange={setFilters} />

      <section id="reportArea" className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <KpiCard title="إجمالي المواعيد" value={metrics.total} icon={CalendarCheck2} tone="teal" />
          <KpiCard title="الحضور" value={metrics.attended} icon={UserCheck} tone="sky" />
          <KpiCard title="الغياب" value={metrics.noShow} icon={Users} tone="amber" />
          <KpiCard title="الإلغاءات" value={metrics.cancelled} icon={CalendarX} tone="rose" />
          <KpiCard title="مرضى جدد" value={metrics.newPatients} icon={UserPlus} tone="teal" />
          <KpiCard title="نسبة الالتزام" value={`${metrics.commitmentRate}%`} icon={Percent} tone="sky" />
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="panel h-80">
            <h2 className="mb-4 font-extrabold">المواعيد حسب الفترة</h2>
            <ResponsiveContainer width="100%" height="88%">
              <BarChart data={chartByDay(filtered)}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" name="الإجمالي" fill="#159895" radius={[8, 8, 0, 0]} />
                <Bar dataKey="attended" name="الحضور" fill="#6eb6d6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="panel h-80">
            <h2 className="mb-4 font-extrabold">توزيع الحالات</h2>
            <ResponsiveContainer width="100%" height="88%">
              <PieChart>
                <Pie data={statusPie} dataKey="value" nameKey="name" outerRadius={95} label>
                  {statusPie.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
          <div className="panel">
            <h2 className="mb-4 font-extrabold">ملخص جاهز للإرسال</h2>
            <pre className="whitespace-pre-wrap rounded-2xl bg-white/65 p-4 text-sm leading-7 text-slate-700 dark:bg-white/10 dark:text-slate-100">{summary}</pre>
            <div className="mt-4 grid gap-3 text-sm text-slate-600 dark:text-slate-200">
              <p>أكثر الأيام ازدحامًا: <b>{metrics.busiestDay}</b></p>
              <p>أكثر خدمة مطلوبة: <b>{metrics.topService}</b></p>
              <p>أداء الطبيب الأعلى: <b>{metrics.topDoctor}</b></p>
              <p>أكثر أوقات اليوم ازدحامًا: <b>{metrics.peakHour}</b></p>
              {comparison !== undefined && <p>مقارنة بالفترة السابقة: <b>{comparison > 0 ? '+' : ''}{comparison}%</b></p>}
            </div>
          </div>
          <AppointmentTable appointments={filtered.sort((a: Appointment, b: Appointment) => a.appointment_time.localeCompare(b.appointment_time))} />
        </div>

        {active === 'analytics' && <AnalyticsReports appointments={appointments} filtered={filtered} />}
      </section>
    </div>
  );
}

function AnalyticsReports({ appointments, filtered }: { appointments: Appointment[]; filtered: Appointment[] }) {
  const now = new Date();
  const sevenDays = new Date();
  sevenDays.setDate(now.getDate() + 7);
  const nextSeven = appointments.filter((appointment) => appointment.appointment_date >= now.toISOString().slice(0, 10) && appointment.appointment_date <= sevenDays.toISOString().slice(0, 10));
  const inactive = new Set(appointments.filter((appointment) => appointment.appointment_date < new Date(now.getTime() - 30 * 86400000).toISOString().slice(0, 10)).map((appointment) => appointment.patients?.full_name).filter(Boolean));
  const items = [
    ['تقرير المرضى الجدد', filtered.filter((item) => item.patients?.created_at?.slice(0, 10) === item.appointment_date).length],
    ['تقرير المرضى المتكررين', calculateMetrics(filtered, appointments).returningPatients],
    ['تقرير الغياب No-show', filtered.filter((item) => item.status === 'no_show').length],
    ['تقرير الإلغاءات', filtered.filter((item) => item.status === 'cancelled').length],
    ['تقرير أداء الأطباء', calculateMetrics(filtered, appointments).topDoctor],
    ['تقرير الخدمات الأكثر طلبًا', calculateMetrics(filtered, appointments).topService],
    ['تقرير أوقات الذروة', calculateMetrics(filtered, appointments).peakHour],
    ['تقرير معدل الالتزام', `${calculateMetrics(filtered, appointments).commitmentRate}%`],
    ['تقرير المواعيد القادمة خلال 7 أيام', nextSeven.length],
    ['تقرير المرضى غير النشطين منذ 30 يومًا', inactive.size],
  ];

  return (
    <div className="panel">
      <h2 className="mb-4 text-xl font-extrabold">تقارير إحصائية إضافية</h2>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/50 bg-white/50 p-4 dark:border-white/10 dark:bg-white/5">
            <p className="text-sm text-slate-500 dark:text-slate-300">{label}</p>
            <p className="mt-2 text-2xl font-extrabold">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
