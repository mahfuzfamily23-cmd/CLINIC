import { Search } from 'lucide-react';
import { appointmentStatuses } from '../../lib/constants';
import type { AppointmentFilters as Filters, Doctor, Service } from '../../types/database';

export function AppointmentFilters({ filters, doctors, services, onChange }: { filters: Filters; doctors: Doctor[]; services: Service[]; onChange: (filters: Filters) => void }) {
  return (
    <div className="panel grid gap-3 md:grid-cols-2 xl:grid-cols-6">
      <label className="relative xl:col-span-2">
        <Search className="pointer-events-none absolute right-3 top-3.5 text-slate-400" size={18} />
        <input className="input pr-10" value={filters.search || ''} onChange={(event) => onChange({ ...filters, search: event.target.value })} placeholder="بحث باسم المريض أو الجوال" />
      </label>
      <input className="input" type="date" value={filters.dateFrom || ''} onChange={(event) => onChange({ ...filters, dateFrom: event.target.value })} />
      <select className="input" value={filters.doctorId || ''} onChange={(event) => onChange({ ...filters, doctorId: event.target.value })}>
        <option value="">كل الأطباء</option>
        {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.full_name}</option>)}
      </select>
      <select className="input" value={filters.serviceId || ''} onChange={(event) => onChange({ ...filters, serviceId: event.target.value })}>
        <option value="">كل الخدمات</option>
        {services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}
      </select>
      <select className="input" value={filters.status || 'all'} onChange={(event) => onChange({ ...filters, status: event.target.value as Filters['status'] })}>
        <option value="all">كل الحالات</option>
        {appointmentStatuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
      </select>
    </div>
  );
}
