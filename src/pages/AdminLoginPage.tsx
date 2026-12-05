import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Lock, ShieldCheck } from 'lucide-react';
import { AntiqueLogo } from '../components/AntiqueLogo';
import { useStore } from '../context/StoreContext';

export const AdminLoginPage: React.FC = () => {
  const { isAdmin, loginAdmin } = useStore();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number>(0);

  useEffect(() => {
    if (isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [isAdmin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (lockedUntil && Date.now() < lockedUntil) {
      const secs = Math.ceil((lockedUntil - Date.now()) / 1000);
      setError(`Too many failed attempts. Try again in ${secs}s.`);
      return;
    }
    if (!username.trim() || !password) {
      setError('Please enter both username and password.');
      return;
    }
    const ok = await loginAdmin(username, password);
    if (ok) {
      setError('');
      setAttempts(0);
      navigate('/admin');
    } else {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      if (nextAttempts >= 5) {
        setLockedUntil(Date.now() + 30000);
        setAttempts(0);
        setError('Too many failed attempts. Login locked for 30 seconds.');
      } else {
        setError(`Invalid credentials (${5 - nextAttempts} attempts left). Default demo: admin / admin123`);
      }
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center justify-center px-4 py-12">
      <div className="w-full rounded-3xl border border-[#D4AF37]/35 bg-[#141416] p-7 sm:p-9 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <AntiqueLogo variant="crest" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#FAF8F5]">Admin Boutique Portal</h1>
          <p className="text-xs text-[#B9B0A0]">Manage VED FASHION catalog, media &amp; storefront</p>
        </div>

        {/* Security Notice */}
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200 flex gap-2.5">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-300">Frontend-Only Demo Authentication</p>
            <p className="mt-0.5 leading-relaxed text-amber-200/85">
              This login uses browser <code className="text-amber-100">localStorage</code> for demo purposes and is <strong>not secure for production</strong>. Connect a backend auth provider before live deployment.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#C8BEA9] mb-1.5">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-4 py-2.5 text-sm text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-[#C8BEA9] mb-1.5">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-white/15 bg-[#0B0B0C] px-4 py-2.5 text-sm text-[#FAF8F5] focus:border-[#D4AF37] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B08729] py-3 text-xs font-bold uppercase tracking-[0.2em] text-[#0B0B0C] hover:brightness-110 transition-all"
          >
            <Lock className="h-4 w-4" /> Sign In to Dashboard
          </button>
        </form>

        <div className="rounded-xl border border-white/10 bg-[#0B0B0C] p-3 text-center text-xs text-[#C8BEA9]">
          <span className="inline-flex items-center gap-1 text-[#D4AF37] font-semibold">
            <ShieldCheck className="h-3.5 w-3.5" /> Demo Credentials:
          </span>{' '}
          Username <code className="text-[#FAF8F5]">admin</code> • Password{' '}
          <code className="text-[#FAF8F5]">admin123</code>
        </div>
      </div>
    </div>
  );
};
