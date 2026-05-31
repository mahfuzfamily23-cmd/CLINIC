import { useCallback, useEffect, useMemo, useState } from 'react';
import { demoDoctors, demoPatients, demoProfile, demoServices, demoWhatsappLogs, demoWhatsappTemplates, hydrateAppointments } from '../lib/demoData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Appointment, AppointmentFilters, Doctor, Patient, Profile, ReportRecord, Service, WhatsAppLog, WhatsAppTemplate } from '../types/database';

interface ClinicData {
  profile: Profile | null;
  loading: boolean;
  appointments: Appointment[];
  patients: Patient[];
  doctors: Doctor[];
  services: Service[];
  whatsappLogs: WhatsAppLog[];
  whatsappTemplates: WhatsAppTemplate[];
  reports: ReportRecord[];
  refresh: () => Promise<void>;
  saveAppointment: (payload: AppointmentFormPayload) => Promise<Appointment>;
  updateAppointment: (id: string, payload: Partial<Appointment>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  saveReport: (report: Omit<ReportRecord, 'id' | 'created_at' | 'created_by'>) => Promise<void>;
  saveWhatsappLog: (log: Omit<WhatsAppLog, 'id' | 'created_at' | 'sent_by'>) => Promise<void>;
  saveWhatsappTemplate: (template: Partial<WhatsAppTemplate>) => Promise<void>;
  deleteWhatsappTemplate: (id: string) => Promise<void>;
  resetClinicData: (includeSetup: boolean) => Promise<void>;
  saveDoctor: (doctor: Partial<Doctor>) => Promise<void>;
  saveService: (service: Partial<Service>) => Promise<void>;
  saveProfile: (profile: Partial<Profile>) => Promise<void>;
}

export interface AppointmentFormPayload {
  patientName: string;
  patientPhone: string;
  appointmentDate: string;
  appointmentTime: string;
  doctorId: string;
  serviceId: string;
  notes?: string;
  status: Appointment['status'];
}

export function useClinicData(): ClinicData {
  const [profile, setProfile] = useState<Profile | null>(demoProfile);
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>(hydrateAppointments());
  const [patients, setPatients] = useState<Patient[]>(demoPatients);
  const [doctors, setDoctors] = useState<Doctor[]>(demoDoctors);
  const [services, setServices] = useState<Service[]>(demoServices);
  const [whatsappLogs, setWhatsappLogs] = useState<WhatsAppLog[]>(demoWhatsappLogs);
  const [whatsappTemplates, setWhatsappTemplates] = useState<WhatsAppTemplate[]>(demoWhatsappTemplates);
  const [reports, setReports] = useState<ReportRecord[]>([]);

  const hydrate = useCallback((items: Appointment[], patientList = patients, doctorList = doctors, serviceList = services) => {
    return items.map((appointment) => ({
      ...appointment,
      patients: patientList.find((patient) => patient.id === appointment.patient_id),
      doctors: doctorList.find((doctor) => doctor.id === appointment.doctor_id),
      services: serviceList.find((service) => service.id === appointment.service_id),
    }));
  }, [doctors, patients, services]);

  const refresh = useCallback(async () => {
    setLoading(true);
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const { data: auth } = await supabase.auth.getUser();
    const userId = auth.user?.id;
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }
    const [profileRes, doctorsRes, servicesRes, patientsRes, appointmentRes, logsRes, templatesRes, reportsRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('doctors').select('*').order('full_name'),
      supabase.from('services').select('*').order('name'),
      supabase.from('patients').select('*').order('created_at', { ascending: false }),
      supabase.from('appointments').select('*, patients(*), doctors(*), services(*)').order('appointment_date').order('appointment_time'),
      supabase.from('whatsapp_logs').select('*').order('created_at', { ascending: false }),
      supabase.from('whatsapp_templates').select('*').order('created_at', { ascending: false }),
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
    ]);

    if (profileRes.data) setProfile(profileRes.data as Profile);
    if (doctorsRes.data) setDoctors(doctorsRes.data as Doctor[]);
    if (servicesRes.data) setServices(servicesRes.data as Service[]);
    if (patientsRes.data) setPatients(patientsRes.data as Patient[]);
    if (appointmentRes.data) setAppointments(appointmentRes.data as Appointment[]);
    if (logsRes.data) setWhatsappLogs(logsRes.data as WhatsAppLog[]);
    if (templatesRes.data) setWhatsappTemplates(templatesRes.data as WhatsAppTemplate[]);
    if (reportsRes.data) setReports(reportsRes.data as ReportRecord[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveAppointment = useCallback(async (payload: AppointmentFormPayload) => {
    const existingPatient = patients.find((patient) => patient.phone === payload.patientPhone);
    let patientId = existingPatient?.id;

    if (isSupabaseConfigured) {
      if (!patientId) {
        const { data, error } = await supabase.from('patients').insert({
          full_name: payload.patientName,
          phone: payload.patientPhone,
          notes: payload.notes || null,
        }).select('*').single();
        if (error) throw error;
        patientId = data.id;
      }
      const { data, error } = await supabase.from('appointments').insert({
        patient_id: patientId,
        doctor_id: payload.doctorId,
        service_id: payload.serviceId,
        appointment_date: payload.appointmentDate,
        appointment_time: payload.appointmentTime,
        status: payload.status,
        notes: payload.notes || null,
      }).select('*, patients(*), doctors(*), services(*)').single();
      if (error) throw error;
      await refresh();
      return data as Appointment;
    }

    if (!patientId) {
      patientId = crypto.randomUUID();
      setPatients((current) => [{
        id: patientId!,
        full_name: payload.patientName,
        phone: payload.patientPhone,
        birth_date: null,
        gender: null,
        notes: payload.notes || null,
        needs_follow_up: false,
        created_at: new Date().toISOString(),
        last_visit_at: null,
      }, ...current]);
    }

    const appointment: Appointment = {
      id: crypto.randomUUID(),
      patient_id: patientId,
      doctor_id: payload.doctorId,
      service_id: payload.serviceId,
      appointment_date: payload.appointmentDate,
      appointment_time: payload.appointmentTime,
      status: payload.status,
      notes: payload.notes || null,
      created_by: profile?.id || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    const full = hydrate([appointment], existingPatient ? patients : [{
      id: patientId,
      full_name: payload.patientName,
      phone: payload.patientPhone,
      birth_date: null,
      gender: null,
      notes: payload.notes || null,
      needs_follow_up: false,
      created_at: new Date().toISOString(),
      last_visit_at: null,
    }, ...patients], doctors, services)[0];
    setAppointments((current) => [full, ...current]);
    return full;
  }, [doctors, hydrate, patients, profile?.id, refresh, services]);

  const updateAppointment = useCallback(async (id: string, payload: Partial<Appointment>) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('appointments').update(payload).eq('id', id);
      if (error) throw error;
      await refresh();
      return;
    }
    setAppointments((current) => current.map((appointment) => appointment.id === id ? { ...appointment, ...payload, updated_at: new Date().toISOString() } : appointment));
  }, [refresh]);

  const deleteAppointment = useCallback(async (id: string) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('appointments').delete().eq('id', id);
      if (error) throw error;
      await refresh();
      return;
    }
    setAppointments((current) => current.filter((appointment) => appointment.id !== id));
  }, [refresh]);

