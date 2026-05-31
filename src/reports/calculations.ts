import { format, startOfMonth, startOfWeek, subMonths, subWeeks } from 'date-fns';
import type { Appointment } from '../types/database';

export interface ReportMetrics {
  total: number;
  attended: number;
  noShow: number;
  cancelled: number;
  confirmed: number;
  pending: number;
  newPatients: number;
  returningPatients: number;
  commitmentRate: number;
  busiestDay: string;
  topService: string;
  topDoctor: string;
  peakHour: string;
}

const statusCount = (appointments: Appointment[], status: Appointment['status']) => appointments.filter((item) => item.status === status).length;

export function calculateMetrics(appointments: Appointment[], allAppointments: Appointment[] = appointments): ReportMetrics {
  const total = appointments.length;
  const attended = statusCount(appointments, 'attended');
  const noShow = statusCount(appointments, 'no_show');
  const cancelled = statusCount(appointments, 'cancelled');
  const confirmed = statusCount(appointments, 'confirmed');
  const pending = statusCount(appointments, 'pending');
  const patientCounts = new Map<string, number>();
  allAppointments.forEach((appointment) => patientCounts.set(appointment.patient_id, (patientCounts.get(appointment.patient_id) || 0) + 1));
  const newPatients = appointments.filter((appointment) => (patientCounts.get(appointment.patient_id) || 0) <= 1).length;
  const returningPatients = Math.max(total - newPatients, 0);
  const valid = total - cancelled;
  const commitmentRate = valid ? Math.round(((attended + confirmed) / valid) * 100) : 0;

  return {
    total,
    attended,
    noShow,
    cancelled,
    confirmed,
    pending,
    newPatients,
    returningPatients,
    commitmentRate,
    busiestDay: topBy(appointments, (item) => item.appointment_date) || 'لا يوجد',
    topService: topBy(appointments, (item) => item.services?.name || 'غير محدد') || 'لا يوجد',
    topDoctor: topBy(appointments, (item) => item.doctors?.full_name || 'غير محدد') || 'لا يوجد',
    peakHour: topBy(appointments, (item) => item.appointment_time.slice(0, 2) + ':00') || 'لا يوجد',
  };
}

export function topBy<T>(items: T[], selector: (item: T) => string) {
  const map = new Map<string, number>();
  items.forEach((item) => {
    const key = selector(item);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
}

export function dateRangeAppointments(appointments: Appointment[], start: string, end: string) {
  return appointments.filter((appointment) => appointment.appointment_date >= start && appointment.appointment_date <= end);
}

export function getPeriod(type: 'daily' | 'weekly' | 'monthly', anchor = new Date()) {
  if (type === 'daily') {
    const day = format(anchor, 'yyyy-MM-dd');
    return { start: day, end: day };
  }
  if (type === 'weekly') {
    const start = startOfWeek(anchor, { weekStartsOn: 6 });
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start: format(start, 'yyyy-MM-dd'), end: format(end, 'yyyy-MM-dd') };
  }
  const start = startOfMonth(anchor);
  const end = new Date(start.getFullYear(), start.getMonth() + 1, 0);
  return { start: format(start, 'yyyy-MM-dd'), end: format(end, 'yyyy-MM-dd') };
}

export function compareWithPrevious(appointments: Appointment[], type: 'weekly' | 'monthly') {
  const current = getPeriod(type);
  const previousAnchor = type === 'weekly' ? subWeeks(new Date(), 1) : subMonths(new Date(), 1);
  const previous = getPeriod(type, previousAnchor);
  const currentCount = dateRangeAppointments(appointments, current.start, current.end).length;
  const previousCount = dateRangeAppointments(appointments, previous.start, previous.end).length;
  if (!previousCount) return currentCount ? 100 : 0;
  return Math.round(((currentCount - previousCount) / previousCount) * 100);
}

export function buildReportSummary(title: string, metrics: ReportMetrics, comparison?: number) {
  const comparisonLine = comparison === undefined ? '' : `\nالمقارنة مع الفترة السابقة: ${comparison > 0 ? '+' : ''}${comparison}%`;
  return `${title}
إجمالي المواعيد: ${metrics.total}
الحضور: ${metrics.attended}
الغياب: ${metrics.noShow}
الإلغاءات: ${metrics.cancelled}
المرضى الجدد: ${metrics.newPatients}
المرضى المتكررون: ${metrics.returningPatients}
نسبة الالتزام: ${metrics.commitmentRate}%
أكثر خدمة طلبًا: ${metrics.topService}
أكثر طبيب استقبالًا: ${metrics.topDoctor}
وقت الذروة: ${metrics.peakHour}${comparisonLine}`;
}

export function chartByDay(appointments: Appointment[]) {
  const map = new Map<string, { name: string; total: number; attended: number; cancelled: number; noShow: number }>();
  appointments.forEach((appointment) => {
    const item = map.get(appointment.appointment_date) || { name: appointment.appointment_date, total: 0, attended: 0, cancelled: 0, noShow: 0 };
    item.total += 1;
    if (appointment.status === 'attended') item.attended += 1;
    if (appointment.status === 'cancelled') item.cancelled += 1;
    if (appointment.status === 'no_show') item.noShow += 1;
    map.set(appointment.appointment_date, item);
  });
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}
