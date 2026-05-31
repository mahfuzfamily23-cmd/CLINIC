import type { AppointmentStatus, Role } from '../types/database';

export const statusLabels: Record<AppointmentStatus, string> = {
  confirmed: 'مؤكد',
  pending: 'بانتظار التأكيد',
  cancelled: 'ملغي',
  attended: 'تم الحضور',
  no_show: 'لم يحضر',
};

export const statusClasses: Record<AppointmentStatus, string> = {
  confirmed: 'bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-100',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-100',
  cancelled: 'bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-100',
  attended: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-100',
  no_show: 'bg-slate-200 text-slate-700 dark:bg-slate-500/20 dark:text-slate-100',
};

export const roleLabels: Record<Role, string> = {
  admin: 'مدير النظام',
  staff: 'موظف استقبال',
  doctor: 'طبيب',
  manager: 'مدير تقارير',
};

export const appointmentStatuses = Object.entries(statusLabels).map(([value, label]) => ({ value, label }));

export const navigationByRole: Record<Role, string[]> = {
  admin: ['dashboard', 'appointments', 'reports', 'patients', 'doctors', 'services', 'staff', 'whatsapp', 'settings', 'archive'],
  staff: ['dashboard', 'appointments', 'reports', 'patients', 'whatsapp', 'archive'],
  doctor: ['dashboard', 'reports', 'patients', 'archive'],
  manager: ['dashboard', 'reports', 'whatsapp', 'archive'],
};
