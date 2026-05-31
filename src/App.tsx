import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { RequireRole } from './components/layout/RequireRole';
import { ClinicDataProvider } from './components/providers/ClinicDataProvider';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { ArchivePage } from './pages/ArchivePage';
import { DashboardPage } from './pages/DashboardPage';
import { DoctorsPage } from './pages/DoctorsPage';
import { LoginPage } from './pages/LoginPage';
import { PatientDetailsPage } from './pages/PatientDetailsPage';
import { PatientsPage } from './pages/PatientsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ServicesPage } from './pages/ServicesPage';
import { SettingsPage } from './pages/SettingsPage';
import { StaffPage } from './pages/StaffPage';
import { WhatsappPage } from './pages/WhatsappPage';

export default function App() {
  return (
    <ClinicDataProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="appointments" element={<RequireRole allowed={['admin', 'staff']}><AppointmentsPage /></RequireRole>} />
          <Route path="appointments/:id" element={<RequireRole allowed={['admin', 'staff']}><AppointmentsPage /></RequireRole>} />
          <Route path="reports" element={<RequireRole allowed={['admin', 'staff', 'doctor', 'manager']}><ReportsPage /></RequireRole>} />
          <Route path="patients" element={<RequireRole allowed={['admin', 'staff', 'doctor']}><PatientsPage /></RequireRole>} />
          <Route path="patients/:id" element={<RequireRole allowed={['admin', 'staff', 'doctor']}><PatientDetailsPage /></RequireRole>} />
          <Route path="doctors" element={<RequireRole allowed={['admin']}><DoctorsPage /></RequireRole>} />
          <Route path="services" element={<RequireRole allowed={['admin']}><ServicesPage /></RequireRole>} />
          <Route path="staff" element={<RequireRole allowed={['admin']}><StaffPage /></RequireRole>} />
          <Route path="whatsapp" element={<RequireRole allowed={['admin', 'staff', 'manager']}><WhatsappPage /></RequireRole>} />
          <Route path="settings" element={<RequireRole allowed={['admin']}><SettingsPage /></RequireRole>} />
          <Route path="archive" element={<ArchivePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ClinicDataProvider>
  );
}