  const saveReport = useCallback(async (report: Omit<ReportRecord, 'id' | 'created_at' | 'created_by'>) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('reports').insert(report);
      if (error) throw error;
      await refresh();
      return;
    }
    setReports((current) => [{ ...report, id: crypto.randomUUID(), created_by: profile?.id || null, created_at: new Date().toISOString() }, ...current]);
  }, [profile?.id, refresh]);

  const saveWhatsappLog = useCallback(async (log: Omit<WhatsAppLog, 'id' | 'created_at' | 'sent_by'>) => {
    if (isSupabaseConfigured) {
      await supabase.from('whatsapp_logs').insert(log);
      await refresh();
      return;
    }
    setWhatsappLogs((current) => [{ ...log, id: crypto.randomUUID(), sent_by: profile?.id || null, created_at: new Date().toISOString() }, ...current]);
  }, [profile?.id, refresh]);

  const saveWhatsappTemplate = useCallback(async (template: Partial<WhatsAppTemplate>) => {
    const payload = {
      name: template.name || '',
      category: template.category || 'appointment',
      body: template.body || '',
      is_active: template.is_active ?? true,
    };
    if (isSupabaseConfigured) {
      const query = template.id
        ? supabase.from('whatsapp_templates').update(payload).eq('id', template.id)
        : supabase.from('whatsapp_templates').insert(payload);
      const { error } = await query;
      if (error) throw error;
      await refresh();
      return;
    }
    setWhatsappTemplates((current) => template.id
      ? current.map((item) => item.id === template.id ? { ...item, ...payload, updated_at: new Date().toISOString() } : item)
      : [{ ...payload, id: crypto.randomUUID(), created_at: new Date().toISOString(), updated_at: new Date().toISOString() }, ...current]);
  }, [refresh]);

  const deleteWhatsappTemplate = useCallback(async (id: string) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('whatsapp_templates').delete().eq('id', id);
      if (error) throw error;
      await refresh();
      return;
    }
    setWhatsappTemplates((current) => current.filter((template) => template.id !== id));
  }, [refresh]);

  const resetClinicData = useCallback(async (includeSetup: boolean) => {
    if (isSupabaseConfigured) {
      const { error } = await supabase.rpc('reset_clinic_data', { include_setup: includeSetup });
      if (error) throw error;
      await refresh();
      return;
    }
    setAppointments([]);
    setPatients([]);
    setWhatsappLogs([]);
    setReports([]);
    if (includeSetup) {
      setDoctors([]);
      setServices([]);
      setWhatsappTemplates([]);
    }
  }, [refresh]);

  const saveDoctor = useCallback(async (doctor: Partial<Doctor>) => {
    if (isSupabaseConfigured) {
      const query = doctor.id ? supabase.from('doctors').update(doctor).eq('id', doctor.id) : supabase.from('doctors').insert(doctor);
      const { error } = await query;
      if (error) throw error;
      await refresh();
      return;
    }
    setDoctors((current) => doctor.id ? current.map((item) => item.id === doctor.id ? { ...item, ...doctor } as Doctor : item) : [{ id: crypto.randomUUID(), full_name: doctor.full_name || '', specialty: doctor.specialty || '', phone: doctor.phone || null, email: doctor.email || null, is_active: true }, ...current]);
  }, [refresh]);

  const saveService = useCallback(async (service: Partial<Service>) => {
    if (isSupabaseConfigured) {
      const query = service.id ? supabase.from('services').update(service).eq('id', service.id) : supabase.from('services').insert(service);
      const { error } = await query;
      if (error) throw error;
      await refresh();
      return;
    }
    setServices((current) => service.id ? current.map((item) => item.id === service.id ? { ...item, ...service } as Service : item) : [{ id: crypto.randomUUID(), name: service.name || '', duration_minutes: Number(service.duration_minutes) || 30, price: Number(service.price) || 0, is_active: true }, ...current]);
  }, [refresh]);

  const saveProfile = useCallback(async (updated: Partial<Profile>) => {
    if (isSupabaseConfigured && updated.id) {
      const { error } = await supabase.from('profiles').update(updated).eq('id', updated.id);
      if (error) throw error;
      await refresh();
      return;
    }
    setProfile((current) => current ? { ...current, ...updated } : demoProfile);
  }, [refresh]);

  return useMemo(() => ({
    profile,
    loading,
    appointments,
    patients,
    doctors,
    services,
    whatsappLogs,
    whatsappTemplates,
    reports,
    refresh,
    saveAppointment,
    updateAppointment,
    deleteAppointment,
    saveReport,
    saveWhatsappLog,
    saveWhatsappTemplate,
    deleteWhatsappTemplate,
    resetClinicData,
    saveDoctor,
    saveService,
    saveProfile,
  }), [appointments, deleteAppointment, deleteWhatsappTemplate, doctors, loading, patients, profile, refresh, reports, resetClinicData, saveAppointment, saveDoctor, saveProfile, saveReport, saveService, saveWhatsappLog, saveWhatsappTemplate, services, updateAppointment, whatsappLogs, whatsappTemplates]);
}

export function filterAppointments(appointments: Appointment[], filters: AppointmentFilters) {
  return appointments.filter((appointment) => {
    const search = filters.search?.trim();
    const matchesSearch = !search ||
      appointment.patients?.full_name.includes(search) ||
      appointment.patients?.phone.includes(search);
    return matchesSearch &&
      (!filters.dateFrom || appointment.appointment_date >= filters.dateFrom) &&
      (!filters.dateTo || appointment.appointment_date <= filters.dateTo) &&
      (!filters.doctorId || appointment.doctor_id === filters.doctorId) &&
      (!filters.serviceId || appointment.service_id === filters.serviceId) &&
      (!filters.status || filters.status === 'all' || appointment.status === filters.status);
  });
}
