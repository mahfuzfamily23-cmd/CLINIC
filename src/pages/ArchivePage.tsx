import { useMemo, useState } from 'react';
import { AppointmentFilters } from '../components/appointments/AppointmentFilters';
import { AppointmentTable } from '../components/appointments/AppointmentTable';
import { useClinic } from '../components/providers/ClinicDataProvider';
import { PageHeader } from '../components/ui/PageHeader';
import { filterAppointments } from '../hooks/useClinicData';
import type { AppointmentFilters as Filters } from '../types/database';

export function ArchivePage() {
  const { appointments, doctors, services } = useClinic();
  const [filters, setFilters] = useState<Filters>({ status: 'all' });
  const filtered = useMemo(() => filterAppointments(appointments, filters), [appointments, filters]);
  return (
    <div className="space-y-6">
      <PageHeader title="أرشيف المواعيد" subtitle="كل المواعيد السابقة والقادمة مع البحث والفلترة." />
      <AppointmentFilters filters={filters} doctors={doctors} services={services} onChange={setFilters} />
      <AppointmentTable appointments={filtered} />
    </div>
  );
}
