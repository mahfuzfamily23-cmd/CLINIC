import { clinicConfig } from '../lib/supabase';
import type { Appointment, WhatsAppLog } from '../types/database';

export function normalizePhone(phone: string) {
  return phone.replace(/[^\d]/g, '').replace(/^00/, '');
}

export function appointmentMessage(appointment: Appointment) {
  const patient = appointment.patients?.full_name || 'المريض الكريم';
  const doctor = appointment.doctors?.full_name || 'الطبيب المسؤول';
  const service = appointment.services?.name || 'الخدمة';
  return `مرحبًا ${patient}
تم حجز موعدك في ${clinicConfig.name}
التاريخ: ${appointment.appointment_date}
الوقت: ${appointment.appointment_time}
الطبيب: ${doctor}
الخدمة: ${service}

تعليمات الحضور:
- يرجى الحضور قبل الموعد بـ 10 دقائق.
- إحضار أي تحاليل أو تقارير صحية إن وجدت.
- في حال الرغبة بالتعديل يرجى التواصل مع العيادة.`;
}

export function reportMessage(title: string, summary: string) {
  return `${title}

${summary}

${clinicConfig.name}`;
}

export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${normalizePhone(phone)}?text=${encodeURIComponent(message)}`;
}

export function openWhatsapp(phone: string, message: string) {
  window.open(whatsappUrl(phone, message), '_blank', 'noopener,noreferrer');
}

export function buildLog(name: string, phone: string, message: string, contextType: string, contextId?: string | null): Omit<WhatsAppLog, 'id' | 'created_at' | 'sent_by'> {
  return {
    recipient_name: name,
    recipient_phone: normalizePhone(phone),
    message,
    context_type: contextType,
    context_id: contextId || null,
  };
}
