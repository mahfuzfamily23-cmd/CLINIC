import { LogIn, Stethoscope } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@clinic.test');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (!isSupabaseConfigured) {
      navigate('/');
      return;
    }
    const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
    if (loginError) {
      setError(loginError.message);
      return;
    }
    navigate('/');
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top,#d4f8ef,transparent_38%),linear-gradient(135deg,#eef8f8,#f8fbff)] p-4" dir="rtl">
      <form onSubmit={submit} className="glass w-full max-w-md rounded-3xl p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-clinic-teal text-white shadow-lg shadow-clinic-teal/25">
            <Stethoscope size={30} />
          </div>
          <h1 className="text-2xl font-extrabold">تسجيل الدخول</h1>
          <p className="mt-2 text-sm text-slate-500">ادخل للنظام لإدارة المواعيد والتقارير.</p>
        </div>
        <div className="space-y-4">
          <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="البريد الإلكتروني" />
          <input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="كلمة المرور" />
          {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <button className="btn-primary w-full">
            <LogIn size={18} />
            دخول
          </button>
        </div>
      </form>
    </main>
  );
}
