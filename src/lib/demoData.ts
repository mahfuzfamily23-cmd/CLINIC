import type { Appointment, Doctor, Patient, Profile, Service, WhatsAppLog, WhatsAppTemplate } from '../types/database';

const today = new Date().toISOString().slice(0, 10);

export const demoDoctors: Doctor[] = [
  { id: 'doc-1', full_name: 'د. سارة العتيبي', specialty: 'تغذية علاجية', phone: '966501111111', email: 'sara@clinic.test', is_active: true },
  { id: 'doc-2', full_name: 'د. نورة القحطاني', specialty: 'تغذية رياضية', phone: '966502222222', email: 'nora@clinic.test', is_active: true },
  { id: 'doc-3', full_name: 'د. لينا الحربي', specialty: 'السمنة والنحافة', phone: '966503333333', email: 'lina@clinic.test', is_active: true },
];

export const demoServices: Service[] = [
  { id: 'srv-1', name: 'استشارة تغذية أولى', duration_minutes: 45, price: 250, is_active: true },
  { id: 'srv-2', name: 'متابعة شهرية', duration_minutes: 30, price: 160, is_active: true },
  { id: 'srv-3', name: 'خطة تغذية رياضية', duration_minutes: 50, price: 320, is_active: true },
  { id: 'srv-4', name: 'قياسات وتحليل جسم', duration_minutes: 20, price: 90, is_active: true },
];

export const demoPatients: Patient[] = [
  { id: 'pat-1', full_name: 'ريم خالد', phone: '966551234567', birth_date: null, gender: 'female', notes: 'تحتاج متابعة بعد أسبوعين', needs_follow_up: true, created_at: `${today}T07:00:00Z`, last_visit_at: null },
  { id: 'pat-2', full_name: 'محمد العلي', phone: '966552345678', birth_date: null, gender: 'male', notes: null, needs_follow_up: false, created_at: '2026-05-01T07:00:00Z', last_visit_at: '2026-05-20' },
  { id: 'pat-3', full_name: 'أمل منصور', phone: '966553456789', birth_date: null, gender: 'female', notes: null, needs_follow_up: false, created_at: '2026-04-11T07:00:00Z', last_visit_at: '2026-05-18' },
  { id: 'pat-4', full_name: 'عبدالله سالم', phone: '966554567890', birth_date: null, gender: 'male', notes: 'يرغب بخطة رياضية', needs_follow_up: true, created_at: `${today}T08:00:00Z`, last_visit_at: null },
];

export const demoAppointments: Appointment[] = [
  { id: 'app-1', patient_id: 'pat-1', doctor_id: 'doc-1', service_id: 'srv-1', appointment_date: today, appointment_time: '09:00', status: 'confirmed', notes: 'يرجى الحضور قبل الموعد بعشر دقائق', created_by: 'demo-admin', created_at: `${today}T06:00:00Z`, updated_at: `${today}T06:00:00Z` },
  { id: 'app-2', patient_id: 'pat-2', doctor_id: 'doc-2', service_id: 'srv-2', appointment_date: today, appointment_time: '10:30', status: 'attended', notes: 'متابعة وزن', created_by: 'demo-admin', created_at: `${today}T06:30:00Z`, updated_at: `${today}T06:30:00Z` },
  { id: 'app-3', patient_id: 'pat-3', doctor_id: 'doc-1', service_id: 'srv-4', appointment_date: today, appointment_time: '12:00', status: 'pending', notes: null, created_by: 'demo-admin', created_at: `${today}T07:00:00Z`, updated_at: `${today}T07:00:00Z` },
  { id: 'app-4', patient_id: 'pat-4', doctor_id: 'doc-3', service_id: 'srv-3', appointment_date: today, appointment_time: '14:00', status: 'cancelled', notes: 'طلب إعادة جدولة', created_by: 'demo-admin', created_at: `${today}T07:30:00Z`, updated_at: `${today}T07:30:00Z` },
];

export const demoProfile: Profile = {
  id: 'demo-admin',
  full_name: 'مدير النظام التجريبي',
  email: 'admin@clinic.test',
  phone: '966500000000',
  role: 'admin',
  doctor_id: null,
  is_active: true,
  created_at: new Date().toISOString(),
};

export const demoWhatsappLogs: WhatsAppLog[] = [
  { id: 'wa-1', recipient_name: 'ريم خالد', recipient_phone: '966551234567', message: 'تم تأكيد موعدك في عيادة التوازن للتغذية.', context_type: 'appointment', context_id: 'app-1', sent_by: 'demo-admin', created_at: new Date().toISOString() },
];

export const demoWhatsappTemplates: WhatsAppTemplate[] = [
  {
    id: 'tpl-1',
    name: 'تأكيد موعد',
    category: 'appointment',
    body: 'مرحبًا {{patient_name}}\nتم تأكيد موعدك في {{clinic_name}}\nالتاريخ: {{appointment_date}}\nالوقت: {{appointment_time}}\nالطبيب: {{doctor_name}}\nالخدمة: {{service_name}}\nيرجى الحضور قبل الموعد بـ 10 دقائق.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'tpl-2',
    name: 'تذكير قبل الموعد',
    category: 'reminder',
    body: 'تذكير لطيف {{patient_name}} بموعدك غدًا في {{clinic_name}} الساعة {{appointment_time}} مع {{doctor_name}}.',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'tpl-3',
    name: 'ملخص تقرير للإدارة',
    category: 'report',
    body: 'ملخص {{report_period}}\nإجمالي المواعيد: {{total_appointments}}\nالحضور: {{attended_count}}\nالغياب: {{no_show_count}}\nالإلغاءات: {{cancelled_count}}\nنسبة الالتزام: {{commitment_rate}}%',
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export function hydrateAppointments(appointments = demoAppointments): Appointment[] {
  return appointments.map((appointment) => ({
    ...appointment,
    patients: demoPatients.find((patient) => patient.id === appointment.patient_id),
    doctors: demoDoctors.find((doctor) => doctor.id === appointment.doctor_id),
    services: demoServices.find((service) => service.id === appointment.service_id),
  }));
}
