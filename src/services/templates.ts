import { clinicConfig } from '../lib/supabase';
import type { Appointment } from '../types/database';

export const whatsappVariables = [
  { key: '{{patient_name}}', label: 'اسم المريض' },
  { key: '{{patient_phone}}', label: 'رقم المريض' },
  { key: '{{appointment_date}}', label: 'تاريخ الموعد' },
  { key: '{{appointment_time}}', label: 'وقت الموعد' },
  { key: '{{doctor_name}}', label: 'اسم الطبيب' },
  { key: '{{service_name}}', label: 'نوع الخدمة' },
  { key: '{{clinic_name}}', label: 'اسم العيادة' },
  { key: '{{clinic_phone}}', label: 'رقم العيادة' },
  { key: '{{report_period}}', label: 'فترة التقرير' },
  { key: '{{total_appointments}}', label: 'إجمالي المواعيد' },
  { key: '{{attended_count}}', label: 'عدد الحضور' },
  { key: '{{no_show_count}}', label: 'عدد الغياب' },
  { key: '{{cancelled_count}}', label: 'عدد الإلغاءات' },
  { key: '{{commitment_rate}}', label: 'نسبة الالتزام' },
];

export function renderTemplate(template: string, values: Record<string, string | number | null | undefined>) {
  return template.replace(/\{\{(.*?)\}\}/g, (_, rawKey: string) => {
    const key = rawKey.trim();
    return String(values[key] ?? `{{${key}}}`);
  });
}

export function appointmentTemplateValues(appointment?: Appointment | null) {
  return {
    patient_name: appointment?.patients?.full_name || 'اسم المريض',
    patient_phone: appointment?.patients?.phone || '9665xxxxxxxx',
    appointment_date: appointment?.appointment_date || new Date().toISOString().slice(0, 10),
    appointment_time: appointment?.appointment_time || '09:00',
    doctor_name: appointment?.doctors?.full_name || 'اسم الطبيب',
    service_name: appointment?.services?.name || 'نوع الخدمة',
    clinic_name: clinicConfig.name,
    clinic_phone: clinicConfig.phone,
    report_period: 'اليوم',
    total_appointments: 0,
    attended_count: 0,
    no_show_count: 0,
    cancelled_count: 0,
    commitment_rate: 0,
  };
}
