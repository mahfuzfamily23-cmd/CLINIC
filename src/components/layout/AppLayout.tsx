import { Activity, Archive, BarChart3, CalendarDays, ClipboardList, LogOut, Menu, MessageCircle, Moon, Settings, Stethoscope, Sun, Users, UserRoundCog } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { navigationByRole, roleLabels } from '../../lib/constants';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { useClinic } from '../providers/ClinicDataProvider';

const navItems = {
  dashboard: { to: '/', label: 'الرئيسية', icon: Activity },
  appointments: { to: '/appointments', label: 'المواعيد', icon: CalendarDays },
  reports: { to: '/reports', label: 'التقارير', icon: BarChart3 },
  patients: { to: '/patients', label: 'المرضى', icon: Users },
  doctors: { to: '/doctors', label: 'الأطباء', icon: Stethoscope },
  services: { to: '/services', label: 'الخدمات', icon: ClipboardList },
  staff: { to: '/staff', label: 'الموظفون', icon: UserRoundCog },
  whatsapp: { to: '/whatsapp', label: 'واتساب', icon: MessageCircle },
  settings: { to: '/settings', label: 'الإعدادات', icon: Settings },
  archive: { to: '/archive', label: 'الأرشيف', icon: Archive },
};

export function AppLayout() {
  const { profile, loading } = useClinic();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const navigate = useNavigate();
  const allowedItems = useMemo(() => navigationByRole[profile?.role || 'admin'], [profile?.role]);

  useEffect(() => {
    if (isSupabaseConfigured && !loading && !profile) navigate('/login');
  }, [loading, navigate, profile]);

  function toggleTheme() {
    setDark((current) => {
      document.documentElement.classList.toggle('dark', !current);
      return !current;
    });
  }

  async function logout() {
    if (isSupabaseConfigured) await supabase.auth.signOut();
    navigate('/login');
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_right,#d5f5ef,transparent_34%),linear-gradient(135deg,#eef8f8,#f7fbff_50%,#edf6fa)] text-slate-900 dark:bg-[radial-gradient(circle_at_top_right,#1d5b62,transparent_34%),linear-gradient(135deg,#10243a,#172f4a_55%,#0f1f33)] dark:text-white">
      <div className="flex min-h-screen">
        <aside className={`no-print fixed inset-y-0 right-0 z-40 w-72 transform border-l border-white/40 bg-white/65 p-4 shadow-glass backdrop-blur-2xl transition dark:border-white/10 dark:bg-slate-950/45 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-clinic-teal text-white shadow-lg shadow-clinic-teal/30">
              <Stethoscope size={24} />
            </div>
            <div>
              <p className="font-extrabold">عيادة التغذية</p>
              <p className="text-xs text-slate-500 dark:text-slate-300">نظام المواعيد والتقارير</p>
            </div>
          </div>
          <nav className="space-y-2">
            {allowedItems.map((key) => {
              const item = navItems[key as keyof typeof navItems];
              const Icon = item.icon;
              return (
                <NavLink
                  key={key}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${isActive ? 'bg-clinic-teal text-white shadow-lg shadow-clinic-teal/20' : 'text-slate-600 hover:bg-white/80 dark:text-slate-200 dark:hover:bg-white/10'}`}
                >
                  <Icon size={19} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-30 border-b border-white/35 bg-white/55 px-4 py-3 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/30 lg:px-8">
            <div className="flex items-center justify-between gap-3">
              <button className="btn-soft lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="فتح القائمة">
                <Menu size={19} />
              </button>
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-300">مرحبًا، {profile?.full_name}</p>
                <p className="font-extrabold">{roleLabels[profile?.role || 'admin']}</p>
              </div>
              <div className="mr-auto flex items-center gap-2">
                <button className="btn-soft px-3" onClick={toggleTheme} aria-label="تبديل الوضع">
                  {dark ? <Sun size={18} /> : <Moon size={18} />}
                </button>
                <button className="btn-soft px-3" onClick={logout} aria-label="تسجيل الخروج">
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </header>
          <div className="flex-1 p-4 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
