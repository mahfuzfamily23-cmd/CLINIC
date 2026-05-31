export type Role = 'admin' | 'staff' | 'doctor' | 'manager';
export type AppointmentStatus = 'confirmed' | 'pending' | 'cancelled' | 'attended' | 'no_show';
export type ReportType = 'daily' | 'weekly' | 'monthly';

export interface Profile {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: Role;
  doctor_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Doctor {
  id: string;
  full_name: string;
  specialty: string;
  phone: string | null;
  email: string | null;
  is_active: boolean;
}

export interface Service {
  id: string;
  name: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}

export interface Patient {
  id: string;
  full_name: string;
  phone: string;
  birth_date: string | null;
  gender: string | null;
  notes: string | null;
  needs_follow_up: boolean;
  created_at: string;
  last_visit_at: string | null;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  service_id: string;
  appointment_date: string;
  appointment_time: string;
  status: AppointmentStatus;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  patients?: Patient;
  doctors?: Doctor;
  services?: Service;
}

export interface ReportRecord {
  id: string;
  report_type: ReportType;
  period_start: string;
  period_end: string;
  doctor_id: string | null;
  service_id: string | null;
  summary: string;
  metrics: Record<string, unknown>;
  created_by: string | null;
  created_at: string;
}

export interface WhatsAppLog {
  id: string;
  recipient_name: string;
  recipient_phone: string;
  message: string;
  context_type: string;
  context_id: string | null;
  sent_by: string | null;
  created_at: string;
}

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: string;
  body: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppointmentFilters {
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  serviceId?: string;
  status?: AppointmentStatus | 'all';
  search?: string;
}
